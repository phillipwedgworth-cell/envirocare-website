// app/api/fleet/pull/route.ts
// Nightly fleet pull: Ford Pro + Bouncie (+ Fieldster appointments when a token
// is present) for one report date, so the 7:23 AM tech-stops report no longer
// needs Phillip's Chrome signed in to Ford Pro.
//
// Auth: Bearer CRON_SECRET (Vercel cron sends it), or a Preview deployment —
// the project has Vercel Authentication on every non-custom-domain URL
// (ssoProtection all_except_custom_domains, checked 2026-12-01), so a preview
// URL is only reachable by a signed-in team member.
import { NextRequest, NextResponse } from "next/server";
import { skipIfDuplicateProject } from "@/lib/cron-guard";
import { fordVehicles, fordTrips } from "@/lib/fleet/fordpro";
import { bouncieVehicles, bouncieTrips } from "@/lib/fleet/bouncie";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const ENV_NAMES = [
  "FORDPRO_CLIENT_ID", "FORDPRO_CLIENT_SECRET", "BOUNCIE_CLIENT_ID", "BOUNCIE_CLIENT_SECRET",
  "FIELDSTER_API_TOKEN", "FIELDSTER_API_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_SERVICE_KEY", "CRON_SECRET",
];

function authorized(req: NextRequest) {
  if (process.env.VERCEL_ENV === "preview") return true;
  const secret = process.env.CRON_SECRET;
  return !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
}

/** Scrub anything that looks like a token before returning JSON. */
function scrub(o: any) {
  return JSON.parse(JSON.stringify(o, (k, v) => (/token|secret|authorization/i.test(k) ? "[x]" : v)));
}

export async function GET(req: NextRequest) {
  const dup = skipIfDuplicateProject("fleet-pull");
  if (dup) return dup;
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = req.nextUrl.searchParams;
  const start = q.get("start"); // ISO UTC
  const end = q.get("end");
  if (!start || !end) return NextResponse.json({ error: "start and end (ISO UTC) required in raw mode" }, { status: 400 });
  const gps = q.get("gps") === "1";

  const out: any = { at: new Date().toISOString(), window: { start, end }, env: {}, ford: {}, bouncie: {}, fieldster: {} };
  for (const k of ENV_NAMES) out.env[k] = !!(process.env[k] || "").trim();

  try {
    const vehicles = await fordVehicles();
    out.ford.vehicles = vehicles;
    out.ford.trips = {};
    for (const v of vehicles) {
      const id = v.vehicleUuid || v.vehicleId || v.id;
      try {
        out.ford.trips[v.vehicleName || v.vin || id] = await fordTrips(id, start, end);
      } catch (e: any) {
        out.ford.trips[v.vehicleName || v.vin || id] = { error: e?.message || String(e) };
      }
    }
  } catch (e: any) {
    out.ford.error = e?.message || String(e);
  }

  try {
    const vehicles = await bouncieVehicles();
    out.bouncie.vehicles = vehicles.map((v: any) => ({ imei: v.imei, nickName: v.nickName, model: v.model }));
    out.bouncie.trips = {};
    for (const v of vehicles) {
      try {
        const trips = await bouncieTrips(v.imei, start, end);
        out.bouncie.trips[v.nickName || v.imei] = gps ? trips : trips.map(({ gps: _g, ...t }: any) => t);
      } catch (e: any) {
        out.bouncie.trips[v.nickName || v.imei] = { error: e?.message || String(e) };
      }
    }
  } catch (e: any) {
    out.bouncie.error = e?.message || String(e);
  }

  const fkey = (process.env.FIELDSTER_API_TOKEN || process.env.FIELDSTER_API_KEY || "").trim();
  if (fkey && q.get("day")) {
    try {
      const day = q.get("day")!;
      const res = await fetch(
        `https://envirocare.key7app.com/api/appointments?page=0&page_size=1000&appointment_date_start=${day}&appointment_date_end=${day}`,
        { headers: { "Key7-Authentication": fkey, accept: "application/json" } },
      );
      out.fieldster.status = res.status;
      const j = await res.json().catch(() => null);
      out.fieldster.rows = Array.isArray(j) ? j : j?.Items || j?.Data || j;
    } catch (e: any) {
      out.fieldster.error = e?.message || String(e);
    }
  }
  return NextResponse.json(scrub(out));
}
