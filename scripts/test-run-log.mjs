// npm run test:run-log
// A-5 (2026-12-09): every agent_runs row must carry a summary and a real
// started_at. Before this change 16 of 20 recently-run agents had a null
// summary on every row and started_at == ended_at on every row (agent_runs).
// Defect cases fail on the old run-log.mjs; must-pass cases keep the change
// from overwriting a summary an agent wrote itself.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
process.env.SUPABASE_SERVICE_KEY = "test-key-not-real";
process.env.SUPABASE_URL = "https://example.invalid";

const posted = [];
globalThis.fetch = async (url, init) => {
  posted.push({ url: String(url), body: JSON.parse(init.body) });
  return { ok: true, status: 201, text: async () => "" };
};

const runLog = await import(pathToFileURL(join(root, "agents/lib/run-log.mjs")).href);
let pass = 0;
const t = async (name, fn) => { await fn(); pass++; console.log(`  ok   ${name}`); };
const lastRow = () => posted.at(-1).body[0];

// ── defect cases ─────────────────────────────────────────────────────────────
await t("logRunREST with no summary writes a non-null summary", async () => {
  await runLog.logRunREST("unit-agent", "ok", "# Report\n\n3 pages changed");
  assert.ok(lastRow().summary, "summary is null");
  assert.equal(lastRow().summary.line, "Report");
  assert.equal(lastRow().summary.derived, true);
});
await t("logRunREST summary from an object output", async () => {
  await runLog.logRunREST("unit-agent", "ok", { changed: 2 });
  assert.match(lastRow().summary.line, /"changed":2/);
});
await t("empty output still gets a status line, not null", async () => {
  await runLog.logRunREST("unit-agent", "error", "");
  assert.equal(lastRow().summary.line, "status=error; no output");
});
await t("started_at is earlier than ended_at for a CLI process", async () => {
  await new Promise((r) => setTimeout(r, 20));
  await runLog.logRunREST("unit-agent", "ok", "x");
  assert.ok(new Date(lastRow().started_at) < new Date(lastRow().ended_at), "duration is 0");
});
await t("lib/supabase.mjs logAgentRun uses both helpers", async () => {
  const src = readFileSync(join(root, "agents/lib/supabase.mjs"), "utf8");
  assert.match(src, /summary: summary \?\? defaultSummary\(status, output\)/);
  assert.match(src, /started_at: runStartedAt\(\)/);
});
await t("seo-snapshot's direct insert writes summary and started_at", async () => {
  const src = readFileSync(join(root, "agents/seo-snapshot.mjs"), "utf8");
  const block = src.slice(src.indexOf('sb.from("agent_runs").insert'), src.indexOf('sb.from("agent_runs").insert') + 500);
  assert.match(block, /summary:/);
  assert.match(block, /started_at: runStartedAt\(\)/);
});

// ── must-pass cases ──────────────────────────────────────────────────────────
await t("an agent's own summary is kept untouched", async () => {
  const own = { critic_history: [{ loop: 1, verdict: "FAIL" }] };
  await runLog.logRunREST("unit-agent", "escalated", "out", own);
  assert.deepEqual(lastRow().summary, own);
});
await t("a string summary is kept untouched", async () => {
  await runLog.logRunREST("unit-agent", "ok", "out", "2 page(s) changed");
  assert.equal(lastRow().summary, "2 page(s) changed");
});
await t("warm instance (uptime > 6h) falls back to now", async () => {
  const now = Date.parse("2026-12-09T12:00:00Z");
  assert.equal(runLog.runStartedAt(now, 7 * 3600), "2026-12-09T12:00:00.000Z");
});
await t("normal uptime is subtracted", async () => {
  const now = Date.parse("2026-12-09T12:00:00Z");
  assert.equal(runLog.runStartedAt(now, 90), "2026-12-09T11:58:30.000Z");
});
await t("summary line is capped at 200 chars", async () => {
  assert.equal(runLog.defaultSummary("ok", "a".repeat(500)).line.length, 200);
});
await t("markdown table and bullet prefixes are stripped", async () => {
  assert.equal(runLog.defaultSummary("ok", "\n| Page | Score |\n").line, "Page | Score");
  assert.equal(runLog.defaultSummary("ok", "- 21 overdue leads").line, "21 overdue leads");
});

console.log(`\n${pass}/12 passed`);
