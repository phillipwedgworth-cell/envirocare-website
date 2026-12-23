// agents/lib/alert-dedupe.mjs
// A-4 / F21 (Wednesday pass 2026-12-23): lead-coordinator emailed the same
// "N lead callback(s) overdue" alert 2-3 times a day with nothing changed. The
// midday/afternoon alert now goes out only when the overdue SET changed since the
// last alert sent that Central day. The morning full report is unchanged.

// fingerprint: sorted lead ids, so order never matters.
export function overdueFingerprint(ids) {
  return [...new Set((ids || []).map(String))].sort().join(",");
}

// prev: { day, fp } from agent_state or null. Returns { send, next, reason }.
export function overdueAlertDecision(prev, ids, ctDay) {
  const fp = overdueFingerprint(ids);
  const next = { day: ctDay, fp, count: fp ? fp.split(",").length : 0 };
  if (!fp) return { send: false, next: prev, reason: "nothing overdue" };
  if (!prev || prev.day !== ctDay) return { send: true, next, reason: "first overdue alert today" };
  if (prev.fp !== fp) return { send: true, next, reason: "overdue list changed since the last alert" };
  return { send: false, next: prev, reason: "same overdue list already alerted today" };
}
