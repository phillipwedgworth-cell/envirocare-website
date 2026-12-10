// Guard: the weekly SEO digest header names the NEWEST Local Falcon run and shows
// the range when markets ran on different dates (Dec 8 2026 digest said "Nov 27").
import assert from 'node:assert/strict';
import { buildDigest } from '../agents/seo-snapshot.mjs';

const loc = (location, run_date) => ({ location, run_date, agg_solv: 10, keywords: [{ keyword: 'k', arp: 3, solv: 10 }] });
const mixed = buildDigest('2026-12-09', [loc('Huntsville', '2026-12-09'), loc('Alex City', '2026-11-27')], 0);
const head = mixed.split('\n')[0];
assert.match(head, /^Snapshot 12\/9\/2026/);
assert.match(head, /from 11\/27\/2026 to 12\/9\/2026/);
const same = buildDigest('2026-12-09', [loc('Huntsville', '2026-12-09')], 0).split('\n')[0];
assert.equal(same, 'Snapshot 12/9/2026:');
console.log('seo-snapshot-digest: PASS — header uses the newest run and shows the date range');
