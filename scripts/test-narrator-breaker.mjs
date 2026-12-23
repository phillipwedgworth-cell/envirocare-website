// F11 (2026-12-23): the Narrator FILL breaker. Cases from the real agent_runs rows.
import { breakerDecision, importedCount } from "../agents/lib/narrator-breaker.mjs";
let bad = 0;
const t = (name, got, want) => { const ok = got === want; if (!ok) bad++; console.log(`${ok ? "  ok  " : "  FAIL"} ${name} (got ${got}, want ${want})`); };
const fill = (n) => ({ summary: { line: `fill: 44 editors checked, ${n} imported, 4 held by critic, 1 below floor`, derived: true } });
const score = { summary: { line: "score: 353 queries checked, best 99%", derived: true } };
t("three zero-import FILL runs trip", breakerDecision([fill(0), fill(0), fill(0)]).skip, true);
t("score rows between them are ignored, still trips", breakerDecision([fill(0), score, fill(0), score, fill(0)]).skip, true);
t("one import in the last three does not trip", breakerDecision([fill(0), fill(2), fill(0)]).skip, false);
t("12-16 rows (2 and 3 imported) do not trip", breakerDecision([fill(2), fill(3), fill(2)]).skip, false);
t("fewer than three readable FILL rows does not trip", breakerDecision([fill(0), fill(0), score]).skip, false);
t("manual override always runs", breakerDecision([fill(0), fill(0), fill(0)], { override: true }).skip, false);
t("null/crash summaries are not counted as zero", breakerDecision([{ summary: null }, { summary: "mode=fill: fetch failed" }, fill(0), fill(0)]).skip, false);
t("110 editors checked is not read as 110 imported", importedCount({ line: "fill: 110 editors checked, 0 imported" }), 0);
t("string-encoded jsonb summary is read", importedCount('{"line":"fill: 5 editors checked, 3 imported"}'), 3);
t("the breaker's own skip row counts as zero", importedCount({ line: "fill: skipped, 0 imported, 0 model calls -- last 3 FILL runs imported 0 drafts" }), 0);
if (bad) { console.error(`\n${bad} failing`); process.exit(1); }
console.log("\nnarrator breaker: all cases correct");
