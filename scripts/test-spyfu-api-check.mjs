// Guard for agents/spyfu-api-check.mjs — no network. Proves the request is built
// as SpyFu documents it and that no credential, in any form, can reach the log.
import assert from "node:assert/strict";
import { buildRequest, redact, safeText, secretForms, spyfuGet, describeCreds, run, SEO_KEYWORDS_URL, KOMBAT_SEO_URL, PAGE_SIZE, REQUEST_TIMEOUT_MS } from "../agents/spyfu-api-check.mjs";

const ID = "11111111-2222-3333-4444-555555555555", SECRET = "S3CRET/K+Y=99";
const creds = { id: ID, secret: SECRET };
const TOKEN = Buffer.from(`${ID}:${SECRET}`).toString("base64");

// Basic auth only; the secret is never in the URL.
const basic = buildRequest(SEO_KEYWORDS_URL, { query: "envirocarellc.com", searchType: "MostValuable", pageSize: 5 }, { id: ` ${ID}\n`, secret: `${SECRET} ` });
assert.equal(basic.auth, "basic");
assert.equal(basic.headers.Authorization, `Basic ${TOKEN}`, "id:secret, whitespace trimmed");
assert.ok(!basic.url.includes(SECRET) && !basic.url.includes(encodeURIComponent(SECRET)) && !/api_key/i.test(basic.url), "secret never in the URL");
assert.ok(basic.url.startsWith("https://api.spyfu.com/apis/serp_api/v2/seo/getSeoKeywords?"), "documented SEO endpoint");
assert.ok(basic.url.includes("searchType=MostValuable") && basic.url.includes("pageSize=5"));
// No api_key fallback: a missing ID or secret is an error, not a weaker request.
assert.throws(() => buildRequest(KOMBAT_SEO_URL, {}, { id: "", secret: SECRET }), /SPYFU_API_ID is not set/);
assert.throws(() => buildRequest(SEO_KEYWORDS_URL, {}, { id: ID, secret: "  " }), /SPYFU_SECRET_KEY is not set/);

// Redaction: raw, URL-encoded, the derived Base64 token standing alone, and header form.
const leaked = [`key ${SECRET}`, `id ${ID}`, `enc ${encodeURIComponent(SECRET)}`, `token ${TOKEN}`, `tokenenc ${encodeURIComponent(TOKEN)}`, `hdr Basic ${TOKEN}`, `q api_key=${SECRET}&x=1`, `other Basic QUJDREVGR0g=`].join(" | ");
const safe = redact(leaked, creds);
for (const f of secretForms(creds)) assert.ok(!safe.includes(f), `no credential form survives redact(): ${f.slice(0, 4)}…`);
assert.ok(!/Basic [A-Za-z0-9+/=]{6,}/.test(safe) && !safe.includes("QUJDREVGR0g"), "any Basic token is masked, not only ours");
// Truncation happens AFTER redaction: a credential straddling the cut cannot half-survive.
const straddle = "x".repeat(150) + SECRET + "tail";
const cut = safeText(straddle, creds, 160);
assert.ok(cut.length <= 160 && !cut.includes(SECRET.slice(0, 6)), "no partial credential after truncation");
assert.deepEqual(describeCreds({ id: ID, secret: "" }), { api_id_present: true, secret_present: false }, "presence only — no lengths");
assert.ok(PAGE_SIZE <= 5, "the check stays under a cent: 5 rows per call");

// spyfuGet: refuses redirects, sets a timeout, never returns a server body on failure.
{
  let seen;
  const r = await spyfuGet("https://api.spyfu.com/x", { Authorization: `Basic ${TOKEN}` }, async (u, opt) => { seen = opt; return { ok: false, status: 500, text: async () => `stack trace with ${SECRET} and ${TOKEN}` }; });
  assert.equal(seen.redirect, "error", "redirects are refused so the auth header cannot follow one");
  assert.ok(seen.signal instanceof AbortSignal && REQUEST_TIMEOUT_MS <= 30000, "request has a timeout");
  assert.deepEqual(r, { status: 500, ok: false, body: null, failure: "http_500" }, "a failed call returns a code, never the body");
  const t = await spyfuGet("https://api.spyfu.com/x", {}, async () => { const e = new Error(`timed out calling ?api_key=${SECRET}`); e.name = "TimeoutError"; throw e; });
  assert.deepEqual(t, { status: 0, ok: false, body: null, failure: "timeout" }, "a thrown error becomes a code; its message is dropped");
  const n = await spyfuGet("https://api.spyfu.com/x", {}, async () => { throw new TypeError(`redirect to http://evil.test/?k=${SECRET}`); });
  assert.equal(n.failure, "network_or_redirect");
  const j = await spyfuGet("https://api.spyfu.com/x", {}, async () => ({ ok: true, status: 200, text: async () => "<html>login</html>" }));
  assert.equal(j.failure, "invalid_json");
}

// run(): capture everything printed and assert nothing secret is in it.
const logs = [];
const realLog = console.log;
console.log = (s) => logs.push(String(s));
try {
  const ok = (rows, extra = {}) => ({ ok: true, status: 200, text: async () => JSON.stringify({ resultCount: rows.length, totalMatchingResults: 1192, results: rows, ...extra }) });
  const urls = [];
  // The server reflects credentials in fields we do and do not read.
  const pass = await run({ env: { SPYFU_API_ID: ID, SPYFU_SECRET_KEY: SECRET }, fetchImpl: async (u) => { urls.push(u); return ok([{ keyword: `pest control chelsea al ${SECRET}`, searchVolume: 80, rank: 1, topRankedUrl: `https://www.envirocarellc.com/chelsea?t=${TOKEN}`, debugAuth: `Basic ${TOKEN}` }], { echoedKey: SECRET }); } });
  assert.ok(pass.verdict.startsWith("PASS"));
  assert.equal(urls.length, 2, "two calls, no more");
  assert.ok(urls.every((u) => !u.includes("api_key")), "no call ever carries api_key");
  assert.ok(urls[1].includes("excludeDomainsCsv=envirocarellc.com") && urls[1].includes("isIntersection=true"));
  assert.ok(!("debugAuth" in pass.calls[0].sample[0]), "only allowlisted response fields are reported");

  const denied = await run({ env: { SPYFU_API_ID: ID, SPYFU_SECRET_KEY: SECRET }, fetchImpl: async () => ({ ok: false, status: 401, text: async () => `bad key ${SECRET}` }) });
  assert.ok(denied.verdict.startsWith("FAIL") && denied.verdict.includes("401"));
  assert.equal(denied.calls.length, 1, "a rejected key stops before the second paid call");

  const hollow = await run({ env: { SPYFU_API_ID: ID, SPYFU_SECRET_KEY: SECRET }, fetchImpl: async () => ok([]) });
  assert.ok(hollow.verdict.startsWith("SUSPECT"), "authenticated-but-empty is not reported as a pass");

  const wrongShape = await run({ env: { SPYFU_API_ID: ID, SPYFU_SECRET_KEY: SECRET }, fetchImpl: async () => ({ ok: true, status: 200, text: async () => JSON.stringify({ message: "ok", key: SECRET }) }) });
  assert.ok(wrongShape.verdict.startsWith("FAIL") && wrongShape.verdict.includes("unexpected_shape"), "HTTP 200 without the documented shape is a failure");

  const timedOut = await run({ env: { SPYFU_API_ID: ID, SPYFU_SECRET_KEY: SECRET }, fetchImpl: async () => { const e = new Error(SECRET); e.name = "TimeoutError"; throw e; } });
  assert.ok(timedOut.verdict.startsWith("FAIL") && timedOut.verdict.includes("timeout"));

  for (const env of [{}, { SPYFU_SECRET_KEY: SECRET }, { SPYFU_API_ID: ID }]) {
    const missing = await run({ env, fetchImpl: async () => { throw new Error("must not be called"); } });
    assert.ok(missing.verdict.startsWith("FAIL") && missing.calls.length === 0, "secret-only or id-only makes no call at all");
  }
} finally { console.log = realLog; }
const printed = logs.join("\n");
for (const f of secretForms(creds)) assert.ok(!printed.includes(f), "no credential form in anything printed");

console.log("✓ spyfu-api-check: Basic auth only; no api_key; redirects refused; timeouts; bodies and error text never logged; every credential form redacted before truncation");
