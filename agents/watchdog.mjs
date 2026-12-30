// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: agents/watchdog.mjs
// Commit: chore(agents): watchdog expects the SEO intel chain
// Push: main (via branch + PR)
// ─────────────────────────────────────
//
// The watcher of the watchers. Runs daily. Confirms every agent did its job and
// EMAILS Phillip when one didn't. Now also watches Vercel (deploys + cron health),
// the daily AI spend, and the LEAD PIPELINE — the one path here that is actual
// revenue rather than reporting.
//
// Reads the agent_runs ledger:
//   no recent run -> OVERDUE | ran but bad status -> FAILED | recent + ok -> healthy
// Emails on any problem immediately; emails a green digest every Monday so Phillip
// knows the watchdog itself is alive (no Monday email = watchdog down = backstop).

import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { google } from 'googleapis';
import { supabase, logAgentRun } from './lib/supabase.mjs';
import { sendEmail } from './lib/notify.mjs';

const HEALTHY = new Set(['ok', 'success', 'pass', 'passed', 'green', 'complete', 'completed', 'done']);
const DIGEST_DAY = 1;                 // Monday (UTC)
const DAILY_USD_BUDGET = Number(process.env.DAILY_USD_BUDGET || 5);   // soft AI-spend cap
const DEPLOY_ANOMALY   = Number(process.env.DEPLOY_ANOMALY   || 12);  // deploys/24h = runaway
const RUNTIME_ERROR_ALERT = Number(process.env.RUNTIME_ERROR_ALERT || 10); // fn errors/24h worth an email
const IN_FLIGHT_GRACE_H = 3;          // a 'running' row younger than this is a live run, not a crash

// Anthropic returns this in the 400 body when the monthly org/workspace usage
// limit is hit. Those requests are NEVER billed, so the daily spend counter
// stays at $0 and would otherwise pass as healthy — this string is the only
// signal that the whole fleet is silently blocked.
const ANTHROPIC_CAP_SIGNATURE = 'specified API usage limits';

// Every scheduled automation that writes to the agent_runs ledger, with the
// heartbeat window = schedule interval + grace. The check is on the last
// SUCCESSFUL run: an agent that crashes before logging, or logs only errors,
// goes OVERDUE once its last success ages past this window — that is the
// Morning Brief blind spot (failed daily for weeks while the ledger's latest
// row was simply absent and the old latest-run check stayed green).
// Daily agents get 30h (24 + 6 grace); weeklies 192h (7d + 1d grace).
// Not listed (log nothing yet): ingest-seo — add once it heartbeats.
// Built from agents/ROSTER.json — the one list of scheduled automations, enforced
// by `npm run test:roster`. The hand-kept table that used to live here drifted
// from the real schedules twice (Sunday audits 2026-09-27). maxAgeH comes from the roster.
const ROSTER = JSON.parse(readFileSync(new URL("./ROSTER.json", import.meta.url), "utf8"));
const EXPECTED = [...Object.entries(ROSTER.workflows), ...Object.entries(ROSTER.vercel)]
  .flatMap(([source, entry]) => Object.entries(entry.agents ?? {})
    .filter(([, maxAgeH]) => Number.isFinite(maxAgeH))
    .map(([agent, maxAgeH]) => ({ agent, maxAgeH, label: `${source} (${entry.job})` })));

const OFF_ROSTER_WINDOW_H = 48;
const healthy = s => HEALTHY.has(String(s ?? '').toLowerCase());
const ageH = ts => (Date.now() - new Date(ts).getTime()) / 3.6e6;

// A 'running' row younger than IN_FLIGHT_GRACE_H is a live run (aeo-watch
// inserts 'running' at start and PATCHes to 'complete'); older means it
// crashed mid-run without ever closing the row.
const inFlight = r => String(r?.status ?? '').toLowerCase() === 'running'
  && ageH(r.created_at) < IN_FLIGHT_GRACE_H;

async function latestPerAgent() {
  if (!supabase) throw new Error('Supabase client is null — SUPABASE_URL / SUPABASE_KEY not set');
  const { data, error } = await supabase.from('agent_runs')
    .select('agent_name,status,created_at,output').order('created_at', { ascending: false }).limit(1000);
  if (error) throw new Error(`agent_runs read: ${JSON.stringify(error)}`);
  // Track both the latest run (any status — catches active failures) and the
  // latest HEALTHY run (the heartbeat — catches agents that stopped succeeding).
  const latest = new Map(), latestHealthy = new Map();
  for (const r of data ?? []) {
    if (!latest.has(r.agent_name)) latest.set(r.agent_name, r);
    if (healthy(r.status) && !latestHealthy.has(r.agent_name)) latestHealthy.set(r.agent_name, r);
  }
  return { latest, latestHealthy };
}

// ── Daily AI spend (no new secret — reads the agent_costs table) ──────────────
// Two independent checks live here:
//   (a) the $/day spend cap (agent_costs), and
//   (b) the Anthropic MONTHLY usage cap, which the $/day counter cannot see —
//       a capped month returns $0 spend, so (a) alone reports a false "ok".
async function budgetCheck(lines, problems) {
  if (!supabase) return;

  // (a) Daily $ spend.
  try {
    const since = new Date(); since.setUTCHours(0, 0, 0, 0);
    const { data, error } = await supabase.from('agent_costs')
      .select('agent_name,usd_cost,created_at').gte('created_at', since.toISOString());
    if (error) {
      lines.push(`budget   skipped — agent_costs read failed (${error.message})`);
    } else {
      const rows = data ?? [];
      const total = rows.reduce((s, r) => s + Number(r.usd_cost || 0), 0);
      // Zero rows is not "under budget" -- if cost logging ever breaks, an empty
      // read would print "ok $0.00" and pass. Same false-healthy trap the
      // Anthropic monthly-cap check below exists to catch. Say so instead.
      if (rows.length === 0) {
        lines.push(`budget   NODATA no agent_costs rows today — cost logging may be down`);
        problems.push('agent_costs empty today');
      } else {
        const tag = total > DAILY_USD_BUDGET ? 'OVER  ' : 'ok    ';
        lines.push(`budget   ${tag} AI spend today $${total.toFixed(2)} / $${DAILY_USD_BUDGET.toFixed(2)} cap (${rows.length} calls)`);
        if (total > DAILY_USD_BUDGET) problems.push(`AI spend $${total.toFixed(2)}`);
      }
    }
  } catch (e) { lines.push(`budget   skipped — ${e.message}`); }

  // (b) Anthropic monthly cap — runs even if (a) failed; it is the spend
  // counter's blind spot. Any agent run whose output carries the 400 signature
  // means the fleet is blocked, regardless of what the $ counter says.
  await anthropicCapCheck(lines, problems);
}

// Scan recent agent_runs output for the monthly-cap 400 signature. A single hit
// is CRITICAL: the whole fleet is blocked and nothing is being billed, so the
// dollar counter alone would (wrongly) report everything healthy.
async function anthropicCapCheck(lines, problems) {
  if (!supabase) return;
  try {
    const dayAgo = new Date(Date.now() - 24 * 3.6e6).toISOString();
    const { data, error } = await supabase.from('agent_runs')
      .select('agent_name,output,created_at')
      .gte('created_at', dayAgo).order('created_at', { ascending: false }).limit(1000);
    if (error) { lines.push(`anthropic skipped — agent_runs read failed (${error.message})`); return; }
    const sig = ANTHROPIC_CAP_SIGNATURE.toLowerCase();
    const hits = (data ?? []).filter(r => String(r.output ?? '').toLowerCase().includes(sig));
    if (hits.length) {
      const who = [...new Set(hits.map(r => r.agent_name))].join(', ');
      lines.push(`CRITICAL Anthropic monthly cap hit — "${ANTHROPIC_CAP_SIGNATURE}" in ${hits.length} run(s): ${who}`);
      problems.push('Anthropic monthly cap hit');
    } else {
      lines.push(`anthropic ok    — no monthly-cap errors in last 24h`);
    }
  } catch (e) { lines.push(`anthropic skipped — ${e.message}`); }
}

// fleet-jobs-sync logs 'ok' even when Fieldster detail calls fail, on purpose:
// the chemical checks and tech stops need an 'ok' row to run
// (app/api/fleet/jobs/route.ts). It writes "HIGH DETAIL ERRORS" into its output
// instead — but nothing read that text, so 12-21 to 12-30 (Josh 13/13, Kaleb
// 11/12, Zane 6/6 unreadable) never reached this email. Read the latest row's
// output; the status stays as the sync wrote it.
export function fleetDetailFinding(row) {
  const out = String(row?.output ?? '');
  const i = out.indexOf('HIGH DETAIL ERRORS');
  if (i < 0) return null;
  const day = out.slice(0, 10);
  const end = out.indexOf(';', i);
  return `WARN     fleet-jobs-sync — ${/^\d{4}-\d{2}-\d{2}$/.test(day) ? `${day}: ` : ''}${out.slice(i, end < 0 ? i + 200 : end).trim()} (status "${row.status}"; open a Fieldster ticket, check those jobs by hand)`;
}

async function fleetDetailCheck(lines, problems) {
  if (!supabase) return;
  try {
    const dayAgo = new Date(Date.now() - 24 * 3.6e6).toISOString();
    const { data, error } = await supabase.from('agent_runs').select('status,output,created_at')
      .eq('agent_name', 'fleet-jobs-sync').gte('created_at', dayAgo)
      .order('created_at', { ascending: false }).limit(1);
    if (error) { lines.push(`fleet    skipped — agent_runs read failed (${error.message})`); return; }
    const line = fleetDetailFinding(data?.[0]);
    if (line) { lines.push(line); problems.push('fleet-jobs-sync detail errors'); }
    else if (data?.length) lines.push(`fleet    ok      — latest jobs sync has no high detail errors`);
  } catch (e) { lines.push(`fleet    skipped — ${e.message}`); }
}

// ── Lead pipeline (the money path) ───────────────────────────────────────────
// Everything else this watchdog checks is a reporting tool. THIS is revenue:
// /api/quote stores every website lead in `leads` FIRST, then emails Phillip +
// service@ and stamps email_status sent|failed. Nothing anywhere read that
// table back, so three silent failures were possible and invisible:
//
//   1. Resend key expires / domain gets suspended -> every lead lands in
//      Supabase with email_status='failed' and nobody is ever notified.
//   2. The handler dies between the insert and the email -> rows stay
//      'pending' forever.
//   3. A front-end regression breaks the form -> submissions simply stop, and
//      "no leads today" looks exactly like "quiet week".
//
// (3) is the same class of bug as the 2026-08-17 gtag refactor that killed GA4
// for ten days: no error, no alarm, just a number quietly going to zero.
const LEAD_SILENCE_DAYS   = Number(process.env.LEAD_SILENCE_DAYS || 7);
const LEAD_BASELINE_DAYS  = 30;   // window before the silence window
const LEAD_BASELINE_MIN   = 6;    // leads needed in baseline before silence means anything
const LEAD_PENDING_STALE_H = 2;   // 'pending' older than this = handler died mid-request

// Does this key actually bypass RLS? The NAME cannot be trusted — watchdog.yml
// sets SUPABASE_SERVICE_ROLE_KEY to `secrets.SUPABASE_SERVICE_ROLE_KEY ||
// secrets.SUPABASE_KEY`, so on a repo without the service-role secret the
// variable holds the ANON key under the service-role name. Inspect the key
// itself: legacy Supabase keys are JWTs carrying a `role` claim; the new format
// is prefixed. Anything unrecognised is treated as NOT service-role, because a
// wrong "yes" here turns an RLS-blocked read into a false "your form is broken".
function isServiceRoleKey(key) {
  if (!key) return false;
  if (key.startsWith('sb_secret_')) return true;
  if (key.startsWith('sb_publishable_')) return false;
  const parts = key.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return payload.role === 'service_role';
  } catch { return false; }
}

async function leadPipelineCheck(lines, problems) {
  // Read with the SERVICE-ROLE key when it exists. The leads table has RLS on,
  // so the anon key this file's shared client uses can legitimately read zero
  // rows even when leads are pouring in — an empty read must never be reported
  // as "no leads" unless we know RLS wasn't the reason.
  const svcKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  let client = supabase, usingServiceRole = false;
  if (isServiceRoleKey(svcKey) && process.env.SUPABASE_URL) {
    try {
      const mod = await import('@supabase/supabase-js');
      const createClient = mod.createClient ?? mod.default?.createClient ?? mod.default;
      client = createClient(String(process.env.SUPABASE_URL).trim(), svcKey, { auth: { persistSession: false } });
      usingServiceRole = true;   // only after the client actually exists
    } catch { /* fall back to the shared client, and to the cautious reading */ }
  }
  if (!client) { lines.push('leads    skipped — no Supabase client'); return; }

  const windowDays = LEAD_SILENCE_DAYS + LEAD_BASELINE_DAYS;
  const since = new Date(Date.now() - windowDays * 24 * 3.6e6).toISOString();

  let rows;
  try {
    const { data, error } = await client.from('leads')
      .select('id,created_at,email_status,email_error,office')
      .gte('created_at', since)
      .order('created_at', { ascending: false })
      .limit(5000);
    if (error) { lines.push(`leads    skipped — leads read failed (${error.message})`); return; }
    rows = data ?? [];
  } catch (e) { lines.push(`leads    skipped — ${e.message}`); return; }

  // Total silence is ambiguous on the anon key: genuinely-zero and
  // blocked-by-RLS look identical. Say which, and only alarm when we can tell.
  if (rows.length === 0) {
    if (usingServiceRole) {
      lines.push(`leads    NODATA zero leads in ${windowDays}d — the quote form or /api/quote is very likely broken`);
      problems.push('zero website leads');
    } else {
      lines.push(`leads    skipped — zero rows on the anon key, and the leads table has RLS on, so this cannot`);
      lines.push(`                  tell "no leads" from "not allowed to read". Add SUPABASE_SERVICE_ROLE_KEY`);
      lines.push(`                  to the GitHub secrets to turn this check on.`);
    }
    return;
  }

  const status = r => String(r.email_status ?? '').toLowerCase();

  // 1. Notification failures — the lead is safe in Supabase but nobody was told.
  const failed = rows.filter(r => status(r) === 'failed' && ageH(r.created_at) < 24);
  if (failed.length) {
    const why = failed.find(r => r.email_error)?.email_error;
    lines.push(`CRITICAL ${failed.length} lead(s) in the last 24h saved but NOT emailed to you${why ? ` — ${String(why).slice(0, 120)}` : ''}`);
    lines.push(`                  They are in Supabase -> leads (email_status='failed'). Check RESEND_API_KEY.`);
    problems.push(`${failed.length} undelivered lead(s)`);
  }

  // 2. Stuck 'pending' — inserted, then the request died before the email.
  const stuck = rows.filter(r => status(r) === 'pending' && ageH(r.created_at) > LEAD_PENDING_STALE_H);
  if (stuck.length) {
    lines.push(`CRITICAL ${stuck.length} lead(s) stuck at email_status='pending' (oldest ${Math.round(ageH(stuck[stuck.length - 1].created_at))}h)`);
    problems.push(`${stuck.length} stuck lead(s)`);
  }

  // 3. Volume went to zero while history says it shouldn't have.
  const recent   = rows.filter(r => ageH(r.created_at) <= LEAD_SILENCE_DAYS * 24);
  const baseline = rows.filter(r => ageH(r.created_at) >  LEAD_SILENCE_DAYS * 24);
  let stopped = false;
  if (recent.length === 0 && baseline.length >= LEAD_BASELINE_MIN) {
    lines.push(`CRITICAL no website leads in ${LEAD_SILENCE_DAYS}d, but ${baseline.length} in the ${LEAD_BASELINE_DAYS}d before that — check the quote form`);
    problems.push('website leads stopped');
    stopped = true;
  }

  // Only add a status line when nothing above already spoke — otherwise the
  // digest printed "leads stopped" and "quiet, under the alarm floor" together.
  if (!failed.length && !stuck.length && !stopped) {
    if (recent.length) {
      const sent = recent.filter(r => status(r) === 'sent').length;
      lines.push(`leads    ok    — ${recent.length} lead(s) in ${LEAD_SILENCE_DAYS}d, ${sent} emailed (${baseline.length} in the ${LEAD_BASELINE_DAYS}d prior)`);
    } else {
      lines.push(`leads    quiet — 0 in ${LEAD_SILENCE_DAYS}d, ${baseline.length} in the ${LEAD_BASELINE_DAYS}d prior (under the ${LEAD_BASELINE_MIN}-lead alarm floor)`);
    }
  }
}

// ── GA4 COLLECTION ───────────────────────────────────────────────────────────
// Did the site record any visits yesterday? Added 2026-09-16 after GA4 collected
// ~0 sessions from 2026-08-17 to 2026-08-27 and nobody noticed for three weeks. The
// gap only surfaced when someone pulled the numbers by hand.
//
// TWO TRAPS THIS CHECK IS BUILT AROUND, both of which already burned us:
//
//   1. GA4 RETURNS NO ROW FOR A DAY WITH NO DATA. It does not return 0. Code that
//      reads rows[0] and skips when absent reports "no data" and moves on, which
//      is the exact opposite of the alarm that should fire. A missing row IS zero
//      and is treated as zero here.
//   2. NEVER TEST THIS ON WEEKLY DATA. Weekly buckets hide the outage completely:
//      W34 summed to 101 and W35 to 291 purely from the surviving days either side
//      of the hole, which read as an ordinary dip. Only the `date` dimension shows
//      it. That misreading is why this check exists.
//
// An API failure is NOT a tag failure. If the call itself errors we report that
// separately, because telling Phillip to "check the site tag" when the real
// problem is an expired refresh token sends him to the wrong place.
const GA4_MIN_SESSIONS = Number(process.env.GA4_MIN_SESSIONS || 10);

// CI has GOOGLE_REFRESH_TOKEN (same OAuth credentials ingest-ga4.mjs uses).
// Falling back to Application Default Credentials lets this be run locally
// against a service account, which is how it was tested before deploy.
function ga4Auth() {
  if (process.env.GOOGLE_REFRESH_TOKEN) {
    const c = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET);
    c.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
    return c;
  }
  return new google.auth.GoogleAuth({ scopes: ['https://www.googleapis.com/auth/analytics.readonly'] });
}

// Sessions for ONE day, 'YYYY-MM-DD'. Returns a number; a day GA4 has no row for
// is zero, not unknown. Throws only if the API call itself fails.
async function ga4SessionsOn(dateISO) {
  const data = google.analyticsdata({ version: 'v1beta', auth: ga4Auth() });
  const res = await data.properties.runReport({
    property: `properties/${process.env.GA4_PROPERTY_ID || '313205131'}`,
    requestBody: {
      dimensions: [{ name: 'date' }],
      metrics: [{ name: 'sessions' }],
      dateRanges: [{ startDate: dateISO, endDate: dateISO }],
    },
  });
  const rows = res.data.rows ?? [];
  if (!rows.length) return 0;                       // no row == no visits, see trap 1
  return Number(rows[0].metricValues?.[0]?.value ?? 0);
}

export async function ga4Check(lines, problems, opts = {}) {
  // opts.date lets the test harness pin a known-good and known-bad day.
  const date = opts.date || new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (!process.env.GOOGLE_REFRESH_TOKEN && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    lines.push('ga4      skipped — no GOOGLE_REFRESH_TOKEN; GA4 collection is UNMONITORED');
    // Silence here is the failure mode that let August run nine days unseen, so an
    // unmonitored check is itself a problem worth an email — not a quiet log line.
    problems.push('GA4 monitoring is OFF — credentials missing');
    return;
  }
  let sessions;
  try {
    sessions = await ga4SessionsOn(date);
  } catch (e) {
    // Deliberately NOT the tag alert — this is our access breaking, not the site.
    lines.push(`ga4      CHECK FAILED for ${date} — ${e.message} (this is an API/credentials problem, not necessarily the tag)`);
    problems.push('GA4 check could not run');
    return;
  }
  if (sessions < GA4_MIN_SESSIONS) {
    lines.push(`ga4      ${sessions} session(s) on ${date} — below ${GA4_MIN_SESSIONS}`);
    problems.push('GA4 recorded almost no visits yesterday — check the site tag');
  } else {
    lines.push(`ga4      ok — ${sessions} sessions on ${date}`);
  }
}

// ── Vercel health (VERCEL_TOKEN-gated — graceful skip if absent) ──────────────
// Non-destructive: reads the deployments API only. Never GET-pings work routes,
// never triggers the orchestrator. Flags failed deploys + runaway deploy volume.
//
// Until 2026-12-10 this read ONE page of 20 deployments and raised "Vercel deploy
// ERROR" for any failed build in it — preview or production, superseded or not.
// A failed PR preview from the day before (67f882c on a review branch) kept the
// alert red after production was READY, and "20 deploys/24h" was just the page
// size. Now: page through the last 24h, split production from preview, and only
// count a failure that is still the newest deploy for its target/branch.
const DEPLOY_ANOMALY_TOTAL = Number(process.env.DEPLOY_ANOMALY_TOTAL || 80); // all targets/24h

const depTime = (d) => Number(d.created ?? d.createdAt ?? 0);
const depState = (d) => String(d.state ?? d.readyState ?? '').toUpperCase();
const depTarget = (d) => ((d.target ?? '') === 'production' ? 'production' : 'preview');
const depBranch = (d) => d.meta?.githubCommitRef ?? d.meta?.branch ?? '(unknown)';

/** Pure: summarize deployments (newest first or any order) as of `now`. */
export function summarizeDeploys(deps, now = Date.now()) {
  const dayAgo = now - 24 * 3.6e6;
  const sorted = [...deps].sort((a, b) => depTime(b) - depTime(a));
  const last24 = sorted.filter((d) => depTime(d) > dayAgo);
  const prod = last24.filter((d) => depTarget(d) === 'production');
  const preview = last24.filter((d) => depTarget(d) === 'preview');
  // Newest deploy per production / per preview branch. A failure is "open" only
  // if it is still the newest one for its lane — a later READY replaces it.
  const newest = new Map();
  for (const d of sorted) {
    const lane = depTarget(d) === 'production' ? 'production' : `preview:${depBranch(d)}`;
    if (!newest.has(lane)) newest.set(lane, d);
  }
  const openProdError = [...newest.entries()].find(([k, d]) => k === 'production' && depState(d) === 'ERROR')?.[1] ?? null;
  const openPreviewErrors = [...newest.entries()]
    .filter(([k, d]) => k.startsWith('preview:') && depState(d) === 'ERROR' && depTime(d) > dayAgo)
    .map(([k, d]) => ({ branch: k.slice(8), url: d.url ?? d.uid }));
  const latestProd = sorted.find((d) => depTarget(d) === 'production') ?? null;
  return {
    total24: last24.length, prod24: prod.length, preview24: preview.length,
    latestProdState: latestProd ? depState(latestProd).toLowerCase() : 'none',
    openProdError, openPreviewErrors,
    supersededErrors24: last24.filter((d) => depState(d) === 'ERROR').length - (openProdError ? 1 : 0) - openPreviewErrors.length,
  };
}

/** Pure: union two deployment lists without double-counting the same deploy. */
export function mergeDeploys(a, b) {
  const seen = new Set();
  return [...a, ...b].filter((d) => {
    const k = d.uid ?? d.id ?? `${depTime(d)}:${d.url}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Pure: the newest READY production deploy — the one serving the site. */
export function pickRuntimeDeploy(deps) {
  return [...deps]
    .filter((d) => depTarget(d) === 'production' && depState(d) === 'READY')
    .sort((a, b) => depTime(b) - depTime(a))[0] ?? null;
}

async function fetchDeploys24h({ token, project, team, now = Date.now() }) {
  const since = now - 24 * 3.6e6;
  const all = [];
  let until = null;
  for (let page = 0; page < 6; page++) { // ≤600 deployments: far above any real day
    const u = `https://api.vercel.com/v6/deployments?projectId=${project}&teamId=${team}&limit=100&since=${since}${until ? `&until=${until}` : ''}`;
    const r = await fetch(u, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(`API ${r.status}`);
    const j = await r.json();
    all.push(...(j.deployments ?? []));
    const next = j.pagination?.next;
    if (!next || (j.deployments ?? []).length === 0) return { deps: all, truncated: false };
    until = next;
  }
  return { deps: all, truncated: true };
}

async function vercelCheck(lines, problems) {
  const token = process.env.VERCEL_TOKEN;
  const project = process.env.VERCEL_PROJECT_ID || 'prj_bD63HstQIuOMn5cEGDK4RAW7yM2F';
  const team    = process.env.VERCEL_TEAM_ID    || 'envirocare-50d39ae8';
  if (!token) { lines.push('vercel   skipped — set VERCEL_TOKEN secret to enable deploy/cost checks'); return; }
  try {
    const { deps, truncated } = await fetchDeploys24h({ token, project, team });
    // The production lane needs its newest deploy AND a READY one for the runtime
    // check, even if they are older than 24h. A failed production build inside the
    // window used to satisfy the old "any production deploy?" test, so the runtime
    // check skipped the older READY deploy that is actually serving the site
    // (Vercel Agent review on PR #393). Fetch back until a READY one is present.
    let lane = deps;
    if (!pickRuntimeDeploy(deps)) {
      const r = await fetch(`https://api.vercel.com/v6/deployments?projectId=${project}&teamId=${team}&limit=20&target=production`, { headers: { Authorization: `Bearer ${token}` } });
      if (r.ok) lane = mergeDeploys(deps, (await r.json()).deployments ?? []);
    }
    const s = summarizeDeploys(lane);
    const runaway = s.prod24 > DEPLOY_ANOMALY || s.total24 > DEPLOY_ANOMALY_TOTAL;
    lines.push(`vercel   ${s.total24} deploy(s)/24h (production ${s.prod24}, preview ${s.preview24})${truncated ? ' — count truncated' : ''}${runaway ? ' — RUNAWAY' : ''}; latest production=${s.latestProdState}`);
    if (s.prod24 > DEPLOY_ANOMALY) problems.push(`${s.prod24} Vercel production deploys/24h`);
    else if (s.total24 > DEPLOY_ANOMALY_TOTAL) problems.push(`${s.total24} Vercel deploys/24h`);
    if (s.openProdError) {
      lines.push(`vercel   PRODUCTION deploy failed and not yet replaced: ${s.openProdError.url ?? s.openProdError.uid}`);
      problems.push('Vercel production deploy ERROR');
    }
    // Preview failures are a PR's problem, not an outage: report, don't alarm.
    for (const e of s.openPreviewErrors.slice(0, 5)) lines.push(`vercel   preview failing on ${e.branch}: ${e.url}`);
    if (s.supersededErrors24 > 0) lines.push(`vercel   ${s.supersededErrors24} earlier failed build(s) in 24h already replaced by a newer deploy`);

    await runtimeErrorCheck(lines, problems, { token, project, team, deps: lane });
  } catch (e) { lines.push(`vercel   skipped — ${e.message}`); }
}

// ── Vercel RUNTIME errors (function crashes, 5xx, cron-route timeouts) ────────
// The deploy check above only sees BUILD failures; a route that deploys fine
// and then dies at runtime (e.g. site-reviewer hitting the 300s cap) is
// invisible to it. Read the current production deployment's runtime-logs
// stream (best-effort: it is a stream, so read for a bounded window and parse
// whatever arrived) and count error/fatal-level entries from the last 24h.
async function runtimeErrorCheck(lines, problems, { token, project, team, deps }) {
  const prod = pickRuntimeDeploy(deps);
  if (!prod) { lines.push('runtime  skipped — no READY production deploy found'); return; }
  const depId = prod.uid ?? prod.id;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10_000);
  try {
    const u = `https://api.vercel.com/v1/projects/${project}/deployments/${depId}/runtime-logs?teamId=${team}`;
    const r = await fetch(u, { headers: { Authorization: `Bearer ${token}` }, signal: ctrl.signal });
    if (!r.ok) { lines.push(`runtime  skipped — API ${r.status}`); return; }

    // Bounded read: stop at stream end, 2MB, or the 10s abort — keep what we have.
    let raw = '';
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    try {
      while (raw.length < 2_000_000) {
        const { done, value } = await reader.read();
        if (done) break;
        raw += dec.decode(value, { stream: true });
      }
    } catch { /* aborted mid-stream — parse what arrived */ }

    // Body is NDJSON (one log object per line) or a JSON array — accept both.
    let events = [];
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try { events = JSON.parse(trimmed); } catch { /* truncated array — fall through */ }
    }
    if (!events.length) {
      for (const line of trimmed.split('\n')) {
        const t = line.trim();
        if (!t.startsWith('{')) continue;
        try { events.push(JSON.parse(t)); } catch { /* partial trailing line */ }
      }
    }

    const dayAgo = Date.now() - 24 * 3.6e6;
    const byPath = new Map();
    let errors = 0;
    for (const ev of events) {
      const ts = Number(ev.timestampInMs ?? ev.timestamp ?? 0);
      if (ts && ts < dayAgo) continue;
      const isError = ev.level === 'error' || ev.level === 'fatal' || Number(ev.responseStatusCode) >= 500;
      if (!isError) continue;
      errors++;
      const p = ev.requestPath ?? '?';
      byPath.set(p, (byPath.get(p) ?? 0) + 1);
    }
    const top = [...byPath.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([p, n]) => `${p}×${n}`).join(', ');
    lines.push(`runtime  ${errors} error(s)/24h in ${events.length} sampled log entries${top ? ` — top: ${top}` : ''}`);
    if (errors >= RUNTIME_ERROR_ALERT) problems.push(`${errors} Vercel runtime errors/24h${top ? ` (${top})` : ''}`);
  } catch (e) {
    // runtime-logs is a LIVE tail: on a quiet site nothing arrives inside the
    // sample window and the abort fires during fetch — that is "no traffic
    // observed", not a broken check.
    if (e.name === 'AbortError' || /abort/i.test(String(e.message))) {
      lines.push('runtime  idle — live-log tail sent no entries in the 10s sample window (best-effort check)');
    } else {
      lines.push(`runtime  skipped — ${e.message}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

// ── Search Console freshness (Sunday audit 2026-10-04, R7) ────────────────────
// ingest-seo runs daily and exits green even when Google returns no new final
// days, so gsc_daily can go stale with nothing red anywhere. Google's "final"
// data normally lags 2-3 days; past GSC_MAX_LAG_DAYS every organic number in
// the brief and the sweep is old, and the reader must be told.
// 4, not 5 (Sunday audit 2026-10-11, R4): on 10-11 gsc_daily ended 10-06 —
// one ingest day missed — and the watchdog still said ok. The Sunday audit,
// the sweep and the brief's own stale note all use ">4 days"; match them.
const GSC_MAX_LAG_DAYS = 4;
export async function gscFreshnessCheck(lines, problems) {
  if (!supabase) { lines.push('gsc      skipped — no Supabase client'); return; }
  const { data, error } = await supabase.from('gsc_daily').select('date').order('date', { ascending: false }).limit(1);
  if (error) { lines.push(`gsc      CHECK FAILED — ${error.message}`); problems.push('GSC freshness check could not run'); return; }
  const latest = data?.[0]?.date;
  if (!latest) { lines.push('gsc      gsc_daily is EMPTY'); problems.push('no Search Console data'); return; }
  const lagDays = Math.floor((Date.now() - new Date(`${latest}T00:00:00Z`).getTime()) / 86400000);
  if (lagDays > GSC_MAX_LAG_DAYS) {
    lines.push(`gsc      STALE — newest day ${latest} (${lagDays}d old, allowed ${GSC_MAX_LAG_DAYS}). Organic numbers end there.`);
    problems.push(`Search Console data ${lagDays}d old`);
  } else {
    lines.push(`gsc      ok — newest day ${latest} (${lagDays}d)`);
  }
}

// ── seo-snapshot data age (Sunday audit 2026-10-04, R8) ───────────────────────
// seo-snapshot "succeeded" on 09-28 with run_date 2026-09-18 — a green run over
// 10-day-old rankings. A run is only healthy if the data it summarised is recent.
// 17 = biweekly campaign cadence (14) + 3 days grace — the same "frequency + 3
// days" rule the Sunday audit uses. At 8 this fired every other week by
// construction: the 12-08 snapshot correctly summarised the newest runs
// (Birmingham and Huntsville, biweekly, both 11-27) and was still flagged
// "11d old" (watchdog 2026-12-13). A real stall (a paused or failing
// campaign) still trips it within 3 days of a missed biweekly run.
const SNAPSHOT_MAX_DATA_AGE_DAYS = 17;
export async function snapshotFreshnessCheck(lines, problems) {
  if (!supabase) return;
  const { data, error } = await supabase.from('agent_runs').select('output,created_at')
    .eq('agent_name', 'seo-snapshot').order('created_at', { ascending: false }).limit(1);
  if (error || !data?.[0]) return;
  let runDate = null;
  try { runDate = JSON.parse(data[0].output)?.run_date ?? null; } catch { /* non-JSON output */ }
  if (!runDate) return;
  const ageDays = Math.floor((new Date(data[0].created_at).getTime() - new Date(`${String(runDate).slice(0, 10)}T00:00:00Z`).getTime()) / 86400000);
  if (ageDays > SNAPSHOT_MAX_DATA_AGE_DAYS) {
    lines.push(`snapshot STALE DATA — seo-snapshot ran ${String(data[0].created_at).slice(0, 10)} on rankings dated ${runDate} (${ageDays}d old)`);
    problems.push(`seo-snapshot data ${ageDays}d old`);
  }
}

async function run() {
  const { latest, latestHealthy } = await latestPerAgent();
  const lines = [], problems = [];

  for (const e of EXPECTED) {
    const last = latest.get(e.agent);
    const ok = latestHealthy.get(e.agent);
    const okAgeH = ok ? ageH(ok.created_at) : Infinity;
    const attempt = last
      ? `last attempt status="${last.status}" ${Math.round(ageH(last.created_at))}h ago`
      : 'no attempt on record';
    if (!ok || okAgeH > e.maxAgeH) {
      // A recent 'blocked' row is a DELIBERATE pause (quota guard, key gate)
      // that re-logs itself each scheduled run and auto-resumes — report it as
      // paused, not OVERDUE, so a known month-long quota wait doesn't page
      // daily. Older than 14d means the agent stopped even re-logging: overdue.
      const pausedRow = last && String(last.status).toLowerCase() === 'blocked'
        && ageH(last.created_at) < 24 * 14 ? last : null;
      if (pausedRow) {
        const why = pausedRow.output ? `: ${String(pausedRow.output).slice(0, 140)}` : '';
        lines.push(`paused   ${e.agent} — self-blocked ${Math.round(ageH(pausedRow.created_at))}h ago${why} (${e.label})`);
      } else {
        // Heartbeat miss: no SUCCESSFUL run inside schedule + grace. Fires both
        // when the agent stopped running AND when it runs but only ever fails.
        const when = ok ? `${Math.round(okAgeH / 24)}d ago` : 'never';
        lines.push(`OVERDUE  ${e.agent} — last success ${when}, allowed ${e.maxAgeH}h; ${attempt} (${e.label})`);
        problems.push(e.agent);
      }
    } else if (!healthy(last.status) && !inFlight(last)) {
      lines.push(`FAILED   ${e.agent} — status="${last.status}", ${Math.round(ageH(last.created_at))}h ago (last success ${Math.round(okAgeH)}h ago)`);
      problems.push(e.agent);
    } else {
      lines.push(`ok       ${e.agent} — success ${Math.round(okAgeH)}h ago`);
    }
  }
  const expected = new Set(EXPECTED.map(e => e.agent));
  for (const [name, r] of latest) {
    if (expected.has(name)) continue;
    if (name === 'watchdog') continue;   // never self-monitor via the ledger — reading its own last row created a false "watchdog failed" loop
    // Off-roster agents (retired, paused, deleted) are only news when they ran
    // recently. Without this window a weeks-old failed row from a paused agent
    // was re-reported every day (social-poster 09-27, captivated-send 09-10,
    // captivated-audit 09-09 -> 3 of 7 "need attention" items were noise, which
    // trains the reader to ignore the email). Sunday audit 2026-10-04.
    if (ageH(r.created_at) > OFF_ROSTER_WINDOW_H) continue;
    if (!healthy(r.status) && !inFlight(r)) { lines.push(`FAILED   ${name} — status="${r.status}" (not on the roster)`); problems.push(name); }
  }

  await budgetCheck(lines, problems);
  await leadPipelineCheck(lines, problems);
  await fleetDetailCheck(lines, problems);
  await vercelCheck(lines, problems);
  await ga4Check(lines, problems);
  await gscFreshnessCheck(lines, problems);
  await snapshotFreshnessCheck(lines, problems);

  const body = [
    `EnviroCare agent + infra health — ${new Date().toISOString().slice(0,16).replace('T',' ')} UTC`, ``,
    ...lines, ``,
    problems.length ? `${problems.length} item(s) need attention: ${problems.join(', ')}`
                    : `All monitored agents, leads, Vercel, and budget healthy.`, ``,
    `Vercel hard budget cap lives in the Vercel dashboard → Settings → Spend Management.`,
    `This watchdog runs daily; you get this digest every Monday as proof it is alive.`,
  ].join('\n');
  console.log(body);

  let emailed = false;
  if (problems.length) emailed = await sendEmail(`⚠️ EnviroCare: ${problems.length} need attention`, body);
  else if (new Date().getUTCDay() === DIGEST_DAY) emailed = await sendEmail(`✅ EnviroCare: all healthy`, body);

  // The watchdog itself completed successfully — always log 'ok' and carry any
  // found problems in the payload. Logging 'fail' here (merely because OTHER
  // agents have problems) made the next run read its own row and re-flag
  // "watchdog failed" — a self-perpetuating false alarm. A genuine watchdog
  // failure exits non-zero via the catch below, which is the real liveness signal.
  await logAgentRun('watchdog', 'ok', { problems, emailed });
  return { problems, emailed };
}

// Run only when invoked as a script (`node agents/watchdog.mjs`, which is exactly
// how .github/workflows/watchdog.yml calls it) -- behaviour there is unchanged.
// Previously run() fired on IMPORT, so the module could not be loaded to exercise
// one check in isolation: importing it ran the whole watchdog, hit Supabase and
// tried to send mail. This guard is what let ga4Check be tested against two known
// dates before deploying.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch(async e => {
    console.error(`[watchdog] ${e.message}`);
    await sendEmail('⛔ EnviroCare watchdog crashed', `The watchdog could not complete:\n\n${e.message}`).catch(() => {});
    process.exit(1);
  });
}
