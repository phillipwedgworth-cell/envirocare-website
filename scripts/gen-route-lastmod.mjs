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
 *      That covers data/cities.ts, data/services.ts and data/local-offers.ts, and it
 *      distinguishes three kinds of change: an edit inside one entry moves that
 *      entry's routes; an edit to a shared const (cities.ts's `LKM`, local-offers.ts's
 *      `COVERAGE_LINE`) moves every entry that references it; an edit to other shared
 *      code moves every importer. Comments and `type` blocks move nothing.
 *      `npm run test:lastmod-attribution` makes real edits in a scratch worktree and
 *      checks which routes moved, so this contract is enforced rather than described.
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
// was edited. Same story for data/services.ts, and for data/local-offers.ts,
// whose termite/mosquito/fireAnt blocks are each rendered by only some combo pages.
//
// Attribution is done by DIFF, not by line range. For every commit that touched
// the file we read the file on BOTH sides of it, work out where each changed line
// fell, and credit that commit's date accordingly:
//
//   - inside an entry              -> that entry only
//   - inside a top-level `const X` -> every entry whose text references X
//                                     (cities.ts spreads `...LKM`, `...HSV`, `...BHM`
//                                     into its entries: editing LKM changes every
//                                     Lake Martin city, and no other)
//   - other code outside entries   -> the whole file: imports, helper functions
//                                     and the like are shared by every importer
//   - comments, blank lines, `type`/`interface` blocks -> ignored. They never reach
//                                     the rendered page, and counting them would
//                                     restamp every city on a comment edit.
//
// A route that imports one of these files but maps to no entry in it falls back
// to the file's own commit date — conservative: possibly newer than the route's
// real content change, never older.
//
// Per-config options:
//   keyRe        regex whose group 1 is the entry key, matched per line
//   startAtKey   the key line IS the entry's opening line (no `{` to walk back to)
//   containers   names of the array/object that holds the entries (not shared consts)
//   keysForRoute (route, keys) -> array of entry keys the route renders, or null
//                when it cannot tell (-> whole-file fallback)
const PER_ENTRY = [
  {
    file: 'data/cities.ts',
    // Two syntaxes live in this file: hand-written `{ slug: 'hoover', ...` and
    // agent-generated JSON `{"slug": "bessemer", ...`. Both are one line per city.
    keyRe: /^\s*\{?\s*["']?slug["']?\s*:\s*["']([a-z0-9-]+)["']/,
    containers: ['CITIES'],
    // '/hoover' -> hoover; '/birmingham-exterminator' -> birmingham
    keysForRoute: (route, keys) => {
      const slug = route.replace(/^\//, '');
      if (keys.has(slug)) return [slug];
      let best = null; // longest city slug prefixing a city x service combo
      for (const k of keys) {
        if (slug.startsWith(k + '-') && (!best || k.length > best.length)) best = k;
      }
      return best ? [best] : null;
    },
  },
  {
    file: 'data/services.ts',
    keyRe: /^\s*["']?slug["']?\s*:\s*["']([a-z0-9-]+)["']/,
    containers: ['SERVICES'],
    keysForRoute: (route, keys) => {
      const m = route.match(/^\/services\/([a-z0-9-]+)$/);
      return m && keys.has(m[1]) ? [m[1]] : null;
    },
  },
  {
    // City x service combo pages. LOCAL_OFFERS is keyed by service, and each combo
    // page picks the blocks it renders with `offers: [...]` in its own page.tsx.
    // Editing the termite block therefore moves the termite combos, not the mosquito ones.
    file: 'data/local-offers.ts',
    keyRe: /^  (termite|mosquito|fireAnt):\s*\{/,
    startAtKey: true,
    containers: ['LOCAL_OFFERS'],
    keysForRoute: (route, keys) => {
      const pf = `app${route}/page.tsx`;
      if (!existsSync(pf)) return null;
      const src = readFileSync(pf, 'utf8');
      const m = src.match(/\boffers\s*:\s*\[([^\]]*)\]/);
      if (m) return [...m[1].matchAll(/["'](\w+)["']/g)].map((x) => x[1]).filter((k) => keys.has(k));
      // No `offers: [...]` literal. If the page never mentions offers at all it
      // renders none of the blocks; if it does (a variable, a spread), we cannot
      // tell which, so fall back to the whole file rather than guess.
      return /\boffers\b/.test(src) ? null : [];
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

const TYPE_START = /^(?:export\s+)?(?:type|interface)\s+\w+/;
const CONST_START = /^(?:export\s+)?const\s+([A-Za-z_$][\w$]*)/;
const braceDelta = (s) => (s.match(/\{/g) || []).length - (s.match(/\}/g) || []).length;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * key -> [startLine, endLine] over `lines`. Both bounds are real: an entry ends
 * on the line before the next entry starts, and the LAST entry ends on the line
 * before the container's closing `];` / `};` at column 0. (It used to run to
 * end-of-file, which credited every helper function after the array to whichever
 * city happened to be last.)
 * A block's start is walked BACK from its `slug:` line to the `{` that opens the
 * entry, so edits to fields written above `slug:` are charged to the right entry.
 */
function entryRanges(lines, cfg) {
  const starts = [];
  lines.forEach((ln, i) => {
    const m = ln.match(cfg.keyRe);
    if (m) starts.push({ key: m[1], slugLine: i + 1 });
  });
  for (const s of starts) {
    let open = s.slugLine;
    if (!cfg.startAtKey && !/^\s*\{/.test(lines[s.slugLine - 1])) {
      for (let i = s.slugLine - 2; i >= 0 && s.slugLine - i < 12; i--) {
        if (/^\s*\{\s*$/.test(lines[i])) { open = i + 1; break; }
        if (/^\s*\}/.test(lines[i])) break; // hit the previous entry's close
      }
    }
    s.start = open;
  }
  const ranges = new Map();
  starts.forEach((s, i) => {
    let end;
    if (i + 1 < starts.length) {
      end = starts[i + 1].start - 1;
    } else {
      end = lines.length; // no closer found: keep the old behaviour
      for (let j = s.slugLine; j < lines.length; j++) {
        if (/^[\]}][;,]?\s*$/.test(lines[j])) { end = j; break; } // line j+1 is the closer
      }
    }
    if (!ranges.has(s.key)) ranges.set(s.key, [s.start, Math.max(s.start, end)]);
  });
  return ranges;
}

/**
 * Everything OUTSIDE the entries, line by line (1-based):
 *   undefined / null  comment, blank, or a type block  -> never rendered, ignored
 *   { const: name }   a top-level `const name = ...`   -> credited to entries that use it
 *   { shared: true }  any other code                    -> credited to the whole file
 */
function classifyOutside(lines, ranges, cfg) {
  const inEntry = new Set();
  for (const [a, b] of ranges.values()) for (let n = a; n <= b; n++) inEntry.add(n);
  const kind = new Array(lines.length + 2).fill(null);
  const consts = new Map(); // name -> [startLine, endLine]
  const containers = cfg.containers || [];
  let i = 0;
  while (i < lines.length) {
    const n = i + 1;
    const ln = lines[i];
    const t = ln.trim();
    if (inEntry.has(n) || t === '' || /^(\/\/|\/\*|\*)/.test(t)) { i++; continue; }

    const cm = ln.match(CONST_START);
    const isType = TYPE_START.test(ln);
    if (isType || (cm && !containers.includes(cm[1]))) {
      // A column-0 block: runs until braces balance on a line ending in ; or }.
      let depth = 0, j = i;
      for (; j < lines.length && j - i < 400; j++) {
        depth += braceDelta(lines[j]);
        const tj = lines[j].trim();
        if (depth <= 0 && (tj.endsWith(';') || tj.endsWith('}'))) break;
      }
      if (isType) { i = j + 1; continue; }            // types never render
      consts.set(cm[1], [n, j + 1]);
      for (let k = n; k <= j + 1; k++) kind[k] = { const: cm[1] };
      i = j + 1;
      continue;
    }
    kind[n] = { shared: true };
    i++;
  }
  return { kind, consts };
}

/** key -> Set(const names it references, transitively). */
function constRefs(lines, ranges, consts) {
  const text = (a, b) => lines.slice(a - 1, b).join('\n');
  const direct = new Map(); // const -> consts it mentions
  for (const [name, [a, b]] of consts) {
    const body = text(a, b);
    direct.set(name, [...consts.keys()].filter((o) => o !== name && new RegExp(`\\b${escapeRe(o)}\\b`).test(body)));
  }
  const out = new Map();
  for (const [key, [a, b]] of ranges) {
    const body = text(a, b);
    const seen = new Set();
    const stack = [...consts.keys()].filter((c) => new RegExp(`\\b${escapeRe(c)}\\b`).test(body));
    while (stack.length) {
      const c = stack.pop();
      if (seen.has(c)) continue;
      seen.add(c);
      for (const d of direct.get(c) || []) stack.push(d);
    }
    out.set(key, seen);
  }
  return out;
}

function linesAt(rev, file) {
  try {
    return execFileSync('git', ['show', `${rev}:${file}`], {
      cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'], // a missing parent version is expected, not an error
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
 * For one route-keyed file:
 *   dates       key   -> YYYY-MM-DD of the newest commit that changed that entry's own lines
 *   constDates  const -> same, for a shared top-level const
 *   sharedDay         -> same, for shared code outside every entry (null if never)
 * Walks history newest-first. Once every entry has a date, an older commit cannot
 * raise any route's date (a route's date is the max of its entry, its consts and
 * the shared day), so the walk stops at the first commit older than the oldest entry.
 */
function perEntryDates(cfg) {
  const file = cfg.file;
  const curLines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const curRanges = entryRanges(curLines, cfg);
  const curOutside = classifyOutside(curLines, curRanges, cfg);
  const refs = constRefs(curLines, curRanges, curOutside.consts);

  const want = new Set(curRanges.keys());
  const dates = new Map();
  const constDates = new Map();
  let sharedDay = null;
  const log = git(['log', '--format=%H %aI', '--', file]).split('\n').filter(Boolean);

  for (const row of log) {
    const sp = row.indexOf(' ');
    const sha = row.slice(0, sp);
    const day = row.slice(sp + 1).slice(0, 10); // author's local calendar day
    if (want.size === 0 && day < [...dates.values()].sort()[0]) break;

    let patch;
    try {
      patch = execFileSync('git', ['show', sha, '-U0', '--format=', '--', file], {
        cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
      });
    } catch { continue; }

    const sides = {};
    for (const [side, rev] of [['after', sha], ['before', `${sha}^`]]) {
      const lines = linesAt(rev, file);
      const ranges = lines ? entryRanges(lines, cfg) : new Map();
      sides[side] = { ranges, outside: lines ? classifyOutside(lines, ranges, cfg) : null };
    }
    const credit = (side, n) => {
      const { ranges, outside } = sides[side];
      const k = keyAt(ranges, n);
      if (k) { if (want.has(k)) dates.set(k, dates.get(k) ?? day); return; }
      const c = outside && outside.kind[n];
      if (!c) return;
      if (c.const) { if (!constDates.has(c.const)) constDates.set(c.const, day); }
      else if (c.shared && sharedDay === null) sharedDay = day;
    };

    // -U0 hunk headers: @@ -oldStart[,oldCount] +newStart[,newCount] @@
    for (const m of patch.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
      const oldStart = Number(m[1]);
      const oldCount = m[2] === undefined ? 1 : Number(m[2]);
      const newStart = Number(m[3]);
      const newCount = m[4] === undefined ? 1 : Number(m[4]);
      for (let i = 0; i < newCount; i++) credit('after', newStart + i);
      for (let i = 0; i < oldCount; i++) credit('before', oldStart + i);
    }
    for (const k of dates.keys()) want.delete(k);
  }
  return { dates, constDates, sharedDay, keys: curRanges, refs, consts: curOutside.consts };
}

/**
 * Date a route inherits from one PER_ENTRY file, given the entry keys it renders.
 * Returns undefined when it cannot be dated (caller falls back to the whole file),
 * null when the file contributes nothing, else YYYY-MM-DD.
 */
function entryDate(cfg, ks) {
  let best = cfg.sharedDay;
  const bump = (d) => { if (d && (!best || d > best)) best = d; };
  for (const k of ks) {
    const d = cfg.dates.get(k);
    if (!d) return undefined;
    bump(d);
    for (const c of cfg.refs.get(k) ?? []) bump(cfg.constDates.get(c));
  }
  return best ?? null;
}

for (const cfg of PER_ENTRY) {
  if (!existsSync(cfg.file)) {
    fail(`${cfg.file} is missing. Update PER_ENTRY in this script.`);
  }
  const r = perEntryDates(cfg);
  if (r.keys.size === 0) {
    fail(`found no entries in ${cfg.file} — its shape changed. Fix the keyRe.`);
  }
  cfg.keys = r.keys;
  cfg.dates = r.dates;
  cfg.constDates = r.constDates;
  cfg.sharedDay = r.sharedDay;
  cfg.refs = r.refs;
  if (VERBOSE) {
    console.log(`${cfg.file}: ${r.keys.size} entries, ${r.dates.size} dated by diff; shared code last changed ${r.sharedDay ?? 'never'}`);
    for (const [name, [a, b]] of r.consts) {
      const users = [...r.refs].filter(([, s]) => s.has(name)).map(([k]) => k);
      console.log(`  const ${name} (lines ${a}-${b}) last changed ${r.constDates.get(name) ?? 'never'}; used by ${users.length} entr${users.length === 1 ? 'y' : 'ies'}`);
    }
  }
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
    const ks = cfg.keysForRoute(route, cfg.keys); // entry keys it renders, or null
    let d = ks ? entryDate(cfg, ks) : undefined;  // undefined = cannot date it
    const whole = d === undefined;
    if (whole) d = authorDay(cfg.file);           // conservative: never older than the truth
    if (d) {
      dated++;
      if (!newest || d > newest) {
        newest = d;
        newestFile = whole
          ? `${cfg.file} (whole file — no entry for this route)`
          : `${cfg.file} (${ks.length ? ks.join('+') : 'shared code only'})`;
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
