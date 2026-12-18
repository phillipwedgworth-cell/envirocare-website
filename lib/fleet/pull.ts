// lib/fleet/pull.ts
// Builds one report date's fleet rows from APIs only (no browser):
//   Ford Pro trips + our own 2-minute position trail (fleet_positions),
//   Bouncie trips with GPS trails, Fieldster appointments (route, $, lat/lon).
// Writes fleet_jobs, fleet_stops, fleet_driving_events for that date with
// source 'fordpro_api' / 'bouncie_api' / 'fieldster_api', replacing any earlier
// API rows for the date (so a re-run is safe). Rows from other sources stay.
//
// What the APIs cannot give (and the 7:23 report must say so):
//   - Ford speeding / harsh events (no API endpoint), chemicals (Fieldster API has
//     none), Done-vs-Pending (API shows every unposted job as "pending").
import { fordVehicles, fordTrips, fordGet } from "@/lib/fleet/fordpro";
import { bouncieVehicles, bouncieTrips } from "@/lib/fleet/bouncie";
import { sbSelect, sbInsert, sbDelete } from "@/lib/fleet/supabase-rest";
import { metersBetween, reverseGeocode } from "@/lib/fleet/geo";
import { cleanEnv } from "@/lib/env-url";
import { jobVisits, jobFlags, PIN_OFF_M, type Pt } from "@/lib/fleet/rules";

const KM_TO_MI = 0.621371;
const TZ = "America/Chicago";
const MATCH_M = 150;        // stop within 150 m of a job's Fieldster lat/lon = that job
const STOP_MIN = 2;         // ignore stops shorter than 2 minutes
const DWELL_M = 60;         // trail points within 60 m of each other = not moving

export type Job = { id: number; time_in?: string | null; time_out?: string | null; locked?: boolean | null; chemicals?: any[] | null; detail_error?: number | null; appt: string; route: string; customer: string; customer_number: string; address: string; lat: number; lon: number; service: string; value: number; time: string; status: string };

/** Offset like "-06:00" for America/Chicago at a given instant. */
function ctOffset(d: Date) {
  const s = d.toLocaleString("en-US", { timeZone: TZ, timeZoneName: "shortOffset" });
  const m = s.match(/GMT([+-]\d+)/);
  const h = m ? Number(m[1]) : -6;
  return `${h < 0 ? "-" : "+"}${String(Math.abs(h)).padStart(2, "0")}:00`;
}
const ctDate = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
const ctHour = (d: Date) => Number(d.toLocaleString("en-US", { timeZone: TZ, hour: "numeric", hour12: false })) % 24;
const ctDow = (d: Date) => new Date(d.toLocaleString("en-US", { timeZone: TZ })).getDay();

/** Previous business day in Central time (Monday -> Friday). */
export function previousBusinessDay(now = new Date()) {
  const d = new Date(`${ctDate(now)}T12:00:00${ctOffset(now)}`);
  do d.setUTCDate(d.getUTCDate() - 1); while ([0, 6].includes(ctDow(d)));
  return ctDate(d);
}

/** Window: report date 00:00 CT through the next business morning 08:00 CT. */
export function windowFor(day: string) {
  const start = new Date(`${day}T00:00:00${ctOffset(new Date(`${day}T12:00:00Z`))}`);
  const next = new Date(start);
  do next.setUTCDate(next.getUTCDate() + 1); while ([0, 6].includes(ctDow(new Date(next.getTime() + 12 * 3600e3))));
  const end = new Date(`${ctDate(new Date(next.getTime() + 12 * 3600e3))}T08:00:00${ctOffset(next)}`);
  return { start, end };
}

/** True when a moment breaks the truck rule: weekdays 5 PM-6 AM, or any time Sat/Sun. */
export function afterHours(d: Date) {
  const dow = ctDow(d), h = ctHour(d);
  return dow === 0 || dow === 6 ? "weekend" : h >= 17 || h < 6 ? "after_hours" : null;
}

export async function fieldsterJobs(day: string): Promise<Job[]> {
  const key = cleanEnv("FIELDSTER_API_TOKEN") || cleanEnv("FIELDSTER_API_KEY");
  if (!key) throw new Error("FIELDSTER_API_TOKEN not set");
  const out: Job[] = [];
  for (let page = 0; page < 20; page++) {
    const r = await fetch(`https://envirocare.key7app.com/api/appointments?page=${page}&page_size=1000&appointment_date_start=${day}&appointment_date_end=${day}`,
      { headers: { "Key7-Authentication": key, accept: "application/json" } });
    if (!r.ok) throw new Error(`Fieldster appointments HTTP ${r.status}`);
    const rows: any[] = await r.json();
    for (const a of rows) {
      if (String(a.appointment_date).slice(0, 10) !== day || a.cancelled_date) continue;
      const sl = a.service_location || {}, c = a.service_customer || a.billing_customer || {};
      out.push({
        id: a.id, appt: a.appointment_number, route: a.route?.name || "(no route)", customer: c.customer_name || sl.name || "",
        customer_number: c.customer_number || "", address: [sl.address1, sl.city, sl.zip].filter(Boolean).join(", "),
        lat: Number(sl.latitude), lon: Number(sl.longitude), service: a.description || "", value: Number(a.production_value || 0),
        time: String(a.appointment_date).slice(11, 16), status: a.completed_date ? "completed" : a.status,
      });
    }
    if (rows.length < 1000) break;
  }
  // The list endpoint has no chemicals or check-in times; each job's detail does
  // (verified 2026-12-01). Fetched 8 at a time: one after another took longer than
  // the function's time limit on a 165-job day.
  const det = await fieldsterDetails(out.map((j) => j.id), key);
  for (const j of out) Object.assign(j, det[j.id] || {});
  return out;
}

/** Detail fields per appointment id, fetched 8 at a time. Some details answer HTTP
 *  500 (a Fieldster bug); those keep detail_error and no guessed values. */
export async function fieldsterDetails(ids: (number | string)[], key?: string) {
  key = key || cleanEnv("FIELDSTER_API_TOKEN") || cleanEnv("FIELDSTER_API_KEY");
  const res: Record<string, any> = {};
  const queue = [...ids];
  async function worker() {
    for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
      try {
        const get = () => fetch(`https://envirocare.key7app.com/api/appointments/${id}`, { headers: { "Key7-Authentication": key!, accept: "application/json" } });
        // Retry each failed detail once (the reports' rule for Fieldster's HTTP 500 bug),
        // whether Fieldster answered an error or the connection dropped.
        let r = await get().catch(() => null);
        if (!r?.ok) { await new Promise((ok) => setTimeout(ok, 500)); r = await get(); }
        if (!r.ok) { res[id] = { detail_error: r.status }; continue; }
        const d = await r.json();
        res[id] = {
          time_in: d.mobile_time_in ?? null, time_out: d.mobile_time_out ?? null, locked: d.locked ?? null,
          detail_status: d.status ?? null, notes: d.mobile_notes ?? null,
          chemicals: (d.chemicals || []).map((c: any) => ({
            product: c.chemical?.name, units: c.units, unit: c.unit_of_measure?.name, method: c.equipment?.name, dilution: c.dilution_factor,
            // Passed through as Fieldster sends them, for the chemical check's label rules
            // (lawn vs inside, target pest) and lot tracking.
            lot: c.lot_number ?? null, locations: c.locations ?? null, target_pests: c.target_pests ?? null,
          })),
        };
      } catch (e: any) { res[id] = { detail_error: e?.message || String(e) }; }
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker));
  return res;
}

/** Nearest job within MATCH_M, preferring the truck's own route over another tech's. */
function nearestJob(pt: [number, number], jobs: Job[], route?: string) {
  const near = jobs
    .filter((j) => isFinite(j.lat))
    .map((job) => ({ job, m: metersBetween(pt, [job.lat, job.lon]) }))
    .filter((x) => x.m <= MATCH_M)
    .sort((a, b) => Number(b.job.route === route) - Number(a.job.route === route) || a.m - b.m);
  return near[0] ?? null;
}

/** Stops from a timed trail: consecutive points within DWELL_M for >= STOP_MIN. */
export function dwellStops(points: { at: Date; lat: number; lon: number }[]) {
  const stops: { arrive: Date; leave: Date; lat: number; lon: number }[] = [];
  let i = 0;
  while (i < points.length) {
    let j = i;
    while (j + 1 < points.length && metersBetween([points[i].lat, points[i].lon], [points[j + 1].lat, points[j + 1].lon]) <= DWELL_M) j++;
    const min = (points[j].at.getTime() - points[i].at.getTime()) / 60000;
    if (min >= STOP_MIN) stops.push({ arrive: points[i].at, leave: points[j].at, lat: points[i].lat, lon: points[i].lon });
    i = j + 1;
  }
  return stops;
}

export async function pullDay(day: string, { write = true } = {}) {
  const { start, end } = windowFor(day);
  const pulledAt = new Date().toISOString();
  const trucks = await sbSelect("fleet_trucks", "select=*");
  const tracked = trucks.filter((t: any) => t.tracked);
  const byVin = new Map(tracked.filter((t: any) => t.vin).map((t: any) => [t.vin, t]));
  const notes: string[] = [];
  const stops: any[] = [], events: any[] = [];
  const positionsByTech = new Map<string, Pt[]>(); // Ford trucks: every 2-minute reading, engine on or off (rules 1-2)

  let jobs: Job[] = [];
  try { jobs = await fieldsterJobs(day); } catch (e: any) { notes.push(`Fieldster: ${e.message}`); }

  const addStop = async (truck: any, source: string, arrive: Date, leave: Date, lat: number, lon: number, how: string) => {
    const match = nearestJob([lat, lon], jobs, truck.tech);
    stops.push({
      report_date: day, truck_key: truck.truck_key, tech: truck.tech, arrive_at: arrive.toISOString(),
      minutes: Math.round((leave.getTime() - arrive.getTime()) / 6000) / 10, kind: match ? "customer" : how,
      address: match ? `${match.job.customer} — ${match.job.address}` : (await reverseGeocode(lat, lon)) || `${lat.toFixed(5)},${lon.toFixed(5)}`,
      match_kind: match ? `${Math.round(match.m)} m` : null, fieldster_appt: match?.job.appt ?? null,
      fieldster_customer: match?.job.customer_number ?? null, service: match?.job.service ?? null, source, pulled_at: pulledAt,
    });
  };
  const addTripEvents = (truck: any, source: string, s: Date, e: Date, miles: number, extra: any = {}) => {
    events.push({ event_date: day, truck_key: truck.truck_key, tech: truck.tech, event_type: "trip", at: s.toISOString(),
      miles: Math.round(miles * 10) / 10, detail: `${s.toISOString()} -> ${e.toISOString()}`, source, pulled_at: pulledAt, ...extra });
    for (const when of [s, e]) {
      const kind = afterHours(when);
      if (kind) {
        events.push({ event_date: day, truck_key: truck.truck_key, tech: truck.tech, event_type: kind, at: s.toISOString(),
          miles: Math.round(miles * 10) / 10, detail: `trip ${s.toISOString()} -> ${e.toISOString()}`, source, pulled_at: pulledAt });
        break;
      }
    }
  };

  // ---- Ford Pro: ignition trips, ignition-off gaps, and engine-on dwell stops from our own trail.
  try {
    for (const v of await fordVehicles()) {
      const truck: any = byVin.get(v.vin);
      if (!truck) continue; // untracked (e.g. #19) or unmapped: never stored
      const trips = (await fordTrips(v.vehicleUuid, start.toISOString(), end.toISOString()))
        .sort((a: any, b: any) => a.startedAt.localeCompare(b.startedAt));
      for (const [i, t] of trips.entries()) {
        const s = new Date(t.startedAt), e = new Date(t.endedAt);
        addTripEvents(truck, "fordpro_api", s, e, (t.tripDistance || 0) * KM_TO_MI);
        const next = trips[i + 1];
        if (next && ctDate(e) === day) {
          const gapMin = (new Date(next.startedAt).getTime() - e.getTime()) / 60000;
          if (gapMin >= STOP_MIN) await addStop(truck, "fordpro_api", e, new Date(next.startedAt), t.endPosition.latitude, t.endPosition.longitude, "ignition off");
        }
      }
      let trail: { at: Date; lat: number; lon: number }[] = [];
      try {
        const all = (await sbSelect("fleet_positions",
          `truck_key=eq.${encodeURIComponent(truck.truck_key)}&at=gte.${start.toISOString()}&at=lt.${end.toISOString()}&order=at.asc&select=at,lat,lon,ignition`));
        positionsByTech.set(String(truck.tech).toLowerCase(), all.map((p: any) => ({ at: new Date(p.at), lat: p.lat, lon: p.lon })));
        trail = all.filter((p: any) => p.ignition === "ON").map((p: any) => ({ at: new Date(p.at), lat: p.lat, lon: p.lon }));
      } catch { /* fleet_positions not created yet (supabase/fleet-api.sql) */ }
      if (!trail.length) notes.push(`${truck.label}: no 2-minute position trail for ${day}, so engine-on stops are not visible`);
      for (const st of dwellStops(trail)) if (ctDate(st.arrive) === day) await addStop(truck, "fordpro_api_trail", st.arrive, st.leave, st.lat, st.lon, "engine on");
    }
  } catch (e: any) { notes.push(`Ford Pro: ${e.message}`); }

  // ---- Bouncie: trips (max speed, idle), gaps = engine-off stops, GPS trail passes by jobs.
  try {
    const btrucks = new Map(tracked.filter((t: any) => t.source === "bouncie").map((t: any) => [t.tech.toLowerCase(), t]));
    for (const v of await bouncieVehicles()) {
      const name = String(v.nickName || "").replace(/\s+/g, " ").trim().toLowerCase();
      const truck: any = [...btrucks.entries()].find(([k]) => name.startsWith(k))?.[1];
      if (!truck) { notes.push(`Bouncie vehicle "${v.nickName}" not in fleet_trucks`); continue; }
      const trips = (await bouncieTrips(v.imei, start.toISOString(), end.toISOString()))
        .filter((t: any) => t.endTime).sort((a: any, b: any) => a.startTime.localeCompare(b.startTime));
      for (const [i, t] of trips.entries()) {
        const s = new Date(t.startTime), e = new Date(t.endTime);
        addTripEvents(truck, "bouncie_api", s, e, t.distance || 0, { mph: Math.round(t.maxSpeed || 0) });
        if ((t.maxSpeed || 0) >= 80) events.push({ event_date: day, truck_key: truck.truck_key, tech: truck.tech, event_type: "speeding", at: s.toISOString(),
          mph: Math.round(t.maxSpeed), miles: Math.round(t.distance * 10) / 10, detail: `trip max ${t.maxSpeed.toFixed(1)} mph (Bouncie gives no speed limit)`, source: "bouncie_api", pulled_at: pulledAt });
        if ((t.totalIdleDuration || 0) >= 3600) events.push({ event_date: day, truck_key: truck.truck_key, tech: truck.tech, event_type: "idle", at: s.toISOString(),
          miles: Math.round(t.distance * 10) / 10, detail: `${Math.round(t.totalIdleDuration / 60)} min idling in one trip`, source: "bouncie_api", pulled_at: pulledAt });
        const next = trips[i + 1];
        const endPt = t.gps?.coordinates?.at?.(-1);
        if (next && endPt && ctDate(e) === day) {
          const gapMin = (new Date(next.startTime).getTime() - e.getTime()) / 60000;
          if (gapMin >= STOP_MIN) await addStop(truck, "bouncie_api", e, new Date(next.startTime), endPt[1], endPt[0], "ignition off");
        }
        // Engine-on visits: the trail passes within MATCH_M of a job on this route (no time on GPS points).
        for (const j of jobs.filter((j) => j.route === truck.tech && isFinite(j.lat))) {
          const m = Math.min(...(t.gps?.coordinates || []).map((c: number[]) => metersBetween([c[1], c[0]], [j.lat, j.lon])));
          if (m <= MATCH_M && !stops.some((st) => st.fieldster_appt === j.appt))
            stops.push({ report_date: day, truck_key: truck.truck_key, tech: truck.tech, arrive_at: s.toISOString(), minutes: null, kind: "customer (engine on, minutes unknown)",
              address: `${j.customer} — ${j.address}`, match_kind: `trail ${Math.round(m)} m`, fieldster_appt: j.appt, fieldster_customer: j.customer_number,
              service: j.service, source: "bouncie_api_trail", pulled_at: pulledAt });
        }
      }
    }
  } catch (e: any) { notes.push(`Bouncie: ${e.message}`); }

  // Rules 1, 2, 5, 6, 7 (lib/fleet/rules.ts): time at each job and its flags.
  const ruled = new Map<string, any>();
  for (const j of jobs) {
    const pts = positionsByTech.get(String(j.route).split(" ")[0].toLowerCase());
    if (!pts || !isFinite(j.lat)) continue; // Bouncie trucks and Lex: minutes come from engine-off stops only (rule 3)
    let visits = jobVisits(pts, j);
    if (!visits.length) visits = jobVisits(pts, j, PIN_OFF_M);
    const at = (t?: string | null) => (t ? new Date(`${day}T${t}${ctOffset(new Date(`${day}T12:00:00Z`))}`) : null);
    const pest = !/SENTRICON|TERMITE/i.test(j.service);
    ruled.set(j.appt, jobFlags({ service: j.service, done: true, visits, appIn: at(j.time_in), appOut: at(j.time_out), pest,
      chemicals: j.chemicals ? j.chemicals.length : null }));
  }

  const jobRows = jobs.map((j) => ({
    report_date: day, appt: j.appt, customer: j.customer, tech: j.route, status: j.status, address: `${j.customer} — ${j.address}`,
    service_type: null, primary_service: j.service, gps_visited: stops.some((s) => s.fieldster_appt === j.appt),
    gps_minutes: ruled.get(j.appt)?.minutes ?? (stops.filter((s) => s.fieldster_appt === j.appt).reduce((n, s) => n + (s.minutes || 0), 0) || null),
    rule_flags: ruled.get(j.appt) ? [...ruled.get(j.appt).red.map((x: string) => `RED: ${x}`), ...ruled.get(j.appt).check.map((x: string) => `CHECK: ${x}`)] : null,
    chemicals: j.chemicals ?? null, has_chemicals: j.chemicals ? j.chemicals.length > 0 : null, pulled_at: pulledAt,
    mobile_time_in: j.time_in ?? null, mobile_time_out: j.time_out ?? null, detail_error: j.detail_error ?? null,
    customer_number: j.customer_number, route: j.route, appt_time: j.time, production_value: j.value, lat: j.lat, lon: j.lon, source: "fieldster_api",
  }));

  if (write) {
    for (const src of ["fordpro_api", "fordpro_api_trail", "bouncie_api", "bouncie_api_trail"]) {
      await sbDelete("fleet_stops", `report_date=eq.${day}&source=eq.${src}`);
      await sbDelete("fleet_driving_events", `event_date=eq.${day}&source=eq.${src}`);
    }
    await sbInsert("fleet_stops", stops);
    await sbInsert("fleet_driving_events", events);
    try {
      await sbInsert("fleet_jobs", jobRows, { onConflict: "report_date,appt", merge: true });
    } catch {
      // Columns from supabase/fleet-api.sql not added yet: store the base columns only.
      const base = jobRows.map(({ customer_number, route, appt_time, production_value, lat, lon, source, mobile_time_in, mobile_time_out, detail_error, rule_flags, ...rest }) => rest);
      await sbInsert("fleet_jobs", base, { onConflict: "report_date,appt", merge: true });
      notes.push("fleet_jobs extra columns missing; stored base columns only");
    }
  }
  return { day, window: { start: start.toISOString(), end: end.toISOString() }, jobs: jobRows.length, stops: stops.length, events: events.length, notes, ...(write ? {} : { stops, events, jobRows }) };
}

/** One 2-minute poll: live position + ignition for every tracked Ford truck. */
export async function pollPositions() {
  const trucks = (await sbSelect("fleet_trucks", "tracked=eq.true&source=eq.fordpro&select=truck_key,vin"));
  const byVin = new Map(trucks.map((t: any) => [t.vin, t.truck_key]));
  const rows: any[] = [];
  for (const v of await fordVehicles()) {
    const key = byVin.get(v.vin);
    if (!key) continue;
    const r = await fordGet(`/v2/vehicles/${encodeURIComponent(v.vehicleUuid)}/status`, { signalFilter: "position,ignitionState,odometer" });
    const sig = r.data?.signals;
    if (!r.ok || !sig?.position) continue;
    rows.push({ truck_key: key, at: sig.position.timestamp, lat: sig.position.latitude, lon: sig.position.longitude,
      ignition: sig.ignitionState?.status ?? null, odometer_km: sig.odometer?.value ?? null });
  }
  await sbInsert("fleet_positions", rows, { onConflict: "truck_key,at" });
  return rows.length;
}
