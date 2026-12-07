/**
 * scripts/test-route-lastmod-attribution.mjs   (npm run test:lastmod-attribution)
 * -----------------------------------------------------------------------
 * BEHAVIOURAL test for data/route-lastmod.json.
 *
 * test-sitemap-lastmod.mjs proves the committed map matches what the generator
 * produces TODAY. It cannot prove the generator attributes a change to the right
 * routes. This test does: it makes real edits in a throwaway git worktree, commits
 * them with a far-future author date, regenerates the map, and checks WHICH routes
 * moved against an expectation worked out independently from the source files
 * (import graph + the pages' own `offers:` props + the `...CONST` spreads).
 *
 *   1. one city's copy            -> only that city's route moves
 *   2. a shared const (LKM)       -> exactly the cities that spread it
 *   3. shared code in cities.ts   -> every route that imports the file
 *   4. comment / type-only edits  -> nothing moves
 *   5. one service entry          -> only that /services/<slug>
 *   6. a shared offer block       -> only the combo pages that render that block
 *   7. data/pricing.ts            -> every importer (genuinely shared), not the rest
 *   8. Birmingham service page and "best pest control" buyer's guide stay separate
 *   9. a shallow clone            -> the generator REFUSES and leaves the map alone
 *
 * Needs full git history. In a shallow checkout it prints SKIPPED and exits 0
 * (run-guards.mjs reports that as a skip, not a pass). CI uses fetch-depth: 0.
 *
 * It runs the generator from the WORKING TREE (copied into the worktree), so it
 * tests uncommitted generator changes too.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdtempSync, rmSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import pathNative from 'node:path';

const path = pathNative.posix;
const REPO = process.cwd();
const run = (cwd, args, o = {}) =>
  execFileSync(args[0], args.slice(1), { cwd, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], ...o });

try {
  if (run(REPO, ['git', 'rev-parse', '--is-shallow-repository']).trim() !== 'false') throw new Error('shallow');
} catch {
  console.warn('SKIPPED: git history is shallow or unavailable — the attribution test needs full history.');
  console.warn('  Run CI with fetch-depth: 0 to keep this guard live.');
  process.exit(0);
}

const TMP = mkdtempSync(pathNative.join(tmpdir(), 'lastmod-attr-'));
const W = pathNative.join(TMP, 'wt').split(pathNative.sep).join('/');
let failures = 0;
const fail = (name, msg) => { failures++; console.error(`  FAIL  ${name}\n        ${msg}`); };
const pass = (name, detail = '') => console.log(`  ok    ${name}${detail ? `  (${detail})` : ''}`);

function cleanup() {
  try { run(REPO, ['git', 'worktree', 'remove', '--force', W]); } catch { /* best effort */ }
  try { run(REPO, ['git', 'worktree', 'prune']); } catch { /* best effort */ }
  rmSync(TMP, { recursive: true, force: true });
}
process.on('exit', cleanup);

// ── Worktree at HEAD, plus the working-tree generator, committed as BASE ──
run(REPO, ['git', 'worktree', 'add', '--detach', W, 'HEAD']);
const ID = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
const dated = (d) => ({ ...process.env, ...ID, GIT_AUTHOR_DATE: d, GIT_COMMITTER_DATE: d });
copyFileSync(pathNative.join(REPO, 'scripts/gen-route-lastmod.mjs'), pathNative.join(W, 'scripts/gen-route-lastmod.mjs'));
run(W, ['git', 'add', '-A']);
try { run(W, ['git', 'commit', '-qm', 'base', '--allow-empty'], { env: dated('2000-01-01T12:00:00+00:00') }); } catch { /* nothing to commit */ }
const BASE = run(W, ['git', 'rev-parse', 'HEAD']).trim();

const EDIT_DAY = '2099-01-01';
const read = (f) => readFileSync(`${W}/${f}`, 'utf8');
const write = (f, s) => writeFileSync(`${W}/${f}`, s);
const mapNow = () => JSON.parse(read('data/route-lastmod.json')).routes;

function generate() {
  const r = spawnSync('node', ['scripts/gen-route-lastmod.mjs'], { cwd: W, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`generator failed:\n${r.stdout}${r.stderr}`);
  return mapNow();
}

const BASELINE = generate(); // what the generator says about the untouched repo

// ── Independent oracle: which routes import a given file (transitively)? ──
const EXTS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.json'];
const CHROME = new Set(['app/layout.tsx', 'components/shared/Header.tsx', 'components/shared/Footer.tsx']);
const IMPORT_RE = /(?:^|[\s;=({,])(?:import|export)\s[^;'"]*?from\s*['"]([^'"]+)['"]|(?:^|[\s;=({,])import\s*\(\s*['"]([^'"]+)['"]\s*\)|require\s*\(\s*['"]([^'"]+)['"]\s*\)|(?:^|[\s;])import\s+['"]([^'"]+)['"]/g;
function resolveImport(spec, from) {
  let base;
  if (spec.startsWith('@/')) base = spec.slice(2);
  else if (spec.startsWith('.')) base = path.normalize(path.join(path.dirname(from), spec));
  else return null;
  for (const c of [base, ...EXTS.map((e) => base + e), ...EXTS.map((e) => path.join(base, 'index' + e))]) {
    if (existsSync(`${W}/${c}`) && statSync(`${W}/${c}`).isFile()) return c;
  }
  return null;
}
function closure(entry) {
  const seen = new Set(), stack = [entry];
  while (stack.length) {
    const f = stack.pop();
    if (seen.has(f) || CHROME.has(f)) continue;
    seen.add(f);
    if (!/\.(ts|tsx|js|jsx|mjs)$/.test(f)) continue;
    for (const m of read(f).matchAll(IMPORT_RE)) {
      const spec = m[1] || m[2] || m[3] || m[4];
      const r = spec && resolveImport(spec, f);
      if (r && !seen.has(r)) stack.push(r);
    }
  }
  return seen;
}
const pageFiles = [];
(function walk(dir) {
  for (const n of readdirSync(`${W}/${dir}`)) {
    const p = `${dir}/${n}`;
    if (statSync(`${W}/${p}`).isDirectory()) walk(p);
    else if (n === 'page.tsx') pageFiles.push(p);
  }
})('app');
const routeOf = (pf) => '/' + path.dirname(pf).split('/').slice(1).filter((s) => !(s.startsWith('(') && s.endsWith(')'))).join('/');
const CLOSURES = new Map(pageFiles.map((pf) => [routeOf(pf).replace(/\/$/, '') || '/', closure(pf)]));
const importers = (file) => new Set([...CLOSURES].filter(([r, c]) => c.has(file) && r in BASELINE).map(([r]) => r));

// ── Edit helpers (every edit is a real, committed change) ────────────────
const touchLine = (f, pred, what = f) => {
  const L = read(f).split('\n');
  const i = L.findIndex(pred);
  if (i < 0) throw new Error(`test setup: no matching line in ${what}`);
  L[i] += ' ';
  write(f, L.join('\n'));
};
const append = (f, t = '\n// lastmod-attribution test edit\n') => write(f, read(f) + t);
const cityLine = (slug) => (l) => new RegExp(`^\\s*\\{\\s*["']?slug["']?\\s*:\\s*["']${slug}["']`).test(l);

/** Apply `edit`, commit it dated EDIT_DAY, regenerate, return the routes that moved. */
function moved(edit) {
  run(W, ['git', 'reset', '--hard', '-q', BASE]);
  edit();
  run(W, ['git', 'commit', '-qam', 'edit'], { env: dated(`${EDIT_DAY}T12:00:00+00:00`) });
  const after = generate();
  return new Set(Object.keys(after).filter((r) => after[r] === EDIT_DAY && BASELINE[r] !== EDIT_DAY));
}
const fmt = (s) => (s.size > 8 ? [...s].sort().slice(0, 8).join(' ') + ` … (${s.size})` : [...s].sort().join(' ') || '(none)');
function expectExactly(name, edit, expected) {
  let got;
  try { got = moved(edit); } catch (e) { return fail(name, e.message); }
  const exp = new Set(expected);
  const missing = [...exp].filter((r) => !got.has(r));
  const extra = [...got].filter((r) => !exp.has(r));
  if (missing.length || extra.length) {
    fail(name, `expected ${fmt(exp)}\n        got      ${fmt(got)}` +
      (missing.length ? `\n        NOT moved (stale date): ${fmt(new Set(missing))}` : '') +
      (extra.length ? `\n        moved but unaffected:   ${fmt(new Set(extra))}` : ''));
  } else pass(name, fmt(got));
}

// Pages declare which offer blocks they render with `offers: [...]`.
const offersOf = (route) => {
  const f = `app${route}/page.tsx`;
  if (!existsSync(`${W}/${f}`)) return [];
  const m = read(f).match(/\boffers\s*:\s*\[([^\]]*)\]/);
  return m ? [...m[1].matchAll(/["'](\w+)["']/g)].map((x) => x[1]) : [];
};
const comboRoutes = importers('data/local-offers.ts');
const rendering = (key) => [...comboRoutes].filter((r) => offersOf(r).includes(key));

console.log('\nroute-lastmod attribution (real edits in a scratch worktree)');

// 1 ── one city's copy -----------------------------------------------------
expectExactly("one city's copy: Huntsville entry",
  () => touchLine('data/cities.ts', cityLine('huntsville')), ['/huntsville']);
expectExactly("one city's copy: Alexander City entry",
  () => touchLine('data/cities.ts', cityLine('alexander-city')), ['/alexander-city']);

// 2 ── shared const spread into several cities ------------------------------
{
  // Entries are one line each, except a few multi-line ones (auburn) whose
  // `...LKM` sits on a later line — so gather each entry's full text first.
  const entries = new Map();
  let cur = null;
  for (const l of read('data/cities.ts').split('\n')) {
    const m = l.match(/^\s*(?:\{\s*)?["']?slug["']?\s*:\s*["']([a-z0-9-]+)["']/);
    if (m) { cur = m[1]; entries.set(cur, ''); }
    if (/^\];/.test(l)) cur = null;
    if (cur) entries.set(cur, entries.get(cur) + l + '\n');
  }
  const spreaders = [...entries].filter(([, t]) => /\.\.\.LKM\b/.test(t)).map(([s]) => '/' + s);
  const exp = spreaders.filter((r) => importers('data/cities.ts').has(r));
  if (exp.length < 2 || !exp.includes('/alexander-city') || exp.includes('/huntsville')) {
    fail('shared const LKM', `test setup: unexpected spreaders ${exp.join(' ')}`);
  } else {
    expectExactly('shared const LKM (Lake Martin office) -> only the cities that spread it',
      () => touchLine('data/cities.ts', (l) => /^const LKM\b/.test(l)), exp);
  }
}

// 3 ── shared code in cities.ts ---------------------------------------------
expectExactly('shared code in cities.ts (helper function) -> every importer',
  () => touchLine('data/cities.ts', (l) => /^export function getCitiesByRegion/.test(l)),
  importers('data/cities.ts'));

// 4 ── edits that never reach a page -----------------------------------------
expectExactly('comment-only edit in cities.ts -> nothing moves',
  () => touchLine('data/cities.ts', (l) => /^\/\/ data\/cities\.ts/.test(l)), []);
expectExactly('type-only edit in cities.ts -> nothing moves',
  () => touchLine('data/cities.ts', (l) => /^\s*officeName: string;/.test(l)), []);

// 5 ── one service entry ------------------------------------------------------
expectExactly('one service entry: termite-control -> only /services/termite-control',
  () => {
    const L = read('data/services.ts').split('\n');
    const i = L.findIndex((l) => /slug:\s*'termite-control'/.test(l));
    L[i + 1] += ' ';
    write('data/services.ts', L.join('\n'));
  }, ['/services/termite-control']);

// 6 ── shared offer blocks, used by combo pages -------------------------------
for (const [key, re] of [['termite', /^  termite: \{/], ['mosquito', /^  mosquito: \{/], ['fireAnt', /^  fireAnt: \{/]]) {
  const exp = rendering(key);
  if (exp.length === 0) { fail(`offer block ${key}`, 'test setup: no combo page renders it'); continue; }
  expectExactly(`shared offer block "${key}" -> only the ${exp.length} combo pages that render it`,
    () => touchLine('data/local-offers.ts', (l) => re.test(l)), exp);
}
{
  // COVERAGE_LINE is interpolated into some blocks: those blocks' pages move, the rest don't.
  const src = read('data/local-offers.ts');
  const using = ['termite', 'mosquito', 'fireAnt'].filter((k) => {
    const a = src.search(new RegExp(`^  ${k}: \\{`, 'm'));
    const next = ['termite', 'mosquito', 'fireAnt'].map((o) => src.search(new RegExp(`^  ${o}: \\{`, 'm'))).filter((p) => p > a).sort((x, y) => x - y)[0];
    return /\bCOVERAGE_LINE\b/.test(src.slice(a, next ?? src.length));
  });
  const exp = [...new Set(using.flatMap(rendering))];
  expectExactly(`shared const COVERAGE_LINE -> only pages rendering a block that uses it (${using.join('+') || 'none'})`,
    () => touchLine('data/local-offers.ts', (l) => /^export const COVERAGE_LINE/.test(l)), exp);
}

// 7 ── pricing: genuinely shared ----------------------------------------------
{
  const exp = importers('data/pricing.ts');
  expectExactly('data/pricing.ts -> every route that imports it', () => append('data/pricing.ts'), exp);
  if (exp.has('/hoover') || exp.has('/alexander-city') || !exp.has('/birmingham') || !exp.has('/best-pest-control-birmingham')) {
    fail('pricing importer set', `unexpected: ${fmt(exp)}`);
  }
}

// 8 ── Birmingham service page and buyer's guide stay separate ----------------
expectExactly('Birmingham service page edit -> /birmingham only (not the buyer\'s guide)',
  () => append('app/birmingham/page.tsx'), ['/birmingham']);
expectExactly("buyer's guide edit -> /best-pest-control-birmingham only (not the service page)",
  () => append('app/best-pest-control-birmingham/page.tsx'), ['/best-pest-control-birmingham']);
{
  const a = CLOSURES.get('/birmingham'), b = CLOSURES.get('/best-pest-control-birmingham');
  const both = [...a].filter((f) => b.has(f) && f !== 'data/pricing.ts');
  if (both.length) fail('Birmingham pages share no non-pricing source', `they now share: ${both.join(', ')}`);
  else pass('Birmingham pages share only data/pricing.ts');
}

// 9 ── incomplete git history --------------------------------------------------
{
  const name = 'shallow clone -> generator refuses and writes nothing';
  run(W, ['git', 'reset', '--hard', '-q', BASE]);
  const S = pathNative.join(TMP, 'shallow').split(pathNative.sep).join('/');
  try {
    run(TMP, ['git', 'clone', '-q', '--depth', '1', '--no-local', `file://${W}`, S]);
    const before = readFileSync(`${S}/data/route-lastmod.json`, 'utf8');
    const r = spawnSync('node', ['scripts/gen-route-lastmod.mjs'], { cwd: S, encoding: 'utf8' });
    const after = readFileSync(`${S}/data/route-lastmod.json`, 'utf8');
    if (r.status === 0) fail(name, 'generator exited 0 in a shallow clone — it would have written build-date stamps');
    else if (!/shallow/i.test(r.stderr + r.stdout)) fail(name, `exited ${r.status} but did not say why:\n${r.stderr}`);
    else if (before !== after) fail(name, 'it refused but still modified data/route-lastmod.json');
    else pass(name, `exit ${r.status}`);
  } catch (e) { fail(name, e.message.split('\n')[0]); }
}

console.log(failures ? `\n${failures} attribution check(s) FAILED.` : '\nAll attribution checks passed.');
process.exit(failures ? 1 : 0);
