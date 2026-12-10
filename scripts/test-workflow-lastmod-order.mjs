/**
 * scripts/test-workflow-lastmod-order.mjs
 * -----------------------------------------------------------------------
 * Guard: any workflow that runs the FULL guard suite (`npm test`) on
 * uncommitted page content must regenerate data/route-lastmod.json first.
 *
 * Why: test:lastmod check B regenerates the per-route map and fails when it
 * differs from the file on disk. content-refresh.yml ran `npm test` on the
 * refreshed (still uncommitted) copy and only regenerated the map AFTER the
 * commit, so every run that changed a page failed test:lastmod and opened as
 * "[GUARDS FAILING]" (2026-12-09, run 48192518225, PR #382).
 *
 * Exit 0 = OK, exit 1 = a workflow runs `npm test` before regenerating.
 * `--self-test` checks the rule against the pre-fix step text.
 */
import { readFileSync, readdirSync } from 'node:fs';

const NPM_TEST = /\bnpm test\b/;
const REGEN = /node scripts\/gen-route-lastmod\.mjs/;

/** Returns the 1-based line of the first `npm test` not preceded by a regen, or 0. */
export function firstUnguardedTest(yml) {
  const lines = yml.split('\n');
  let regenSeen = false;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].replace(/#.*$/, '');
    if (REGEN.test(l)) regenSeen = true;
    if (NPM_TEST.test(l) && !regenSeen) return i + 1;
  }
  return 0;
}

if (process.argv.includes('--self-test')) {
  const before = `        run: |\n          set -o pipefail\n          if (npm run build && npm test) 2>&1 | tee guard-output.txt; then\n      - name: Branch, commit, PR\n          node scripts/gen-route-lastmod.mjs && git add data/route-lastmod.json\n`;
  const after = `        run: |\n          set -o pipefail\n          node scripts/gen-route-lastmod.mjs || echo warn\n          if (npm run build && npm test) 2>&1 | tee guard-output.txt; then\n`;
  const comment = `        # npm test runs below\n          node scripts/gen-route-lastmod.mjs\n          npm test\n`;
  const bad = [firstUnguardedTest(before) === 3, firstUnguardedTest(after) === 0, firstUnguardedTest(comment) === 0];
  if (bad.includes(false)) { console.error('self-test FAILED', bad); process.exit(1); }
  console.log('workflow-lastmod-order self-test: PASS (pre-fix content-refresh step is caught)');
}

// Only workflows that both run the full suite AND commit page content matter.
const dir = '.github/workflows';
let failed = 0, checked = 0;
for (const f of readdirSync(dir).filter((n) => /\.ya?ml$/.test(n))) {
  const yml = readFileSync(`${dir}/${f}`, 'utf8');
  if (!REGEN.test(yml) || !NPM_TEST.test(yml)) continue;
  checked++;
  const line = firstUnguardedTest(yml);
  if (line) {
    failed++;
    console.error(`FAIL ${dir}/${f}:${line} runs \`npm test\` before regenerating data/route-lastmod.json.`);
    console.error('  Fix: run `node scripts/gen-route-lastmod.mjs` before the guard suite (test:lastmod check B fails on uncommitted page copy otherwise).');
  }
}
if (failed) process.exit(1);
console.log(`workflow-lastmod-order: PASS (${checked} workflow(s) that commit pages and run npm test regenerate the map first)`);
