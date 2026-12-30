// Guards the watchdog's reading of fleet-jobs-sync output (patch 0050).
// Caught case: rows like the 2026-12-29 11:47 UTC one logged status 'ok' with
// "HIGH DETAIL ERRORS (43% of jobs)" and the watchdog listed nothing.
import { fleetDetailFinding } from '../agents/watchdog.mjs';

const real = { status: 'ok', output: '2026-12-28: 80 jobs, 31 finished (1 posted), 20 with chemicals (62 lines), 34 detail errors (0 kept from an earlier pull), 0 removed, 80 stored — HIGH DETAIL ERRORS (43% of jobs): chemicals unreadable for Josh 13/13, Kaleb 11/12, Zane Jantz 10/12; 2026-12-25: 1 jobs' };
const cases = [
  ['real 12-29 row is flagged', real, l => l && l.includes('Josh 13/13') && l.includes('2026-12-28') && !l.includes('2026-12-25')],
  ['route-only warning flagged', { status: 'ok', output: '2026-12-30: 41 jobs, 10 detail errors, 41 stored — HIGH DETAIL ERRORS: chemicals unreadable for Zane Jantz 6/6' }, l => l && l.includes('Zane Jantz 6/6')],
  ['clean row is NOT flagged (must pass)', { status: 'ok', output: '2026-12-30: 31 jobs, 15 finished (0 posted), 5 with chemicals (24 lines), 4 detail errors (0 kept from an earlier pull), 0 removed, 31 stored' }, l => l === null],
  ['"detail errors" alone is NOT flagged (must pass)', { status: 'ok', output: '2026-12-30: 2 detail errors' }, l => l === null],
  ['no row', undefined, l => l === null],
  ['null output', { status: 'ok', output: null }, l => l === null],
];
let bad = 0;
for (const [label, row, check] of cases) {
  const got = fleetDetailFinding(row);
  if (check(got)) console.log(`  ok  ${label}`); else { bad++; console.log(`FAIL ${label}: ${got}`); }
}
console.log(bad ? `${bad} failing` : `${cases.length}/${cases.length} correct`);
process.exit(bad ? 1 : 0);
