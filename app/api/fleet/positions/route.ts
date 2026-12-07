// app/api/fleet/positions/route.ts
// Every 2 minutes: live position + ignition of each tracked Ford Pro truck into
// public.fleet_positions. Ford's API has no trail/stop endpoint, so this trail is
// what lets the nightly pull see engine-on customer stops. Read-only to Ford.
import { NextRequest, NextResponse } from "next/server";
import { skipIfDuplicateProject } from "@/lib/cron-guard";
import { pollPositions } from "@/lib/fleet/pull";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const dup = skipIfDuplicateProject("fleet-positions");
  if (dup) return dup;
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json({ ok: true, rows: await pollPositions() });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}
