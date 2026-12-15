// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: agents/seo-snapshot.mjs
// Commit: fix(seo-snapshot): stop logging under the seo-monitor identity
// Push: main
// ─────────────────────────────────────
// agents/seo-snapshot.mjs
// Deterministic Local Falcon -> Supabase ranking snapshot + weekly digest.
// NO LLM (runs fine while Anthropic is capped). Pulls EXISTING campaign
// reports (getCampaignReport = 0 scan credits) and upserts per-keyword
// ARP/ATRP/SoLV into seo_metrics, then writes a plain-English digest.
//
// API: GET https://api.localfalcon.com/v1/campaigns/{key}/report?api_key=...
//   -> data.run_data.run (ISO date) + data.run_data.by_keyword[] {keyword,arp,atrp,solv}
//
// Routing: SEO digest is INTERNAL (Phillip only) -> DIGEST_TO.

import { createClient } from "@supabase/supabase-js";
import { runStartedAt } from "./lib/run-log.mjs";
import {
  LOCAL_FALCON_CAMPAIGNS,
  localFalconBaseline,
  localFalconGridLabel,
  localFalconNumber,
  localFalconRunIdentity,
} from "./lib/local-falcon-campaigns.mjs";

const AGENT_NAME = "seo-snapshot";
const LF_API = "https://api.localfalcon.com/v1";

// campaign_key -> location label (1 location per campaign; "Hoover"/"Pelham" etc. are keywords)
//
// GRID GEOMETRY IS READ FROM THE API, NOT ASSERTED HERE (2026-07-24).
// The previous version hardcoded the v3 campaigns as 9x9 @ 20mi. Live API says
// Birmingham and Alabaster are 9x9 @ 20mi, Huntsville is 7x7 @ 7mi, and Lake
// Martin is 7x7 @ 10mi. Hardcoding geometry meant a grid edit in Local Falcon
// silently desynced the code.
//
// WHY THIS MATTERS: a wider/denser grid adds outer points a single office can
// never rank in, so SoLV falls for reasons unrelated to ranking. Birmingham
// read 53.86% on v2 (5x5/15mi) and 2.71% on v3 (9x9/20mi) with no real change.
// NEVER compare SoLV across different `baseline` values.
const CAMPAIGNS = LOCAL_FALCON_CAMPAIGNS;

// Retired — paused, never fetched. Kept so a stale key is recognizable.
// Re-paused 2026-07-24 after an accidental resume.
const RETIRED_CAMPAIGNS = {
  "1822923e68f74d1": "Huntsville v2 (paused)",
  "b6d42c9c19856f2": "Birmingham v2 (paused)",
  "7d2a6df072df6f8": "Lake Martin v2 (paused)",
};
// NOTE: campaign 853ebf2af21a1b1 ("Offices — Weekly Maps + AI", 7x7 @ 4mi)
// runs weekly and is NOT tracked here. Its AI legs report `saiv`, not `solv`,
// so ingesting it into seo_metrics would write junk zeros. Phillip decides:
// pause it (it burns credits weekly) or we add a saiv-aware reader.

// Campaign list metadata (grid_size, radius, status per key). 0 scan credits.
// Defensive on response shape and key field; a failure here degrades to
// baseline "?x?-?mi" with a loud warning rather than killing the snapshot.
async function lfCampaignMeta() {
  const lfKey = process.env.LOCAL_FALCON_API_KEY;
  if (!lfKey) throw new Error("LOCAL_FALCON_API_KEY not set");
  const u = new URL(`${LF_API}/campaigns`);
  u.searchParams.set("api_key", lfKey);
  // NO fieldmask. Verified against the live API 2026-08-05: passing
  // fieldmask=report_key,name,status,grid_size,radius,keywords returns
  // success:true with an EMPTY data.reports array, while the same call without
  // it returns all 9 campaigns. That silent empty is why every row written on
  // 2026-08-05 landed with baseline "?x?-?mi" and grid null — and why the
  // "refuse to write frozen numbers" status guard below never fired (no meta
  // means no status to check). The full payload is small; do not re-add it.
  const r = await fetch(u);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.success) throw new Error(`LF campaigns list: HTTP ${r.status}${j.message ? ` ${j.message}` : ""}`);
  const out = {};
  for (const c of j.data?.reports ?? j.reports ?? j.data?.campaigns ?? []) {
    const k = c.report_key ?? c.campaign_key ?? c.key;
    if (k) out[k] = c;
  }
  return out;
}

function supa() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_KEY;
  if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_KEY not set");
  return createClient(url, key, { auth: { persistSession: false } });
}

async function lfCampaign(key) {
  const lfKey = process.env.LOCAL_FALCON_API_KEY;
  if (!lfKey) throw new Error("LOCAL_FALCON_API_KEY not set");
  const u = new URL(`${LF_API}/campaigns/${key}/report`);
  u.searchParams.set("api_key", lfKey);
  const r = await fetch(u);
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.success) throw new Error(`LF campaign ${key}: HTTP ${r.status}${j.message ? ` ${j.message}` : ""}`);
  return j.data;
}

// localFalconNumber, not Number(): Number(null) === 0 turned missing keyword
// data into a stored "0% SoLV". Missing stays null; a measured 0 stays 0.
const n2 = (v) => { const x = localFalconNumber(v); return x === null ? null : Math.round(x * 100) / 100; };
const pct = (v) => (v == null ? "—" : `${Math.round(v)}%`);
const mdY = (iso) => { const p = String(iso || "").split("-").map(Number); return p[0] ? `${p[1]}/${p[2]}/${p[0]}` : String(iso || "latest"); };

export function buildDigest(runDate, perLocation, findingsCount) {
  const dates = perLocation.map((l) => String(l.run_date ?? "").slice(0, 10)).filter(Boolean).sort();
  const span = dates.length && dates[0] !== dates[dates.length - 1]
    ? ` (Local Falcon runs from ${mdY(dates[0])} to ${mdY(dates[dates.length - 1])}; each market shows its own run date)`
    : "";
  const lines = [`Snapshot ${mdY(runDate)}${span}:`, ""];
  for (const loc of perLocation) {
    const kws = loc.keywords;
    const total = kws.length;
    const visible = kws.filter((k) => (k.solv ?? 0) > 0).length;
    const notVisible = kws.filter((k) => k.solv === 0).length;
    const sorted = [...kws].sort((a, b) => (b.solv ?? 0) - (a.solv ?? 0));
    const top = sorted[0];
    const bottom = sorted[sorted.length - 1];
    if (loc.pending) { lines.push(`${loc.location} — pending: ${loc.pending}`); continue; }
    if (loc.skipped) { lines.push(`${loc.location} — not read: ${loc.skipped}`); continue; }
    const measured = kws.filter((k) => k.solv !== null).length;
    let line = `${loc.location} (run ${mdY(String(loc.run_date ?? "").slice(0, 10))}) — ${pct(loc.agg_solv)} avg SoLV, ${visible}/${measured} measured keywords visible${measured < total ? `, ${total - measured} not reported` : ""}.`;
    if (top && (top.solv ?? 0) > 0) line += ` Top: ${top.keyword} ${pct(top.solv)}.`;
    if (notVisible > 0) line += ` ${notVisible} not visible.`;
    else if (bottom && bottom !== top) line += ` Weakest: ${bottom.keyword} ${pct(bottom.solv)}.`;
    lines.push(line);
  }
  lines.push("");
  lines.push(`${findingsCount} new finding${findingsCount === 1 ? "" : "s"} this week.`);
  return lines.join("\n");
}

// opts.email=false skips the Resend send (used for local verification runs)
export async function run({ email = true } = {}) {
  const sb = supa();
  const captured_at = new Date().toISOString();
  const allRows = [];
  const perLocation = [];
  let runDate = null;

  // Live geometry + status per campaign. Degrade loudly, not silently.
  let meta = {};
  try {
    meta = await lfCampaignMeta();
  } catch (e) {
    console.warn(`[${AGENT_NAME}] campaign meta unavailable (${e.message}) — baselines will read "?x?-?mi"`);
  }

  for (const c of CAMPAIGNS) {
    const m = meta[c.key];
    // Skip-if-not-scheduled guard: a paused campaign serves frozen numbers —
    // the exact failure that produced the false 6/30 digests. Never write them.
    if (m && m.status && m.status !== "scheduled") {
      console.warn(`[${AGENT_NAME}] SKIP ${c.location}: campaign ${c.key} status="${m.status}" (not scheduled) — refusing to write frozen numbers`);
      perLocation.push({ location: c.location, campaign_key: c.key, skipped: `status=${m.status}`, keywords: [] });
      continue;
    }
    const baseline = localFalconBaseline(m, c.key);
    const grid = localFalconGridLabel(m?.grid_size) ?? `${c.gridSize}x${c.gridSize}`;
    let data;
    try {
      data = await lfCampaign(c.key);
    } catch (error) {
      console.warn(`[${AGENT_NAME}] SKIP ${c.location}: ${error.message}`);
      perLocation.push({ location: c.location, campaign_key: c.key, skipped: error.message, keywords: [] });
      continue;
    }
    const rd = data.run_data || {};
    const date = rd.run || null;
    // Label rows by the profile this RUN measured, not by today's config. On
    // 2026-09-28 the 09-18 run of 4ee47a23 (Alabaster profile) was upserted
    // here as location "Birmingham" because the key had been re-pointed.
    const identity = localFalconRunIdentity(c.key, date, rd.place_id ?? data.place_id ?? null);
    // Newest run across campaigns, not the first campaign's. Campaigns run on
    // different schedules; labelling the whole digest with the first one's date
    // made a Dec 8 snapshot read "Nov 27" while other markets had newer runs.
    if (date && (!runDate || String(date) > String(runDate))) runDate = date;
    const kws = Array.isArray(rd.by_keyword) ? rd.by_keyword : [];
    const rows = kws
      .filter((k) => k && k.keyword && date)
      .map((k) => ({
        location: identity.location,
        keyword: k.keyword,
        campaign_key: c.key,
        baseline,
        grid,
        arp: n2(k.arp),
        atrp: n2(k.atrp),
        solv: n2(k.solv),
        run_date: date,
        source: "local_falcon",
        captured_at,
      }));
    allRows.push(...rows);
    if (!identity.inSeries) {
      // Rows above keep their true label (e.g. Alabaster); the digest must not
      // present them as this market. No reading yet ≠ 0%.
      perLocation.push({ location: c.location, campaign_key: c.key, run_date: date, keywords: [],
        pending: `latest run ${identity.runDate ?? "never"} on ${c.key} measured ${identity.location}${c.seriesStart ? `; ${c.location} series starts ${c.seriesStart}` : ""}` });
      continue;
    }
    perLocation.push({
      location: c.location,
      campaign_key: c.key,
      baseline,
      grid,
      radius_mi: m?.radius ?? c.radiusMiles,
      run_date: date,
      agg_solv: n2(data.solv),
      keywords: rows.map((r) => ({ keyword: r.keyword, arp: r.arp, solv: r.solv })),
    });
  }

  // Upsert metrics. The onConflict list must name the live unique index
  // exactly: seo_metrics_campaign_keyword_date_platform_key is on
  // (campaign_key, keyword, run_date, platform) NULLS NOT DISTINCT. Omitting
  // platform made every run die with "no unique or exclusion constraint
  // matching the ON CONFLICT specification" — verified in Actions run
  // 32784859638 on 2026-08-24.
  let rowsWritten = 0;
  if (allRows.length) {
    const { error } = await sb.from("seo_metrics").upsert(allRows, { onConflict: "campaign_key,keyword,run_date,platform" });
    if (error) throw new Error(`seo_metrics upsert: ${error.message}`);
    rowsWritten = allRows.length;
  }

  // findings count — newest run (last 7 days)
  let findingsCount = 0;
  try {
    const since = new Date(Date.now() - 7 * 86400000).toISOString();
    const { count } = await sb.from("agent_findings").select("id", { count: "exact", head: true }).gte("run_date", since);
    findingsCount = count ?? 0;
  } catch { /* table optional */ }

  const summary = buildDigest(runDate, perLocation, findingsCount);

  // archive the digest
  try {
    await sb.from("seo_digests").insert({ run_date: runDate, summary_text: summary, rows_json: perLocation });
  } catch (e) { console.warn(`[${AGENT_NAME}] seo_digests insert failed: ${e.message}`); }

  // email — INTERNAL (Phillip only); sender stays onboarding@resend.dev until domain verified
  let emailed = false;
  if (email && process.env.RESEND_API_KEY && process.env.DIGEST_TO) {
    try {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from = process.env.DIGEST_FROM || "EnviroCare SEO <onboarding@resend.dev>";
      const to = process.env.DIGEST_TO.split(",").map((s) => s.trim()).filter(Boolean);
      await resend.emails.send({ from, to, subject: `EnviroCare weekly SEO — ${mdY(runDate)}`, text: summary });
      emailed = true;
    } catch (e) { console.warn(`[${AGENT_NAME}] digest email failed: ${e.message}`); }
  }

  // log the run
  try {
    // A-5 (12-09): this direct insert left summary, started_at and ended_at
    // null on every row. Same helpers as lib/run-log.mjs.
    const output = JSON.stringify({ run_date: runDate, rows_written: rowsWritten, findings: findingsCount, emailed });
    await sb.from("agent_runs").insert({
      agent_name: AGENT_NAME,
      agent: AGENT_NAME,
      status: "ok",
      output,
      summary: { line: `run_date ${runDate}: ${rowsWritten} rows written, ${findingsCount} findings, emailed=${emailed}` },
      started_at: runStartedAt(),
      ended_at: new Date().toISOString(),
    });
  } catch (e) { console.warn(`[${AGENT_NAME}] agent_runs log failed: ${e.message}`); }

  console.log(`[${AGENT_NAME}] snapshot ${runDate}: ${rowsWritten} rows, ${findingsCount} findings, emailed=${emailed}`);
  return { run_date: runDate, rows_written: rowsWritten, findings: findingsCount, emailed, summary, locations: perLocation };
}
