// GET/POST /api/leads/owner-text-test — sends ONE sample lead text to
// LEAD_TEXT_TEST_TO (Phillip's phone), never to the real owner, to prove the
// Captivated payload and the "Got it" link before LEAD_TEXT_ENABLED goes on.
// Requires the Lead Desk session (sign in at /lead-desk first).
//   GET  shows a "Send test text" button and changes nothing.
//   POST sends the one text and shows Captivated's answer.
import { cookies } from 'next/headers';
import { DESK_COOKIE, deskSessionOk } from '@/lib/leads/server';
import { sendTestText } from '@/lib/leads/lead-text';

export const dynamic = 'force-dynamic';

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function page(inner: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Lead text test</title><style>body{font-family:system-ui,sans-serif;max-width:560px;margin:24px auto;padding:0 16px}button{font-size:18px;padding:12px 24px}pre{white-space:pre-wrap;background:#f4f4f4;padding:12px}</style></head><body>${inner}</body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } },
  );
}

async function signedIn() {
  return deskSessionOk((await cookies()).get(DESK_COOKIE)?.value);
}

export async function GET() {
  if (!(await signedIn())) return page('<h1>Sign in first</h1><p><a href="/lead-desk">Sign in to the Lead Desk</a>, then come back to this page.</p>', 401);
  return page('<h1>Lead text test</h1><p>Sends one sample lead text to the test phone only. Todd is not texted.</p><form method="post"><button type="submit">Send test text</button></form>');
}

export async function POST() {
  if (!(await signedIn())) return page('<h1>Sign in first</h1>', 401);
  const r = await sendTestText();
  return page(`<h1>Result: ${esc(r.status)}</h1><pre>${esc(JSON.stringify(r.detail, null, 2))}</pre>`);
}
