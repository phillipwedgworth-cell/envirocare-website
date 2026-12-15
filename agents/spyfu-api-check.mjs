/**
 * spyfu-api-check — proves the SpyFu API credentials work. Read-only, tiny.
 *
 *   node agents/spyfu-api-check.mjs
 *
 * Why (2026-12-15): the account has Pro Plus API access ($40/mo credit, $0 used)
 * but nothing in this repo called the API — SpyFu was read by hand or from CSV
 * exports (agents/spyfu-load.mjs). Before any agent is built on the API, this
 * check answers one question: do the GitHub secrets authenticate?
 *
 * It makes two calls of 5 rows each (SpyFu bills per row returned: SEO Research
 * up to $5 per 1,000 rows, Kombat $1 per 1,000 — a few cents at most):
 *   1. getSeoKeywords          envirocarellc.com, MostValuable
 *   2. getCompetingSeoKeywords keywords a competitor ranks for that we do not
 * Endpoints and parameters are from developer.spyfu.com (read 2026-12-15).
 *
 * Writes nothing: no Supabase, no files. Never prints a credential — only
 * whether each one is present and its length.
 *
 * Env: SPYFU_API_ID (optional), SPYFU_SECRET_KEY (required).
 *   Both set   → Authorization: Basic base64(id:secret)
 *   Secret only → api_key query parameter (SpyFu accepts either)
 */
import { pathToFileURL } from "node:url";

const AGENT_NAME = "spyfu-api-check";
export const SEO_KEYWORDS_URL = "https://api.spyfu.com/apis/serp_api/v2/seo/getSeoKeywords";
export const KOMBAT_SEO_URL = "https://api.spyfu.com/apis/keyword_api/v2/kombat/getCompetingSeoKeywords";
export const OUR_DOMAIN = "envirocarellc.com";
export const PAGE_SIZE = 5;

const clean = (v) => (typeof v === "string" ? v.trim() : "");

// Builds the URL and headers for one call. Pure, so the guard can test it.
export function buildRequest(baseUrl, params, { id, secret }) {
  const apiId = clean(id), key = clean(secret);
  if (!key) throw new Error("SPYFU_SECRET_KEY is not set");
  const url = new URL(baseUrl);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const headers = { Accept: "application/json" };
  let auth;
  if (apiId) { headers.Authorization = `Basic ${Buffer.from(`${apiId}:${key}`).toString("base64")}`; auth = "basic"; }
  else { url.searchParams.set("api_key", key); auth = "api_key"; }
  return { url: url.toString(), headers, auth };
}

// Removes anything that could be a credential from text we are about to print.
export function redact(text, { id, secret }) {
  let out = String(text ?? "");
  for (const v of [clean(secret), clean(id)]) if (v) out = out.split(v).join("[redacted]");
  return out.replace(/api_key=[^&\s"]+/gi, "api_key=[redacted]").replace(/Basic [A-Za-z0-9+/=]+/g, "Basic [redacted]");
}

export function describeCreds({ id, secret }) {
  const a = clean(id), s = clean(secret);
  return { api_id_present: !!a, api_id_length: a.length, secret_present: !!s, secret_length: s.length };
}

async function call(label, baseUrl, params, creds, fetchImpl) {
  const { url, headers, auth } = buildRequest(baseUrl, params, creds);
  const res = await fetchImpl(url, { headers });
  const text = await res.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* non-JSON error body */ }
  const out = { label, auth, status: res.status, ok: res.ok };
  if (res.ok && body) {
    out.resultCount = body.resultCount ?? null;
    out.totalMatchingResults = body.totalMatchingResults ?? null;
    out.sample = (body.results ?? []).slice(0, PAGE_SIZE).map((r) => ({
      keyword: r.keyword ?? null,
      searchVolume: r.searchVolume ?? null,
      ...(r.rank !== undefined ? { rank: r.rank, url: r.topRankedUrl ?? null } : {}),
    }));
  } else {
    out.error = redact(text.slice(0, 300), creds);
  }
  return out;
}

export async function run({ env = process.env, fetchImpl = fetch, competitor = "myapluspest.com" } = {}) {
  const creds = { id: env.SPYFU_API_ID, secret: env.SPYFU_SECRET_KEY };
  const report = { agent: AGENT_NAME, checked_at: new Date().toISOString(), credentials: describeCreds(creds), calls: [] };
  if (!report.credentials.secret_present) {
    report.verdict = "FAIL — SPYFU_SECRET_KEY is empty. Add it under repo Settings → Secrets and variables → Actions.";
    console.log(JSON.stringify(report, null, 2));
    return report;
  }
  report.calls.push(await call("getSeoKeywords", SEO_KEYWORDS_URL,
    { query: OUR_DOMAIN, searchType: "MostValuable", sortBy: "SeoClicks", pageSize: PAGE_SIZE, countryCode: "US" }, creds, fetchImpl));
  // Only spend on the second call if the first one authenticated.
  if (report.calls[0].ok) {
    report.calls.push(await call("getCompetingSeoKeywords", KOMBAT_SEO_URL,
      { includeDomainsCsv: competitor, excludeDomainsCsv: OUR_DOMAIN, isIntersection: true, pageSize: PAGE_SIZE, countryCode: "US" }, creds, fetchImpl));
  }
  const failed = report.calls.filter((c) => !c.ok);
  const empty = report.calls.filter((c) => c.ok && !(c.resultCount > 0));
  if (failed.some((c) => c.status === 401)) report.verdict = "FAIL — SpyFu rejected the credentials (401). Re-copy the API ID and Secret Key from spyfu.com/account/api; paste the raw values only.";
  else if (failed.length) report.verdict = `FAIL — ${failed.map((c) => `${c.label} returned ${c.status}`).join("; ")}`;
  else if (empty.length) report.verdict = `SUSPECT — authenticated, but ${empty.map((c) => c.label).join(" and ")} returned no rows. Do not build on this until explained.`;
  else report.verdict = "PASS — credentials authenticate and both endpoints return rows.";
  console.log(JSON.stringify(report, null, 2));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().then((r) => { if (!r.verdict.startsWith("PASS")) process.exit(1); })
    .catch((e) => { console.error(`[${AGENT_NAME}] FATAL ${redact(e.message, { id: process.env.SPYFU_API_ID, secret: process.env.SPYFU_SECRET_KEY })}`); process.exit(1); });
}
