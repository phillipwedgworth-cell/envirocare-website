// Runs the real /api/chat POST handler with mocked AI, database, email and log.
// A visitor's phone number must be saved even when the AI provider refuses the
// call. On 2026-12-25 the Anthropic account hit its monthly limit, and the route
// returned before the lead-capture step. Nothing here touches the network.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const root = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const file = 'app/api/chat/route.ts';
const js = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
  fileName: file, compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;

async function chat(text, { ai = 'ok', dbError = null } = {}) {
  const rows = [], emails = [];
  const env = { ANTHROPIC_API_KEY: 'k', RESEND_API_KEY: 'r', SUPABASE_URL: 'https://db.example', SUPABASE_KEY: 's' };
  const mocks = {
    'next/server': { NextResponse: { json: (body, init) => ({ body, status: init?.status ?? 200 }) } },
    '@vercel/kv': { kv: { lpush: async () => {}, ltrim: async () => {} } },
    '@/lib/env-url': { envUrl: () => '', cleanEnv: k => env[k] || '' },
    '@supabase/supabase-js': { createClient: () => ({ from: () => ({ insert: async row => { rows.push(row); return { error: dbError }; } }) }) },
  };
  const module = { exports: {} };
  vm.runInContext(js, vm.createContext({
    module, exports: module.exports, process: { env }, Date, AbortController, setTimeout, clearTimeout,
    console: { log() {}, error() {}, warn() {} }, crypto: globalThis.crypto,
    require: name => { assert.ok(Object.hasOwn(mocks, name), `Unmocked import: ${name}`); return mocks[name]; },
    fetch: async (url, init) => {
      if (url.includes('anthropic.com')) {
        if (ai === 'throws') throw new Error('timeout');
        if (ai === 'limit') return { ok: false, status: 400, text: async () => 'You have reached your specified API usage limits.' };
        return { ok: true, json: async () => ({ content: [{ text: 'Happy to help.' }], usage: {} }) };
      }
      assert.equal(url, 'https://api.resend.com/emails');
      emails.push(JSON.parse(init.body));
      return { ok: true, status: 200 };
    },
  }), { filename: file });
  const res = await module.exports.POST({ json: async () => ({ messages: [{ role: 'user', content: text }] }) });
  await new Promise(r => setTimeout(r, 5));
  return { res, rows, emails };
}

for (const ai of ['ok', 'limit', 'throws']) {
  const { res, rows, emails } = await chat('Please call me at 205-555-0123', { ai });
  assert.equal(rows.length, 1, `AI ${ai}: the phone number is stored`);
  assert.equal(rows[0].captured_phone, '205-555-0123');
  assert.equal(emails.length, 1, `AI ${ai}: the office is emailed`);
  assert.equal(res.status, 200);
  if (ai === 'ok') assert.equal(res.body.message, 'Happy to help.');
  else assert.match(res.body.message, /saved your number[\s\S]*\(205\) 940-6360/, `AI ${ai}: the visitor is told the number was saved`);
}
for (const typed of ['(205) 555-0123', '(205)555-0123', '205.555.0123', '2055550123', '+1 205 555 0123', '1-205-555-0123']) {
  const { rows } = await chat(`Reach me at ${typed} thanks`);
  assert.equal(rows.length, 1, `stored when typed as ${typed}`);
}
{ // Never claim the number was saved when the database refused it.
  const { res, emails } = await chat('205-555-0123', { ai: 'limit', dbError: { message: 'down' } });
  assert.doesNotMatch(res.body.message, /saved your number/);
  assert.match(res.body.message, /\(205\) 940-6360/);
  assert.equal(emails.length, 1, 'the email is still sent');
}
for (const text of ['I have ants in the kitchen', 'My zip is 35242-1234 and I have 1200 ants']) {
  const { res, rows, emails } = await chat(text, { ai: 'limit' });
  assert.equal(rows.length + emails.length, 0, `no lead from: ${text}`);
  assert.match(res.body.message, /\(205\) 940-6360/);
}
console.log('PASS: chat saves phone leads when the AI is up, over its limit, or timing out.');
