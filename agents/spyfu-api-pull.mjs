/**
 * spyfu-api-pull — weekly SpyFu pull: our keywords + each tracked competitor's.
 *
 *   node agents/spyfu-api-pull.mjs [--dry-run] [--max-rows N]
 *
 * Why (2026-12-15): SpyFu was read by hand (web app, CSV exports, GPT pulls),
 * so nothing watched competitors between sessions. That morning's manual read
 * found two Huntsville competitors nobody had measured — one ranking #2 for
 * "pest control huntsville al" while we sat at #46. This puts the same read on
 * a schedule.
 *
 * What it pulls — ONE endpoint, getSeoKeywords, for every domain:
 *   - envirocarellc.com        → spyfu_keywords, export_kind "organic_keywords"
 *     (same kind the CSV loader writes, so keyword-opportunity picks up the
 *     ranking URL with no change)
 *   - each competitor          → spyfu_keywords, export_kind "competitor:<domain>"
 * The gap ("they rank, we don't") is computed HERE from those lists rather than
 * bought from the Kombat endpoint: getSeoKeywords bills $0.50 per 1,000 rows,
 * Kombat $1.00, and Kombat returns no ranks or URLs. (CPMs read off the account's
 * API Usage page 2026-12-15 after the spyfu-api-check run.)
 *
 * Spend guard — the account has a $40/month API credit:
 *   - Fails CLOSED on its switch: runs only when agent_registry.status is
 *     'active' for this agent. Registering it (sql/0011) leaves it 'paused'.
 *   - PER_DOMAIN_MAX_ROWS and RUN_MAX_ROWS cap a single run; competitors share
 *     the run cap equally.
 *   - Before spending, the month's rows-so-far is read from SpyFu's own usage
 *     endpoint and strictly validated. If this run could push the month past
 *     MONTH_ROW_BUDGET, or the usage read fails or is malformed, the run is
 *     SKIPPED: an agent that cannot see its spend must not spend.
 *   - A request whose outcome is unknown (timeout, unreadable reply) is counted
 *     as if billed and ends the run.
 *   Limits of this guard: it counts ROWS at this endpoint's rate. Other SpyFu
 *   API use on the account (other endpoints, other tools) is counted in rows
 *   but may be priced differently, so this is not a dollar guarantee. The
 *   dollar backstop is the "max monthly API spend" limit on the SpyFu account.
 *
 * Deterministic, no LLM. Read-only on SpyFu. Upserts on
 * (keyword, export_kind, export_date), so a re-run the same day is safe.
 */
import { pathToFileURL } from "node:url";
import { buildRequest, safeText, spyfuGet, SEO_KEYWORDS_URL, OUR_DOMAIN } from "./spyfu-api-check.mjs";

export const AGENT_NAME = "spyfu-api-pull";
export const USAGE_URL = "https://api.spyfu.com/apis/accounts_api/v2/usage/month";
export const CPM_USD = 0.5;              // getSeoKeywords, per 1,000 rows
export const PAGE_SIZE = 1000;
export const PER_DOMAIN_MAX_ROWS = 2000;
export const RUN_MAX_ROWS = 10000;       // $5.00 at most per run
export const MONTH_ROW_BUDGET = 50000;   // $25.00 of the $40 credit; the rest is headroom for manual pulls

// Websites confirmed 2026-12-15 (SpyFu web app + directory listings). Internal
// data only — competitor names never go in customer-facing copy (AGENTS.md §2).
export const COMPETITORS = [
  { domain: "myapluspest.com", market: "huntsville" },
  { domain: "scoutpestcontrol.com", market: "huntsville" },
  { domain: "goprimepest.com", market: "huntsville" },
  { domain: "alabamatermite.com", market: "birmingham" },
  { domain: "peskiespestcontrol.com", market: "birmingham" },
  { domain: "lewispest.net", market: "birmingham" },
];

// Head terms reported every run, so a rank change is visible without a query.
export const MONEY_TERMS = [
  "pest control huntsville al", "pest control madison al", "termite control huntsville al", "exterminator huntsville al",
  "pest control birmingham al", "termite control birmingham al", "pest control hoover al", "pest control alabaster al",
  "pest control auburn al", "pest control athens al", "pest control decatur al", "pest control alexander city",
];

// A gap keyword must look like something a customer in our area would search.
// Out-of-area cities are excluded by requiring a service word AND rejecting
// other-state/other-metro names seen in the Dec 15 manual read.
const SERVICE = /pest control|exterminator|termite|mosquito|flea|tick|ant |ants|roach|rodent|mice|rat |rats|spider|wasp|hornet|inspection|bond/;
const OUT_OF_AREA = /\b(tn|fl|ms|ga|sc|nc|tennessee|florida|mississippi|georgia|carolina|nashville|knoxville|chattanooga|murfreesboro|greenville|mobile|montgomery|tuscaloosa|gulf shores|daphne|foley|fairhope|florence|gadsden|dothan|panama city|pensacola)\b/;
// Not sold (AGENTS.md §3): never surface these as opportunities.
const NOT_OFFERED = /bed ?bug|wildlife|squirrel|raccoon|bat |bats|crawl ?space|heat treatment/;
export const isOpportunityKeyword = (k) => SERVICE.test(`${k} `) && !OUT_OF_AREA.test(k) && !NOT_OFFERED.test(`${k} `);

const norm = (s) => String(s ?? "").toLowerCase().replace(/\s+/g, " ").trim();
const int = (v) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Math.round(Number(v)) : null);
const dec = (v) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : null);

// SpyFu result rows → spyfu_keywords rows. A keyword can rank with several
// URLs; the table is unique on keyword, so keep the best rank (as spyfu-load does).
export function toRows(results, { exportKind, exportDate }) {
  const seen = new Map();
  for (const r of results ?? []) {
    const keyword = norm(r.keyword);
    if (!keyword) continue;
    const row = {
      keyword, rank: int(r.rank), rank_change: int(r.rankChange), ranking_url: r.topRankedUrl || null,
      search_volume: int(r.searchVolume), keyword_difficulty: int(r.keywordDifficulty), cpc: dec(r.broadCostPerClick),
      est_clicks: int(r.seoClicks), export_kind: exportKind, export_date: exportDate, source_file: "spyfu-api",
    };
    const prev = seen.get(keyword);
    if (!prev || (row.rank !== null && (prev.rank === null || row.rank < prev.rank))) seen.set(keyword, row);
  }
  return [...seen.values()];
}

// Keywords a competitor holds on page one or two that we rank worse for, or not at all.
export function computeGaps(ourRows, theirRows, { limit = 15 } = {}) {
  const ours = new Map(ourRows.map((r) => [r.keyword, r]));
  return theirRows
    .filter((t) => t.rank !== null && t.rank <= 20 && isOpportunityKeyword(t.keyword))
    .map((t) => ({ keyword: t.keyword, volume: t.search_volume, their_rank: t.rank, their_url: t.ranking_url, our_rank: ours.get(t.keyword)?.rank ?? null }))
    .filter((g) => g.our_rank === null || g.our_rank > g.their_rank + 10)
    .sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0))
    .slice(0, limit);
}

export function moneyTermTable(byDomain) {
  return MONEY_TERMS.map((term) => {
    const ranks = {};
    for (const [domain, rows] of Object.entries(byDomain)) ranks[domain] = rows.find((r) => r.keyword === term)?.rank ?? null;
    return { term, ranks };
  });
}

// One SpyFu GET through the shared, hardened client (Basic auth, redirects
// refused, timeout). On failure it throws a short CODE — never a server body.
async function getJson(url, headers, fetchImpl) {
  const got = await spyfuGet(url, headers, fetchImpl);
  if (!got.ok) throw new Error(got.failure);
  return got.body;
}

const isCount = (v) => typeof v === "number" && Number.isInteger(v) && v >= 0;

// Failures after which we cannot know whether SpyFu billed the request: it may
// have been served and the reply lost or unreadable. An HTTP error status is a
// definite refusal and is not in this list.
export const UNCERTAIN_FAILURES = new Set(["timeout", "network_or_redirect", "invalid_json", "unexpected_shape"]);

// Month-to-date rows from SpyFu's own counter. Strict: Number(null) and
// Number("") are 0, which would read as "nothing spent" and open the guard, so
// only a real non-negative integer is accepted.
export async function monthRowsUsed(creds, fetchImpl, now = new Date()) {
  const month = now.toISOString().slice(0, 7);
  const { url, headers } = buildRequest(`${USAGE_URL}/${month}`, {}, creds);
  const body = await getJson(url, headers, fetchImpl);
  if (!isCount(body?.rowsReturned)) throw new Error("usage_rowsReturned_invalid");
  return { month, rows: body.rowsReturned };
}

// Pages through one domain's keyword list, most-clicked first, up to `cap` rows.
// Never throws. `results` are rows SpyFu certainly returned (billed).
// `uncertainRows` is the size of a request whose outcome is unknown — the caller
// counts it toward the caps as if billed and stops the run.
export async function fetchDomain(domain, cap, creds, fetchImpl) {
  const results = [];
  let total = null, error = null, uncertainRows = 0;
  for (let start = 1; results.length < cap; start += PAGE_SIZE) {
    const size = Math.min(PAGE_SIZE, cap - results.length);
    try {
      const { url, headers } = buildRequest(SEO_KEYWORDS_URL,
        { query: domain, searchType: "MostValuable", sortBy: "SeoClicks", sortOrder: "Descending", pageSize: size, startingRow: start, countryCode: "US" }, creds);
      const body = await getJson(url, headers, fetchImpl);
      // Validate before trusting: a missing total must not read as "0 keywords",
      // and a page larger than requested means the request was not honoured.
      if (!Array.isArray(body.results) || !isCount(body.totalMatchingResults) || body.results.length > size) throw new Error("unexpected_shape");
      total = body.totalMatchingResults;
      results.push(...body.results);
      if (body.results.length < size || results.length >= total) break;
    } catch (e) {
      error = safeText(e?.message, creds, 40);
      if (UNCERTAIN_FAILURES.has(error)) uncertainRows = size;
      break;
    }
  }
  return { domain, results, total, truncated: total !== null && results.length < total, error, uncertainRows };
}

// Our keywords that rank with more than one of our URLs — the table keeps only
// the best URL per keyword, so this is the one place the split is visible.
export function multiUrlKeywords(results, { limit = 15 } = {}) {
  const by = new Map();
  for (const r of results ?? []) {
    const k = norm(r.keyword); if (!k || !r.topRankedUrl) continue;
    const e = by.get(k) ?? { keyword: k, volume: int(r.searchVolume), urls: [] };
    if (!e.urls.some((u) => u.url === r.topRankedUrl)) e.urls.push({ url: r.topRankedUrl, rank: int(r.rank) });
    by.set(k, e);
  }
  return [...by.values()].filter((e) => e.urls.length > 1 && isOpportunityKeyword(e.keyword))
    .sort((a, b) => (b.volume ?? 0) - (a.volume ?? 0)).slice(0, limit);
}

// This job spends money, so its switch fails CLOSED: it runs only when
// agent_registry says status = 'active' for it. (The shared gate in
// lib/agent-gate.mjs fails open by design, for agents that cost nothing; it is
// deliberately not changed here.)
async function registryStatus(supabase) {
  if (!supabase) return { active: false, reason: "Supabase env not set — cannot read agent_registry" };
  const { data, error } = await supabase.from("agent_registry").select("status").eq("agent_name", AGENT_NAME).maybeSingle();
  if (error) return { active: false, reason: "agent_registry could not be read" };
  if (!data) return { active: false, reason: "not registered — run agents/sql/0011 and set status to 'active' to enable" };
  // A row that says anything but 'active' is a deliberate switch-off, not a fault.
  return data.status === "active" ? { active: true } : { active: false, paused: true, reason: `agent_registry.status is '${data.status}'` };
}

export async function run({ argv = process.argv.slice(2), env = process.env, fetchImpl = fetch, db = null, now = new Date() } = {}) {
  const dryRun = argv.includes("--dry-run");
  const mIdx = argv.indexOf("--max-rows");
  const runCap = Math.min(RUN_MAX_ROWS, mIdx >= 0 ? Math.max(1, Number(argv[mIdx + 1]) || RUN_MAX_ROWS) : RUN_MAX_ROWS);
  const creds = { id: env.SPYFU_API_ID, secret: env.SPYFU_SECRET_KEY };
  const exportDate = now.toISOString().slice(0, 10);
  const summary = { agent: AGENT_NAME, export_date: exportDate, dry_run: dryRun, run_cap_rows: runCap, domains: [], rows_billed: 0, rows_uncertain: 0 };

  let supabase = db?.supabase ?? null, logAgentRun = db?.logAgentRun ?? (async () => {});
  if (!db) ({ supabase, logAgentRun } = await import("./lib/supabase.mjs"));
  // A dry run still costs money, so it writes no rows but is still logged and still gated.
  const finish = async (status, reason) => {
    summary.status = status; if (reason) summary.reason = reason;
    summary.rows_counted = summary.rows_billed + summary.rows_uncertain;
    summary.est_cost_usd = Number(((summary.rows_counted / 1000) * CPM_USD).toFixed(2));
    console.log(JSON.stringify(summary, null, 2));
    if (!dryRun) await logAgentRun(AGENT_NAME, status, summary);
    return summary;
  };

  const gate = await registryStatus(supabase);
  // 2026-12-24: a deliberate pause logged "skipped", which the watchdog reads
  // as a missed heartbeat, so the Dec 23 health email paged OVERDUE for an agent
  // that was switched off on purpose (agent_registry row created paused Dec 15).
  // "blocked" is the watchdog's word for a deliberate pause. A registry that
  // cannot be read, or no row at all, stays "skipped": that is not a choice.
  if (!gate.active) return finish(gate.paused ? "blocked" : "skipped", `not activated: ${gate.reason}`);

  // Spend guard. Fail closed.
  let usage;
  try { usage = await monthRowsUsed(creds, fetchImpl, now); }
  catch (e) { return finish("skipped", `could not read SpyFu usage (${safeText(e?.message, creds, 40)}) — not spending blind`); }
  summary.month_rows_before = usage.rows;
  // The month budget is also a deliberate pause that lifts itself next month.
  if (usage.rows + runCap > MONTH_ROW_BUDGET) return finish("blocked", `month budget: ${usage.rows} rows used + ${runCap} cap > ${MONTH_ROW_BUDGET}`);

  const byDomain = {};
  const counted = () => summary.rows_billed + summary.rows_uncertain;
  let aborted = null;

  const pull = async (domain, kind, cap) => {
    const got = await fetchDomain(domain, cap, creds, fetchImpl);
    summary.rows_billed += got.results.length;       // returned ⇒ billed, even if a later page failed
    summary.rows_uncertain += got.uncertainRows;     // outcome unknown ⇒ counted as if billed
    if (got.error) {
      // A list cut short by an error is not loaded: a partial list would read as the full one.
      summary.domains.push({ domain, coverage: "failed", error: got.error, fetched_before_error: got.results.length });
      if (got.uncertainRows) aborted = `billing uncertain after ${got.error} on ${domain}`;
      return null;
    }
    const rows = toRows(got.results, { exportKind: kind, exportDate });
    const entry = { domain, coverage: got.truncated ? "truncated" : "complete", fetched: got.results.length, total_on_spyfu: got.total, keywords: rows.length, top10: rows.filter((r) => r.rank !== null && r.rank <= 10).length };
    // An empty list for a domain SpyFu knows is a failure, not "no keywords".
    if (!rows.length) { entry.coverage = "failed"; entry.error = "empty_list"; summary.domains.push(entry); return null; }
    if (!dryRun) {
      for (let i = 0; i < rows.length; i += 500) {
        const { error } = await supabase.from("spyfu_keywords").upsert(rows.slice(i, i + 500), { onConflict: "keyword,export_kind,export_date" });
        if (error) { entry.coverage = "failed"; entry.error = "upsert_failed"; entry.loaded = i; summary.domains.push(entry); return null; }
      }
      entry.loaded = rows.length;
    }
    summary.domains.push(entry);
    return { rows, raw: got.results, truncated: got.truncated };
  };

  // Ours first. Without a good baseline there is nothing to compare competitors
  // against, so a failure here spends nothing further.
  const ours = await pull(OUR_DOMAIN, "organic_keywords", Math.min(PER_DOMAIN_MAX_ROWS, runCap));
  if (!ours) {
    for (const c of COMPETITORS) summary.domains.push({ domain: c.domain, coverage: "skipped", reason: "our own list failed" });
    return finish("fail", "our own keyword list could not be pulled or saved");
  }
  byDomain[OUR_DOMAIN] = ours.rows;

  // Competitors share what is left equally, so a fixed order cannot starve the last ones.
  for (let i = 0; i < COMPETITORS.length; i++) {
    const c = COMPETITORS[i];
    if (aborted) { summary.domains.push({ domain: c.domain, coverage: "skipped", reason: aborted }); continue; }
    const share = Math.min(PER_DOMAIN_MAX_ROWS, Math.floor((runCap - counted()) / (COMPETITORS.length - i)));
    if (share < 1) { summary.domains.push({ domain: c.domain, coverage: "skipped", reason: "run cap reached" }); continue; }
    const got = await pull(c.domain, `competitor:${c.domain}`, share);
    if (got) byDomain[c.domain] = Object.assign(got.rows, { truncated: got.truncated });
  }

  summary.money_terms = moneyTermTable(byDomain);
  summary.our_keywords_on_several_urls = multiUrlKeywords(ours.raw);
  // "They rank, we don't" is only sound against our COMPLETE list.
  summary.gaps = ours.truncated
    ? { not_computed: "our own list was truncated, so absence from it proves nothing" }
    : Object.fromEntries(COMPETITORS.filter((c) => byDomain[c.domain]).map((c) => [c.domain, { coverage: byDomain[c.domain].truncated ? "their top keywords only" : "complete", keywords: computeGaps(ours.rows, byDomain[c.domain]) }]));
  summary.notes = "SpyFu ranks are one location on SpyFu's crawl date; opportunity filtering is a keyword heuristic. Treat gaps and URL splits as leads to confirm in Search Console, not findings.";
  const incomplete = summary.domains.some((d) => d.coverage !== "complete");
  return finish(incomplete ? "partial" : "ok", aborted ?? undefined);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dry = process.argv.includes("--dry-run");
  run().then((s) => {
    // Exit 0 on skipped/partial so the schedule is not marked broken, but make it visible in the run.
    if (s.status !== "ok") console.log(`::warning title=${AGENT_NAME}::status ${s.status}${s.reason ? ` — ${s.reason}` : ""}`);
    if (s.status === "fail") process.exit(1);
  }).catch(async (e) => {
    const msg = safeText(e?.message, { id: process.env.SPYFU_API_ID, secret: process.env.SPYFU_SECRET_KEY });
    console.error(`[${AGENT_NAME}] FATAL ${msg}`);
    if (!dry) { try { const { logAgentRun } = await import("./lib/supabase.mjs"); await logAgentRun(AGENT_NAME, "fail", { error: msg }); } catch {} }
    process.exit(1);
  });
}
