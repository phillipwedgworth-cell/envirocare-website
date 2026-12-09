import type { Metadata } from "next";
import ComboPage, { type ComboContent } from "@/components/ComboPage";
import { PRICING } from "@/data/pricing";

const TITLE = "Exterminator in Madison, AL | EnviroCare";
const DESC =
  "Looking for an exterminator in Madison, AL? EnviroCare offers recurring pest control, exterior-first treatment and interior service when needed. Request a quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "./" },
  openGraph: { url: 'https://www.envirocarellc.com/madison-exterminator', title: TITLE, description: DESC, images: ["/og/og-madison.png"], type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og/og-madison.png"] },
};

const c: ComboContent = {
  eyebrow: "Exterminator · Madison, Alabama",
  h1: "Need an Exterminator in Madison?",
  h1Accent: "Local Pest Control and Prevention.",
  intro: [
    "EnviroCare serves Madison, Alabama, from its North Alabama office with recurring residential pest control. Whether you notice ants near a kitchen window, roaches around a garage or spiders near an entryway, the first step is identifying the pest and discussing the conditions that contribute to activity.",
    "Our bi-monthly program focuses on the exterior perimeter, with interior treatment when needed and covered re-service between scheduled visits. If you have a specific pest problem, ask the office to confirm the appropriate service, price and agreement terms for your property."
  ],
  anglesHeading: "What Madison calls us about most",
  localAngles: [
    {
      title: "Roaches: the two very different kinds",
      body: "Big outdoor smoky-brown roaches wander in from mulch and gutters — annoying, fixable with a perimeter barrier. German roaches breeding behind a fridge are a different problem needing targeted gel baiting over several visits. Knowing which one you have changes everything; that identification is the first thing we do.",
    },
    {
      title: "Wasps, hornets, and yellow jackets",
      body: "Eaves, playsets, grill covers, and irrigation boxes across Madison's newer neighborhoods. We remove the nest, treat the void, and point out the conditions that invited it — untreated soffit gaps invite the next queen in spring.",
    },
    {
      title: "Spiders in garages and basements",
      body: "Wolf spiders and orb weavers follow the insects; the occasional brown recluse follows the clutter. Treatment targets the prey population and harborage lines, which is why it works when web-spraying doesn't.",
    },
    {
      title: "What recurring pest service includes",
      body: "The bi-monthly plan includes scheduled exterior service, interior treatment when needed and covered re-service between visits. Ask which pests are included and which require a separate service before choosing a plan.",
    },
  ],
  price: {
    label: "Exterminator Service — Madison",
    amount: `From $${PRICING.plans.pest.fromMonthly}/mo`,
    sub: `bi-monthly plan · $${PRICING.plans.pest.startup} initial service (reg. $${PRICING.initialServiceRegular}, 50% off) · ${PRICING.achFootnoteShort}`,
    bullets: [
      "A familiar local team whenever possible",
      "Problem identified and explained, not just sprayed",
      "Service scope and terms confirmed before treatment",
      "Free re-service between visits on the plan",
      "EPA-registered products applied per label directions",
    ],
  },
  faqs: [
    {
      q: "What's the difference between an exterminator and pest control?",
      a: "An exterminator is a common name for a pest control provider. Pest management includes identifying pests, addressing contributing conditions and applying appropriate treatments. Ask which services and follow-up visits your plan includes.",
    },
    {
      q: "What should I ask before choosing an exterminator in Madison?",
      a: "Ask which pests are covered, how often visits are scheduled, whether interior treatment is included when needed, what re-service covers, and what the initial and recurring charges are. Termite and seasonal mosquito services are separate from the standard pest plan.",
    },
    {
      q: "How fast can someone come out to Madison?",
      a: "Our North Alabama office runs Madison routes continuously, and we schedule promptly — call (256) 937-7676 and we'll give you a real slot, not a window promise we can't keep.",
    },
    {
      q: "Do you handle bed bugs or wildlife?",
      a: "No — we don't offer bed bug treatment or wildlife/animal removal, and we'd rather tell you that upfront than sell you the wrong service. For insects, spiders, and the pests our plans cover, we're your call.",
    },
  ],
  office: { name: "North Alabama Office", phone: "(256) 937-7676", tel: "2569377676", address: "7027 Old Madison Pike Ste 108, Huntsville, AL 35806" },
  cityHub: { name: "Madison Service Area", href: "/madison" },
  servicePage: { name: "Pest Control Service", href: "/services/pest-control" },
  related: [
    { name: "Madison recurring pest control", href: "/madison-pest-control" },
    { name: "Huntsville pest control", href: "/huntsville" },
    { name: "Huntsville termite inspections and protection", href: "/huntsville-termite-control" },
  ],
  schemaName: "EnviroCare Exterminator — Madison, AL",
  city: "Madison",
  serviceType: "Pest control",
  offers: ["fireAnt", "termite"],
  canonicalPath: "/madison-exterminator",
};

export default function Page() {
  return <ComboPage c={c} />;
}
