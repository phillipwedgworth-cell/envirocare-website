// Guard for agents/lib/nw-writer.mjs makeCompleter / parseJson / nwCallCounts.
// Offline: global fetch is replaced; no API key is real and no request leaves.
//
// Regression it pins (PR #382, 2026-12-09): a provider that answered with an
// empty body was returned as a SUCCESS, the caller's JSON.parse('') threw
// "Unexpected end of JSON input", and four pages were lost with no provider named.
import assert from "node:assert/strict";

process.env.CONTENT_REFRESH_PROVIDERS = "openai,gemini";
process.env.OPENAI_API_KEY = "test-not-a-key";
process.env.GEMINI_API_KEY = "test-not-a-key";
process.env.NEURONWRITER_API_KEY = "test-not-a-key";
delete process.env.ANTHROPIC_API_KEY;
// Cost logging is exercised explicitly in case 7; keep it off elsewhere so a CI
// SUPABASE_* secret cannot consume a scripted provider response.
delete process.env.SUPABASE_KEY; delete process.env.SUPABASE_SERVICE_KEY;

const { makeCompleter, parseJson, nw, nwCallCounts } = await import("../agents/lib/nw-writer.mjs");

const json = (body) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
const GOOD = '{"heading":"H","paragraphs":["p1"],"faqs":[]}';
let script = [];
const sent = [];
globalThis.fetch = async (url, init) => {
  sent.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : null });
  const next = script.shift();
  if (!next) throw new Error(`unexpected fetch ${url}`);
  return next(String(url));
};
const openaiEmpty = () => json({ choices: [{ message: { content: "" }, finish_reason: "length" }] });
const openaiProse = () => json({ choices: [{ message: { content: "Sure! Here is a section about termites." }, finish_reason: "stop" }] });
const geminiGood = () => json({ candidates: [{ content: { parts: [{ text: GOOD }] }, finishReason: "STOP" }] });
const geminiEmpty = () => json({ candidates: [{ content: { parts: [{ text: "" }] }, finishReason: "MAX_TOKENS" }] });

// 1. empty reply falls through to the next provider
{
  const complete = makeCompleter({ agent: "test" });
  script = [openaiEmpty, geminiGood];
  const r = await complete(null, "sys", "user", { validate: parseJson });
  assert.match(r.provider, /^gemini:/, "empty OpenAI reply must not be accepted");
  assert.deepEqual(parseJson(r.text).paragraphs, ["p1"]);
}

// 2. non-JSON prose fails validation and falls through
{
  const complete = makeCompleter({ agent: "test" });
  script = [openaiProse, geminiGood];
  const r = await complete(null, "sys", "user", { validate: parseJson });
  assert.match(r.provider, /^gemini:/, "prose without JSON must not be accepted when validate is given");
}

// 3. all providers unusable -> one error naming each provider and why
{
  const complete = makeCompleter({ agent: "test" });
  script = [openaiEmpty, geminiEmpty];
  await assert.rejects(complete(null, "sys", "user", { validate: parseJson }), (e) => {
    assert.match(e.message, /gpt:.*empty reply.*finish_reason=length/);
    assert.match(e.message, /gemini:.*empty reply.*finishReason=MAX_TOKENS/);
    assert.doesNotMatch(e.message, /Unexpected end of JSON input/);
    return true;
  });
}

// 4. without validate, non-empty text is still returned (slug check in blog-from-drafts)
{
  const complete = makeCompleter({ agent: "test" });
  script = [openaiProse];
  const r = await complete(null, "sys", "user");
  assert.match(r.provider, /^gpt:/);
}

// 5. parseJson explains itself instead of "Unexpected end of JSON input"
assert.throws(() => parseJson(""), /no JSON object \(0 chars\)/);
assert.throws(() => parseJson("no braces here"), /no JSON object/);
assert.deepEqual(parseJson("noise " + GOOD + " noise").heading, "H");

// 6. NeuronWriter calls are counted per method (the PR body reports these)
{
  script = [() => json({ content_score: 70 }), () => json({ status: "ready" })];
  await nw("evaluate-content", { query: "q" });
  await nw("get-query", { query: "q" });
  assert.equal(nwCallCounts["evaluate-content"], 1);
  assert.equal(nwCallCounts["get-query"], 1);
  assert.equal(nwCallCounts["new-query"] ?? 0, 0);
}

// 7. GPT/Gemini spend is written to agent_costs (it never was before Dec 10 2026)
{
  process.env.SUPABASE_KEY = "test-not-a-key";
  process.env.SUPABASE_URL = "https://example.supabase.co";
  const logged = [];
  const costOk = (url) => { logged.push(url); return { ok: true, status: 201, json: async () => ({}) }; };
  const openaiGood = () => json({ choices: [{ message: { content: GOOD }, finish_reason: "stop" }], usage: { prompt_tokens: 1000, completion_tokens: 500 } });
  const complete = makeCompleter({ agent: "test" });
  script = [openaiGood, costOk];
  const r = await complete(null, "sys", "user", { validate: parseJson });
  assert.match(r.provider, /^gpt:/);
  assert.equal(logged.length, 1);
  assert.match(logged[0], /\/rest\/v1\/agent_costs$/);
  delete process.env.SUPABASE_KEY; delete process.env.SUPABASE_URL;
}

// 8. Run 51154602814 (2026-12-22): retired Gemini model, 3,000-token cut-off, GPT
//    answering in HTML. Pin the live alias, the budget, and JSON mode when asked.
{
  sent.length = 0;
  const complete = makeCompleter({ agent: "test" });
  script = [openaiProse, geminiGood];
  await complete(null, "sys", "Return ONLY JSON", { validate: parseJson, json: true });
  const [gpt, gem] = sent;
  assert.deepEqual(gpt.body.response_format, { type: "json_object" });
  assert.equal(gpt.body.max_completion_tokens, 8000);
  assert.equal(gem.body.generationConfig.responseMimeType, "application/json");
  assert.match(gem.url, /models\/gemini-flash-latest:/);
  sent.length = 0;
  script = [geminiGood];
  await complete(null, "sys", "slug or NONE", { tokens: 400 });
  assert.equal(sent[0].body.generationConfig.responseMimeType, undefined, "plain-text calls must not ask for JSON");
}

console.log("✓ nw-completer: empty/non-JSON replies fall through; errors name providers; NW calls counted; GPT/Gemini cost logged");
