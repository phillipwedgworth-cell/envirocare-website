// lib/fleet/fordpro.ts
// READ-ONLY client for Ford Pro Telematics REST API V2 (developer portal,
// service account "Claude Desktop Fleet"). Verified 2026-11-30 13:15 CT from a
// preview deploy: POST /token with clientId/clientSecret returned a token and
// GET /v3/vehicles returned all 8 trucks.
//
//   POST {BASE}/token                       form: clientId, clientSecret (token lives ~5 min)
//   GET  {BASE}/v3/vehicles?page=&size=      1-indexed pages, size <= 500
//   GET  {BASE}/v3/vehicles/{id}/trips?startAt=&endAt=&page=&size=
//
// Only GET (plus the token POST) is ever sent. Secrets come from Vercel env
// FORDPRO_CLIENT_ID / FORDPRO_CLIENT_SECRET and are never logged or returned.
import { cleanEnv } from "@/lib/env-url";

export const FORD_BASE = "https://api.fordpro.com/vehicle-status-api";

let cached: { tok: string; exp: number } | null = null;

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

export async function fordToken(): Promise<string> {
  if (cached && Date.now() < cached.exp) return cached.tok;
  const clientId = cleanEnv("FORDPRO_CLIENT_ID");
  const clientSecret = cleanEnv("FORDPRO_CLIENT_SECRET");
  if (!clientId || !clientSecret) throw new Error("FORDPRO_CLIENT_ID / FORDPRO_CLIENT_SECRET not set");
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(`${FORD_BASE}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ clientId, clientSecret }),
    });
    if (res.status === 504 && attempt < 3) { await sleep(2 ** attempt * 1000); continue; }
    const j = await res.json().catch(() => ({}));
    if (!res.ok || !j.access_token) throw new Error(`Ford token HTTP ${res.status}`);
    cached = { tok: j.access_token, exp: Date.now() + 240_000 };
    return cached.tok;
  }
  throw new Error("Ford token endpoint kept timing out");
}

export async function fordGet(path: string, params: Record<string, string | number> = {}) {
  const url = new URL(FORD_BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  for (let attempt = 0; attempt < 4; attempt++) {
    const tok = await fordToken();
    const res = await fetch(url, { headers: { Authorization: `Bearer ${tok}`, accept: "application/json" } });
    if (res.status === 401) { cached = null; continue; }
    if ([429, 502, 503, 504].includes(res.status) && attempt < 3) { await sleep(2 ** attempt * 1000); continue; }
    const text = await res.text();
    let data: any = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { _text: text.slice(0, 300) }; }
    return { status: res.status, ok: res.ok, data };
  }
  throw new Error(`Ford GET ${path} failed after retries`);
}

/** Every page of a Ford list endpoint (content[] + page.totalPages). Never a sample. */
export async function fordGetAll(path: string, params: Record<string, string | number> = {}, size = 500) {
  const out: any[] = [];
  for (let page = 1; page <= 100; page++) {
    const r = await fordGet(path, { ...params, page, size });
    if (!r.ok) throw new Error(`Ford GET ${path} page ${page} -> HTTP ${r.status}`);
    const d = r.data || {};
    const rows = d.content ?? d.vehicles ?? d.trips ?? (Array.isArray(d) ? d : []);
    out.push(...rows);
    const total = d.page?.totalPages ?? d.totalPages ?? 1;
    if (page >= total || rows.length === 0) return out;
  }
  throw new Error(`Ford GET ${path}: more than 100 pages; refusing to keep paging`);
}

export const fordVehicles = () => fordGetAll("/v3/vehicles");
export const fordTrips = (vehicleId: string, startAt: string, endAt: string) =>
  fordGetAll(`/v3/vehicles/${encodeURIComponent(vehicleId)}/trips`, { startAt, endAt });
