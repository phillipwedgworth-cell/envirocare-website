// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/pricing/page.tsx
// Commit: feat(pricing): flat $75 initial service on all plans; de-list tick/flea pricing
// Push: main
// ─────────────────────────────────────
// app/pricing/page.tsx — server wrapper: metadata + JSON-LD (AEO)
// Interactive content lives in PricingContent.tsx ("use client").
// RULE: termite is never a flat number — schema lists it as a quote-after-inspection service.

import type { Metadata } from "next";
import PricingContent from "./PricingContent";
import { breadcrumbList } from '@/lib/seo/breadcrumbs';
import { PEST_OFFER_DESCRIPTION, PEST_PRICE_SPECIFICATION } from '@/lib/seo/pest-offer';

// 2026-11-27: title was "Pest Control Prices Alabama | $35/mo, $75 First Visit".
// "$75" with no $150 anchor breaks the initial-service rule (AGENTS.md section 5:
// evergreen metadata uses the standing $35/mo price, not the promo), and GSC
// Aug 28 - Nov 25 shows "pest control plans" (2,870 impressions, pos 16.5, 0 clicks)
// and "quarterly pest control plan prices near me" (667, pos 5.8, 0 clicks) with no
// "plans" wording in the title. The description keeps the anchored promo.
export const metadata: Metadata = {
  title: "Pest Control Plans & Prices in Alabama | From $35/mo",
  description:
    "Published prices: pest from $35/mo, $75 initial service (reg. $150, 50% off), mosquito $45/mo Mar–Oct. Termite quoted after a free termite inspection.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Pest Control Plans & Prices in Alabama | From $35/mo",
    description: "Published prices: pest from $35/mo, $75 initial service (reg. $150, 50% off), mosquito $45/mo Mar–Oct. Termite quoted after a free termite inspection.",
    url: 'https://www.envirocarellc.com/pricing',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Pest Control Plans & Prices in Alabama | From $35/mo",
    description: "Published prices: pest from $35/mo, $75 initial service (reg. $150, 50% off), mosquito $45/mo Mar–Oct. Termite quoted after a free termite inspection.",
    images: ['/og-image.png'],
  },
};

// OfferCatalog — priced plans only. Termite is a Service with NO price (quote after free termite inspection).
const OFFER_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "OfferCatalog",
  name: "EnviroCare — Plans & Pricing",
  url: "https://www.envirocarellc.com/pricing",
  itemListElement: [
    {
      "@type": "Offer", name: "Pest Control", priceCurrency: "USD", price: "35",
      priceSpecification: PEST_PRICE_SPECIFICATION,
      description: PEST_OFFER_DESCRIPTION,
      itemOffered: { "@type": "Service", name: "Bimonthly Pest Control", description: "Bimonthly perimeter pest control covering 30+ common Alabama pests including mice and rats, with free re-service. $75 initial service fee (50% off the $150 regular price); monthly pricing uses a 12-month ACH billing agreement." },
    },
    {
      "@type": "Offer", name: "Pest + Mosquito", priceCurrency: "USD", price: "69",
      priceSpecification: { "@type": "UnitPriceSpecification", price: "69", priceCurrency: "USD", unitText: "per month, ACH" },
      itemOffered: { "@type": "Service", name: "Pest + Seasonal Mosquito", description: "Bimonthly pest control plus seasonal mosquito (March–October). $75 initial service fee (50% off the $150 regular price). Tick and flea add-ons available, quoted for your property." },
    },
    {
      "@type": "Offer", name: "Mosquito", priceCurrency: "USD", price: "45",
      priceSpecification: { "@type": "UnitPriceSpecification", price: "45", priceCurrency: "USD", unitText: "per month, 8 treatments March–October" },
      itemOffered: { "@type": "Service", name: "Seasonal Mosquito Yard Treatment", description: "30-day yard barrier for an average-size yard, $45 a month with ACH spreading it evenly across the year. Eight treatments March through October. Firm price after a free inspection." },
    },
    // Mosquito + Tick deliberately has NO Offer here. data/pricing.ts sets
    // addOns.mosquitoTick.listOnPricingPage = false and the visible /pricing copy
    // says tick is quoted for the property, so a $65 Offer in this page's
    // schema contradicted the page it describes (AGENTS.md §6). City pages that
    // state the Mosquito + Tick plan are unaffected — see the Oct 24 handoff.
    {
      // Termite — intentionally NO price (quoted after a free on-site termite inspection).
      "@type": "Offer", name: "Sentricon® Termite Protection",
      itemOffered: { "@type": "Service", name: "Sentricon® Always Active™ Termite Protection", description: "Quoted after a free on-site termite inspection (based on linear footage and foundation type). Up to $1,000,000 EnviroCare repair coverage, subject to the terms of the agreement. Available bundled with a pest plan ($75 initial service fee (50% off the $150 regular price))." },
    },
  ],
};

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    { "@type": "Question", name: "Is there a contract?", acceptedAnswer: { "@type": "Answer", text: "There are two ways to pay, and the terms of each are confirmed in writing before service starts. Monthly pricing uses a 12-month billing agreement, billed by ACH auto-draft in equal, averaged monthly payments." } },
    { "@type": "Question", name: "Why isn't there a flat termite price?", acceptedAnswer: { "@type": "Answer", text: "Alabama regulates termite treatment, so we do an on-site termite inspection before quoting. Your Sentricon® price depends on your home's linear footage and foundation type. The inspection is always free." } },
    { "@type": "Question", name: "What is the initial service fee?", acceptedAnswer: { "@type": "Answer", text: "$75 on Pest and on Pest + Mosquito, which is 50% off the $150 regular price. Complete is $229, because it sets up termite protection as well. The first visit is a heavier treatment and there is no separate inspection fee. Mosquito booked alone has no initial fee; it is billed monthly. Mosquito + Tick is $65 a month, and the first application is 50% off." } },
    { "@type": "Question", name: "Can I get mosquito without a pest plan?", acceptedAnswer: { "@type": "Answer", text: "Yes — on its own, mosquito is $45 per month for an average-size yard, with a firm price after a free inspection. The program includes eight treatments March through October, with equal monthly ACH payments across the year. The $34/mo mosquito rate is only available with a pest plan. Tick rides alongside mosquito service and is quoted for your property; it is never sold on its own." } },
    { "@type": "Question", name: "What's the $1M EnviroCare coverage?", acceptedAnswer: { "@type": "Answer", text: "Most EnviroCare termite agreements are retreatment-only. On qualifying homes, an EnviroCare repair agreement also covers termite damage repairs up to $1,000,000, subject to inspection and approval and subject to the terms of the agreement." } },
  ],
};

export default function PricingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...breadcrumbList([{ name: 'Pricing', path: '/pricing' }]) }) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(OFFER_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />
      <PricingContent />
    </>
  );
}
