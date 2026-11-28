// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/birmingham-exterminator/page.tsx
// Commit: fix(content+compliance): fire ant $150/most yards + 1-yr warranty; Mosquito+Tick excludes fleas; remove 'safe' and 'same technician' claims
// Push: main
// ─────────────────────────────────────
import type { Metadata } from "next";
import ComboPage, { type ComboContent } from "@/components/ComboPage";

export const metadata: Metadata = {
  title: "Exterminator in Birmingham, AL | EnviroCare",
  description:
    "Looking for an exterminator in Birmingham? Exterior-first bi-monthly protection stops pests before they get inside. From $35/mo. (205) 991-2882.",
  alternates: { canonical: "./" },
  openGraph: { url: 'https://www.envirocarellc.com/birmingham-exterminator',
    title: "Exterminator in Birmingham, AL | EnviroCare",
    description: "Looking for an exterminator in Birmingham? Exterior-first bi-monthly protection stops pests before they get inside. From $35/mo. (205) 991-2882.",
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Exterminator in Birmingham, AL | EnviroCare",
    description: "Looking for an exterminator in Birmingham? Exterior-first bi-monthly protection stops pests before they get inside. From $35/mo. (205) 991-2882.",
    images: ['/og-image.png'],
  },
};

const c: ComboContent = {
  eyebrow: "Exterminator · Birmingham, Alabama",
  h1: "Looking for an Exterminator in Birmingham?",
  h1Accent: "Here's What We Do Differently.",
  intro: [
    "When people search for an exterminator, they usually have a problem right now — roaches in the kitchen, ants in the bathroom, a spider situation in the garage. We handle that. A licensed technician treats the active problem on the first visit, interior and exterior, and free re-visits stand behind it until it's gone.",
    "But here's the difference between an exterminator and EnviroCare: an exterminator comes back every time something gets in. We treat your home from the outside, every other month, so pests stop getting in at all. Four generations of the Wedgworth family have refined that exterior-first approach in Alabama since 1958, and our 16th Ave S office brings it to Birmingham.",
  ],
  anglesHeading: "Exterminator visit vs. the EnviroCare program",
  localAngles: [
    {
      title: "Kill today's problem first",
      body: "The first visit treats what brought you here — German roaches, sugar ants, spiders, wasps, whatever Birmingham's humidity has produced. If pests show up inside between visits, we come back and treat inside at no extra charge.",
    },
    {
      title: "Then seal the perimeter",
      body: "Foundation, entry points, eaves, and webbing get a long-lasting exterior barrier. In Birmingham's older neighborhoods — where settled foundations mean plenty of entry cracks — the perimeter is where the battle is actually won.",
    },
    {
      title: "Bi-monthly beats emergency calls",
      body: "Six exterior treatments a year, $35/month on autopay, and you usually don't need to be home. Cheaper than two emergency exterminator visits, and the problems stop recurring.",
    },
    {
      title: "Free re-service in between",
      body: "If anything shows up between visits, we come back at no charge — that's standard, not an upsell. Monthly pricing uses a 12-month ACH billing agreement; per-visit terms are confirmed in writing before service starts.",
    },
  ],
  price: {
    label: "Bi-Monthly Pest Program — Birmingham",
    amount: "$35/mo",
    sub: "on ACH autopay · or $70 per visit",
    bullets: [
      "30+ Alabama pests covered",
      "Fire ant treatment $150 minimum, one-year warranty",
      "Interior service whenever needed",
      "Free re-services",
      "Equal monthly ACH payments (12-month agreement)",
    ],
  },
  faqs: [
    {
      q: "Do you do one-time exterminator visits in Birmingham?",
      a: "Yes — a single visit with a licensed technician runs $70 and includes a follow-up visit at no charge if pests return within 30 days. Most customers convert it to the bi-monthly program afterward because it costs the same per visit and the problems stop coming back.",
    },
    {
      q: "How fast can you get to my house?",
      a: "Our Birmingham office is at 2120 16th Ave S, Ste 302, with routes across the metro daily. Call (205) 991-2882 — most new services are scheduled within a few days, and active infestations get priority.",
    },
    {
      q: "What pests do Birmingham exterminator calls usually involve?",
      a: "German and American roaches in older kitchens, odorous house ants after rain, brown recluse in garages and basements, wasps at the eaves, and fall invaders off Red Mountain. All covered under the program — roach and ant work is our bread and butter.",
    },
    {
      q: "What about termites?",
      a: "Termites are a separate program — Sentricon® bait stations with up to $1M in EnviroCare damage repair coverage available on qualifying homes, subject to the terms of the agreement, because Birmingham's old housing stock on damp clay is prime termite ground. The inspection is free.",
    },
  ],
  office: { name: "Birmingham Office", phone: "(205) 991-2882", tel: "2059912882", address: "2120 16th Ave S, Ste 302, Birmingham, AL 35205" },
  cityHub: { name: "Birmingham Pest Control", href: "/birmingham" },
  servicePage: { name: "Pest Control Service", href: "/services/pest-control" },
  schemaName: "EnviroCare Exterminator — Birmingham, AL",
  city: "Birmingham",
  serviceType: "Pest control",
  offers: ["fireAnt", "termite"],
  canonicalPath: "/birmingham-exterminator",
};

export default function Page() {
  return <ComboPage c={c} />;
}
