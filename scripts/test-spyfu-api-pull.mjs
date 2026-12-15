// Guard for agents/spyfu-api-pull.mjs — no network, no Supabase. Covers the
// spend guard, the row mapping, the gap rules and the one cross-agent hazard
// (competitor rows must never be read as ours by keyword-opportunity).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { run, toRows, computeGaps, isOpportunityKeyword, moneyTermTable, COMPETITORS, CPM_USD, RUN_MAX_ROWS, MONTH_ROW_BUDGET, PER_DOMAIN_MAX_ROWS } from "../agents/spyfu-api-pull.mjs";

const SECRET = "S3CRETKEYVALUE99", ID = "11111111-2222-3333-4444-555555555555";
const env = { SPYFU_API_ID: ID, SPYFU_SECRET_KEY: SECRET };
const NOW = new Date("2026-12-21T11:00:00Z");

// Budget arithmetic: a full month of weekly runs at the cap stays inside the $40 credit.
assert.ok((MONTH_ROW_BUDGET / 1000) * CPM_USD <= 40, "month budget fits the $40 credit");
assert.ok(RUN_MAX_ROWS <= MONTH_ROW_BUDGET / 5, "five weekly runs at the cap fit the month budget");
assert.ok(PER_DOMAIN_MAX_ROWS * (COMPETITORS.length + 1) >= RUN_MAX_ROWS, "run cap, not the per-domain cap, is the binding limit");

// Row mapping.
const mapped = toRows([
  { keyword: " Pest  Control Huntsville AL ", rank: 46, rankChange: -17, topRankedUrl: "https://www.envirocarellc.com/huntsville", searchVolume: 1000, keywordDifficulty: 31, broadCostPerClick: 9.02, seoClicks: 4.4 },
  { keyword: "pest control huntsville al", rank: 85, topRankedUrl: "https://www.envirocarellc.com/huntsville-exterminator", searchVolume: 1000 },
  { keyword: "", rank: 1 },
  { keyword: "orphan", rank: null, searchVolume: null },
], { exportKind: "organic_keywords", exportDate: "2026-12-21" });
assert.equal(mapped.length, 2, "normalised, de-duplicated, blank keyword dropped");
const h = mapped.find((r) => r.keyword === "pest control huntsville al");
assert.deepEqual([h.rank, h.rank_change, h.ranking_url, h.est_clicks, h.source_file], [46, -17, "https://www.envirocarellc.com/huntsville", 4, "spyfu-api"], "duplicate keeps the better rank and its URL");
assert.equal(mapped.find((r) => r.keyword === "orphan").rank, null, "missing rank is null, never 0");

// Opportunity filter: in-area service terms only; nothing we do not sell.
assert.ok(isOpportunityKeyword("termite inspection for home purchase near me"));
assert.ok(isOpportunityKeyword("pest control madison al"));
assert.ok(!isOpportunityKeyword("pest control murfreesboro tn"), "out of state");
assert.ok(!isOpportunityKeyword("pest control mobile al"), "out of area");
assert.ok(!isOpportunityKeyword("heat treatment for bed bugs"), "bed bug is not offered (AGENTS.md §3)");
assert.ok(!isOpportunityKeyword("fun things to do in huntsville al"), "no service word");

// Gaps: they are on page 1–2 and we are absent or 10+ places behind.
const ours = toRows([{ keyword: "pest control huntsville al", rank: 46 }, { keyword: "pest control madison al", rank: 5 }], { exportKind: "organic_keywords", exportDate: "2026-12-21" });
const theirs = toRows([
  { keyword: "pest control huntsville al", rank: 2, searchVolume: 1000, topRankedUrl: "https://x.test/" },
  { keyword: "pest control madison al", rank: 1, searchVolume: 44 },
  { keyword: "termite control huntsville al", rank: 1, searchVolume: 44 },
  { keyword: "flea control near me", rank: 35, searchVolume: 440 },
  { keyword: "bug facts", rank: 3, searchVolume: 630 },
], { exportKind: "competitor:x.test", exportDate: "2026-12-21" });
const gaps = computeGaps(ours, theirs);
assert.deepEqual(gaps.map((g) => g.keyword), ["pest control huntsville al", "termite control huntsville al"], "far behind or absent only; their rank ≤ 20; service terms only; volume order");
assert.equal(gaps[1].our_rank, null);
assert.equal(moneyTermTable({ "a.test": ours, "x.test": theirs }).find((m) => m.term === "pest control huntsville al").ranks["x.test"], 2);

// run(): fake SpyFu + fake Supabase.
const page = (n, total) => ({ ok: true, status: 200, text: async () => JSON.stringify({ resultCount: n, totalMatchingResults: total, results: Array.from({ length: n }, (_, i) => ({ keyword: `pest control city${i} al`, rank: (i % 40) + 1, searchVolume: 100 - (i % 100), topRankedUrl: "https://e.test/p" })) }) });
const usage = (rows) => ({ ok: true, status: 200, text: async () => JSON.stringify({ rowsReturned: rows, requestCount: 3, finalCost: 0 }) });
const makeDb = () => { const upserts = [], logs = []; return { upserts, logs, supabase: { from: (t) => ({ upsert: async (rows, opt) => { upserts.push({ t, n: rows.length, kind: rows[0].export_kind, opt }); return { error: null }; } }) }, logAgentRun: async (a, s, o) => logs.push({ a, s, o }) }; };
const silence = async (fn) => { const real = console.log; const out = []; console.log = (s) => out.push(String(s)); try { return [await fn(), out.join("\n")]; } finally { console.log = real; } };

// Normal run.
{
  const db = makeDb(); const urls = [];
  const [s, printed] = await silence(() => run({ argv: [], env, db, now: NOW, fetchImpl: async (u) => { urls.push(u); return u.includes("/usage/month/") ? usage(1200) : page(300, 300); } }));
  assert.equal(s.status, "ok");
  assert.ok(urls[0].includes("/usage/month/2026-12"), "usage is read BEFORE any billed call");
  assert.equal(s.rows_billed, 300 * (COMPETITORS.length + 1));
  assert.equal(s.est_cost_usd, Number(((s.rows_billed / 1000) * CPM_USD).toFixed(2)));
  assert.equal(db.upserts[0].kind, "organic_keywords", "our rows use the kind keyword-opportunity already reads");
  assert.ok(db.upserts.slice(1).every((u) => u.kind.startsWith("competitor:")), "competitor rows are labelled as competitor");
  assert.ok(db.upserts.every((u) => u.t === "spyfu_keywords" && u.opt.onConflict === "keyword,export_kind,export_date"));
  assert.equal(db.logs.at(-1).s, "ok");
  assert.ok(!printed.includes(SECRET) && !printed.includes(ID) && !urls.some((u) => u.includes(SECRET)), "no credential printed or put in a URL");
}
// Month budget reached → nothing billed, nothing written.
{
  const db = makeDb(); let billed = 0;
  const [s] = await silence(() => run({ argv: [], env, db, now: NOW, fetchImpl: async (u) => { if (u.includes("/usage/month/")) return usage(MONTH_ROW_BUDGET - 10); billed++; return page(5, 5); } }));
  assert.equal(s.status, "skipped"); assert.equal(billed, 0); assert.equal(db.upserts.length, 0);
}
// Usage unreadable → fail closed.
{
  const db = makeDb(); let billed = 0;
  const [s] = await silence(() => run({ argv: [], env, db, now: NOW, fetchImpl: async (u) => { if (u.includes("/usage/month/")) return { ok: false, status: 500, text: async () => `boom ${SECRET}` }; billed++; return page(5, 5); } }));
  assert.equal(s.status, "skipped"); assert.equal(billed, 0);
  assert.ok(!JSON.stringify(s).includes(SECRET), "error text is redacted");
}
// Run cap holds; dry run writes nothing; paging stops at the cap.
{
  const db = makeDb();
  const [s] = await silence(() => run({ argv: ["--dry-run", "--max-rows", "250"], env, db, now: NOW, fetchImpl: async (u) => (u.includes("/usage/month/") ? usage(0) : page(Number(new URL(u).searchParams.get("pageSize")), 5000)) }));
  assert.equal(s.rows_billed, 250, "never bills past --max-rows");
  assert.equal(db.upserts.length, 0, "dry run writes nothing");
  assert.ok(s.domains.some((d) => d.skipped), "domains past the cap are reported as skipped, not silently dropped");
  assert.ok(s.domains[0].truncated, "a capped list says it is truncated");
}
// Our own list empty → fail, never 'ok'. One competitor erroring → partial.
{
  const db = makeDb();
  const [s] = await silence(() => run({ argv: [], env, db, now: NOW, fetchImpl: async (u) => (u.includes("/usage/month/") ? usage(0) : u.includes("query=envirocarellc.com") ? page(0, 0) : page(10, 10)) }));
  assert.equal(s.status, "fail", "an empty result for our own domain is a failure, not a clean run");
  const db2 = makeDb();
  const [p] = await silence(() => run({ argv: [], env, db: db2, now: NOW, fetchImpl: async (u) => (u.includes("/usage/month/") ? usage(0) : u.includes("query=lewispest.net") ? { ok: false, status: 500, text: async () => "x" } : page(10, 10)) }));
  assert.equal(p.status, "partial");
}

// A later page failing must still count the pages already billed, and the
// partial list must not be loaded (review finding on PR #410).
{
  const db = makeDb();
  const [s] = await silence(() => run({ argv: [], env, db, now: NOW, fetchImpl: async (u) => {
    if (u.includes("/usage/month/")) return usage(0);
    const q = new URL(u).searchParams;
    if (q.get("query") === "scoutpestcontrol.com") return q.get("startingRow") === "1" ? page(1000, 1600) : { ok: false, status: 500, text: async () => "x" };
    return page(10, 10);
  } }));
  const scout = s.domains.find((d) => d.domain === "scoutpestcontrol.com");
  assert.equal(scout.fetched_before_error, 1000);
  assert.equal(s.rows_billed, 1000 + 10 * COMPETITORS.length, "rows from the page that succeeded are counted toward the caps");
  assert.equal(s.status, "partial");
  assert.ok(!db.upserts.some((u) => u.kind === "competitor:scoutpestcontrol.com"), "a list cut short by an error is not loaded");
}

// Hardened transport is used for every call; a missing credential spends nothing.
{
  const db = makeDb(); const opts = []; const urls = [];
  await silence(() => run({ argv: ["--dry-run", "--max-rows", "20"], env, db, now: NOW, fetchImpl: async (u, o) => { urls.push(u); opts.push(o); return u.includes("/usage/month/") ? usage(0) : page(20, 20); } }));
  assert.ok(opts.length >= 2 && opts.every((o) => o.redirect === "error" && o.signal instanceof AbortSignal), "every SpyFu call refuses redirects and has a timeout");
  assert.ok(urls.every((u) => !/api_key/i.test(u)) && opts.every((o) => /^Basic /.test(o.headers.Authorization)), "Basic auth on every call, never api_key");
  let called = 0;
  const [s] = await silence(() => run({ argv: [], env: { SPYFU_SECRET_KEY: SECRET }, db: makeDb(), now: NOW, fetchImpl: async () => { called++; return page(5, 5); } }));
  assert.equal(s.status, "skipped"); assert.equal(called, 0, "secret without the API ID makes no request");
}

// Cross-agent hazard: keyword-opportunity must filter to OUR export kinds.
const ko = readFileSync(new URL("../agents/keyword-opportunity.mjs", import.meta.url), "utf8");
assert.match(ko, /\.in\("export_kind",\s*\["organic_keywords",\s*"tracked_keywords"\]\)/, "keyword-opportunity reads only our own SpyFu rows");

console.log("✓ spyfu-api-pull: usage read first; budget and cap hold; fails closed; competitor rows labelled and never read as ours; empty own list fails");
