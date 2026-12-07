// lib/fleet/bouncie.ts
// READ-ONLY Bouncie client. The OAuth grant lives in Supabase public.fleet_api_auth
// (provider='bouncie'): auth_code was captured by the connector callback on
// 2026-11-30; every run trades it for a fresh access token (Bouncie auth codes
// are reusable for the app) and stores the token back with last_ok_at.
// Secrets: BOUNCIE_CLIENT_ID / BOUNCIE_CLIENT_SECRET (Vercel env). Never logged.
import { cleanEnv } from "@/lib/env-url";
import { sbSelect, sbPatch } from "@/lib/fleet/supabase-rest";

const API = "https://api.bouncie.dev/v1";
// Must equal the redirect URI the auth code was issued for (the connector
// callback registered in the Bouncie app on 2026-11-30).
const DEFAULT_REDIRECT =
  "https://envirocare-web-only-testing-b21mabcl4-envirocare-50d39ae8.vercel.app/api/bouncie/callback";

export async function bouncieToken(): Promise<string> {
  const [row] = await sbSelect("fleet_api_auth", "provider=eq.bouncie&select=*");
  if (!row?.auth_code) throw new Error("Bouncie not connected (no fleet_api_auth row)");
  if (row.access_token && row.expires_at && Date.parse(row.expires_at) - Date.now() > 120_000) return row.access_token;
  const res = await fetch("https://auth.bouncie.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: cleanEnv("BOUNCIE_CLIENT_ID"),
      client_secret: cleanEnv("BOUNCIE_CLIENT_SECRET"),
      grant_type: "authorization_code",
      code: row.auth_code,
      redirect_uri: cleanEnv("BOUNCIE_REDIRECT_URI") || DEFAULT_REDIRECT,
    }),
  });
  const j = await res.json().catch(() => ({}));
  if (!j.access_token) {
    await sbPatch("fleet_api_auth", "provider=eq.bouncie", { last_error: `token HTTP ${res.status}`, updated_at: new Date().toISOString() });
    throw new Error(`Bouncie token HTTP ${res.status}`);
  }
  const now = new Date();
  await sbPatch("fleet_api_auth", "provider=eq.bouncie", {
    access_token: j.access_token,
    expires_at: new Date(now.getTime() + (j.expires_in || 3600) * 1000).toISOString(),
    last_ok_at: now.toISOString(),
    last_error: null,
    updated_at: now.toISOString(),
  });
  return j.access_token;
}

async function bGet(path: string, params: Record<string, string> = {}) {
  const tok = await bouncieToken();
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Authorization: tok } });
  if (!res.ok) throw new Error(`Bouncie GET ${path} HTTP ${res.status}`);
  return res.json();
}

export const bouncieVehicles = () => bGet("/vehicles");
/** Trips for one IMEI. Bouncie caps a request at one week; callers keep windows shorter. */
export const bouncieTrips = (imei: string, startsAfter: string, endsBefore: string) =>
  bGet("/trips", { imei, "starts-after": startsAfter, "ends-before": endsBefore, "gps-format": "geojson" });
