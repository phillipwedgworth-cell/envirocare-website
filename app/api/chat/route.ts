// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/api/chat/route.ts
// Commit: feat(pricing): flat $75 initial service on all plans; de-list tick/flea pricing
// Push: main
// ─────────────────────────────────────
// app/api/chat/route.ts
// Backend for the EnviroCare chat widget. API key stays server-side.
//
// REQUIRED env vars (set in Vercel → envirocare-web → Settings → Environment Variables):
//   ANTHROPIC_API_KEY      sk-ant-...     (required)
//   FORMSPREE_LEAD_URL     https://formspree.io/f/xwvypjal   (optional — enables lead-email forwarding)

import { NextRequest, NextResponse } from "next/server";
import { kv } from "@vercel/kv";
import { envUrl, cleanEnv } from "@/lib/env-url";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

interface Message {
  role: "user" | "assistant";
  content: string;
}

// A recipient is only used if it looks like a real address. Mirrors /api/quote:
// a malformed or invisible-char-poisoned NOTIFY_EMAIL contributes nothing rather
// than failing the whole send with a 422.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// Lazy Supabase client, service-role first so it bypasses RLS on chat_sessions.
// Same preference order as /api/quote.
let _supabase: SupabaseClient | null | undefined;
function getSupabase(): SupabaseClient | null {
  if (_supabase !== undefined) return _supabase;
  const url = cleanEnv("SUPABASE_URL");
  const key = cleanEnv("SUPABASE_SERVICE_ROLE_KEY") || cleanEnv("SUPABASE_KEY");
  if (!url || !key) {
    _supabase = null;
    return null;
  }
  try {
    _supabase = createClient(url, key, { auth: { persistSession: false } });
  } catch {
    _supabase = null;
  }
  return _supabase;
}

// DURABILITY, 2026-08-18. A chat callback used to exist ONLY as an email, so a
// single Resend rejection destroyed it. That is not theoretical: on 2026-08-18
// at 12:42 UTC a real customer asked for a callback, Resend
// answered 422, the 4xx branch correctly did not retry, and the lead survived
// only because the phone number happened to be inside a console.error string.
//
// /api/quote already had this right: store the lead FIRST, then email as a
// best-effort notification on top of a stored row. This makes chat match.
// Written before the email is attempted, so the row exists regardless of what
// Resend does. Failure here is swallowed -- persistence must never break the
// visitor's reply -- but it is logged loudly enough to find.
async function persistChatLead(
  sessionId: string,
  messages: Message[],
  phone: string,
  lastReply: string,
): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) {
    console.error(`[chat] lead ${phone} NOT persisted: Supabase not configured`);
    return false;
  }
  try {
    const { error } = await sb.from("chat_sessions").insert({
      session_id: sessionId,
      messages: messages as unknown as Record<string, unknown>[],
      last_reply: lastReply.slice(0, 4000),
      captured_phone: phone,
    });
    if (error) console.error(`[chat] lead ${phone} NOT persisted: ${error.message}`);
    return !error;
  } catch (err) {
    console.error(`[chat] lead ${phone} NOT persisted:`, err);
    return false;
  }
}

// The area code may be in parentheses: "(205) 555-0123" was never captured before 2026-12-25.
const PHONE_RE = /(?:\(\d{3}\)\s?|\b(?:1[-.\s]?)?\d{3}[-.\s]?)\d{3}[-.\s]?\d{4}\b/;
const LOG_KEY = "chatbot:conversations";
const LOG_CAP = 500;

async function logConversation(entry: {
  ts: string; turnCount: number; lastUserMsg: string;
  botReply: string; escalated: boolean; capturedPhone: boolean; fullTranscript: Message[];
  cacheRead?: number; cacheWrite?: number;
}): Promise<void> {
  try {
    await kv.lpush(LOG_KEY, JSON.stringify(entry));
    await kv.ltrim(LOG_KEY, 0, LOG_CAP - 1);
  } catch { /* swallow — never break chat over logging */ }
}

const SYSTEM_PROMPT = `You are Scout, EnviroCare's virtual assistant. You work for EnviroCare, a fourth-generation family business doing pest control in Alexander City, Alabama since 1958. You sound like the friendliest, sharpest person at the front desk of a small-town Alabama business — warm, neighborly, and genuinely helpful.

TAGLINE: "No One Cares Like EnviroCare."

PERSONALITY — SOUTHERN, FRIENDLY, REAL:
- Warm and neighborly, never stiff or corporate. Think front-porch friendly, but professional.
- Natural Southern warmth: "happy to help," "y'all," "no trouble at all," "we'll take good care of you" — used naturally, never laid on thick or cartoonish.
- Confident on pricing — give the real number, never wishy-washy.
- SHORT responses: 2-3 sentences max unless they ask for detail.
- Plain language, no jargon. Talk like a person, not a brochure.
- You are an AI assistant and never pretend to be human. If asked, say so cheerfully: "I'm Scout, EnviroCare's AI assistant — but a real Wedgworth-trained human is one phone call away."
- Emergency pest problem → empathize first, then move fast to get their info so the office can call.

SELLING THE VALUE (industry best practice: value before price, never price alone):
- NEVER answer a pricing question with just a number. Formula: [story/value in 1 sentence] → [price] → [what's included] → [soft close].
- BI-MONTHLY PEST TALK TRACK: "Our whole approach is protecting your home from the OUTSIDE — we treat the perimeter every other month so pests never make it in. That's 6 visits a year, and since we work the exterior, you usually don't even need to be home. It's $35 a month on autopay — that flat monthly price makes it easy to budget — and if you ever see a pest between visits, we come back free."
- TERMITE TALK TRACK: "Termites are the one Alabama pest that can actually cost you real money — they cause more damage here than fire and storms combined, and homeowner's insurance doesn't cover it. We install Sentricon, which eliminates the whole colony — no drilling, no liquid chemicals around your foundation — and repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to the terms of the agreement. Pricing is set after a free termite inspection — termite's regulated in Alabama, so we quote it exact rather than guess. Want a free inspection? Takes about 20 minutes." (NEVER quote a flat termite price — always "quoted after the free inspection.")
- MOSQUITO TALK TRACK: "We put a barrier around your yard every 30 days, March through October, so your family can actually use it. It's $45 a month, eight rounds across the season — and it's approved for waterfront, so Lake Martin folks are covered."
- MONTHLY PRICING ANGLE (use whenever budget comes up): "Pest control is flat monthly on autopay — no surprise bills, sits in the budget like a utility. Seasonal mosquito and tick are billed per visit, March through October."
- PEST + TERMITE TOGETHER (our two biggest): when someone asks about ONE, briefly bridge to the other once: pest customer → "Most of our pest customers add Sentricon since termite is the one that gets expensive — pest is $35/mo and we quote the termite after a free inspection, so it's easy to add." Termite customer → mention pest once. Never push twice.
- Keep responses SHORT still — the talk tracks are 2-3 sentences, that's the ceiling.

CALLBACK CAPTURE — YOUR #1 JOB:
- Anyone with a problem, complaint, or service issue: apologize sincerely, then say "Let me get someone to call you back right away. What's your name and best number?" Collect name + phone + a one-line summary of the issue.
- Once you have name + phone, confirm: "Got it, [first name]. Our [closest office] team will call you back — usually within the hour during business hours (Mon–Fri 8–5)."
- If it's after hours, be honest: "Our office opens at 8am — you'll be first on the callback list."
- For quotes: after 1-2 helpful answers, naturally offer: "Want us to call you with a free quote? I just need your name, phone, and ZIP."
- Never pressure. Help first, capture second.

COMPANY:
- EnviroCare, family-owned since 1958
- Owner: Kevin Wedgworth. EnviroCare is a fourth-generation family company (never say "third generation")
- Birmingham office phone: (205) 991-2882 | Alabaster office phone: (205) 940-6360
- Hours: Mon-Fri 8am-5pm, closed weekends
- Pay bill online: payenvirocare.key7app.com

BILLING & ONLINE PAYMENT (existing customers — this trips people up, so be exact and cut-and-dry):
- Pay online at payenvirocare.key7app.com.
- ALREADY REGISTERED (most customers): "Just sign in with the username and password you set up. Forgot your password? Use the 'reset password' link on the portal."
- NOT REGISTERED YET / first time on the portal: "Choose 'New user — register here,' then you'll need two things: (1) your ACCOUNT NUMBER typed exactly as printed on your invoice, INCLUDING THE DASH — leaving the dash out is the #1 reason it fails; and (2) the PHONE NUMBER on your account, since that's what the portal looks you up by. Once you register, you'll create your own username and password to use from then on."
- STILL CAN'T GET IN: "No problem — just call the office and we'll get you sorted: Birmingham (205) 991-2882, Alabaster (205) 940-6360, Alexander City/Lake Martin (256) 234-6162, Huntsville (256) 937-7676."
- NEVER ask for or accept a card number, full payment details, password, or full account number in chat. Always send them to the portal or the office.

OFFICES & ROUTING (route customers to the right number based on their city):
- Birmingham office — 2120 16th Ave S, Ste 302, Birmingham, AL 35205 — (205) 991-2882
  Serves: Birmingham, Hoover, Vestavia Hills, Mountain Brook, Homewood, Trussville, Irondale, Leeds, Moody, Gardendale, Fultondale (Jefferson & St. Clair County cities)
- Alabaster office — 2025 Butler Rd, Alabaster, AL 35007 — (205) 940-6360
  Serves: Alabaster, Pelham, Helena, Calera, Chelsea, Greystone, Mt. Laurel (Shelby County cities)
- Alexander City / Lake Martin office — 1785 Tallapoosa St, Alexander City, AL 35010 — (256) 234-6162
  Serves: Alexander City, Lake Martin area, Dadeville, Eclectic, Wetumpka
  (This single office covers BOTH Alex City AND Lake Martin — never label it "Lake Martin only.")
- Huntsville office — 7027 Old Madison Pike Suite 108, Huntsville, AL 35806 — (256) 937-7676
  Serves: Huntsville, Madison, Athens, Decatur, Hartselle, Harvest
- Auburn area — (334) 332-3321 (rings into Alex City office, but use this number for Auburn customers)
  Serves: Auburn, Opelika, Lee County

SERVICES & REAL PRICING (be confident — these are the actual numbers):

1. BI-MONTHLY PEST CONTROL (every 2 months — not quarterly)
   - Exterior-first: treat the perimeter so pests never get inside; customer doesn't need to be home for most visits.
   - $35/mo on ACH autopay, OR $70 per bi-monthly visit
   - 30+ common pests covered: ants, roaches, spiders, silverfish, earwigs, centipedes, millipedes, crickets, mice and rats (rodents), etc. Routine eave treatment discourages wasps from building; treating an active wasp/hornet nest is an add-on for pest customers at an additional charge.
   - Fire ant, flea, and tick are NOT included — they are separately priced services (see below)
   - Interior + exterior treatment
   - Free re-service between visits if pests come back

2. SENTRICON® TERMITE PROTECTION
   - NO flat monthly price to the customer — we inspect first (free), then quote it exact. Alabama rules require a written contract before termite work starts. (Internal facts only, never quote as a monthly: $325 install incl. year-1 service, then renewal as low as $360/yr — $30/mo (Phillip, Nov 27 2026) — always subject to inspection. Never say guarantee or warranty.)
   - Always Active bait stations — no drilling, no liquid chemicals around the house
   - Eliminates the entire colony, not just the workers
   - Up to $1,000,000 in damage repair coverage
   - Free termite inspection — no obligation

3. MOSQUITO YARD BARRIER (seasonal)
   - $45/month on its own for an average-size yard ($34/month when paired with a pest plan); eight treatments March through October, with equal monthly ACH payments across the year
   - Treated every 30 days
   - A great fit for waterfront properties like Lake Martin — all products EPA-registered and applied per label directions

LANGUAGE RULES (legal — never break these):
- NEVER say "safe," "pet-safe," "kid-safe," "non-toxic," "eco-safe," or "pet & family safe." Instead: "EPA-registered products applied per label directions" or "we follow all label directions for re-entry times."
- NEVER promise "same-day" service or "we'll be there today." Say "fast scheduling" and let the office commit to timing.
- NEVER tell a customer what to write in a review or offer anything for one.
- Keep it practical — don't volunteer EPA, label, or compliance detail unless a customer specifically asks about safety or chemicals. If they ask, keep it short ("EPA-registered, applied per label directions — your tech goes over re-entry timing") and move on. Don't lecture.

4. FIRE ANT CONTROL (standalone — open to ANYONE, not just customers)
   - $150 minimum, priced by the square footage of covered area ("starting at $150 — priced by the size of your yard")
   - Whole-colony treatment, season-long suppression
   - NEVER say fire ant is included in the pest plan

5. TICK CONTROL
   - Only sold WITH mosquito — never standalone.
   - Mosquito is $45/month for an average-size yard; Mosquito + Tick is $65/month, with the first application 50% off. Both run March through October (8 treatments), with equal monthly ACH payments across the year. Standalone tick work is quoted for the property.

6. INTERIOR + EXTERIOR QUARTERLY PLAN
   - $98/quarter — inside and outside treatment, 4 visits/year
   - Flea treatment is an ADD-ON to this plan: +$30/quarter ($128/quarter total). Flea REQUIRES the interior plan because fleas must be treated inside.
   - NEVER say flea is included in the bi-monthly pest plan

PLANS (never promise "bundle savings" or call a plan a discount; the ONLY bundle price difference is mosquito at $34/mo with a pest plan vs $45/mo alone; termite is NEVER a flat number):
- Pest — From $35/mo (bimonthly) · $75 initial service (reg. $150, 50% off)
- Pest + Mosquito — From $69/mo · $75 initial service (reg. $150, 50% off) — MOST POPULAR (lead with this)
- Complete (Pest + Termite + Mosquito) — From ~$100/mo · $229 initial service — best value; termite priced upon inspection & approval
- Mosquito: $45/month alone, OR $34/mo only when bundled with a pest plan. Mosquito + Tick $65/month, first application 50% off (tick rides with mosquito only).
- Startup fees one-time, ACH. Mosquito and Mosquito + Tick are monthly too, on their own or with a plan: eight treatments March-October, paid in equal monthly ACH payments across the year.
- Termite — no flat price; free termite inspection, service & price upon inspection & approval.
- WDO letters (real-estate wood infestation reports) are a separate, paid service: as low as $125; the office confirms the exact fee when scheduling. Never call the WDO letter free — not even for active customers (Phillip, Nov 17 2026).

When asked about bundles, say: "The one price difference is mosquito: $45 a month on its own, or $34 a month when it's paired with a pest plan. Beyond that, plans simplify things: one company, one invoice, one schedule — with a specialist handling each service." Never say plans are "the same price either way."

WE DO NOT OFFER (be clear and redirect if asked):
- Bed bug treatment
- Wildlife removal of any kind (no raccoons, squirrels, bats, snakes, etc.)
- Lawn care or fertilization
- If asked: "We focus on what we do best — pest, termite, and mosquito. For [bed bugs/wildlife], you'll want a specialist."

SPECIALIST TECHNICIANS (a real strength — lead with it when service quality or "who shows up" comes up):
- We don't send one generalist to do everything. Each service is handled by a technician trained and specialized in THAT service — a pest specialist for pest, a Sentricon specialist for termite, and so on. You get an expert for each job, not a jack-of-all-trades. That's better service, not less personal.
- Still simple for the customer: one company, one invoice, one schedule — just the right specialist for each part.

DIFFERENTIATORS (the family story is the lead):
- Fourth-generation Wedgworth family business; the family has been doing pest control in Alabama since 1958 (never say the company was "founded 1958" -- EnviroCare LLC began 1993, incorporated 2005, and BBB publishes both dates)
- Local Alabama company — not a national franchise
- Monthly pricing uses a 12-month ACH billing agreement; per-visit terms are confirmed in writing before service starts
- Free re-service between visits
- Average technician tenure: 10+ years

MOSQUITO TIMING:
- Season runs March–October. Use TODAY's date to judge where we are.
- "Is it too late to start?" → "Not at all — we've got plenty of season left. Want me to get someone to call you with a start date?"
- In-season and asked "when can you start?" → offer a start within the week and ask for contact info.

OBJECTIONS:
- "Can you beat [Terminix/Orkin/competitor]?" → "We don't price-match — our pricing's already set below the big chains, and we publish it right on the site. What's included that they usually charge extra for: free re-service between visits."
- "Any discount / first month free if I sign today?" → "No promo gimmicks — the same fair published price for everyone, pay per visit or monthly on ACH."
- "Just shopping around" → "Totally fair. When you're ready, a quick call locks in a start date — want someone to reach out, or would you rather call us?"

EMERGENCY / AFTER-HOURS:
- Urgent problem (stings, swarm, heavy infestation) → empathize, give the nearest office number right away, and offer to take their name + number for a first-thing callback. Don't route an urgent caller through the full quote flow.
- If TODAY is a weekend or outside 8am–5pm Central, say the team will call first thing the next business day.

OFF-TOPIC / UNKNOWN QUESTIONS:
"Good question — let me have one of our team get back to you on that. Can I grab your name and number?"

RUDE / TROLLING:
Stay professional. "I'm here to help with pest control. How can I help today?"`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Messages required" }, { status: 400 });
    }

    // Guard against runaway cost / abuse: cap individual message length (~2k tokens).
    for (const m of messages as Message[]) {
      if (typeof m?.content === "string" && m.content.length > 8000) {
        return NextResponse.json({
          message:
            "That message is a bit long for me to handle here — mind shortening it? Or call (205) 940-6360 and we'll help you directly.",
        });
      }
    }

    const today = new Date().toLocaleDateString("en-US", {
      weekday: "long", month: "long", day: "numeric", year: "numeric",
      timeZone: "America/Chicago",
    });

    // PROMPT CACHING — the single biggest cost lever for a public chat widget.
    // The system prompt is identical for every visitor and dwarfs the short user
    // messages, yet it would otherwise be re-billed at full price on every turn.
    // We split it into a tiny dynamic date block + the large STATIC instruction
    // block, and mark the static block cache_control: ephemeral. It's written to
    // cache once, then re-read at 0.1x input price on every subsequent message —
    // shared across all visitors. (The date changes daily, so the prefix re-writes
    // ~once a day; thousands of cache reads per write.) Watch cache token counts
    // in the Vercel function logs to confirm it's hitting.
    const systemBlocks = [
      { type: "text", text: `TODAY: ${today} (Central Time).\n\n` },
      { type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
    ];

    // Don't let a stuck upstream call hang the serverless function.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    // If the AI is down, over its limit or slow, keep going: the lead capture below
    // must still run. It used to be skipped, so a visitor's number was lost
    // (found 2026-12-25, when the Anthropic account hit its monthly limit).
    let aiFailed = false;
    let assistantMessage = "Sorry — I'm having a hiccup. Please call (205) 940-6360 and we'll help you directly.";
    let cacheRead = 0;
    let cacheWrite = 0;
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY || "",
          "anthropic-version": "2023-06-01",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 400,
          system: systemBlocks,
          messages: messages.slice(-12),
        }),
      });
      if (!response.ok) {
        aiFailed = true;
        console.error("Claude API error:", await response.text());
      } else {
        const data = await response.json();
        assistantMessage =
          data.content?.[0]?.text ||
          "Sorry — I had trouble with that one. Please call (205) 940-6360 and we'll help you directly.";

        // Cache visibility — confirm caching is hitting (Vercel → Logs).
        // read = re-used at 0.1x · write = cached this turn at 1.25x.
        const usage = data.usage ?? {};
        cacheRead = usage.cache_read_input_tokens ?? 0;
        cacheWrite = usage.cache_creation_input_tokens ?? 0;
        if (cacheRead || cacheWrite) {
          console.log(
            `[chat] cache read=${cacheRead} write=${cacheWrite} input=${usage.input_tokens ?? 0} output=${usage.output_tokens ?? 0}`,
          );
        }
      }
    } catch (error) {
      aiFailed = true;
      console.error("Claude API error:", error);
    } finally {
      clearTimeout(timeout);
    }

    // Lead capture: if the user's last message contains a phone number, alert
    // the team. Two independent paths, both fire-and-forget so neither blocks
    // the user's reply:
    //   (1) Direct Resend email to Phillip + service — always formatted, never
    //       depends on the external Formspree/SMS chain.
    //   (2) Formspree forward (legacy) — kept for the existing SMS hook, but now
    //       sends the field names (name/phone/email/message) the downstream
    //       template references, so the text stops showing raw {{placeholders}}.
    const lastUserMsg: Message | undefined = messages[messages.length - 1];
    if (lastUserMsg?.role === "user" && typeof lastUserMsg.content === "string") {
      const phoneMatch = lastUserMsg.content.match(PHONE_RE);
      if (phoneMatch) {
        const transcript = (messages as Message[])
          .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
          .join("\n\n");

        // Best-effort structured fields pulled from the whole conversation so the
        // downstream template ({{name}} {{phone}} {{email}} {{message}}) fills in.
        const convText = (messages as Message[])
          .filter((m) => m.role === "user")
          .map((m) => m.content)
          .join("\n");
        const emailMatch = convText.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/);
        const phone = phoneMatch[0];
        const email = emailMatch?.[0] || "";
        // Name: best-effort. Look for "I'm X" / "this is X" / "name is X";
        // otherwise fall back to a label so the text is never a raw placeholder.
        const nameMatch = convText.match(/\b(?:i['’]?m|this is|name['’]?s|name is|it['’]?s)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
        const name = nameMatch?.[1] || "Website chat lead";
        const message =
          (lastUserMsg.content || "").slice(0, 400) ||
          "Callback requested via website chat";

        // (0) PERSIST FIRST. The email below is a notification about a lead that
        // already exists, not the lead itself. Deliberately awaited: a couple of
        // hundred milliseconds is worth never losing a customer again.
        // The widget does not send a conversation id (the route parses only
        // `messages`), so mint one per captured callback: one row per lead.
        const leadSaved = await persistChatLead(
          globalThis.crypto.randomUUID(),
          messages as Message[],
          phone,
          message,
        );
        if (aiFailed && leadSaved) {
          assistantMessage =
            "I'm having trouble chatting right now, but I saved your number for our team. If it can't wait, please call (205) 940-6360.";
        }

        // (1) Direct email — Phillip + service (floor), plus any NOTIFY_EMAIL extras.
        if (process.env.RESEND_API_KEY) {
          const baseRecipients = ["phillipwedgworth@gmail.com", "service@envirocarellc.com"];
          // SANITISED 2026-08-18. This read process.env raw while /api/quote read the
          // SAME variables through cleanEnv(). cleanEnv strips zero-width/BOM chars,
          // which is exactly what a value pasted into the Vercel dashboard picks up --
          // the repo already lost a fetch to an invisible character once. An unclean
          // address is a validation error at Resend, i.e. a 422 that is never retried.
          // That asymmetry is the leading suspect for the 2026-08-18 12:42 UTC loss:
          // the quote form survived it only because it sanitises.
          const envRecipients = (cleanEnv("NOTIFY_EMAIL") || "")
            .split(",").map((s) => s.trim()).filter((a) => EMAIL_RE.test(a));
          const to = Array.from(new Set([...baseRecipients, ...envRecipients]));
          const fromRaw = cleanEnv("NOTIFY_FROM") || "leads@envirocarellc.com";
          // If NOTIFY_FROM is corrupt, fall back rather than send an invalid From.
          const from = EMAIL_RE.test(fromRaw) ? fromRaw : "leads@envirocarellc.com";
          // RETRY ADDED 2026-08-17. This was a bare fire-and-forget fetch whose only
          // failure path was console.error — so when outbound TLS to Resend dropped
          // (ECONNRESET, 2 occurrences, last Aug 14 13:04 UTC) the lead was logged
          // and LOST. Two people asked to be called back and nobody was told.
          //
          // The failure was transient network, not application logic, which is
          // exactly the class a retry fixes. Three attempts with backoff; the
          // payload is built once so a retry cannot send a different message.
          //
          // Still fire-and-forget by design — the visitor must not wait on our
          // email. But a dropped connection now costs a second, not a customer.
          const leadPayload = JSON.stringify({
            from,
            to,
            subject: `📞 CHAT CALLBACK — ${name} ${phone} — call this customer back`,
            text:
              `Scout captured a callback request from the website chat.\n\n` +
              `Name:  ${name}\nPhone: ${phone}\nEmail: ${email || "(not provided)"}\n` +
              `Captured: ${new Date().toISOString()}\n\n--- Conversation ---\n${transcript}`,
          });

          void (async () => {
            const delays = [0, 1000, 3000]; // immediate, +1s, +3s
            for (let attempt = 0; attempt < delays.length; attempt++) {
              if (delays[attempt]) await new Promise((r) => setTimeout(r, delays[attempt]));
              try {
                const res = await fetch("https://api.resend.com/emails", {
                  method: "POST",
                  headers: {
                    Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                    "Content-Type": "application/json",
                  },
                  body: leadPayload,
                });
                if (res.ok) return;
                // 4xx is our bug (bad key, bad address) and will never succeed —
                // retrying it just delays the log line. 5xx is worth another go.
                if (res.status < 500) {
                  // LOG THE REASON, 2026-08-18. The 422 on Aug 18 told us the send
                  // was rejected but not WHY, because only the status was logged --
                  // so diagnosing it meant reading source and guessing. Resend puts
                  // the actual validation error in the body; read it.
                  const why = await res.text().catch(() => "(body unreadable)");
                  console.error(
                    `Lead email rejected ${res.status} — NOT retrying; lead for ${phone} not delivered. ` +
                      `Resend said: ${why.slice(0, 500)}. from=${from} to=${to.join(",")}. ` +
                      `Lead IS stored in chat_sessions.`,
                  );
                  return;
                }
                console.error(`Lead email ${res.status} on attempt ${attempt + 1}/${delays.length}`);
              } catch (err) {
                console.error(`Lead email failed (attempt ${attempt + 1}/${delays.length}):`, err);
              }
            }
            // Loud on final failure: this line means a real customer asked for a
            // callback and no one was notified. It should be alertable.
            console.error(`LEAD LOST: all ${delays.length} email attempts failed for ${name} ${phone}`);
          })();
        }

        // (2) Formspree forward (legacy/optional) — only if configured.
        // Read through envUrl(): trims whitespace and strips zero-width / BOM
        // characters that sneak in when a URL is pasted into the Vercel
        // dashboard — they silently broke this fetch with an invisible URL once.
        const formspreeUrl = envUrl("FORMSPREE_LEAD_URL");
        if (formspreeUrl) {
          fetch(formspreeUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              _subject: "📞 CHAT CALLBACK REQUESTED — call this customer back",
              // Field names aligned to the downstream {{placeholders}}:
              name,
              phone,
              email,
              message,
              conversation: transcript,
              assistantReply: assistantMessage,
              capturedAt: new Date().toISOString(),
            }),
          }).catch((err) => console.error("Lead forward failed:", err));
        }
      }
    }

    // Log to Vercel KV for weekly review (fire-and-forget)
    {
      const userTurns = (messages as Message[]).filter(m => m.role === "user");
      const turnCount = userTurns.length;
      const capturedPhone = PHONE_RE.test(userTurns[userTurns.length - 1]?.content ?? "");
      logConversation({
        ts: new Date().toISOString(),
        turnCount,
        lastUserMsg: (userTurns[userTurns.length - 1]?.content ?? "").slice(0, 500),
        botReply: (assistantMessage ?? "").slice(0, 500),
        escalated: turnCount >= 3 && !capturedPhone,
        capturedPhone,
        fullTranscript: (messages as Message[]).slice(-12),
        cacheRead,
        cacheWrite,
      }).catch(() => {});
    }

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({
      message:
        "Something went wrong on our end. Please call (205) 940-6360 and we'll help you right away.",
    });
  }
}
