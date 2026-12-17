// lib/leads/lead-text.ts
// Texts the lead owner (Todd) through Captivated the moment a website lead is
// stored, with a "Got it" link he taps to confirm he has it.
//
// OFF BY DEFAULT. Nothing reaches Todd unless ALL of these are set in Vercel:
//   LEAD_TEXT_ENABLED=1          master switch for this feature
//   LEAD_TEXT_TO=+1XXXXXXXXXX    the owner's phone; several may be given,
//                                comma-separated (kept out of this PUBLIC repo)
//   LEAD_TEXT_ALSO_TO            optional extra numbers, comma-separated, texted
//                                too (lets a number be added without editing
//                                LEAD_TEXT_TO, which Vercel locks behind a passkey)
//   LEAD_TEXT_FROM=+1XXXXXXXXXX  the Captivated channel (texting line) the text
//                                goes out from; Captivated rejects a send without it
//   CAPTIVATED_API               Captivated bearer token (already used by collections)
//   (the "Got it" link is signed with LEAD_ACK_SECRET, or a key derived from
//    SUPABASE_SERVICE_ROLE_KEY when that is not set)
// Without them the text is built and written to lead_events as a "dry_run", so
// the wording can be checked on real leads before anything reaches a phone.
//
// TEST FIRST: /api/leads/owner-text-test (Lead Desk sign-in required) sends one
// sample text to LEAD_TEXT_TEST_TO only, never to LEAD_TEXT_TO, so the Captivated
// payload and the link can be proven on Phillip's phone before Todd's goes live.
//
// Best-effort: a failure here never touches the lead or the customer's response.
// Every attempt (dry run, sent, failed) is logged to public.lead_events, event
// "owner_text", so there is a record of what Todd was (or would have been) sent.
//
// PAYLOAD: POST /api/command/v1/messages/bulk_create
//   { messages: [{ from: "tel:+1...", to: "tel:+1...", text }] }
// per Captivated's own OpenAPI (api.captivated.works/api-docs/v1/swagger.json,
// read 2026-12-17: from, to and text are required). The first live send
// (Dec 17 7:57am) used { to, body } and Captivated answered HTTP 500
// "The from URI is required".

import { createHmac, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cleanEnv } from "@/lib/env-url";

export const SITE = "https://www.envirocarellc.com";
const CAPTIVATED_BULK = "https://api.captivated.works/api/command/v1/messages/bulk_create";
const CAPTIVATED_JOB = "https://api.captivated.works/api/command/v1/jobs/";

export type LeadForText = {
  id?: string;
  firstName: string;
  lastName: string;
  phone: string;
  address?: string;
  zip: string;
  serviceType?: string;
  officeName: string;
  receivedAt?: Date;
};

export type TextStatus = "dry_run" | "sent" | "failed";

const fmtPhone = (raw: string) => {
  const d = String(raw ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : String(raw ?? "");
};

const fmtTime = (d: Date) =>
  d.toLocaleString("en-US", { timeZone: "America/Chicago", hour: "numeric", minute: "2-digit" });

export const ownerName = () => cleanEnv("LEAD_TEXT_OWNER_NAME") || "Todd";

// ── "Got it" link ───────────────────────────────────────────────────────────
// The link carries the lead id and an HMAC of it, so it can't be guessed or
// edited to another lead. The key is LEAD_ACK_SECRET if set, otherwise one
// derived from SUPABASE_SERVICE_ROLE_KEY (already a server-only secret, so no
// new secret has to be typed anywhere). Neither set means no link at all.
function ackSecret(): string {
  const own = cleanEnv("LEAD_ACK_SECRET");
  if (own) return own;
  const base = cleanEnv("SUPABASE_SERVICE_ROLE_KEY");
  return base ? createHmac("sha256", base).update("lead-ack-key-v1").digest("hex") : "";
}
export function ackToken(leadId: string): string | null {
  const s = ackSecret();
  if (!s || !leadId) return null;
  return createHmac("sha256", s).update(`lead-ack-v1:${leadId}`).digest("hex").slice(0, 32);
}
export function ackTokenOk(leadId: string, token: string | null | undefined): boolean {
  const want = ackToken(leadId);
  if (!want || !token) return false;
  const a = Buffer.from(String(token));
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function ackUrl(leadId: string): string | null {
  const t = ackToken(leadId);
  return t ? `${SITE}/api/leads/ack?l=${encodeURIComponent(leadId)}&t=${t}` : null;
}

export function leadTextBody(l: LeadForText, link: string | null): string {
  const name = `${l.firstName} ${l.lastName}`.trim() || "Unknown";
  const where = [l.address, l.zip].filter(Boolean).join(" ");
  const what = l.serviceType ? `Wants: ${l.serviceType}. ` : "";
  const at = fmtTime(l.receivedAt ?? new Date());
  const head =
    `New EnviroCare web lead (${l.officeName}) at ${at}: ${name}, ${fmtPhone(l.phone)}` +
    (where ? `, ${where}` : "") +
    `. ${what}`;
  const tail = link ? `Tap to confirm you have it: ${link}` : "Please call them back and mark it on the Lead Desk.";
  // The link must never be cut, so trim the head instead.
  const room = 600 - tail.length - 1;
  return `${head.length > room ? head.slice(0, room - 1) + "…" : head} ${tail}`.trim();
}

// ── One send through Captivated ─────────────────────────────────────────────
// A US number in any common form -> "tel:+1XXXXXXXXXX"; anything else -> null.
export function telUri(raw: string | null | undefined): string | null {
  const d = String(raw ?? "").replace(/^tel:/i, "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `tel:+1${d}` : null;
}
// LEAD_TEXT_TO may hold one number or several, comma-separated. Bad ones are dropped.
export function phoneList(raw: string | null | undefined): string[] {
  return [...new Set(String(raw ?? "").split(/[,;\s]+/).map(telUri).filter((t): t is string => Boolean(t)))];
}
export function captivatedMessages(from: string, to: string[], text: string) {
  return { messages: to.map((t) => ({ from, to: t, text, type: "message" })) };
}

export async function captivatedSendOne(to: string | string[], body: string, { pollJob = false } = {}): Promise<{ status: TextStatus; detail: Record<string, unknown> }> {
  const key = cleanEnv("CAPTIVATED_API") || cleanEnv("CAPTIVATED_API_KEY");
  if (!key) return { status: "failed", detail: { error: "CAPTIVATED_API not set" } };
  const from = telUri(cleanEnv("LEAD_TEXT_FROM"));
  if (!from) return { status: "failed", detail: { error: "LEAD_TEXT_FROM not set (the Captivated line to send from)" } };
  const recipients = phoneList(Array.isArray(to) ? to.join(",") : to);
  if (!recipients.length) return { status: "failed", detail: { error: "no valid recipient number" } };
  try {
    const res = await fetch(CAPTIVATED_BULK, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(captivatedMessages(from, recipients, body)),
    });
    const text = await res.text().catch(() => "");
    let json: Record<string, unknown> | null = null;
    try { json = JSON.parse(text); } catch { /* not JSON */ }
    const jobId = (json?.job_id ?? json?.id ?? null) as string | null;
    const detail: Record<string, unknown> = { http: res.status, job_id: jobId, recipients: recipients.length, response: text.slice(0, 300) };
    if (!res.ok) return { status: "failed", detail };
    // bulk_create is a job. The test route looks at it so a rejected number shows
    // up on screen; a live lead does not wait on it (the customer is waiting).
    if (jobId && pollJob) {
      for (let i = 0; i < 3; i++) {
        await new Promise((r) => setTimeout(r, 2000));
        const jr = await fetch(CAPTIVATED_JOB + encodeURIComponent(jobId), {
          headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
        }).catch(() => null);
        if (!jr) break;
        const jt = await jr.text().catch(() => "");
        detail.job = jt.slice(0, 300);
        if (/complete|finished|done|failed|error/i.test(jt)) break;
      }
    }
    return { status: "sent", detail };
  } catch (e) {
    return { status: "failed", detail: { error: (e as Error).message } };
  }
}

// ── Website lead → owner text ───────────────────────────────────────────────
export async function textLeadOwner(lead: LeadForText, sb: SupabaseClient | null): Promise<TextStatus> {
  const enabled = cleanEnv("LEAD_TEXT_ENABLED") === "1";
  const to = phoneList([cleanEnv("LEAD_TEXT_TO"), cleanEnv("LEAD_TEXT_ALSO_TO")].join(","));
  const hasFrom = Boolean(telUri(cleanEnv("LEAD_TEXT_FROM")));
  const hasKey = Boolean(cleanEnv("CAPTIVATED_API") || cleanEnv("CAPTIVATED_API_KEY"));
  const link = lead.id ? ackUrl(lead.id) : null;
  const body = leadTextBody(lead, link);

  let status: TextStatus = "dry_run";
  let detail: Record<string, unknown> = { body, enabled, has_to: to.length > 0, recipients: to.length, has_from: hasFrom, has_key: hasKey, has_link: Boolean(link) };

  if (enabled && to.length && hasKey) {
    const r = await captivatedSendOne(to, body);
    status = r.status;
    detail = { ...detail, ...r.detail };
  }

  if (sb && lead.id) {
    try {
      await sb.from("lead_events").insert({
        lead_id: lead.id,
        actor: "lead-text",
        event: "owner_text",
        detail: { status, owner: ownerName(), ...detail },
      });
    } catch {
      // logging must never break the request
    }
  }
  if (status === "failed") console.error("[lead-text] owner text failed", { leadId: lead.id, http: detail.http, error: detail.error });
  return status;
}

// ── Test text: only ever to LEAD_TEXT_TEST_TO ───────────────────────────────
export async function sendTestText(): Promise<{ status: TextStatus | "not_configured"; detail: Record<string, unknown> }> {
  const to = cleanEnv("LEAD_TEXT_TEST_TO");
  if (!to) return { status: "not_configured", detail: { error: "LEAD_TEXT_TEST_TO not set" } };
  const body = leadTextBody(
    {
      firstName: "TEST",
      lastName: "Lead",
      phone: "2055550100",
      address: "100 Test St",
      zip: "35007",
      serviceType: "Termite (Sentricon) - this is a test",
      officeName: "Alabaster",
    },
    ackUrl("test"),
  );
  const r = await captivatedSendOne(to, body, { pollJob: true });
  return { status: r.status, detail: { body, ...r.detail } };
}
