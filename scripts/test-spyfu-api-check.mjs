// Guard for agents/spyfu-api-check.mjs — no network. Proves the request is built
// as SpyFu documents it and that no credential can reach the log.
import assert from "node:assert/strict";
import { buildRequest, redact, describeCreds, run, SEO_KEYWORDS_URL, KOMBAT_SEO_URL, PAGE_SIZE } from "../agents/spyfu-api-check.mjs";

const ID = "11111111-2222-3333-4444-555555555555", SECRET = "S3CRETKEYVALUE99";

// Both credentials → Basic auth, nothing secret in the URL.
const basic = buildRequest(SEO_KEYWORDS_URL, { query: "envirocarellc.com", searchType: "MostValuable", pageSize: 5 }, { id: ` ${ID}\n`, secret: `${SECRET} ` });
assert.equal(basic.auth, "basic");
assert.equal(basic.headers.Authorization, `Basic ${Buffer.from(`${ID}:${SECRET}`).toString("base64")}`, "id:secret, whitespace trimmed");
assert.ok(!basic.url.includes(SECRET) && !basic.url.includes("api_key"), "secret never in the URL when Basic is used");
assert.ok(basic.url.startsWith("https://api.spyfu.com/apis/serp_api/v2/seo/getSeoKeywords?"), "documented SEO endpoint");
assert.ok(basic.url.includes("searchType=MostValuable") && basic.url.includes("pageSize=5"));

// Secret only → api_key parameter.
const keyOnly = buildRequest(KOMBAT_SEO_URL, { includeDomainsCsv: "a.com" }, { id: "", secret: SECRET });
assert.equal(keyOnly.auth, "api_key");
assert.equal(keyOnly.headers.Authorization, undefined);
assert.ok(keyOnly.url.includes(`api_key=${SECRET}`));
assert.throws(() => buildRequest(SEO_KEYWORDS_URL, {}, { id: ID, secret: "  " }), /SPYFU_SECRET_KEY is not set/);

// Redaction covers raw values, the query parameter and the header form.
const leaked = `GET ${keyOnly.url} Authorization: ${basic.headers.Authorization} id=${ID}`;
const safe = redact(leaked, { id: ID, secret: SECRET });
assert.ok(!safe.includes(SECRET) && !safe.includes(ID) && !/Basic [A-Za-z0-9+/=]{8,}/.test(safe), "no credential survives redact()");
assert.deepEqual(describeCreds({ id: ID, secret: "" }), { api_id_present: true, api_id_length: 36, secret_present: false, secret_length: 0 });
assert.ok(PAGE_SIZE <= 5, "the check stays a few cents: 5 rows per call");

// run(): captures console so the test can assert nothing secret is printed.
const logs = [];
const realLog = console.log;
console.log = (s) => logs.push(String(s));
try {
  const ok = (rows) => ({ ok: true, status: 200, text: async () => JSON.stringify({ resultCount: rows.length, totalMatchingResults: 1192, results: rows }) });
  const urls = [];
  const pass = await run({ env: { SPYFU_API_ID: ID, SPYFU_SECRET_KEY: SECRET }, fetchImpl: async (u) => { urls.push(u); return ok([{ keyword: "pest control chelsea al", searchVolume: 80, rank: 1, topRankedUrl: "https://www.envirocarellc.com/chelsea" }]); } });
  assert.ok(pass.verdict.startsWith("PASS"));
  assert.equal(urls.length, 2, "two calls, no more");
  assert.ok(urls[1].includes("excludeDomainsCsv=envirocarellc.com") && urls[1].includes("isIntersection=true"));

  const denied = await run({ env: { SPYFU_API_ID: ID, SPYFU_SECRET_KEY: SECRET }, fetchImpl: async () => ({ ok: false, status: 401, text: async () => `bad key ${SECRET}` }) });
  assert.ok(denied.verdict.startsWith("FAIL") && denied.verdict.includes("401"));
  assert.equal(denied.calls.length, 1, "a rejected key stops before the second paid call");

  const hollow = await run({ env: { SPYFU_SECRET_KEY: SECRET }, fetchImpl: async () => ok([]) });
  assert.ok(hollow.verdict.startsWith("SUSPECT"), "authenticated-but-empty is not reported as a pass");

  const missing = await run({ env: {}, fetchImpl: async () => { throw new Error("must not be called"); } });
  assert.ok(missing.verdict.startsWith("FAIL") && missing.calls.length === 0);
} finally { console.log = realLog; }
assert.ok(!logs.join("\n").includes(SECRET) && !logs.join("\n").includes(ID), "no credential in anything printed");

console.log("✓ spyfu-api-check: documented endpoints; Basic or api_key auth; 401 stops early; empty is SUSPECT; nothing secret is printed");
