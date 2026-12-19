#!/usr/bin/env node
// Every ClusterAreaPage must show the office that serves its towns. A missing
// office config silently falls back to Alabaster in the shared template.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const BHM = '(205) 991-2882', ALA = '(205) 940-6360', ALX = '(256) 234-6162', HSV = '(256) 937-7676';
const EXPECTED = {
  'over-the-mountain': BHM,
  'north-birmingham': BHM,
  'east-birmingham': BHM,
  'south-birmingham': ALA,
  'lake-martin-area': ALX,
  'north-alabama': HSV,
};
const DEFAULT_PHONE = ALA;

let fail = 0;
const out = (ok, msg) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fail++; };

function officePhone(src) {
  const m = src.match(/"office"\s*:\s*\{[^}]*?"phone"\s*:\s*"([^"]+)"/s)
    || src.match(/\boffice\s*:\s*\{[^}]*?\bphone\s*:\s*['"]([^'"]+)['"]/s);
  return m ? m[1] : DEFAULT_PHONE;
}

out(officePhone('const cfg = { "slug": "x", "name": "X" }') === ALA, 'self-test: missing office reads as Alabaster default');
out(officePhone('const cfg = { "office": { "name": "Birmingham", "phone": "(205) 991-2882" } }') === BHM, 'self-test: office phone is read');

const appDir = join(ROOT, 'app');
const clusters = readdirSync(appDir).filter(d => {
  const file = join(appDir, d, 'page.tsx');
  return existsSync(file) && /ClusterAreaPage/.test(readFileSync(file, 'utf8'));
});
out(clusters.length >= Object.keys(EXPECTED).length, `found ${clusters.length} cluster pages (expected at least ${Object.keys(EXPECTED).length})`);

for (const slug of clusters) {
  const src = readFileSync(join(appDir, slug, 'page.tsx'), 'utf8');
  const want = EXPECTED[slug];
  if (!want) {
    out(false, `/${slug} is a cluster page with no expected office: add it to EXPECTED in this test`);
    continue;
  }
  const got = officePhone(src);
  const fallback = got === DEFAULT_PHONE && !/"office"|\boffice\s*:/.test(src);
  out(got === want, `/${slug} shows ${got}${got === want ? '' : `, expected ${want}`}${fallback ? ' (fell back to Alabaster)' : ''}`);
}

console.log(fail ? `\n${fail} cluster office check(s) failed` : `\nall ${clusters.length} cluster pages show their serving office`);
process.exit(fail ? 1 : 0);
