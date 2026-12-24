// lib/fleet/keep-detail.ts
// When a re-pull of a Fieldster job's detail fails (Fieldster's HTTP 500 bug),
// should the sync keep the check-in times and chemicals it stored earlier?
//
// Only when the earlier read was taken AFTER the tech worked the job: it has a
// finish time or chemicals. A read from before the visit (the early-morning or
// 11:45 AM pull of today's jobs) holds no times and no chemicals, so keeping it
// would hide the error and make a finished job look like "nothing logged".
// That happened to all 22 unreadable jobs on Mon 12/21/2026: the 7:34 AM pull
// read them before the visits, later pulls got HTTP 500, and the rows stayed
// marked as readable with no chemicals (fleet-jobs-sync runs 12/21-12/23).
// No imports, so scripts/test-fleet-jobs-sync.mjs can test it offline.

export type StoredDetail = {
  detail_error: number | null;
  has_chemicals: boolean | null;
  mobile_time_out: string | null;
};

export function keepEarlierDetail(nowError: number | null, before: StoredDetail | undefined): boolean {
  if (nowError === null || !before) return false; // read fine now, or nothing stored yet
  if (before.detail_error !== null) return false; // earlier read failed too: store the error
  return before.mobile_time_out !== null || before.has_chemicals === true;
}
