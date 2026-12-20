// app/api/fleet/jobs/route.ts
// Fieldster -> Supabase fleet_jobs sync for the cloud staff reports
// (lib/fleet/jobs-sync.ts says why). Vercel cron, weekdays:
//   11:45 UTC (5:45 AM CST / 6:45 AM CDT): previous business day + the one before
//   17:45 and 18:45 UTC (11:45 AM-1:45 PM Central): today, for the 1 PM check
// ?day=YYYY-MM-DD re-pulls one date. Returns counts only, never customer data.
//
// Auth: Bearer CRON_SECRET (Vercel cron sends it), or a Preview deployment,
// which Vercel Authentication already limits to signed-in team members.
import { NextRequest, NextResponse } from "next/server";
import { skipIfDuplicateProject } from "@/lib/cron-guard";
import { syncJobsDay, logSyncRun, detailErrorWarning } from "@/lib/fleet/jobs-sync";
import { syncDays } from "@/lib/fleet/sync-days";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

function authorized(req: NextRequest) {
  if (process.env.VERCEL_ENV === "preview") return true;
  const secret = process.env.CRON_SECRET;
  return !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  const dup = skipIfDuplicateProject("fleet-jobs");
  if (dup) return dup;
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const startedAt = new Date().toISOString();
  const asked = req.nextUrl.searchParams.get("day");
  if (asked && !/^\d{4}-\d{2}-\d{2}$/.test(asked)) return NextResponse.json({ error: "day must be YYYY-MM-DD" }, { status: 400 });
  const plan = asked ? { run: "manual", days: [asked] } : syncDays();

  type Result = { day: string; ok: boolean; error?: string } & Partial<Awaited<ReturnType<typeof syncJobsDay>>>;
  const results: Result[] = [];
  // Days run side by side: one day takes 1.5-3 minutes (each job's detail is its
  // own Fieldster call), and two in a row could pass the 5-minute limit.
  results.push(...await Promise.all(plan.days.map(async (day): Promise<Result> => {
    try {
      const s = await syncJobsDay(day);
      const weekday = ![0, 6].includes(new Date(`${day}T12:00:00Z`).getUTCDay());
      return { ...s, ok: !(weekday && s.jobs === 0), ...(weekday && s.jobs === 0 ? { error: "zero appointments on a weekday" } : {}) };
    } catch (e) {
      return { day, ok: false, error: (e instanceof Error ? e.message : String(e)).slice(0, 300) };
    }
  })));

  // High detail errors stay status 'ok' on purpose: the cloud chemical checks and
  // tech stops need an 'ok' row to run, and they already list the unreadable jobs.
  // The warning goes in the output text, where the watchdog and the reports see it.
  const failed = results.filter((r) => !r.ok).length;
  const status = !results.length ? "ok" : failed === 0 ? "ok" : failed < results.length ? "partial" : "error";
  const output = results.length
    ? results.map((r) => r.ok
      ? `${r.day}: ${r.jobs} jobs, ${r.finished} finished (${r.posted} posted), ${r.with_chemicals} with chemicals (${r.chemical_rows} lines), ${r.detail_errors} detail errors (${r.kept_earlier_detail} kept from an earlier pull), ${r.removed} removed, ${r.stored} stored${detailErrorWarning(r as Parameters<typeof detailErrorWarning>[0])}`
      : `${r.day}: FAILED ${r.error}`).join("; ")
    : `${plan.run}: no dates to pull`;
  await logSyncRun(status, startedAt, { run: plan.run, results }, output);
  return NextResponse.json({ ok: status !== "error", status, run: plan.run, results }, { status: status === "error" ? 500 : 200 });
}
