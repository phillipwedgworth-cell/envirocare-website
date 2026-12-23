// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/pricing/PricingContent.tsx
// Commit: feat(pricing): flat $75 initial service on all plans; de-list tick/flea pricing
// Push: main
// ─────────────────────────────────────
// app/pricing/PricingContent.tsx — "use client" interactive pricing page
// Metadata + JSON-LD are exported from app/pricing/page.tsx (server component).
//
// JOB 4 pricing model (June 15 2026):
//   ACH MONTHLY (monthly price ONLY when pest anchors the plan):
//     Pest + Mosquito  From $69/mo · $75 initial service
//     Pest + Termite   From $35/mo + Termite Quote · $229 initial service
//     Complete         From $69/mo + Termite Quote · $229 initial service
//   BASE / À LA CARTE:
//     Pest only        From $35/mo · $75 initial service
//     Mosquito alone   $45/month for an average-size yard (8 treatments, March–October)
//     (Tick & flea are QUOTED add-ons — deliberately not priced on-page.)
//   RULES: termite is NEVER a flat number. Initial service is $75 on
//   every plan. Tick and flea are quoted on the phone, never priced on-page.

"use client";

  import { useState } from "react";
import PestIcon from "@/components/shared/PestIcon";
import { ACH_TERMS, PRICING } from "@/data/pricing";

// ---------- BRAND TOKENS ----------
const GREEN = "#0A7935";
const FOREST = "#0A7935";
const DEEP = "#07642B";
const GOLD = "#F5A800";
const GOLD_DARK = "#C18400";
const INK = "#0E1A0F";
const CREAM = "#FEFDF8";
const PAPER = "#F8F6EE";
const GREY = "#5A6660";
const LINE = "rgba(14,26,15,0.12)";

// ---------- DATA ----------
type Plan = {
  name: string;
  tagline: string;
  priceLabel: string;     // big headline price, e.g. "From $69/mo" or "$45/month × 8"
  startup: string;        // e.g. "$75 initial service (reg. $150, 50% off)" or "Firm price after inspection"
  note?: string;          // e.g. "Tick and flea quoted" or "Sentricon® priced after free termite inspection"
  features: string[];
  cta: string;
  featured?: boolean;
};

// Monthly ACH plans — pest anchors every one (ACH/monthly requires a year-round anchor).
const MONTHLY_PLANS: Plan[] = [
  {
    name: "Pest + Mosquito",
    tagline: "Bimonthly pest + seasonal mosquito — most popular",
    priceLabel: "From $69/mo",
    startup: "$75 initial service (reg. $150, 50% off) · ACH autopay",
    note: "Tick and flea add-ons available — ask for a quote",
    features: [
      "Bimonthly perimeter pest treatment",
      "Seasonal mosquito (March–October)",
      "Free pest re-service",
      "Equal monthly ACH payments (12-month agreement)",
    ],
    cta: "Get my quote",
    featured: true,
  },
  {
    name: "Complete",
    tagline: "Pest + Termite + Mosquito — best value",
    priceLabel: "From ~$100/mo",
    startup: "$229 initial service · ACH autopay",
    note: "+ Sentricon® termite, priced at inspection · tick & flea quoted",
    features: [
      "Everything in Pest + Mosquito",
      "Sentricon® Always Active™ termite protection",
      "Repair coverage up to $1,000,000 available on qualifying homes",
      "One technician, one invoice",
      "Termite service & price provided upon inspection & approval",
    ],
    cta: "Get my quote",
  },
  {
    name: "Pest",
    tagline: "Bimonthly perimeter pest control",
    priceLabel: "From $35/mo",
    startup: "$75 initial service (reg. $150, 50% off) · ACH autopay",
    note: "Ask about adding seasonal mosquito service",
    features: [
      "Bimonthly perimeter treatment",
      "30+ common Alabama pests, incl. mice & rats",
      "Free re-service between visits",
      "Applied per label directions once dry",
      "Equal monthly ACH payments (12-month agreement)",
    ],
    cta: "Get my quote",
  },
];

// Seasonal and inspection-priced services. Mosquito uses equal monthly ACH payments
// across the year; tick and flea are quoted for the property.
const ALACARTE_PLANS: Plan[] = [
  {
    name: "Mosquito",
    tagline: "Seasonal yard treatment",
    priceLabel: "$45/month",
    startup: "Average-size yard · firm price after a free inspection",
    note: "8 treatments March–October · equal monthly ACH payments",
    features: [
      "30-day yard barrier treatment",
      "Breeding sites + adult mosquitoes targeted",
      "8 rounds, March through October",
      "$34/mo rate available only with a pest plan",
    ],
    cta: "Get my quote",
  },
  {
    // Tick is deliberately NOT shown with a per-visit price (Phillip, Aug 24
    // 2026). It stays visible for search and for customers who want it, but
    // price discovery happens on the phone, not on the page.
    name: "Tick & Flea",
    tagline: "Add-on treatment — quoted",
    priceLabel: "Quoted",
    startup: "Priced for your property",
    note: "Tick rides with mosquito service · flea is an interior add-on",
    features: [
      "Tick treatment for wooded and lakefront lots",
      "Also covers chiggers",
      "Flea available as an interior add-on",
      "Priced for your lot size and pressure",
    ],
    cta: "Get my quote",
  },
  {
    name: "Termite",
    tagline: "Sentricon® Always Active™",
    priceLabel: "Free inspection",
    startup: "Priced upon inspection & approval",
    note: "Quoted after a free on-site termite inspection",
    features: [
      "Sentricon® Always Active™ bait stations",
      "Repair coverage up to $1,000,000 available on qualifying homes",
      "No drilling — in-ground stations",
      "Service & price provided upon inspection & approval",
    ],
    cta: "Book free inspection",
  },
];

// Plan-comparison table (AEO / featured-snippet play). Termite = quote, never a flat number.
const COMPARE_ROWS = [
  { plan: "Pest", startup: `$${PRICING.plans.pest.startup} (reg. $${PRICING.initialServiceRegular}, 50% off)`, monthly: `From $${PRICING.plans.pest.fromMonthly}/mo`, perVisit: `$${PRICING.plans.pest.perVisit} every other month`, included: "Bimonthly perimeter pest, incl. mice & rats; free re-service" },
  { plan: "Pest + Mosquito", startup: `$${PRICING.plans.pestMosquito.startup} (reg. $${PRICING.initialServiceRegular}, 50% off)`, monthly: "From $69/mo", perVisit: "—", included: "Pest plan + seasonal mosquito (Mar–Oct)" },
  { plan: "Complete", startup: "$229", monthly: "From ~$100/mo", perVisit: "—", included: "Pest + mosquito + Sentricon® termite (priced at inspection)" },
  { plan: "Mosquito (alone)", startup: "—", monthly: "$45/mo alone · $34/mo with pest", perVisit: "—", included: "8 treatments, Mar–Oct · equal monthly ACH payments across the year" },
  { plan: "Tick & Flea (add-on)", startup: "—", monthly: "—", perVisit: "Quoted", included: "Tick rides with mosquito service; flea is an interior add-on" },
  { plan: "Termite", startup: "Free inspection", monthly: "—", perVisit: "—", included: "Sentricon® — service & price provided upon inspection & approval" },
];

// Coverage — what's included, what's an add-on, and the few things we don't do.
// Source of truth: data/services.ts + data/compliance.ts (SERVICES_NOT_OFFERED).
const TREAT = [
  "Ants — including fire ants",
  "Cockroaches",
  "Spiders — including brown recluse",
  "Earwigs, silverfish & crickets",
  "Millipedes & centipedes",
  "Mice & rats (within a pest plan)",
  "Fleas (interior add-on)",
  "Mosquitoes (seasonal, Mar–Oct)",
  "Ticks (with mosquito service)",
  "Termites — Sentricon® (free termite inspection)",
];
// Add-on services for active pest customers — billed for an additional charge.
const ADD_ONS = [
  "Wasp & hornet nests",
  "Carpenter bees",
  "Extra rodent & trapping jobs",
];
// True exclusions — we'll refer you to the right specialist.
const DONT_TREAT = [
  "Bed bugs",
  "Wildlife — raccoons, squirrels, bats",
  "Lawn care & fertilization",
];

// ---------- COMPONENT ----------
export default function PricingContent() {
  return (
    <main style={{ background: CREAM, color: INK, minHeight: "100vh", fontFamily: "var(--font-sans)" }}>
      <style>{`
        .pc-lift { transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; }
        .pc-lift:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(14,26,15,0.10); border-color: #0A7935; }
        .pc-btn { transition: transform .2s ease, box-shadow .2s ease; }
        .pc-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(245,168,0,0.40); }
        .pc-btn-ghost { transition: background .2s ease, border-color .2s ease; }
        .pc-btn-ghost:hover { border-color: rgba(255,255,255,0.6); background: rgba(255,255,255,0.06); }
      `}</style>

      {/* HERO */}
      <section style={{
        background: `radial-gradient(circle at 80% 20%, rgba(245,168,0,0.1), transparent 50%), linear-gradient(160deg, ${INK} 0%, ${DEEP} 100%)`,
        color: "#fff",
        padding: "80px 36px 64px",
        textAlign: "center",
      }}>
        <div style={{ maxWidth: 880, margin: "0 auto" }}>
          <div style={{
            display: "inline-block",
            fontSize: 11, fontWeight: 700, letterSpacing: "0.18em",
            textTransform: "uppercase", color: GOLD,
            border: `1px solid ${GOLD}`, borderRadius: 999,
            padding: "5px 16px", marginBottom: 18,
          }}>
            Plans &amp; Pricing
          </div>
          <h1 style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(40px, 5.5vw, 64px)", fontWeight: 400,
            lineHeight: 1.05, letterSpacing: "-0.02em", marginBottom: 18,
          }}>
            Honest pricing, <em style={{ color: GOLD, fontWeight: 500 }}>no surprises.</em>
          </h1>
          <p style={{ fontSize: 17, color: "rgba(255,255,255,0.72)", lineHeight: 1.6, maxWidth: 640, margin: "0 auto" }}>
            Real &ldquo;from&rdquo; rates, on the page. Pest control is bimonthly — pay per visit, or spread it into equal monthly ACH payments.
            Termite is quoted after a <strong style={{ color: GOLD }}>free on-site termite inspection</strong>, because the price depends on your home.
          </p>
          <div style={{
            display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center",
            gap: "10px 22px", marginTop: 30, fontSize: 13, fontWeight: 600,
            color: "rgba(255,255,255,0.82)",
          }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Stars /> Google-reviewed
            </span>
            <TrustDot />
            <span>Sentricon® Certified</span>
            <TrustDot />
            <span>Up to $1M in EnviroCare damage coverage</span>
            <TrustDot />
            <span>Family-owned since 1958</span>
          </div>
          {/* Disclosure for the $1M item above. Every other copy of the qualifier on
              this page is in JSON-LD or a collapsed FAQ answer, so the server-rendered
              HTML stated the figure with no qualifier at all (found 2026-10-26).
              Same pattern as components/pages/CityPage.tsx. */}
          <div style={{ marginTop: 14, textAlign: "center", fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
            Termite damage repair coverage of up to $1,000,000 is provided by EnviroCare on qualifying Sentricon® homes, subject to the terms of the agreement.
          </div>
        </div>
      </section>

      {/* PLAN-COMPARISON TABLE (above the cards) */}
      <section style={{ padding: "56px 36px 0" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 500, marginBottom: 6, letterSpacing: "-0.01em" }}>
            Compare every plan at a glance
          </h2>
          <p style={{ fontSize: 14, color: GREY, marginBottom: 20 }}>
            &ldquo;From&rdquo; rates for standard property sizes. Termite is quoted after a free termite inspection — see the note below.
          </p>
          <div style={{ overflowX: "auto" }} tabIndex={0} role="region" aria-label="Plan comparison table, scrollable">
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 720 }}>
              <thead>
                <tr>
                  <th style={cellHead}>Plan</th>
                  <th style={cellHead}>Startup</th>
                  <th style={cellHead}>Monthly (ACH)</th>
                  <th style={cellHead}>Per-service</th>
                  <th style={cellHead}>What&rsquo;s included</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((r) => (
                  <tr key={r.plan}>
                    <td style={{ ...cell, fontWeight: 700, color: FOREST }}>{r.plan}</td>
                    <td style={cell}>{r.startup}</td>
                    <td style={cell}>{r.monthly}</td>
                    <td style={cell}>{r.perVisit}</td>
                    <td style={{ ...cell, color: GREY }}>{r.included}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: 13, color: GREY, lineHeight: 1.6, marginTop: 14 }}>
            Pest service is every other month with either payment option. Monthly payments require a 12-month agreement and ACH auto-draft.
            {PRICING.initialServicePromo.active && <> The initial pest service is currently ${PRICING.plans.pest.startup}, {PRICING.initialServicePromo.percentOff}% off the regular ${PRICING.initialServiceRegular} price. That initial-service offer also applies to Pest + Mosquito; Complete retains its ${PRICING.plans.complete.startup} initial service.</>}
          </p>
        </div>
      </section>

      {/* MONTHLY PLANS */}
      <section style={{ padding: "48px 36px 0" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <GroupLabel text="Monthly plans · ACH autopay" sub="Pest anchors the plan, so you get a low monthly rate." />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, marginTop: 22 }}>
            {MONTHLY_PLANS.map((p) => <PlanCard key={p.name} plan={p} />)}
          </div>
          <p style={{ marginTop: 18, fontSize: "12.5px", lineHeight: 1.55, color: "#5b6f60", maxWidth: 760 }}>{ACH_TERMS}</p>
        </div>
      </section>

      {/* À LA CARTE */}
      <section style={{ padding: "44px 36px 0" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <GroupLabel text="À la carte" sub="Mosquito without a pest plan is billed monthly. Tick and flea are quoted." />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, marginTop: 22 }}>
            {ALACARTE_PLANS.map((p) => <PlanCard key={p.name} plan={p} />)}
          </div>
        </div>
      </section>

      {/* TRUST DISCLAIMER */}
      <section style={{ padding: "44px 36px 0" }}>
        <div style={{
          maxWidth: 900, margin: "0 auto",
          background: "linear-gradient(135deg, rgba(14,142,64,0.05), rgba(245,168,0,0.08))",
          border: `1px solid ${LINE}`, borderRadius: 10, padding: "24px 28px",
        }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: 17, fontWeight: 600, color: INK, marginBottom: 8 }}>
            Pricing Transparency
          </div>
          <p style={{ fontSize: 14.5, color: "rgba(14,26,15,0.78)", lineHeight: 1.65, margin: 0 }}>
            Published &ldquo;From&rdquo; rates are based on standard property sizes with straightforward monthly billing.
            Pest control is bimonthly (treatment every other month) with zero hidden cancellation fees. Alabama regulates
            termite treatment, so an on-site termite inspection is required before we provide your exact Sentricon® quote —
            based on linear footage and foundation type. That inspection is always free.
          </p>
        </div>
      </section>

      {/* COVERAGE TABLE */}
      <section style={{ padding: "56px 36px 0" }}>
        <div style={{ maxWidth: 980, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 500, marginBottom: 6, letterSpacing: "-0.01em" }}>
            Pests we treat &mdash; and what we don&rsquo;t
          </h2>
          <p style={{ fontSize: 14, color: GREY, marginBottom: 22 }}>
            Straight answers so you know before you call.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 18 }}>
            <CoverageCard title="We treat" items={TREAT} tone="yes" />
            <CoverageCard
              title="Add-ons for pest customers"
              items={ADD_ONS}
              tone="add"
              note="Available to active pest customers for an additional charge — just ask."
            />
            <CoverageCard
              title="We don't treat"
              items={DONT_TREAT}
              tone="no"
              note="These need specialized treatment — call us and we'll point you to the right specialist."
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: "64px 36px 120px" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div style={{
              display: "inline-block", fontSize: 11, fontWeight: 800, letterSpacing: "0.16em",
              textTransform: "uppercase", color: DEEP, background: "#D7EFE0",
              borderRadius: 999, padding: "5px 16px", marginBottom: 14,
            }}>
              Pricing FAQ
            </div>
            <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 36, fontWeight: 400, letterSpacing: "-0.01em" }}>
              The questions we get most.
            </h2>
          </div>
          <div>
            <FAQ q="Is there a contract?" a="There are two ways to pay, and the terms of each are confirmed in writing before service starts. Monthly pricing uses a 12-month billing agreement, billed by ACH auto-draft in equal, averaged monthly payments." />
            <FAQ q="Why isn't there a flat termite price?" a="Alabama regulates termite treatment, so we have to do an on-site WDO (wood-destroying organism) inspection before quoting. Your Sentricon® price depends on your home's linear footage and foundation type. The inspection is always free, and there's no obligation." />
            <FAQ q="What is the initial service fee?" a="$75 on Pest and on Pest + Mosquito, which is 50% off the $150 regular price. Complete is $229, because it sets up termite protection as well. The first visit is a heavier treatment: full interior and exterior knockdown, web and nest removal, and setting the barrier the recurring visits maintain. There is no separate inspection fee on top. Mosquito booked on its own has no initial fee — it is billed monthly. Mosquito + Tick is $65 a month, and the first application is 50% off." />
            <FAQ q="Can I get mosquito without a pest plan?" a="Yes — on its own, mosquito is $45 per month for an average-size yard, with a firm price after a free inspection. The program includes eight treatments March through October, with equal monthly ACH payments across the year. The $34/mo mosquito rate is only available with a pest plan. Tick rides alongside mosquito service and is quoted for your property; it is never sold on its own." />
            <FAQ q="Does bundling change the price?" a="Only for mosquito: it is $45 a month on its own, or $34 a month when paired with a pest plan. Every other service is priced the same whether or not you bundle. What bundling mainly gets you is simplicity: one technician team, one invoice, one schedule." />
            <FAQ q="What does mosquito service cover, and can I add tick?" a="A 30-day yard barrier from March through October targeting mosquito breeding sites and adult populations. Tick treatment can be added alongside it — covering the ticks and chiggers that come with wooded and lakefront lots — and is quoted for your lot. Flea is a separate interior add-on, also quoted." />
            <FAQ q="What's the $1M EnviroCare coverage?" a="Most EnviroCare termite agreements are retreatment-only: if termites return, we treat again. On qualifying homes, an EnviroCare repair agreement also covers termite damage repairs up to $1,000,000, subject to inspection and approval and subject to the terms of the agreement. Sentricon® is also the only termite product to win the EPA's Presidential Green Chemistry Challenge Award." />
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section style={{ background: `linear-gradient(160deg, ${GREEN} 0%, ${DEEP} 100%)`, padding: "80px 36px", textAlign: "center", color: "#fff" }}>
        <div style={{ maxWidth: 600, margin: "0 auto" }}>
          <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}><PestIcon name="leaf" size={44} style={{ color: GOLD }} /></div>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "clamp(32px, 4.5vw, 48px)", fontWeight: 400, lineHeight: 1.1, marginBottom: 14 }}>
            Get your free quote. <em style={{ color: GOLD, fontStyle: "italic" }}>We&rsquo;ll call you back.</em>
          </h2>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 16, lineHeight: 1.7, marginBottom: 32 }}>
            No obligation. No hidden fees. Four generations of the Wedgworth family standing behind the work.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <a href="/quote" className="pc-btn" style={{
              background: GOLD, color: INK, border: "none", borderRadius: 999,
              padding: "16px 32px", fontWeight: 800, fontSize: 15, textDecoration: "none",
              boxShadow: "0 4px 12px rgba(245,168,0,0.3)",
            }}>
              Get my free quote →
            </a>
            <a href="tel:2059406360" className="pc-btn-ghost" style={{
              background: "transparent", color: "#fff",
              border: "1px solid rgba(255,255,255,0.3)", borderRadius: 999,
              padding: "16px 24px", fontWeight: 600, fontSize: 15,
              textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8,
            }}>
              <PestIcon name="phone" size={16} /> (205) 940-6360
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

// ---------- TRUST BITS ----------
function Stars() {
  return (
    <span aria-label="5 star rated" style={{ display: "inline-flex", gap: 2, color: GOLD, fontSize: 13, letterSpacing: 1 }}>
      {"★★★★★"}
    </span>
  );
}
function TrustDot() {
  return <span aria-hidden="true" style={{ opacity: 0.4 }}>·</span>;
}

// ---------- GROUP LABEL ----------
function GroupLabel({ text, sub }: { text: string; sub: string }) {
  return (
    <div>
      <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 24, fontWeight: 500, letterSpacing: "-0.01em", margin: 0 }}>{text}</h2>
      <p style={{ fontSize: 13.5, color: GREY, margin: "4px 0 0" }}>{sub}</p>
    </div>
  );
}

// ---------- PLAN CARD ----------
function PlanCard({ plan }: { plan: Plan }) {
  const f = plan.featured;
  return (
    <div className={f ? undefined : "pc-lift"} style={{
      background: f ? `linear-gradient(180deg, ${INK} 0%, #1a2a1c 100%)` : "#fff",
      color: f ? "#fff" : INK,
      border: f ? "none" : `1px solid ${LINE}`,
      borderRadius: 16, padding: "30px 26px", position: "relative",
      transform: f ? "scale(1.03)" : "none",
      boxShadow: f ? "0 20px 50px rgba(14,26,15,0.15)" : "0 4px 16px rgba(14,26,15,0.06)",
      display: "flex", flexDirection: "column",
    }}>
      {f && (
        <div style={{
          position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)",
          background: GOLD, color: INK, fontSize: 10, fontWeight: 800, letterSpacing: "0.12em",
          padding: "5px 14px", borderRadius: 999, textTransform: "uppercase", whiteSpace: "nowrap",
        }}>
          Most Popular
        </div>
      )}
      <div style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 500, letterSpacing: "-0.01em", marginBottom: 4 }}>
        {plan.name}
      </div>
      <div style={{ fontSize: 12, color: f ? GOLD : GREY, marginBottom: 18, fontWeight: 500 }}>
        {plan.tagline}
      </div>
      <div style={{
        fontFamily: "var(--font-serif)", fontSize: 28, fontWeight: 600,
        color: f ? GOLD : FOREST, letterSpacing: "-0.02em", lineHeight: 1.15,
      }}>
        {plan.priceLabel}
      </div>
      <div style={{ fontSize: 12.5, color: f ? "rgba(255,255,255,0.6)" : GREY, marginTop: 4, fontWeight: 600 }}>
        {plan.startup}
      </div>
      <div style={{
        fontSize: 12, color: f ? "rgba(255,255,255,0.5)" : GREY,
        marginTop: 10, marginBottom: 18, paddingBottom: 18,
        borderBottom: f ? "1px solid rgba(255,255,255,0.1)" : `1px solid ${LINE}`,
        minHeight: 18,
      }}>
        {plan.note}
      </div>
      <ul style={{ listStyle: "none", marginBottom: 24, padding: 0, flexGrow: 1 }}>
        {plan.features.map((ft, i) => (
          <li key={i} style={{
            fontSize: 13, color: f ? "rgba(255,255,255,0.85)" : "rgba(14,26,15,0.78)",
            padding: "7px 0", display: "flex", gap: 10, lineHeight: 1.5,
          }}>
            <span style={{ color: f ? GOLD : FOREST, fontWeight: 800, flexShrink: 0 }}>✓</span>
            {ft}
          </li>
        ))}
      </ul>
      <a href="/quote" className="pc-btn" style={{
        background: f ? GOLD : FOREST, color: f ? INK : "#fff",
        border: "none", borderRadius: 999, padding: 14, fontWeight: 700, fontSize: 14,
        textAlign: "center", textDecoration: "none", width: "100%",
        fontFamily: "var(--font-sans)", boxSizing: "border-box",
        boxShadow: f ? "0 4px 12px rgba(245,168,0,0.3)" : "none",
      }}>
        {plan.cta}
      </a>
    </div>
  );
}

// ---------- COVERAGE CARD ----------
function CoverageCard({
  title,
  items,
  tone = "yes",
  note,
}: {
  title: string;
  items: string[];
  tone?: "yes" | "add" | "no";
  note?: string;
}) {
  const marks = {
    yes: { symbol: "✓", color: FOREST, titleColor: FOREST, bg: "#fff" },
    add: { symbol: "+", color: GOLD_DARK, titleColor: DEEP, bg: "#FFFDF5" },
    no: { symbol: "✕", color: "#B23B2E", titleColor: INK, bg: PAPER },
  }[tone];
  return (
    <div className="pc-lift" style={{ background: marks.bg, border: `1px solid ${LINE}`, borderRadius: 16, padding: "26px 24px", display: "flex", flexDirection: "column", boxShadow: "0 4px 16px rgba(14,26,15,0.05)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 15 }}>
        <span aria-hidden="true" style={{
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 24, height: 24, borderRadius: "50%", background: marks.color,
          color: "#fff", fontSize: 14, fontWeight: 800, flexShrink: 0, lineHeight: 1,
        }}>{marks.symbol}</span>
        <div style={{ fontFamily: "var(--font-serif)", fontSize: 19, fontWeight: 500, color: marks.titleColor }}>
          {title}
        </div>
      </div>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {items.map((it, i) => (
          <li key={i} style={{ fontSize: 13.5, color: "rgba(14,26,15,0.8)", padding: "9px 0", display: "flex", gap: 10, lineHeight: 1.5, borderTop: i ? `1px solid ${LINE}` : "none" }}>
            <span style={{ color: marks.color, fontWeight: 800, flexShrink: 0 }}>{marks.symbol}</span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
      {note && (
        <p style={{ marginTop: "auto", paddingTop: 16, fontSize: 12.5, lineHeight: 1.6, color: GREY }}>
          {note}
        </p>
      )}
    </div>
  );
}

// ---------- FAQ ITEM ----------
function FAQ({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: `1px solid ${LINE}`, padding: "20px 0" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%", textAlign: "left", background: "none", border: "none",
          cursor: "pointer", padding: 0, display: "flex", justifyContent: "space-between",
          alignItems: "center", gap: 20, fontFamily: "var(--font-sans)",
        }}>
        <span style={{ fontFamily: "var(--font-serif)", fontSize: 18, fontWeight: 500, color: INK, letterSpacing: "-0.005em" }}>
          {q}
        </span>
        <span style={{ color: FOREST, fontSize: 20, fontWeight: 700, flexShrink: 0, transform: open ? "rotate(45deg)" : "none", transition: "transform 0.2s" }}>
          +
        </span>
      </button>
      {open && (
        <div style={{ marginTop: 14, paddingRight: 30, fontSize: 15, color: "rgba(14,26,15,0.7)", lineHeight: 1.7 }}>
          {a}
        </div>
      )}
    </div>
  );
}

// ---------- TABLE CELLS ----------
const cellHead: React.CSSProperties = {
  background: INK, color: GOLD, textAlign: "left", padding: "14px 16px",
  fontFamily: "var(--font-serif)", fontWeight: 500, fontSize: 14,
};
const cell: React.CSSProperties = {
  padding: "14px 16px", borderBottom: `1px solid ${LINE}`, background: "#fff", fontSize: 14,
};
