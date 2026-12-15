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
 *   - PER_DOMAIN_MAX_ROWS and RUN_MAX_ROWS cap a single run.
 *   - Before spending, the month's rows-so-far is read from SpyFu's own usage
 *     endpoint. If this run could push the month past MONTH_ROW_BUDGET the run
 *     is SKIPPED. If the usage read fails the run is SKIPPED too — fail closed:
 *     an agent that cannot see its spend must not spend.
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

export async function monthRowsUsed(creds, fetchImpl, now = new Date()) {
  const month = now.toISOString().slice(0, 7);
  const { url, headers } = buildRequest(`${USAGE_URL}/${month}`, {}, creds);
  const body = await getJson(url, headers, fetchImpl);
  const rows = Number(body?.rowsReturned);
  if (!Number.isFinite(rows)) throw new Error("usage response has no rowsReturned");
  return { month, rows, requests: Number(body.requestCount) || 0, finalCost: Number(body.finalCost) || 0 };
}

// Pages through one domain's keyword list, most-clicked first, up to `cap` rows.
// Never throws: SpyFu bills every page that returned, so a later page failing
// must not hide the rows already paid for. The caller counts `results.length`
// toward the spend caps whether or not `error` is set.
export async function fetchDomain(domain, cap, creds, fetchImpl) {
  const results = [];
  let total = null, error = null;
  for (let start = 1; results.length < cap; start += PAGE_SIZE) {
    const size = Math.min(PAGE_SIZE, cap - results.length);
    try {
      const { url, headers } = buildRequest(SEO_KEYWORDS_URL,
        { query: domain, searchType: "MostValuable", sortBy: "SeoClicks", sortOrder: "Descending", pageSize: size, startingRow: start, countryCode: "US" }, creds);
      const body = await getJson(url, headers, fetchImpl);
      total = Number(body.totalMatchingResults) || 0;
      if (!Array.isArray(body.results)) throw new Error("unexpected_shape");
      const page = body.results;
      results.push(...page);
      if (page.length < size || results.length >= total) break;
    } catch (e) { error = safeText(e?.message, creds); break; }
  }
  return { domain, results, total, truncated: total !== null && results.length < total, error };
}

export async function run({ argv = process.argv.slice(2), env = process.env, fetchImpl = fetch, db = null, now = new Date() } = {}) {
  const dryRun = argv.includes("--dry-run");
  const mIdx = argv.indexOf("--max-rows");
  const runCap = Math.min(RUN_MAX_ROWS, mIdx >= 0 ? Math.max(1, Number(argv[mIdx + 1]) || RUN_MAX_ROWS) : RUN_MAX_ROWS);
  const creds = { id: env.SPYFU_API_ID, secret: env.SPYFU_SECRET_KEY };
  const exportDate = now.toISOString().slice(0, 10);
  const summary = { agent: AGENT_NAME, export_date: exportDate, dry_run: dryRun, run_cap_rows: runCap, domains: [], rows_billed: 0 };

  let supabase = db?.supabase ?? null, logAgentRun = db?.logAgentRun ?? (async () => {});
  if (!db && !dryRun) {
    const { gateOrSkip } = await import("./lib/agent-gate.mjs");
    const gate = await gateOrSkip(AGENT_NAME);
    if (!gate.allowed) return gate.result;
    ({ supabase, logAgentRun } = await import("./lib/supabase.mjs"));
    if (!supabase) throw new Error("Supabase env not set (SUPABASE_URL + service key)");
  }

  // Spend guard. Fail closed.
  let usage;
  try { usage = await monthRowsUsed(creds, fetchImpl, now); }
  catch (e) {
    summary.status = "skipped"; summary.reason = `could not read SpyFu usage (${safeText(e?.message, creds)}) — not spending blind`;
    console.log(JSON.stringify(summary, null, 2)); await logAgentRun(AGENT_NAME, "skipped", summary); return summary;
  }
  summary.month_rows_before = usage.rows;
  if (usage.rows + runCap > MONTH_ROW_BUDGET) {
    summary.status = "skipped"; summary.reason = `month budget: ${usage.rows} rows used + ${runCap} cap > ${MONTH_ROW_BUDGET}`;
    console.log(JSON.stringify(summary, null, 2)); await logAgentRun(AGENT_NAME, "skipped", summary); return summary;
  }

  const byDomain = {};
  const targets = [{ domain: OUR_DOMAIN, kind: "organic_keywords" }, ...COMPETITORS.map((c) => ({ domain: c.domain, kind: `competitor:${c.domain}` }))];
  for (const t of targets) {
    const left = runCap - summary.rows_billed;
    if (left <= 0) { summary.domains.push({ domain: t.domain, skipped: "run cap reached" }); continue; }
    try {
      const got = await fetchDomain(t.domain, Math.min(PER_DOMAIN_MAX_ROWS, left), creds, fetchImpl);
      summary.rows_billed += got.results.length;   // billed even if a later page failed
      if (got.error) {
        // A list cut short by an error is not loaded: a partial list would read as the full one.
        summary.domains.push({ domain: t.domain, error: got.error, fetched_before_error: got.results.length });
        continue;
      }
      const rows = toRows(got.results, { exportKind: t.kind, exportDate });
      byDomain[t.domain] = rows;
      const entry = { domain: t.domain, fetched: got.results.length, total_on_spyfu: got.total, truncated: got.truncated, keywords: rows.length, top10: rows.filter((r) => r.rank !== null && r.rank <= 10).length };
      // An empty list for a domain SpyFu knows is a failure, not "no keywords".
      if (!rows.length) entry.warning = "0 rows — check the domain or the API before trusting this";
      if (!dryRun && rows.length) {
        for (let i = 0; i < rows.length; i += 500) {
          const { error } = await supabase.from("spyfu_keywords").upsert(rows.slice(i, i + 500), { onConflict: "keyword,export_kind,export_date" });
          if (error) throw new Error(`spyfu_keywords upsert: ${error.message}`);
        }
        entry.loaded = rows.length;
      }
      summary.domains.push(entry);
    } catch (e) {
      summary.domains.push({ domain: t.domain, error: safeText(e?.message, creds) });
    }
  }

  const ours = byDomain[OUR_DOMAIN] ?? [];
  summary.est_cost_usd = Number(((summary.rows_billed / 1000) * CPM_USD).toFixed(2));
  summary.money_terms = moneyTermTable(byDomain);
  summary.gaps = Object.fromEntries(COMPETITORS.filter((c) => byDomain[c.domain]?.length).map((c) => [c.domain, computeGaps(ours, byDomain[c.domain])]));
  const errors = summary.domains.filter((d) => d.error || d.warning).length;
  summary.status = !ours.length ? "fail" : errors ? "partial" : "ok";
  console.log(JSON.stringify(summary, null, 2));
  await logAgentRun(AGENT_NAME, summary.status, summary);
  return summary;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().then((s) => { if (s.status === "fail") process.exit(1); })
    .catch(async (e) => {
      const msg = safeText(e?.message, { id: process.env.SPYFU_API_ID, secret: process.env.SPYFU_SECRET_KEY });
      console.error(`[${AGENT_NAME}] FATAL ${msg}`);
      try { const { logAgentRun } = await import("./lib/supabase.mjs"); await logAgentRun(AGENT_NAME, "fail", { error: msg }); } catch {}
      process.exit(1);
    });
}
