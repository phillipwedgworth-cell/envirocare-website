// Rules for the daily technician report. docs/fleet-report-rules.md explains each one.
// Minimum minutes set by Phillip 12/1/2026; change them here and every report follows.
import { metersBetween } from "@/lib/fleet/geo";

export const VISIT_M = 150;       // rule 1: a truck reading within 150 m of the job's Fieldster pin = at the job
export const PIN_OFF_M = 500;     // rule 2: pin is off; within 500 m around the app's check-in still counts ("pin off")
export const REVISIT_GAP_MIN = 2; // a trip out of the circle shorter than this does not split a visit
export const LONG_FACTOR = 4;     // rule 7: a visit 4x the minimum or longer is CHECK
export const NONCUSTOMER_STOP_MIN = 30;

/** Rule 5: minimum minutes on site by Fieldster service code / name. */
export function minimumMinutes(service: string): number {
  const s = (service || "").toUpperCase();
  if (/INITIAL/.test(s)) return 30;
  if (/SENTRICON INSTALL/.test(s)) return 45;
  if (/TERMITE INSPECTION/.test(s)) return 20;
  if (/SENTRICON/.test(s)) return 20;
  if (/^(GPQ|EPQ)\b/.test(s) || /QUARTERLY/.test(s)) return 20;
  if (/^(GPM|EPM|GPB)\b/.test(s) || /MONTHLY/.test(s)) return 15;
  return 15;
}

export type Pt = { at: Date; lat: number; lon: number };
export type Visit = { arrive: Date; leave: Date; minutes: number; closest_m: number; radius_m: number };

/** Rule 1/2: visits to one job from a timed trail (engine on or off), first to last reading inside the radius. */
export function jobVisits(points: Pt[], job: { lat: number; lon: number }, radius = VISIT_M): Visit[] {
  const out: Visit[] = [];
  let cur: Visit | null = null;
  let outSince: Date | null = null;
  for (const p of points) {
    const m = metersBetween([p.lat, p.lon], [job.lat, job.lon]);
    if (m <= radius) {
      if (cur && outSince && (p.at.getTime() - outSince.getTime()) / 60000 >= REVISIT_GAP_MIN) { out.push(cur); cur = null; }
      outSince = null;
      if (!cur) cur = { arrive: p.at, leave: p.at, minutes: 0, closest_m: m, radius_m: radius };
      cur.leave = p.at; cur.closest_m = Math.min(cur.closest_m, m);
    } else if (cur && m > radius * 2 && !outSince) outSince = p.at;
  }
  if (cur) out.push(cur);
  for (const v of out) v.minutes = Math.round((v.leave.getTime() - v.arrive.getTime()) / 60000);
  return out;
}

/** Rules 6 and 7 for one job. Returns RED/CHECK reasons; empty = ok. */
export function jobFlags(j: { service: string; done: boolean; visits: Visit[]; appIn?: Date | null; appOut?: Date | null; engineOnUnknown?: boolean; chemicals?: number | null; pest: boolean }) {
  const red: string[] = [], check: string[] = [];
  const min = minimumMinutes(j.service);
  const total = j.visits.reduce((n, v) => n + v.minutes, 0);
  if (j.done && !j.visits.length && !j.engineOnUnknown) red.push("done, no truck within 500 m");
  if (j.visits.length && total < min) red.push(`short: ${total} of ${min} min`);
  if (j.visits.length && total >= min * LONG_FACTOR) check.push(`long: ${total} min`);
  const TOL = 10 * 60000; // finishing the ticket in the truck right after leaving is normal
  const within = (t?: Date | null) => !t || j.visits.some((v) => t.getTime() >= v.arrive.getTime() - TOL && t.getTime() <= v.leave.getTime() + TOL);
  if (j.appIn && !within(j.appIn)) red.push("app check-in while truck elsewhere");
  if (j.visits.length && j.appOut && within(j.appIn) && !within(j.appOut)) check.push("app check-out more than 10 min after truck left");
  if (j.done && j.pest && j.chemicals === 0) red.push("pest job, no chemicals");
  return { minimum: min, minutes: total, red, check };
}

/** Rule 6: weekday 5 PM-6 AM or any time Saturday/Sunday (America/Chicago). */
export function offHours(d: Date): "weekend" | "after_hours" | null {
  const ct = new Date(d.toLocaleString("en-US", { timeZone: "America/Chicago" }));
  const day = ct.getDay(), h = ct.getHours();
  if (day === 0 || day === 6) return "weekend";
  if (h >= 17 || h < 6) return "after_hours";
  return null;
}
