// Guard: the earned-mention tracker is valid, and the shared helpers behave.
// A "live" row without a dated, opened public URL is exactly the overclaim this
// tracker exists to prevent, so the schema check is the main point.
import assert from "node:assert/strict";
import { loadTracker, validateTracker, staleAlerts, openSourcesFor } from "../agents/lib/earned-mentions.mjs";

const t = loadTracker();
const errs = validateTracker(t);
if (errs.length) {
  console.error("earned-mentions: FAIL\n  " + errs.join("\n  "));
  process.exit(1);
}

// Negative cases: the validator must reject an unverified "live" row and a bad status.
assert.ok(validateTracker({ rows: [{ id: "x", source: "s", market: "m", status: "live", publishedUrl: null, verifiedAt: null }] }).length > 0);
assert.ok(validateTracker({ rows: [{ id: "x", source: "s", market: "m", status: "published" }] }).length > 0);
assert.ok(validateTracker({ rows: [{ id: "x", source: "s", market: "m", status: "sent" }] }).length > 0);

// Stale logic on a fixed date.
const fx = { rows: [
  { id: "a", source: "bbb.org", market: "statewide", status: "replied", pitchDate: "2026-08-25", lastActionDate: "2026-08-25", aiCitedIn: 5, nextAction: "follow up" },
  { id: "b", source: "cr", market: "huntsville", status: "live", publishedUrl: "https://e", verifiedAt: "2026-12-09" },
  { id: "c", source: "cr", market: "birmingham", status: "live", publishedUrl: "https://e", verifiedAt: "2026-10-01" },
  { id: "d", source: "x", market: "huntsville", status: "declined" },
] };
const al = staleAlerts(fx, new Date("2026-12-10T12:00:00Z"));
assert.deepEqual(al.map((a) => a.id).sort(), ["a", "c"]);
assert.equal(al.find((a) => a.id === "a").severity, "warning");
assert.deepEqual(openSourcesFor(fx, "huntsville").map((r) => r.id), ["a"]);

console.log(`earned-mentions: PASS — ${t.rows.length} rows valid; stale and market helpers behave`);
