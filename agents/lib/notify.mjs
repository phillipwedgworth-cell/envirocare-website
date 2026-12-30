// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: agents/lib/notify.mjs
// Commit: feat(agents): Resend email helper — the missing alert pipe
// Push: main
// ─────────────────────────────────────
// Sends an email via Resend. This is the ONLY way the agent fleet reaches
// Phillip when he is not in a chat. Never throws — a dead email pipe must not
// crash an agent run; it logs and returns false.

const BASE_RECIPIENTS = ['phillipwedgworth@gmail.com', 'service@envirocarellc.com'];
// One address, or `Name <address>` — the two forms Resend accepts.
const VALID_RECIPIENT = /^(?:[^<>@\s,;"]+@[^<>@\s,;"]+\.[^<>@\s,;"]+|[^<>,;]*<[^<>@\s,;]+@[^<>@\s,;]+\.[^<>@\s,;]+>)$/;

// Base inboxes always get every alert; env adds any extras (comma- or
// semicolon-separated), deduped so no inbox is hit twice. An extra that is not
// a valid address is dropped with a warning: Resend rejects the WHOLE send
// (422 "Invalid `to` field") for one bad entry, which on 2026-12-28 stopped the
// review drafts reaching even the two base inboxes.
export function resolveRecipients(raw = '') {
  const extras = String(raw).split(/[,;]/).map(s => s.trim()).filter(Boolean);
  const invalid = extras.filter(s => !VALID_RECIPIENT.test(s));
  const to = Array.from(new Set([...BASE_RECIPIENTS, ...extras.filter(s => VALID_RECIPIENT.test(s))]));
  return { to, invalidCount: invalid.length };
}

export async function sendEmail(subject, text) {
  const key  = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFY_FROM;
  const { to, invalidCount } = resolveRecipients(process.env.ALERT_EMAIL || process.env.NOTIFY_EMAIL || '');
  // The count only — never the value, which may sit in a public log.
  if (invalidCount) console.warn(`[notify] dropped ${invalidCount} invalid ALERT_EMAIL/NOTIFY_EMAIL entr${invalidCount === 1 ? 'y' : 'ies'}; fix the env var`);
  if (!key || !from || !to.length) {
    console.warn('[notify] missing RESEND_API_KEY / NOTIFY_FROM — email skipped');
    return false;
  }
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to, subject, text }),
    });
    if (!resp.ok) {
      console.error(`[notify] resend ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
      return false;
    }
    console.log(`[notify] sent: ${subject}`);
    return true;
  } catch (e) {
    console.error(`[notify] ${e.message}`);
    return false;
  }
}
