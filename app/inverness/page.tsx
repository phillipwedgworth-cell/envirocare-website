import { withOpenGraph } from '@/lib/seo/open-graph';
import type { Metadata } from "next";
import Link from "next/link";
import DeepCityPage, { type DeepCityConfig } from "@/components/pages/DeepCityPage";

export const metadata: Metadata = withOpenGraph({
  title: "Pest Control Inverness AL | Termite & Mosquito | EnviroCare",
  description:
    "Pest control, Sentricon® termite, mosquito & tick service for Inverness homes along US-280 in Hoover AL (35242). From $35/mo. Call (205) 940-6360.",
  alternates: { canonical: "/inverness" },
  openGraph: {
    title: "Pest Control Inverness AL | Termite & Mosquito | EnviroCare",
    description:
      "Family-owned pest, termite, mosquito & tick service for the Inverness community off US-280. No-drill Sentricon® with up to $1M EnviroCare coverage available on qualifying homes.",
    url: "https://www.envirocarellc.com/inverness",
    type: "website",
  },
});

const G = "#0A7935";

const config: DeepCityConfig = {
  name: "Inverness",
  slug: "inverness",
  badge: "Inverness · Hoover / US-280, Shelby County · Family-Owned Since 1958",
  zip: "35242",
  neighborhoods: ["Inverness Cove", "Inverness Point", "Lake Heather", "Inverness Center"],
  heroIntro:
    "Ants at an Inverness Cove kitchen window? Look outside for a branch touching the siding or a trail along a utility line. Near Lake Heather, let us know if mosquitoes keep you off the deck at dusk. We can quote indoor pest concerns and seasonal yard service separately.",
  summary:
    "EnviroCare provides pest control, termite protection, mosquito, and tick service in the Inverness community of Hoover, Alabama (35242), including Inverness Cove, Inverness Point, and Lake Heather. Bi-monthly pest control is $35/month and covers 30+ common household pests with free re-service between visits. Termite protection uses the Sentricon® baiting system with no drilling and up to $1,000,000 in EnviroCare damage repair coverage, subject to the terms of the agreement. EnviroCare is a family-owned Alabama company, and the Wedgworth family has been doing pest control in Alabama since 1958. Call (205) 940-6360.",
  whyHeadline: "Inverness's established homes, lake, and wooded 280-corridor lots keep pest pressure working year-round.",
  whySub: "The patterns we treat most across Inverness Cove, Inverness Point, and Lake Heather.",
  pressureCards: [
    { emoji: "🪵", title: "Termites in established homes", body: "Inverness's mature, settled foundations are exactly what Eastern subterranean termites work toward. EnviroCare protects with Sentricon® — no drilling — up to $1,000,000 in coverage subject to the terms of the agreement." },
    { emoji: "🦟", title: "Mosquitoes off Lake Heather & the ponds", body: "Lake Heather, neighborhood ponds, and irrigated lots hold the standing water and shade mosquitoes breed in. The 30-day yard barrier treats March through October." },
    { emoji: "🐾", title: "Ticks on the wooded edges", body: "The wooded stretches and greenway edges through Inverness carry Lone Star and dog ticks. Tick and chigger coverage bundles with mosquito in the Mosquito + Tick plan." },
    { emoji: "🐜", title: "Carpenter ants in the canopy", body: "The mature tree canopy over Inverness sends carpenter and odorous house ants into fascia and trim. Bi-monthly exterior service covers the whole nuisance-ant family." },
    { emoji: "🔥", title: "Fire ants on manicured turf", body: "Landscaped, sunny lawns along the corridor are prime fire-ant ground. Whole-yard fire ant treatment is available, priced separately by yard size." },
    { emoji: "🕷️", title: "Spiders & the everyday 30+", body: "Established homes, stone foundations, and basements harbor spiders and seasonal invaders — all covered under the bi-monthly perimeter program with free re-service." },
  ],
  services: [
    { title: "Termite Treatment in Inverness", body: (<>These are the established 1980s and 90s homes off US-280 — settled slabs and mature landscaping nobody wants drilled into. EnviroCare protects with the <Link href="/services/termite-control" style={{ color: G, fontWeight: 600 }}>Sentricon® baiting system</Link>: in-ground stations, no drilling, priced after a free termite inspection, with up to $1,000,000 in EnviroCare damage repair coverage available on qualifying homes subject to the terms of the agreement. <Link href="/services/wdo-letters" style={{ color: G, fontWeight: 600 }}>WDO letters</Link> for the active 280-corridor resale market.</>) },
    { title: "Mosquito Control in Inverness", body: (<>Lake Heather, the Inverness Country Club ponds, and shaded cul-de-sacs hold mosquito pressure spring into fall. <Link href="/services/mosquito" style={{ color: G, fontWeight: 600 }}>Mosquito control</Link> treats every 30 days, March through October — $45 a month, spread evenly across the year by ACH. We never promise elimination, but most yards see a clear seasonal drop.</>) },
    { title: "Tick Control in Inverness", body: (<>The greenways and wooded lot lines between Inverness Cove and Inverness Point carry Lone Star and dog ticks. The <Link href="/services/tick-control" style={{ color: G, fontWeight: 600 }}>Mosquito + Tick program</Link> adds tick and chigger coverage at $65 a month — the right call for homes backing up to the tree line.</>) },
    { title: "Ant &amp; Perimeter Pest in Inverness", body: (<>Carpenter ants work out of Inverness&apos;s mature hardwood canopy into fascia and trim, while the everyday 30+ pests come with wooded, landscaped lots — all covered under the bi-monthly perimeter plan with free re-service. <Link href="/services/fire-ant" style={{ color: G, fontWeight: 600 }}>Fire ants</Link> on the open lawns are priced separately by yard size.</>) },
    { title: "Commercial Pest Control in Inverness", body: (<>EnviroCare services the <Link href="/services/commercial" style={{ color: G, fontWeight: 600 }}>office parks, medical suites, and retail</Link> along US-280 at Inverness with documented, inspection-ready service on schedules built around your hours. Call (205)&nbsp;940-6360 for a walkthrough.</>) },
  ],
  faqs: [
    {"q":"What should I photograph before an Inverness pest inspection?","a":"Take one close photo of the insect and a second photo showing the whole window, door or pipe opening. If you see a trail outside, note where it disappears. If you share exterior maintenance with an association, tell us which exterior areas you can access and which the association maintains."},
    { q: "How much is termite treatment in Inverness?", a: "EnviroCare termite protection in Inverness is priced after a free on-site termite inspection. It uses Sentricon baiting with no drilling. Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement." },
    { q: "Can you protect an Inverness home from termites without drilling?", a: "Yes. Sentricon® Always Active™ uses in-ground bait stations around the home — no drilling, no trenching, no disruption to your landscaping — with up to $1M in EnviroCare damage coverage available on qualifying homes subject to the terms of the agreement. The inspection is free." },
    { q: "Is there mosquito control in Inverness?", a: "Yes. EnviroCare treats Inverness yards every 30 days from March through October — eight treatments at $45/month, spread evenly across the year by ACH. Most homeowners see a clear seasonal reduction in mosquito activity." },
    { q: "What does bi-monthly pest control cover in Inverness?", a: "EnviroCare's bi-monthly plan is $35 per month and covers 30+ common household pests including most ants, spiders, roaches, and rodents, with re-service between regular visits at no extra charge. Fire ant, flea, and tick are priced separately." },
    { q: "Do you serve Inverness Cove, Inverness Point, and Lake Heather?", a: "Yes — all of Inverness. Call (205) 940-6360 and we'll confirm your address is on our route." },
  ],
  siblings: [
    ["Over the Mountain", "/over-the-mountain"],
    ["Greystone", "/greystone"],
    ["Hoover", "/hoover"],
    ["Meadow Brook", "/meadow-brook"],
    ["Highland Lakes", "/highland-lakes"],
    ["Vestavia Hills", "/vestavia-hills"],
    ["Termite Control", "/services/termite-control"],
  ],
  // Birmingham office — Jefferson County + the Hwy 280 / 35242 corridor.
  officePhone: "(205) 940-6360",
  officeTel: "2059406360",
  officeLabel: "Alabaster",
  officeStreet: "2025 Butler Rd, Alabaster",
  officeLocality: "Alabaster",
  officePostal: "35007",
};

export default function InvernessPage() {
  return <DeepCityPage config={config} />;
}
