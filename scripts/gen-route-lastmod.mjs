/**
 * scripts/gen-route-lastmod.mjs
 * -----------------------------------------------------------------------
 * Writes data/route-lastmod.json: a per-route lastmod date derived from the
 * git author-date of the files that actually render each route.
 *
 * WHY THIS EXISTS
 * ---------------
 * app/sitemap.ts used one hand-maintained constant (STATIC_LASTMOD) for ~100
 * URLs. Every city, service, combo and pest-library page therefore claimed the
 * same lastmod, and all of them moved together on every bump. Google treats a
 * lastmod that moves in lockstep across unrelated URLs the way it treats a
 * build stamp: it stops believing it. Editing /birmingham also restamped
 * /huntsville, /hoover and 60 other city pages that had not changed.
 *
 * HOW IT WORKS
 * ------------
 *   1. Every app/**(/)page.tsx is a route. Its route path is its directory with
 *      route groups ((group)) stripped; dynamic segments stay as written, so
 *      app/pest-library/[pest]/page.tsx is keyed "/pest-library/[pest]".
 *   2. From each page.tsx we follow imports transitively through app/,
 *      components/, data/ and lib/ ("@/" is the repo root) to get the files
 *      that decide what the page renders. This is the shared-content case: a
 *      change to data/services.ts moves every route whose page reads it, and
 *      nothing else.
 *   3. The route's lastmod is the newest git AUTHOR date across that set — the
 *      same convention scripts/test-sitemap-lastmod.mjs already uses.
 *   4. app/layout.tsx is deliberately NOT seeded into any closure. The root
 *      layout and the global chrome it pulls in are on every page, so counting
 *      them would restamp all ~120 URLs on a footer tweak — the exact lockstep
 *      behaviour this file removes.
 *   5. Route-keyed files are attributed per ENTRY, not per file. See PER_ENTRY.
 *
 * All paths are handled as POSIX ('/') paths, so the script gives the same
 * output on Windows and Linux (CI).
 *
 * INCOMPLETE GIT HISTORY
 * ----------------------
 * This script is run by a human or by CI and its OUTPUT IS COMMITTED. It is not
 * run at build time: Vercel builds from a shallow clone (and git is not
 * guaranteed to be in the build image at all), so `git log` there returns
 * nothing and every date would silently collapse to the build date — the
 * original bug. The script refuses to write when it cannot see real history:
 *   - shallow clone (git rev-parse --is-shallow-repository)
 *   - not a work tree
 *   - any route whose file set yields no commit date
 * It then exits non-zero and changes nothing. app/sitemap.ts falls back to
 * STATIC_LASTMOD for any route missing from the map, so a missing or partial
 * map degrades to the old behaviour rather than to a wrong date.
 *
 * The agent workflows that commit page content (blog-writer, content-refresh,
 * neuronwriter-pull) run this after their content commit, so their PRs carry
 * an up-to-date map and test:lastmod stays green.
 *
 * Usage:  node scripts/gen-route-lastmod.mjs            (writes the file)
 *         node scripts/gen-route-lastmod.mjs --check     (exit 1 if out of date)
 *         VERBOSE=1 node scripts/gen-route-lastmod.mjs   (show what set each date)
 */

import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import pathNative from 'node:path';

const path = pathNative.posix;
const ROOT = process.cwd();
const OUT = 'data/route-lastmod.json';
const CHECK = process.argv.includes('--check');
const VERBOSE = !!process.env.VERBOSE;

const SOURCE_DIRS = ['app', 'components', 'data', 'lib'];
const EXTS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.json'];

// Seeded into no closure — see point 4 above. Header and Footer are listed
// because three pages import them directly instead of inheriting them from the
// layout; a nav edit should not restamp those three URLs alone.
const CHROME = new Set([
  'app/layout.tsx',
  'components/shared/Header.tsx',
  'components/shared/Footer.tsx',
]);

function git(args, opts = {}) {
  return execFileSync('git', args, {
    cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...opts,
  }).trim();
}

function fail(msg, extra = []) {
  console.error(`FATAL: ${msg}`);
  for (const line of extra) console.error('  ' + line);
  process.exit(1);
}

// ── Guard: we must be able to see real history ──────────────────────────
try {
  if (git(['rev-parse', '--is-inside-work-tree']) !== 'true') throw new Error('not a work tree');
} catch {
  fail('not inside a git work tree. Run this from a full clone.');
}
if (git(['rev-parse', '--is-shallow-repository']) === 'true') {
  fail('shallow clone — per-route lastmod needs full history.', [
    'Fix: git fetch --unshallow   (or run this locally and commit the result)',
  ]);
}

// ── Route-keyed data files, attributed per ENTRY, not per FILE ──────────
// data/cities.ts holds one entry per city and 29 city routes import it, so its
// file-level commit date made every city page move whenever any one city's copy
// was edited. Same story for data/services.ts.
//
// Attribution is done by DIFF, not by line range. For every commit that touched
// the file we read the file on BOTH sides of it, work out which entry each
// changed line fell in, and credit that commit's date only to those entries.
//
// A route that imports one of these files but maps to no entry in it falls back
// to the file's own commit date — conservative: possibly newer than the route's
// real content change, never older.
const PER_ENTRY = [
  {
    file: 'data/cities.ts',
    // Two syntaxes live in this file: hand-written `{ slug: 'hoover', ...` and
    // agent-generated JSON `{"slug": "bessemer", ...`. Both are one line per city.
    keyRe: /^\s*\{?\s*["']?slug["']?\s*:\s*["']([a-z0-9-]+)["']/,
    // '/hoover' -> hoover; '/birmingham-exterminator' -> birmingham
    keyForRoute: (route, keys) => {
      const slug = route.replace(/^\//, '');
      if (keys.has(slug)) return slug;
      let best = null; // longest city slug prefixing a city x service combo
      for (const k of keys) {
        if (slug.startsWith(k + '-') && (!best || k.length > best.length)) best = k;
      }
      return best;
    },
  },
  {
    file: 'data/services.ts',
    keyRe: /^\s*["']?slug["']?\s*:\s*["']([a-z0-9-]+)["']/,
    keyForRoute: (route, keys) => {
      const m = route.match(/^\/services\/([a-z0-9-]+)$/);
      return m && keys.has(m[1]) ? m[1] : null;
    },
  },
];

// Files that carry their OWN per-route dates. Their commit date is never used —
// it would restamp every route that imports them. The route takes the date of
// its own entry instead, the treatment data/blog-posts.ts already gets.
const DATED_BY_ROUTE = new Set(['data/page-refresh.ts']);

/** route -> YYYY-MM-DD from the PAGE_REFRESH_JSON block. */
function pageRefreshDates() {
  const file = 'data/page-refresh.ts';
  if (!existsSync(file)) return {};
  const src = readFileSync(file, 'utf8');
  const m = src.match(
    /BEGIN PAGE_REFRESH_JSON \*\/\s*const PAGE_REFRESH_JSON = ([\s\S]*?)\s*(?:as const)?;\s*\/\* END PAGE_REFRESH_JSON/
  );
  if (!m) {
    fail(`could not find the PAGE_REFRESH_JSON block in ${file}.`, [
      'Its shape changed. Fix this parser rather than letting the dates go stale.',
    ]);
  }
  let parsed;
  try {
    parsed = JSON.parse(m[1]);
  } catch (e) {
    fail(`PAGE_REFRESH_JSON in ${file} is not valid JSON: ${e.message}`);
  }
  const out = {};
  for (const [key, entry] of Object.entries(parsed)) {
    const d = entry && entry.updatedAt;
    if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    // Section entries are keyed '<route>#<section>' ('/huntsville-termite-control#inspection')
    // and render on <route>. Until 2026-12-09 they were looked up by the full key,
    // which matches no route, so a section refresh never moved its page's lastmod:
    // PR #382 changed /huntsville-termite-control on 12-09 while the map kept 12-01.
    // A route takes the newest date across its own entry and all its sections.
    const route = key.split('#')[0];
    if (!out[route] || d > out[route]) out[route] = d;
  }
  if (Object.keys(out).length === 0) {
    fail(`PAGE_REFRESH_JSON in ${file} yielded no dated entries.`);
  }
  return out;
}
const REFRESH_DATES = pageRefreshDates();

/**
 * key -> [startLine, endLine] over `lines`.
 * A block's start is walked BACK from its `slug:` line to the `{` that opens the
 * entry, so edits to fields written above `slug:` are charged to the right entry.
 */
function entryRanges(lines, keyRe) {
  const starts = [];
  lines.forEach((ln, i) => {
    const m = ln.match(keyRe);
    if (m) starts.push({ key: m[1], slugLine: i + 1 });
  });
  for (const s of starts) {
    let open = s.slugLine;
    if (!/^\s*\{/.test(lines[s.slugLine - 1])) {
      for (let i = s.slugLine - 2; i >= 0 && s.slugLine - i < 12; i--) {
        if (/^\s*\{\s*$/.test(lines[i])) { open = i + 1; break; }
        if (/^\s*\}/.test(lines[i])) break; // hit the previous entry's close
      }
    }
    s.start = open;
  }
  const ranges = new Map();
  starts.forEach((s, i) => {
    const end = i + 1 < starts.length ? starts[i + 1].start - 1 : lines.length;
    if (!ranges.has(s.key)) ranges.set(s.key, [s.start, Math.max(s.start, end)]);
  });
  return ranges;
}

function linesAt(rev, file) {
  try {
    return execFileSync('git', ['show', `${rev}:${file}`], {
      cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    }).split('\n');
  } catch {
    return null; // absent at that revision (added, renamed, or root commit)
  }
}

function keyAt(ranges, line) {
  for (const [key, [a, b]] of ranges) if (line >= a && line <= b) return key;
  return null;
}

/**
 * For one route-keyed file: key -> YYYY-MM-DD of the newest commit that changed
 * that key's own lines. Walks history newest-first, stopping once every entry in
 * the current file has a date.
 */
function perEntryDates(file, keyRe) {
  const current = entryRanges(readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n'), keyRe);
  const want = new Set(current.keys());
  const out = new Map();
  const log = git(['log', '--format=%H %aI', '--', file]).split('\n').filter(Boolean);

  for (const row of log) {
    if (want.size === 0) break;
    const sp = row.indexOf(' ');
    const sha = row.slice(0, sp);
    const day = row.slice(sp + 1).slice(0, 10); // author's local calendar day

    let patch;
    try {
      patch = execFileSync('git', ['show', sha, '-U0', '--format=', '--', file], {
        cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
      });
    } catch { continue; }

    const after = linesAt(sha, file);
    const before = linesAt(`${sha}^`, file);
    const rAfter = after ? entryRanges(after, keyRe) : new Map();
    const rBefore = before ? entryRanges(before, keyRe) : new Map();

    // -U0 hunk headers: @@ -oldStart[,oldCount] +newStart[,newCount] @@
    for (const m of patch.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
      const oldStart = Number(m[1]);
      const oldCount = m[2] === undefined ? 1 : Number(m[2]);
      const newStart = Number(m[3]);
      const newCount = m[4] === undefined ? 1 : Number(m[4]);
      for (let i = 0; i < newCount; i++) {
        const k = keyAt(rAfter, newStart + i);
        if (k && want.has(k)) out.set(k, out.get(k) ?? day);
      }
      for (let i = 0; i < oldCount; i++) {
        const k = keyAt(rBefore, oldStart + i);
        if (k && want.has(k)) out.set(k, out.get(k) ?? day);
      }
    }
    for (const k of out.keys()) want.delete(k);
  }
  return { dates: out, keys: current };
}

for (const cfg of PER_ENTRY) {
  if (!existsSync(cfg.file)) {
    fail(`${cfg.file} is missing. Update PER_ENTRY in this script.`);
  }
  const { dates, keys } = perEntryDates(cfg.file, cfg.keyRe);
  if (keys.size === 0) {
    fail(`found no entries in ${cfg.file} — its shape changed. Fix the keyRe.`);
  }
  cfg.keys = keys;
  cfg.dates = dates;
  if (VERBOSE) console.log(`${cfg.file}: ${keys.size} entries, ${dates.size} dated by diff`);
}
const PER_ENTRY_FILES = new Set(PER_ENTRY.map((c) => c.file));

// ── Walk every page.tsx (POSIX paths on every OS) ──────────────────────
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const allFiles = SOURCE_DIRS.filter((d) => existsSync(d)).flatMap((d) => walk(d));
const pageFiles = allFiles.filter((f) => /(^|\/)page\.tsx$/.test(f));
if (pageFiles.length === 0) fail('found no app/**/page.tsx files. Wrong working directory?');

function routeOf(pageFile) {
  const segs = path.dirname(pageFile).split('/').slice(1) // drop "app"
    .filter((s) => !(s.startsWith('(') && s.endsWith(')'))); // route groups
  return '/' + segs.join('/');
}

// ── Resolve an import specifier to a repo-relative file ─────────────────
function resolve(spec, fromFile) {
  let base;
  if (spec.startsWith('@/')) base = spec.slice(2);
  else if (spec.startsWith('.')) base = path.normalize(path.join(path.dirname(fromFile), spec));
  else return null; // bare package — not our source
  const cands = [
    base,
    ...EXTS.map((e) => base + e),
    ...EXTS.map((e) => path.join(base, 'index' + e)),
  ];
  for (const c of cands) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
}

const IMPORT_RE = /(?:^|[\s;=({,])(?:import|export)\s[^;'"]*?from\s*['"]([^'"]+)['"]|(?:^|[\s;=({,])import\s*\(\s*['"]([^'"]+)['"]\s*\)|require\s*\(\s*['"]([^'"]+)['"]\s*\)|(?:^|[\s;])import\s+['"]([^'"]+)['"]/g;

const depCache = new Map();
function directDeps(file) {
  if (depCache.has(file)) return depCache.get(file);
  let deps = [];
  if (/\.(ts|tsx|js|jsx|mjs)$/.test(file)) {
    for (const m of readFileSync(file, 'utf8').matchAll(IMPORT_RE)) {
      const spec = m[1] || m[2] || m[3] || m[4];
      if (!spec) continue;
      const r = resolve(spec, file);
      if (r) deps.push(r);
    }
  }
  deps = [...new Set(deps)];
  depCache.set(file, deps);
  return deps;
}

function closure(entry) {
  const seen = new Set();
  const stack = [entry];
  while (stack.length) {
    const f = stack.pop();
    if (seen.has(f) || CHROME.has(f)) continue;
    seen.add(f);
    for (const d of directDeps(f)) if (!seen.has(d)) stack.push(d);
  }
  return seen;
}

// ── Newest git author date per file ─────────────────────────────────────
const dateCache = new Map();
function authorDay(file) {
  if (dateCache.has(file)) return dateCache.get(file);
  let day = null;
  try {
    const raw = git(['log', '-1', '--format=%aI', '--', file]);
    if (raw) day = raw.slice(0, 10);
  } catch { /* leave null */ }
  dateCache.set(file, day);
  return day;
}

const routes = {};
const problems = [];
for (const pf of pageFiles.sort()) {
  const route = routeOf(pf);
  const files = closure(pf);
  let newest = null;
  let newestFile = null;
  let dated = 0;

  for (const f of files) {
    if (DATED_BY_ROUTE.has(f)) continue;  // its own entry date is applied below
    if (PER_ENTRY_FILES.has(f)) continue; // attributed per entry below
    const d = authorDay(f);
    if (!d) continue;
    dated++;
    if (!newest || d > newest) { newest = d; newestFile = f; }
  }

  // Route-keyed data files: this route's own entry, or the file as a whole when
  // the route maps to no entry in it.
  for (const cfg of PER_ENTRY) {
    if (!files.has(cfg.file)) continue;
    const key = cfg.keyForRoute(route, cfg.keys);
    const d = key ? cfg.dates.get(key) : null;
    const eff = d ?? authorDay(cfg.file);
    if (eff) {
      dated++;
      if (!newest || eff > newest) {
        newest = eff;
        newestFile = d ? `${cfg.file} (${key})` : `${cfg.file} (whole file — no entry for this route)`;
      }
    }
  }

  // A route-keyed registry contributes only its own entry's date.
  if (files.has('data/page-refresh.ts') && REFRESH_DATES[route]) {
    dated++;
    if (!newest || REFRESH_DATES[route] > newest) {
      newest = REFRESH_DATES[route];
      newestFile = 'data/page-refresh.ts (own entry)';
    }
  }

  if (!newest || dated === 0) {
    problems.push(`${route}: no commit date for any of its ${files.size} source files`);
    continue;
  }
  routes[route] = newest;
  if (VERBOSE) console.log(`${route}  ${newest}  (${files.size} files, newest: ${newestFile})`);
}

if (problems.length) {
  console.error('FATAL: git history is incomplete for some routes — refusing to write.');
  for (const p of problems.slice(0, 20)) console.error('  ' + p);
  process.exit(1);
}

const payload = {
  _comment:
    'GENERATED by scripts/gen-route-lastmod.mjs — do not hand-edit. Per-route sitemap ' +
    "lastmod from the git author-date of each route's own files plus the shared modules " +
    'it imports. Regenerate and commit whenever page content changes; `npm run test:lastmod` ' +
    'fails when this file is behind.',
  generatedFrom: git(['rev-parse', 'HEAD']),
  routeCount: Object.keys(routes).length,
  routes: Object.fromEntries(Object.entries(routes).sort(([a], [b]) => a.localeCompare(b))),
};

const next = JSON.stringify(payload, null, 2) + '\n';

if (CHECK) {
  const prev = existsSync(OUT) ? readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
  const stripCommit = (s) => s.replace(/"generatedFrom":\s*"[^"]*",?\n/, '');
  if (stripCommit(prev) === stripCommit(next)) {
    console.log(`${OUT} is current (${payload.routeCount} routes).`);
    process.exit(0);
  }
  console.error(
    `STALE: ${OUT} does not match the repo.\n` +
    `Fix: node scripts/gen-route-lastmod.mjs  &&  git add ${OUT}`
  );
  process.exit(1);
}

writeFileSync(OUT, next);
console.log(`Wrote ${OUT} — ${payload.routeCount} routes.`);
