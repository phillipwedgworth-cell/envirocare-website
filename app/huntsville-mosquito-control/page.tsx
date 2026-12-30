// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/huntsville-mosquito-control/page.tsx
// Commit: fix(content+compliance): fire ant $150/most yards + 1-yr warranty; Mosquito+Tick excludes fleas; remove 'safe' and 'same technician' claims
// Push: main
// ─────────────────────────────────────
import type { Metadata } from "next";
import ComboPage, { type ComboContent } from "@/components/ComboPage";
import { PRICING } from "@/data/pricing";

const mosquitoMonthly = PRICING.addOns.mosquito.monthly;
const mosquitoTickMonthly = PRICING.addOns.mosquitoTick.monthly;
const description = `Seasonal mosquito control for Huntsville homes and businesses: eight treatments March–October, $${mosquitoMonthly}/month for an average-size yard. Call (256) 937-7676.`;

export const metadata: Metadata = {
  title: "Mosquito Control in Huntsville, AL | EnviroCare",
  description,
  alternates: { canonical: "./" },
  openGraph: { url: 'https://www.envirocarellc.com/huntsville-mosquito-control',
    title: "Mosquito Control in Huntsville, AL | EnviroCare",
    description,
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Mosquito Control in Huntsville, AL | EnviroCare",
    description,
    images: ['/og-image.png'],
  },
};

const c: ComboContent = {
  eyebrow: "Mosquito Control · Huntsville, Alabama",
  h1: "Mosquito Control in Huntsville,",
  h1Accent: "Built for the Tennessee Valley.",
  intro: [
    "EnviroCare provides seasonal mosquito control for Huntsville-area homes, with eight scheduled yard treatments from March through October. The program focuses on shaded places where mosquitoes rest, such as foliage, fence lines and areas under decks.",
    "We also provide seasonal mosquito control for commercial properties in the Huntsville area. Service is dispatched from our Huntsville office at 7027 Old Madison Pike, Suite 108, (256) 937-7676.",
    `An average-size residential yard is $${mosquitoMonthly} per month with equal ACH payments across the year. Request a yard inspection for a firm price based on your property.`,
  ],
  anglesHeading: "Huntsville's mosquito map, street by street",
  localAngles: [
    {
      title: "Retention ponds in new subdivisions",
      body: "Standing water in ponds and drainage areas can contribute to mosquito activity in nearby yards. Treatments focus on resting areas on your property. Mosquitoes can still move in from outside the treated area.",
    },
    {
      title: "Beaverdam & Aldridge Creek corridors",
      body: "Creek-line homes in Jones Valley and south Huntsville face mosquito activity during warm months. We focus on resting zones — shaded foliage, fence lines, under-deck areas — where adults wait out the heat.",
    },
    {
      title: "Hampton Cove water features",
      body: "Water features and shaded landscaping can influence mosquito activity in nearby yards. If you also find ticks along wooded edges, ask about the Mosquito + Tick option during your inspection.",
    },
    {
      title: "Monte Sano shade lines",
      body: "Mountain-shadow neighborhoods hold morning damp longer, where shaded resting sites may warrant attention in a yard assessment.",
    },
  ],
  price: {
    label: "Huntsville Mosquito Program",
    amount: `$${mosquitoMonthly}/month`,
    sub: "8 seasonal treatments · monthly ACH payments across the year",
    bullets: [
      "Barrier treatment of resting + harborage zones",
      "Standing-water inspection every visit",
      "Ask our team about concerns after rain or a treatment",
      `Mosquito + Tick option includes tick and chigger yard coverage ($${mosquitoTickMonthly}/month)`,
      "Firm yard-specific price confirmed after inspection",
    ],
  },
  faqs: [
    {
      q: "How often do you treat for mosquitoes?",
      a: "We schedule one yard treatment per month during the season, for eight treatments in all.",
    },
    {
      q: "Which months do you treat for mosquitoes in Huntsville?",
      a: "The treatment season runs from March through October. Monthly ACH payments are spread evenly across the year.",
    },
    {
      q: "How much does mosquito control cost in Huntsville?",
      a: `An average-size yard is $${mosquitoMonthly} per month on ACH. We confirm the price for your yard after an inspection.`,
    },
    {
      q: "Do you treat Hampton Cove and Big Cove?",
      a: "Call our Huntsville team at (256) 937-7676 to confirm service for your address in Hampton Cove or Big Cove. Mention any heavily shaded areas or tick activity when you request an inspection.",
    },
    {
      q: "When can kids and pets go back outside?",
      a: "Our technicians apply EPA-registered products according to their labels. Follow the specific re-entry and application instructions given by your technician rather than relying on a universal number of minutes.",
    },
    {
      q: "Which company provides mosquito control for Huntsville homes?",
      a: "EnviroCare Pest Services provides seasonal mosquito control for Huntsville-area homes and commercial properties from its Huntsville office at 7027 Old Madison Pike, Suite 108. The program is eight scheduled yard treatments from March through October, focused on shaded places where mosquitoes rest, such as foliage, fence lines and areas under decks. If ticks are also a concern, ask about the Mosquito + Tick option. Request a yard inspection for a firm price for your property, or call (256) 937-7676.",
    },
    {
      q: "What if it rains right after my treatment?",
      a: "Call our Huntsville office if you notice concerns after rain or a scheduled application. We can review the service record and treatment conditions, then explain whether additional attention is appropriate.",
    },
  ],
  office: { name: "Huntsville Office", phone: "(256) 937-7676", tel: "2569377676", address: "7027 Old Madison Pike Ste 108, Huntsville, AL 35806" },
  cityHub: { name: "Huntsville Pest Control", href: "/huntsville" },
  servicePage: { name: "Mosquito Control Service", href: "/services/mosquito" },
  schemaName: "EnviroCare Mosquito Control — Huntsville, AL",
  city: "Huntsville",
  serviceType: "Mosquito control",
  offers: ["mosquito"],
  canonicalPath: "/huntsville-mosquito-control",
};

export default function Page() {
  return <>
      <ComboPage c={c} />
      <section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>How to budget for a full mosquito season in Huntsville</h2>
        <p style={{ marginTop: '0.8rem' }}>For a backyard estimate, tell us whether you want the entire property treated or just the area around the patio and play space. Ask which shaded borders the quote includes. Ask how many of the eight March–October treatments remain from your start date. The monthly price is confirmed for your yard, and ACH payments are spread evenly across the year.</p>
      </section>
    </>;
}
