// lib/fleet/sync-days.ts
// Which Fieldster dates the jobs sync pulls on a given run. No imports, so the
// offline test (scripts/test-fleet-jobs-sync.mjs) can load it with plain Node.
//
// Morning run (before 10 AM Central): the previous business day (the 6:54
// chemical check's CHECK DATE and the 7:23 tech stops report date) and the
// business day before it (the chemical check's FOLLOW-UP DATE).
// Midday run (10 AM or later): today, for the 1 PM chemical check.
// Weekends: nothing at midday; a weekend morning run still refreshes Friday.

const TZ = "America/Chicago";

export const ctDate = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
export const ctHour = (d: Date) => Number(d.toLocaleString("en-US", { timeZone: TZ, hour: "numeric", hour12: false })) % 24;

/** Day of week (0 = Sunday) of a YYYY-MM-DD calendar date. */
const dow = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay();

/** The weekday before a YYYY-MM-DD date (Monday -> Friday). */
export function businessDayBefore(day: string) {
  const d = new Date(`${day}T12:00:00Z`);
  do d.setUTCDate(d.getUTCDate() - 1); while ([0, 6].includes(d.getUTCDay()));
  return d.toISOString().slice(0, 10);
}

export function syncDays(now = new Date()): { run: "morning" | "midday"; days: string[] } {
  const today = ctDate(now);
  if (ctHour(now) < 10) {
    const prev = businessDayBefore(today);
    return { run: "morning", days: [prev, businessDayBefore(prev)] };
  }
  return { run: "midday", days: [0, 6].includes(dow(today)) ? [] : [today] };
}
