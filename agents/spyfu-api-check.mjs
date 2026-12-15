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
 * It makes two calls of 5 rows each. SpyFu bills per row returned; the account's
 * API Usage page showed $0.50 per 1,000 rows for getSeoKeywords and $1.00 for
 * Kombat after the first run (2026-12-15), so a run is under one cent:
 *   1. getSeoKeywords          envirocarellc.com, MostValuable
 *   2. getCompetingSeoKeywords keywords a competitor ranks for that we do not
 * Endpoints and parameters are from developer.spyfu.com (read 2026-12-15).
 *
 * Writes nothing: no Supabase, no files. Never prints a credential, a server
 * response body, or a raw error message — only status codes, allowlisted
 * fields, and whether each credential is present.
 *
 * Env: SPYFU_API_ID and SPYFU_SECRET_KEY, both required. Auth is always
 * Authorization: Basic base64(id:secret). SpyFu also accepts the key as an
 * api_key query parameter; this code never uses it, because a URL can be
 * captured by logs, proxies and redirects in ways a header is not.
 */
import { pathToFileURL } from "node:url";

const AGENT_NAME = "spyfu-api-check";
export const SEO_KEYWORDS_URL = "https://api.spyfu.com/apis/serp_api/v2/seo/getSeoKeywords";
export const KOMBAT_SEO_URL = "https://api.spyfu.com/apis/keyword_api/v2/kombat/getCompetingSeoKeywords";
export const OUR_DOMAIN = "envirocarellc.com";
export const PAGE_SIZE = 5;

const clean = (v) => (typeof v === "string" ? v.trim() : "");

export const REQUEST_TIMEOUT_MS = 20000;

// Builds the URL and headers for one call. Pure, so the guard can test it.
// Basic auth only — the secret never goes in the URL.
export function buildRequest(baseUrl, params, { id, secret }) {
  const apiId = clean(id), key = clean(secret);
  if (!apiId) throw new Error("SPYFU_API_ID is not set");
  if (!key) throw new Error("SPYFU_SECRET_KEY is not set");
  const url = new URL(baseUrl);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  const headers = { Accept: "application/json", Authorization: `Basic ${Buffer.from(`${apiId}:${key}`).toString("base64")}` };
  return { url: url.toString(), headers, auth: "basic" };
}

// Every form a credential can take in text: raw, URL-encoded, and the derived
// Base64 token with or without its "Basic " prefix.
export function secretForms({ id, secret }) {
  const apiId = clean(id), key = clean(secret);
  const forms = new Set();
  for (const v of [key, apiId]) if (v) { forms.add(v); forms.add(encodeURIComponent(v)); }
  if (apiId && key) {
    const token = Buffer.from(`${apiId}:${key}`).toString("base64");
    forms.add(token); forms.add(encodeURIComponent(token)); forms.add(token.replace(/=+$/, ""));
  }
  return [...forms].filter((f) => f.length >= 4).sort((a, b) => b.length - a.length);
}

// Removes anything that could be a credential from text we are about to print.
export function redact(text, creds) {
  let out = String(text ?? "");
  for (const f of secretForms(creds)) out = out.split(f).join("[redacted]");
  return out.replace(/api_key=[^&\s"]+/gi, "api_key=[redacted]").replace(/Basic\s+[A-Za-z0-9+/=_-]+/g, "Basic [redacted]");
}

// Redact the WHOLE text first, then shorten: cutting first could leave half a
// credential that no pattern matches.
export function safeText(text, creds, max = 160) {
  return redact(text, creds).slice(0, max);
}

// One GET. Refuses redirects (a redirect could carry the Authorization header
// to another host) and times out. Returns { status, ok, body } and never
// throws; `failure` names what went wrong without echoing a server body.
export async function spyfuGet(url, headers, fetchImpl) {
  let res;
  try { res = await fetchImpl(url, { headers, redirect: "error", signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }); }
  catch (e) { return { status: 0, ok: false, body: null, failure: e?.name === "TimeoutError" || e?.name === "AbortError" ? "timeout" : "network_or_redirect" }; }
  let body = null;
  try { body = JSON.parse(await res.text()); } catch { /* not JSON */ }
  if (!res.ok) return { status: res.status, ok: false, body: null, failure: `http_${res.status}` };
  if (body === null || typeof body !== "object") return { status: res.status, ok: false, body: null, failure: "invalid_json" };
  return { status: res.status, ok: true, body, failure: null };
}

export function describeCreds({ id, secret }) {
  return { api_id_present: !!clean(id), secret_present: !!clean(secret) };
}

async function call(label, baseUrl, params, creds, fetchImpl) {
  const { url, headers, auth } = buildRequest(baseUrl, params, creds);
  const got = await spyfuGet(url, headers, fetchImpl);
  const out = { label, auth, status: got.status, ok: got.ok };
  if (!got.ok) { out.failure = got.failure; return out; }
  // A 200 whose body is not the documented shape is not a working integration.
  if (!Array.isArray(got.body.results)) { out.ok = false; out.failure = "unexpected_shape"; return out; }
  out.resultCount = Number.isFinite(Number(got.body.resultCount)) ? Number(got.body.resultCount) : got.body.results.length;
  out.totalMatchingResults = Number.isFinite(Number(got.body.totalMatchingResults)) ? Number(got.body.totalMatchingResults) : null;
  // Allowlisted fields only, each passed through redact().
  out.sample = got.body.results.slice(0, PAGE_SIZE).map((r) => ({
    keyword: typeof r.keyword === "string" ? safeText(r.keyword, creds, 80) : null,
    searchVolume: Number.isFinite(Number(r.searchVolume)) ? Number(r.searchVolume) : null,
    ...(r.rank !== undefined ? { rank: Number.isFinite(Number(r.rank)) ? Number(r.rank) : null, url: typeof r.topRankedUrl === "string" ? safeText(r.topRankedUrl, creds, 120) : null } : {}),
  }));
  return out;
}

export async function run({ env = process.env, fetchImpl = fetch, competitor = "myapluspest.com" } = {}) {
  const creds = { id: env.SPYFU_API_ID, secret: env.SPYFU_SECRET_KEY };
  const report = { agent: AGENT_NAME, checked_at: new Date().toISOString(), credentials: describeCreds(creds), calls: [] };
  if (!report.credentials.secret_present || !report.credentials.api_id_present) {
    const missing = [!report.credentials.api_id_present && "SPYFU_API_ID", !report.credentials.secret_present && "SPYFU_SECRET_KEY"].filter(Boolean).join(" and ");
    report.verdict = `FAIL — ${missing} is empty. Add it under repo Settings → Secrets and variables → Actions.`;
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
  else if (failed.length) report.verdict = `FAIL — ${failed.map((c) => `${c.label}: ${c.failure}`).join("; ")}`;
  else if (empty.length) report.verdict = `SUSPECT — authenticated, but ${empty.map((c) => c.label).join(" and ")} returned no rows. Do not build on this until explained.`;
  else report.verdict = "PASS — credentials authenticate and both endpoints return rows.";
  console.log(JSON.stringify(report, null, 2));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().then((r) => { if (!r.verdict.startsWith("PASS")) process.exit(1); })
    .catch((e) => { console.error(`[${AGENT_NAME}] FATAL ${safeText(e?.message, { id: process.env.SPYFU_API_ID, secret: process.env.SPYFU_SECRET_KEY })}`); process.exit(1); });
}
