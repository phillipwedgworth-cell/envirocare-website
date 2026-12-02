// lib/fleet/supabase-rest.ts — tiny server-only PostgREST helper for the fleet tables.
import { cleanEnv } from "@/lib/env-url";

function cfg() {
  const url = cleanEnv("SUPABASE_URL").replace(/\/+$/, "");
  const key = cleanEnv("SUPABASE_SERVICE_ROLE_KEY") || cleanEnv("SUPABASE_SERVICE_KEY") || cleanEnv("SUPABASE_KEY");
  if (!url || !key) throw new Error("SUPABASE_URL / service key not set");
  return { url, key };
}

export async function sbSelect(table: string, query: string): Promise<any[]> {
  const { url, key } = cfg();
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!res.ok) throw new Error(`Supabase select ${table} HTTP ${res.status}`);
  return res.json();
}

/** Insert rows; `onConflict` + merge=true upserts, otherwise duplicates are ignored. */
export async function sbInsert(table: string, rows: any[], opts: { onConflict?: string; merge?: boolean } = {}) {
  if (!rows.length) return 0;
  const { url, key } = cfg();
  const q = opts.onConflict ? `?on_conflict=${encodeURIComponent(opts.onConflict)}` : "";
  const res = await fetch(`${url}/rest/v1/${table}${q}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: `resolution=${opts.merge ? "merge" : "ignore"}-duplicates,return=minimal`,
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`Supabase insert ${table} HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return rows.length;
}

export async function sbDelete(table: string, query: string) {
  const { url, key } = cfg();
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    method: "DELETE",
    headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
  });
  if (!res.ok) throw new Error(`Supabase delete ${table} HTTP ${res.status}`);
}

export async function sbPatch(table: string, query: string, patch: any) {
  const { url, key } = cfg();
  const res = await fetch(`${url}/rest/v1/${table}?${query}`, {
    method: "PATCH",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`Supabase patch ${table} HTTP ${res.status}`);
}
