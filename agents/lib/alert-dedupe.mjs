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

/**
 * One full report per Central weekday, on the first run that day.
 * prev = { day } from the last report that was sent, or null. Pure: the caller stores `next`.
 */
export function dailyReportDecision(prev, now) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map((p) => [p.type, p.value]));
  const day = `${parts.year}-${parts.month}-${parts.day}`;
  if (parts.weekday === 'Sat' || parts.weekday === 'Sun') return { send: false, reason: 'weekend', next: null };
  if (Number(parts.hour) < 5) return { send: false, reason: 'late run from the day before', next: null };
  if (prev && prev.day === day) return { send: false, reason: 'already sent today', next: null };
  return { send: true, reason: 'first run of the day', next: { day } };
}
