// Offline test for lib/fleet/sync-days.ts: which Fieldster dates each run of
// /api/fleet/jobs pulls. No network. Runs on Node 22+ (TypeScript types stripped).
import assert from "node:assert/strict";
import { syncDays, businessDayBefore } from "../lib/fleet/sync-days.ts";

// Central is UTC-6 in December, UTC-5 in July.
const at = (iso) => new Date(iso);

// Vercel cron 11:45 UTC on Fri 2026-12-18 = 5:45 AM CST: Thursday + Wednesday.
assert.deepEqual(syncDays(at("2026-12-18T11:45:00Z")), { run: "morning", days: ["2026-12-17", "2026-12-16"] });
// Monday morning: Friday + Thursday.
assert.deepEqual(syncDays(at("2026-12-21T11:45:00Z")), { run: "morning", days: ["2026-12-18", "2026-12-17"] });
// Tuesday morning: Monday + Friday.
assert.deepEqual(syncDays(at("2026-12-22T11:45:00Z")), { run: "morning", days: ["2026-12-21", "2026-12-18"] });
// Summer (CDT): 11:45 UTC = 6:45 AM, still a morning run.
assert.deepEqual(syncDays(at("2027-07-14T11:45:00Z")), { run: "morning", days: ["2027-07-13", "2027-07-12"] });
// 17:45 / 18:45 UTC = 11:45 AM / 12:45 PM CST: today only.
assert.deepEqual(syncDays(at("2026-12-18T17:45:00Z")), { run: "midday", days: ["2026-12-18"] });
assert.deepEqual(syncDays(at("2026-12-18T18:45:00Z")), { run: "midday", days: ["2026-12-18"] });
// Late evening UTC that is still the same Central day.
assert.deepEqual(syncDays(at("2026-12-19T03:00:00Z")), { run: "midday", days: ["2026-12-18"] });
// Saturday midday: nothing.
assert.deepEqual(syncDays(at("2026-12-19T18:45:00Z")), { run: "midday", days: [] });
assert.equal(businessDayBefore("2026-12-21"), "2026-12-18");
assert.equal(businessDayBefore("2027-01-01"), "2026-12-31");
console.log("✓ fleet jobs sync: morning pulls the previous business day and the one before; midday pulls today; weekends skip midday");
