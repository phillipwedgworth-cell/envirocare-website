// Guard for agents/spyfu-api-pull.mjs — no network, no Supabase. Covers the
// spend guard, the row mapping, the gap rules and the one cross-agent hazard
// (competitor rows must never be read as ours by keyword-opportunity).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { run, toRows, computeGaps, isOpportunityKeyword, moneyTermTable, multiUrlKeywords, monthRowsUsed, fetchDomain, COMPETITORS, CPM_USD, RUN_MAX_ROWS, MONTH_ROW_BUDGET, PER_DOMAIN_MAX_ROWS } from "../agents/spyfu-api-pull.mjs";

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
const rowsFor = (n, offset = 0) => Array.from({ length: n }, (_, i) => ({ keyword: `pest control city${i + offset} al`, rank: (i % 40) + 1, searchVolume: 100 - (i % 100), topRankedUrl: "https://e.test/p" }));
const json = (obj) => ({ ok: true, status: 200, text: async () => JSON.stringify(obj) });
const page = (n, total) => json({ resultCount: n, totalMatchingResults: total, results: rowsFor(n) });
const usage = (rows) => json({ rowsReturned: rows, requestCount: 3, finalCost: 0 });
const isUsage = (u) => u.includes("/usage/month/");
const q = (u, k) => new URL(u).searchParams.get(k);
const makeDb = ({ registry = { status: "active" }, registryError = null, upsertFailFor = null } = {}) => {
  const upserts = [], logs = [];
  const supabase = { from: (t) => t === "agent_registry"
    ? { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: registry, error: registryError }) }) }) }
    : { upsert: async (rows, opt) => { if (upsertFailFor && rows[0].export_kind === upsertFailFor) return { error: { message: "boom" } }; upserts.push({ t, n: rows.length, kind: rows[0].export_kind, opt }); return { error: null }; } } };
  return { upserts, logs, supabase, logAgentRun: async (a, s, o) => logs.push({ a, s, o }) };
};
const silence = async (fn) => { const real = console.log; const out = []; console.log = (s) => out.push(String(s)); try { return [await fn(), out.join("\n")]; } finally { console.log = real; } };
const go = (over = {}) => silence(() => run({ argv: [], env, db: makeDb(), now: NOW, ...over }));

// Normal run.
{
  const db = makeDb(); const urls = []; const opts = [];
  const [s, printed] = await go({ db, fetchImpl: async (u, o) => { urls.push(u); opts.push(o); return isUsage(u) ? usage(1200) : page(300, 300); } });
  assert.equal(s.status, "ok");
  assert.ok(isUsage(urls[0]) && urls[0].includes("2026-12"), "usage is read BEFORE any billed call");
  assert.equal(s.rows_billed, 300 * (COMPETITORS.length + 1));
  assert.equal(s.est_cost_usd, Number(((s.rows_billed / 1000) * CPM_USD).toFixed(2)));
  assert.equal(db.upserts[0].kind, "organic_keywords", "our rows use the kind keyword-opportunity already reads");
  assert.ok(db.upserts.slice(1).every((u) => u.kind.startsWith("competitor:")), "competitor rows are labelled as competitor");
  assert.ok(db.upserts.every((u) => u.t === "spyfu_keywords" && u.opt.onConflict === "keyword,export_kind,export_date"));
  assert.equal(db.logs.at(-1).s, "ok");
  assert.ok(s.domains.every((d) => d.coverage === "complete"));
  assert.ok(opts.every((o) => o.redirect === "error" && o.signal instanceof AbortSignal && /^Basic /.test(o.headers.Authorization)), "hardened transport on every call");
  assert.ok(!printed.includes(SECRET) && !printed.includes(ID) && urls.every((u) => !u.includes(SECRET) && !/api_key/i.test(u)), "no credential printed or put in a URL");
}

// The switch fails CLOSED: anything but an 'active' registry row spends nothing — dry run included.
for (const [label, dbOver, argv, want] of [
  ["not registered", { registry: null }, [], "skipped"],
  ["paused", { registry: { status: "paused" } }, [], "blocked"],
  ["registry unreadable", { registryError: { message: "x" } }, [], "skipped"],
  ["paused, dry run", { registry: { status: "paused" } }, ["--dry-run"], "blocked"],
]) {
  let called = 0;
  const [s] = await go({ argv, db: makeDb(dbOver), fetchImpl: async () => { called++; return page(5, 5); } });
  // A deliberate pause logs "blocked" (the watchdog shows it as paused, not OVERDUE); a fault stays "skipped".
  assert.equal(s.status, want, label); assert.equal(called, 0, `${label}: no SpyFu request at all`);
}

// Usage must be a real non-negative integer. null/""/false coerce to 0 and would open the guard.
for (const bad of [null, "", false, "1200", -5, 12.5, undefined, {}]) {
  let billed = 0;
  const [s] = await go({ fetchImpl: async (u) => { if (isUsage(u)) return json({ rowsReturned: bad }); billed++; return page(5, 5); } });
  assert.equal(s.status, "skipped", `usage rowsReturned=${JSON.stringify(bad)} must not open the guard`); assert.equal(billed, 0);
}
await assert.rejects(() => monthRowsUsed({ id: ID, secret: SECRET }, async () => json({ rowsReturned: null })), /usage_rowsReturned_invalid/);

// Month budget reached → nothing billed, nothing written. Usage unreadable → fail closed, nothing leaks.
{
  const db = makeDb(); let billed = 0;
  const [s] = await go({ db, fetchImpl: async (u) => { if (isUsage(u)) return usage(MONTH_ROW_BUDGET - 10); billed++; return page(5, 5); } });
  assert.equal(s.status, "blocked", "the month budget is a deliberate pause"); assert.equal(billed, 0); assert.equal(db.upserts.length, 0);
  const [e] = await go({ fetchImpl: async (u) => { if (isUsage(u)) return { ok: false, status: 500, text: async () => `boom ${SECRET}` }; billed++; return page(5, 5); } });
  assert.equal(e.status, "skipped"); assert.equal(billed, 0);
  assert.ok(!JSON.stringify(e).includes(SECRET) && !JSON.stringify(e).includes("boom"), "no server body in the report");
}

// Fair shares under a tight cap: ours first, the rest split equally; nobody is silently dropped.
{
  const db = makeDb();
  const [s] = await go({ argv: ["--dry-run", "--max-rows", "2300"], db, fetchImpl: async (u) => (isUsage(u) ? usage(0) : page(Number(q(u, "pageSize")), 5000)) });
  assert.equal(s.rows_billed, 2300, "bills exactly to --max-rows, never past it");
  assert.equal(db.upserts.length, 0, "dry run writes no rows");
  assert.equal(db.logs.length, 0, "dry run writes no agent_runs row");
  const comp = s.domains.slice(1);
  assert.ok(comp.every((d) => d.coverage === "truncated" && d.fetched === 50), "each competitor gets an equal share (300 left / 6)");
  assert.equal(s.status, "partial", "truncated coverage is never reported as ok");
  assert.ok(s.gaps.not_computed, "no gaps are claimed when our own list is truncated");
}
// Run cap exhausted by our own list → competitors are reported skipped and the run is partial.
{
  const [s] = await go({ argv: ["--max-rows", "250"], fetchImpl: async (u) => (isUsage(u) ? usage(0) : page(Number(q(u, "pageSize")), 5000)) });
  assert.equal(s.rows_billed, 250);
  assert.ok(s.domains.slice(1).every((d) => d.coverage === "skipped"));
  assert.equal(s.status, "partial");
}

// Our own list failing spends nothing on competitors and is a FAIL.
for (const ownReply of [() => page(0, 0), () => ({ ok: false, status: 500, text: async () => "x" }), () => json({ results: rowsFor(5) /* no total */ })]) {
  let competitorCalls = 0;
  const [s] = await go({ fetchImpl: async (u) => { if (isUsage(u)) return usage(0); if (q(u, "query") === "envirocarellc.com") return ownReply(); competitorCalls++; return page(10, 10); } });
  assert.equal(s.status, "fail"); assert.equal(competitorCalls, 0, "no competitor spend without our own baseline");
}
// Our own rows failing to SAVE is a fail too, not a partial.
{
  const db = makeDb({ upsertFailFor: "organic_keywords" }); let competitorCalls = 0;
  const [s] = await go({ db, fetchImpl: async (u) => { if (isUsage(u)) return usage(0); if (q(u, "query") !== "envirocarellc.com") competitorCalls++; return page(10, 10); } });
  assert.equal(s.status, "fail"); assert.equal(competitorCalls, 0);
  assert.ok(!JSON.stringify(s).includes("boom"), "database error text is not echoed");
}

// A later page failing with an HTTP error: earlier pages are counted, the partial list is not loaded, the run continues.
{
  const db = makeDb();
  const [s] = await go({ db, fetchImpl: async (u) => {
    if (isUsage(u)) return usage(0);
    if (q(u, "query") === "scoutpestcontrol.com") return q(u, "startingRow") === "1" ? page(1000, 1600) : { ok: false, status: 500, text: async () => "x" };
    return page(10, 10);
  } });
  const scout = s.domains.find((d) => d.domain === "scoutpestcontrol.com");
  assert.deepEqual([scout.coverage, scout.error, scout.fetched_before_error], ["failed", "http_500", 1000]);
  assert.equal(s.rows_billed, 1000 + 10 * COMPETITORS.length, "rows from the page that succeeded are counted");
  assert.equal(s.rows_uncertain, 0, "an HTTP error is a definite refusal, not uncertain billing");
  assert.equal(s.status, "partial");
  assert.ok(!db.upserts.some((u) => u.kind === "competitor:scoutpestcontrol.com"), "a list cut short by an error is not loaded");
  assert.ok(s.domains.at(-1).coverage === "complete", "later competitors still run after a definite refusal");
}
// Uncertain billing (timeout / unreadable / wrong shape): the requested rows are counted as billed and the run STOPS.
for (const [label, reply] of [
  ["timeout", () => { const e = new Error("t"); e.name = "TimeoutError"; throw e; }],
  ["malformed JSON", () => ({ ok: true, status: 200, text: async () => "{not json" })],
  ["no results array", () => json({ totalMatchingResults: 10 })],
  ["missing total", () => json({ results: rowsFor(10) })],
  ["page larger than requested", () => json({ totalMatchingResults: 9999, results: rowsFor(1500) })],
]) {
  let after = 0, sawSecond = false;
  const [s] = await go({ fetchImpl: async (u) => {
    if (isUsage(u)) return usage(0);
    const d = q(u, "query");
    if (d === "envirocarellc.com") return page(10, 10);
    if (d === COMPETITORS[0].domain) return page(10, 10);
    if (d === COMPETITORS[1].domain) { sawSecond = true; return reply(); }
    after++; return page(10, 10);
  } });
  assert.ok(sawSecond, label);
  assert.equal(after, 0, `${label}: no further spend once billing is uncertain`);
  assert.ok(s.rows_uncertain > 0 && s.rows_counted === s.rows_billed + s.rows_uncertain, `${label}: the unknown request is counted toward the caps`);
  assert.equal(s.status, "partial");
  assert.ok(s.domains.slice(-4).every((d) => d.coverage === "skipped"), `${label}: remaining domains are reported skipped`);
}
// fetchDomain never treats a missing total as "0 keywords".
{
  const r = await fetchDomain("x.test", 2000, { id: ID, secret: SECRET }, async () => json({ results: rowsFor(1000) }));
  assert.equal(r.error, "unexpected_shape"); assert.equal(r.uncertainRows, 1000); assert.equal(r.results.length, 0);
}

// URL splits on our own keywords are reported from the raw rows (the table keeps one URL per keyword).
{
  const split = multiUrlKeywords([
    { keyword: "termite control huntsville al", searchVolume: 44, rank: 31, topRankedUrl: "https://e.test/huntsville-termite-control" },
    { keyword: "termite control huntsville al", searchVolume: 44, rank: 49, topRankedUrl: "https://e.test/huntsville" },
    { keyword: "pest control calera al", searchVolume: 28, rank: 4, topRankedUrl: "https://e.test/calera" },
  ]);
  assert.equal(split.length, 1); assert.equal(split[0].urls.length, 2);
}

// A missing credential spends nothing.
{
  let called = 0;
  const [s] = await go({ env: { SPYFU_SECRET_KEY: SECRET }, fetchImpl: async () => { called++; return page(5, 5); } });
  assert.equal(s.status, "skipped"); assert.equal(called, 0, "secret without the API ID makes no request");
}

// Cross-agent hazard: keyword-opportunity must filter to OUR export kinds.
const ko = readFileSync(new URL("../agents/keyword-opportunity.mjs", import.meta.url), "utf8");
assert.match(ko, /\.in\("export_kind",\s*\["organic_keywords",\s*"tracked_keywords"\]\)/, "keyword-opportunity reads only our own SpyFu rows");

console.log("✓ spyfu-api-pull: switch fails closed; usage strictly validated and read first; caps hold and are shared fairly; uncertain billing stops the run; truncated/skipped is never ok; own-list failure spends nothing; competitor rows never read as ours");
