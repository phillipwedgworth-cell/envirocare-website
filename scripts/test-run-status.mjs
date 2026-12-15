// npm run test:run-status
// F10 (2026-12-09): content-refresh logged status 'success' while every other
// agent logs 'ok' (agent_runs, 14-day window). A good run is logged 'ok'.
// Fails if an agent logs a good run under another healthy-looking word.
// Failure words ('error', 'fail', 'failed') are out of scope here: the
// watchdog already treats any non-healthy status as a failure.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Healthy synonyms from agents/watchdog.mjs HEALTHY, minus "ok" and "complete"
// (complete is the supabase-client start/finish pattern's end state).
const NOT_OK = new Set(["success", "pass", "passed", "green", "completed", "done"]);
const CALL = /\b(?:logAgentRun|logRunREST|logRun)\(\s*[A-Z_a-z.]+\s*,\s*(['"])([a-z_-]+)\1/g;
const bad = [];
let calls = 0;
for (const f of readdirSync("agents").filter((n) => n.endsWith(".mjs"))) {
  const src = readFileSync(join("agents", f), "utf8");
  for (const m of src.matchAll(CALL)) { calls++; if (NOT_OK.has(m[2])) bad.push(`${f}: status '${m[2]}'`); }
}
// Must-pass: the scan has to actually see calls, or a clean result means nothing.
if (calls < 10) { console.error(`FAIL: only ${calls} logging calls found — the scan is not seeing the agents`); process.exit(1); }
// Defect case, self-check: the pattern must catch the original line.
const original = "await logAgentRun(AGENT, 'success', { changed, report }, `x`);";
if (![...original.matchAll(CALL)].some((m) => NOT_OK.has(m[2]))) { console.error("FAIL: pattern misses the 12-09 defect line"); process.exit(1); }
// Must-pass, self-check: a failure word is not flagged.
if ([..."logRunREST(AGENT_NAME, 'failed', out)".matchAll(CALL)].some((m) => NOT_OK.has(m[2]))) { console.error("FAIL: guard over-reaches onto failure statuses"); process.exit(1); }
if (bad.length) { console.error(`FAIL: non-standard run status\n  ${bad.join("\n  ")}`); process.exit(1); }
console.log(`ok   ${calls} literal-status logging calls in agents/*.mjs, none logs a good run as anything but 'ok'`);
