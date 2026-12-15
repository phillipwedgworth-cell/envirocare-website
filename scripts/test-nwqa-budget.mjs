// npm run test:nwqa-budget
// Guards the neuronwriter-qa output budget. On 2026-11-30 and 2026-12-07 every
// worker call stopped at exactly 4,000 output tokens (agent_costs) and the
// critic escalated all three loops on "[TRUNCATED" — while the worker prompt
// said "under 1,000 words" and the critic allowed pageCount * 55. These checks
// fail on that original code and pass on the fixed code.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "agents/neuronwriter-qa.mjs"), "utf8");
const targets = JSON.parse(readFileSync(join(root, "agents/neuronwriter-targets.json"), "utf8")).targets;
const { wordCap, workerMaxTokens } = await import(pathToFileURL(join(root, "agents/neuronwriter-qa.mjs")).href);

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log(`  ok   ${name}`); };

// Defect cases (each failed on the pre-2026-12-09 file)
t("no hard-coded 4000-token worker ceiling", () =>
  assert.ok(!/max_tokens:\s*4000\b/.test(src), "worker max_tokens is still a fixed 4000"));
t("worker prompt carries no fixed 1,000-word cap", () =>
  assert.ok(!/Under 1,000 words total/.test(src), "worker told 1,000 words while critic allows more"));
t("worker prompt and critic rubric both use wordCap()", () => {
  assert.ok(/Word limit: under \$\{wordCap\(results\.length\)\}/.test(src), "prompt does not state wordCap");
  assert.ok(/Under \$\{wordCap\(pageCount\)\} words/.test(src), "rubric does not use wordCap");
});
t("critic rubric uses the same page count as the worker (errored pages included)", () => {
  assert.ok(/rubric:\s*rubricFor\(results\.length\)/.test(src),
    "critic word cap counts only scored pages while the worker's counts all pages");
  assert.ok(!/rubricFor\(results\.filter\(/.test(src), "critic rubric still filters out errored pages");
});
t(`budget holds the current ${targets.length}-page target list (>= 3 tokens per allowed word)`, () =>
  assert.ok(workerMaxTokens(targets.length) >= wordCap(targets.length) * 3,
    `${workerMaxTokens(targets.length)} tokens for a ${wordCap(targets.length)}-word cap`));
t("37 pages get more than the 4,000 tokens that truncated 11-30 and 12-07", () =>
  assert.ok(workerMaxTokens(37) > 4000 * 3));

// Must-pass cases (stop the fix over-reaching)
t("word cap floor unchanged: 16 pages -> 1,100 words", () => assert.equal(wordCap(16), 1100));
t("word cap per page unchanged: 37 pages -> 2,035 words", () => assert.equal(wordCap(37), 2035));
t("token ceiling never exceeds 16,000", () => assert.equal(workerMaxTokens(10_000), 16000));
t("token ceiling grows with page count", () => assert.ok(workerMaxTokens(40) > workerMaxTokens(20)));

console.log(`\n${pass}/10 passed`);
