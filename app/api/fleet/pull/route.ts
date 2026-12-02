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
import { fordGet } from "@/lib/fleet/fordpro";
import { sbSelect } from "@/lib/fleet/supabase-rest";
import { reverseGeocode } from "@/lib/fleet/geo";
import { pullDay, previousBusinessDay, fieldsterDetails } from "@/lib/fleet/pull";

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
  return JSON.parse(JSON.stringify(o, (k, v) => (/^(access_?token|token|secret|authorization)$/i.test(k) ? "[x]" : v)));
}

export async function GET(req: NextRequest) {
  const dup = skipIfDuplicateProject("fleet-pull");
  if (dup) return dup;
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = req.nextUrl.searchParams;

  // Reverse-geocode a list of "lat,lon;lat,lon" points. Preview only.
  if (q.get("mode") === "revgeo" && process.env.VERCEL_ENV === "preview") {
    const res: Record<string, string | null> = {};
    for (const p of (q.get("pts") || "").split(";").filter(Boolean)) {
      const [la, lo] = p.split(",").map(Number);
      res[p] = await reverseGeocode(la, lo);
      await new Promise((r) => setTimeout(r, 1100));
    }
    return NextResponse.json(res);
  }

  // Fieldster endpoint discovery (read-only GETs). Preview only.
  // Compact job details for a list of Fieldster ids (preview only, read-only).
  if (q.get("mode") === "fdet" && process.env.VERCEL_ENV === "preview") {
    return NextResponse.json(await fieldsterDetails((q.get("ids") || "").split(",").filter(Boolean)));
  }

  if (q.get("mode") === "fprobe" && process.env.VERCEL_ENV === "preview") {
    const fk = (process.env.FIELDSTER_API_TOKEN || process.env.FIELDSTER_API_KEY || "").trim();
    const res: any = {};
    for (const path of (q.get("paths") || "").split(",").filter(Boolean)) {
      const r = await fetch(`https://envirocare.key7app.com/api/${path.replace(/^\/+/, "")}`, { headers: { "Key7-Authentication": fk, accept: "application/json" } });
      res[path] = { status: r.status, body: (await r.text()).slice(0, Number(q.get("n") || 1500)) };
    }
    return NextResponse.json(res);
  }

  // Endpoint discovery (read-only GETs) for one vehicle. Preview only.
  if (q.get("mode") === "probe" && process.env.VERCEL_ENV === "preview") {
    const id = q.get("vehicle") || "";
    const s = q.get("start") || "", e = q.get("end") || "";
    const paths = (q.get("paths") || "").split(",").filter(Boolean);
    const res: any = {};
    for (const raw of paths) {
      const path = raw.replace("{id}", encodeURIComponent(id)).replace("{s}", encodeURIComponent(s)).replace("{e}", encodeURIComponent(e));
      try {
        const r = await fordGet(path);
        res[path] = { status: r.status, body: JSON.stringify(r.data).slice(0, Number(q.get("n") || 700)) };
      } catch (err: any) {
        res[path] = { error: err?.message || String(err) };
      }
    }
    return NextResponse.json(res);
  }
  // Default (cron): build the previous business day's rows from the APIs and
  // write them to Supabase. ?day=YYYY-MM-DD re-runs one date; ?write=0 returns
  // the rows without writing (preview use only — rows hold customer names).
  if (!q.get("start")) {
    const day = q.get("day") || previousBusinessDay();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return NextResponse.json({ error: "day must be YYYY-MM-DD" }, { status: 400 });
    const write = !(q.get("write") === "0" && process.env.VERCEL_ENV === "preview");
    try {
      return NextResponse.json({ ok: true, ...(await pullDay(day, { write })) });
    } catch (e: any) {
      return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
    }
  }

  const start = q.get("start"); // ISO UTC
  const end = q.get("end");
  if (!start || !end || process.env.VERCEL_ENV !== "preview") return NextResponse.json({ error: "raw mode is preview-only and needs start and end" }, { status: 400 });
  const gps = q.get("gps") === "1";

  const out: any = { at: new Date().toISOString(), window: { start, end }, env: {}, ford: {}, bouncie: {}, fieldster: {} };
  for (const k of ENV_NAMES) out.env[k] = !!(process.env[k] || "").trim();

  try {
    const untracked = new Set((await sbSelect("fleet_trucks", "tracked=eq.false&select=vin")).map((r: any) => r.vin));
    const vehicles = (await fordVehicles()).filter((v: any) => !untracked.has(v.vin));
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
