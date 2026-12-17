// GET/POST /api/leads/ack?l=<lead id>&t=<signed token> — the "Got it" link in
// the owner's lead text (lib/leads/lead-text.ts).
//   GET  shows the lead and a "Got it" button. It changes nothing, because text
//        apps open links on their own to build previews.
//   POST (the button) records event "owner_ack" in lead_events, once.
// The token is an HMAC of the lead id (LEAD_ACK_SECRET), so the link works only
// for the lead it was sent for. Lives under /api/, which robots.txt disallows.
import { ackTokenOk, ownerName } from '@/lib/leads/lead-text';
import { leadsDb } from '@/lib/leads/server';

export const dynamic = 'force-dynamic';

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function page(title: string, inner: string, status = 200) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title>
<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:520px;margin:24px auto;padding:0 16px;color:#1a1a1a}h1{font-size:22px}dl{display:grid;grid-template-columns:auto 1fr;gap:6px 12px}dt{color:#666}button{font-size:20px;padding:14px 28px;border-radius:10px;border:0;background:#1f7a3a;color:#fff;width:100%}.ok{color:#1f7a3a;font-weight:600}a{color:#1f5fa8}</style></head><body>${inner}</body></html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  });
}

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

async function load(request: Request) {
  const u = new URL(request.url);
  const id = u.searchParams.get('l') ?? '';
  const t = u.searchParams.get('t') ?? '';
  if (!ackTokenOk(id, t)) return { error: page('Link not valid', '<h1>This link is not valid</h1><p>Open the lead on the Lead Desk instead.</p>', 403) };
  if (id === 'test') return { test: true as const, id, t };
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: page('Link not valid', '<h1>This link is not valid</h1>', 400) };
  const sb = leadsDb();
  if (!sb) return { error: page('Unavailable', '<h1>Lead Desk is unavailable right now</h1>', 500) };
  const lead = await sb
    .from('leads')
    .select('id, created_at, first_name, last_name, phone, address, zip, office, service_type, notes, status')
    .eq('id', id)
    .maybeSingle();
  if (lead.error || !lead.data) return { error: page('Not found', '<h1>Lead not found</h1>', 404) };
  const ack = await sb.from('lead_events').select('at, actor').eq('lead_id', id).eq('event', 'owner_ack').order('at').limit(1);
  return { sb, id, t, lead: lead.data, acked: ack.data?.[0] ?? null };
}

function leadBlock(l: Record<string, unknown>) {
  const phone = String(l.phone ?? '');
  return `<dl>
<dt>Name</dt><dd>${esc(`${l.first_name ?? ''} ${l.last_name ?? ''}`.trim())}</dd>
<dt>Phone</dt><dd><a href="tel:${esc(phone.replace(/[^\d+]/g, ''))}">${esc(phone)}</a></dd>
<dt>Address</dt><dd>${esc([l.address, l.zip].filter(Boolean).join(' '))}</dd>
<dt>Office</dt><dd>${esc(l.office)}</dd>
<dt>Wants</dt><dd>${esc(l.service_type)}</dd>
<dt>Came in</dt><dd>${esc(fmtTime(String(l.created_at)))}</dd>
${l.notes ? `<dt>Note</dt><dd>${esc(l.notes)}</dd>` : ''}
</dl>`;
}

export async function GET(request: Request) {
  const r = await load(request);
  if ('error' in r) return r.error;
  if ('test' in r) {
    return page('Test link', `<h1>Test link works</h1><p>This is the page ${esc(ownerName())} will see for a real lead, with the lead's details and a <b>Got it</b> button.</p>`);
  }
  const done = r.acked
    ? `<p class="ok">Confirmed ${esc(fmtTime(String(r.acked.at)))} by ${esc(r.acked.actor)}.</p>`
    : `<form method="post"><button type="submit">Got it</button></form>`;
  return page('New lead', `<h1>New lead</h1>${leadBlock(r.lead)}${done}<p><a href="/lead-desk">Open the Lead Desk</a> to mark the call.</p>`);
}

export async function POST(request: Request) {
  const r = await load(request);
  if ('error' in r) return r.error;
  if ('test' in r) return page('Test link', '<h1>Test link works</h1><p>Nothing was recorded, because this was a test.</p>');
  const actor = `${ownerName()} (text link)`;
  if (!r.acked) {
    const ins = await r.sb.from('lead_events').insert({
      lead_id: r.id, actor, event: 'owner_ack', detail: { via: 'text link' },
    });
    if (ins.error) return page('Error', '<h1>Could not record that</h1><p>Try again, or mark it on the Lead Desk.</p>', 500);
  }
  return page('Got it', `<h1 class="ok">Got it, recorded.</h1>${leadBlock(r.lead)}<p><a href="/lead-desk">Open the Lead Desk</a> to mark the call.</p>`);
}
