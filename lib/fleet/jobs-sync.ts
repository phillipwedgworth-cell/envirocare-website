// lib/fleet/jobs-sync.ts
// Copies one day's Fieldster appointments, with each job's check-in/out times
// and chemicals, into Supabase fleet_jobs (source 'fieldster_api').
//
// WHY: the staff reports (6:54 AM and 1 PM chemical checks, 7:23 AM tech stops)
// now run as Claude cloud routines, and those routines' network cannot reach
// envirocare.key7app.com (proxy 403 on every shadow run Dec 11-15, 2026). They
// can read Supabase. Vercel already holds the Fieldster token, so Vercel pulls
// and the routines read fleet_jobs.
//
// Read-only on Fieldster (GET only, via fieldsterJobs in pull.ts). Only the
// columns below are written, so the GPS columns that /api/fleet/pull fills
// (gps_visited, gps_minutes, rule_flags) are left as they are.
import { fieldsterJobs } from "@/lib/fleet/pull";
import { sbInsert, sbDelete, sbSelect } from "@/lib/fleet/supabase-rest";

export const SYNC_AGENT = "fleet-jobs-sync";

export async function syncJobsDay(day: string) {
  const pulledAt = new Date().toISOString();
  const jobs = await fieldsterJobs(day); // throws if the appointment list call fails
  const rows = jobs.map((j) => ({
    report_date: day, appt: j.appt, customer: j.customer, tech: j.route, route: j.route, status: j.status,
    address: `${j.customer} — ${j.address}`, primary_service: j.service, customer_number: j.customer_number,
    appt_time: j.time, production_value: j.value, lat: isFinite(j.lat) ? j.lat : null, lon: isFinite(j.lon) ? j.lon : null,
    mobile_time_in: j.time_in ?? null, mobile_time_out: j.time_out ?? null, detail_error: typeof j.detail_error === "number" ? j.detail_error : j.detail_error ? -1 : null,
    chemicals: j.chemicals ?? null, has_chemicals: j.chemicals ? j.chemicals.length > 0 : null,
    source: "fieldster_api", pulled_at: pulledAt,
  }));

  const stats = {
    day,
    jobs: rows.length,
    finished: rows.filter((r) => r.status === "completed" || r.mobile_time_out).length,
    posted: rows.filter((r) => r.status === "completed").length,
    with_chemicals: rows.filter((r) => r.has_chemicals).length,
    chemical_rows: rows.reduce((n, r) => n + (r.chemicals?.length || 0), 0),
    detail_errors: rows.filter((r) => r.detail_error !== null).length,
    kept_earlier_detail: 0,
    removed: 0,
    stored: 0,
  };
  if (!rows.length) return stats; // never prune on an empty pull: zero jobs on a weekday is a source problem

  // Each date is pulled more than once (midday, then the next two mornings). When a
  // job's detail fails now but was read before, keep the stored check-in times and
  // chemicals instead of overwriting them with nulls.
  const stored = new Map((await sbSelect("fleet_jobs", `report_date=eq.${day}&source=eq.fieldster_api&select=appt,detail_error,has_chemicals`))
    .map((r: { appt: string; detail_error: number | null; has_chemicals: boolean | null }) => [r.appt, r]));
  const DETAIL = ["mobile_time_in", "mobile_time_out", "detail_error", "chemicals", "has_chemicals"];
  const full: typeof rows = [], keepDetail: Record<string, unknown>[] = [];
  for (const r of rows) {
    const before = stored.get(r.appt);
    if (r.detail_error !== null && before && before.detail_error === null && before.has_chemicals !== null) {
      keepDetail.push(Object.fromEntries(Object.entries(r).filter(([k]) => !DETAIL.includes(k))));
      stats.kept_earlier_detail++;
    } else full.push(r);
  }
  // PostgREST needs every row in one insert to carry the same columns, so two inserts.
  await sbInsert("fleet_jobs", full, { onConflict: "report_date,appt", merge: true });
  await sbInsert("fleet_jobs", keepDetail, { onConflict: "report_date,appt", merge: true });

  // Appointments cancelled or moved off this date since the last pull: drop this
  // sync's own rows for them. Rows from any other source stay.
  const keep = rows.map((r) => `"${String(r.appt).replace(/"/g, "")}"`).join(",");
  stats.removed = [...stored.keys()].filter((appt) => !rows.some((x) => x.appt === appt)).length;
  if (stats.removed) await sbDelete("fleet_jobs", `report_date=eq.${day}&source=eq.fieldster_api&appt=not.in.(${encodeURIComponent(keep)})`);

  stats.stored = (await sbSelect("fleet_jobs", `report_date=eq.${day}&source=eq.fieldster_api&select=appt`)).length;
  return stats;
}

/** One agent_runs row per run, so the watchdog and the report routines can see it ran. */
export async function logSyncRun(status: "ok" | "partial" | "error", startedAt: string, summary: unknown, output: string) {
  try {
    await sbInsert("agent_runs", [{
      agent_name: SYNC_AGENT, agent: SYNC_AGENT, status, output, summary,
      started_at: startedAt, ended_at: new Date().toISOString(),
    }]);
  } catch {
    // A missed log row must never turn a good sync into a failure.
  }
}
