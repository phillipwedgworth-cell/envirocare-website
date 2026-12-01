import { withOpenGraph } from '@/lib/seo/open-graph';
import type { Metadata } from "next";
import Link from "next/link";
import DeepCityPage, { type DeepCityConfig } from "@/components/pages/DeepCityPage";

export const metadata: Metadata = withOpenGraph({
  title: "Pest Control Chelsea Park AL | Termite, Mosquito & Tick",
  description:
    "Pest control, Sentricon® termite, mosquito and tick service for Chelsea Park in Chelsea, AL (35043), plus new-construction pre-treat. (205) 940-6360.",
  alternates: { canonical: "/chelsea-park" },
  openGraph: {
    title: "Pest Control Chelsea Park AL | Termite, Mosquito & Tick",
    description:
      "Pest control, Sentricon® termite, mosquito and tick service for Chelsea Park in Chelsea, AL (35043), plus new-construction pre-treat. (205) 940-6360.",
    url: "https://www.envirocarellc.com/chelsea-park",
    type: "website",
  },
});

const G = "#0A7935";

const config: DeepCityConfig = {
  name: "Chelsea Park",
  slug: "chelsea-park",
  badge: "Chelsea Park · Chelsea, Shelby County · Family-Owned Since 1958",
  zip: "35043",
  neighborhoods: ["Chelsea Park", "Chelsea Park lakes", "Chelsea Ridge", "Narrows"],
  heroIntro:
    "Full pest, termite, and mosquito protection for the Chelsea Park community — the lakes, the ridge, and the newer sections. Fresh construction on disturbed Shelby County soil needs termite pre-treat and fire-ant control from day one, and the community lakes bring mosquito pressure all season. EnviroCare does it all, one team.",
  summary:
    "EnviroCare provides pest control, termite protection, mosquito, and tick service in the Chelsea Park community of Chelsea, Alabama (35043), including the Chelsea Park lakes and ridge neighborhoods. Bi-monthly pest control is $35/month and covers 30+ common household pests with free re-service between visits. Termite protection uses the Sentricon® baiting system with no drilling and up to $1,000,000 in EnviroCare damage repair coverage, subject to the terms of the agreement. EnviroCare is a family-owned Alabama company, and the Wedgworth family has been doing pest control in Alabama since 1958. Call (205) 940-6360.",
  whyHeadline: "Chelsea Park's new construction, community lakes, and rolling wooded lots keep pest pressure high year-round.",
  whySub: "The patterns we treat most across Chelsea Park.",
  pressureCards: [
    { emoji: "🏗️", title: "Termites in new construction", body: "Chelsea Park's fresh slabs sit on newly disturbed soil — exactly the conditions Eastern subterranean termites look for first. Sentricon® installed at or near build locks in protection, up to $1,000,000 in EnviroCare-backed coverage." },
    { emoji: "🔥", title: "Fire ants riding in on new sod", body: "New Chelsea Park lots arrive with fresh sod — and fire-ant colonies already aboard. Whole-yard fire ant treatment is available, priced separately by yard size." },
    { emoji: "🦟", title: "Mosquitoes off the community lakes", body: "Chelsea Park's lakes and rolling drainages hold the standing water mosquitoes breed in from March through October. The 30-day yard barrier keeps decks and playsets usable all season." },
    { emoji: "🐾", title: "Ticks on the wooded lots", body: "The rolling, wooded lots around Chelsea Park carry Lone Star and dog ticks. Tick and chigger coverage bundles with mosquito in the Mosquito + Tick plan." },
    { emoji: "🐜", title: "Carpenter ants off the tree line", body: "Wooded lot edges send carpenter and odorous house ants into eaves and trim. Bi-monthly exterior service covers the whole nuisance-ant family." },
    { emoji: "🕷️", title: "Spiders & the everyday 30+", body: "Garages, basements, and storage rooms harbor spiders and seasonal invaders — all covered under the bi-monthly perimeter program with free re-service." }
  ],
  services: [
    { title: "Termite Treatment in Chelsea Park", body: (<>Chelsea Park is new construction on disturbed Shelby County clay — the exact conditions subterranean termites look for first. <Link href="/services/termite-control" style={{ color: G, fontWeight: 600 }}>Sentricon®</Link> installed at or near build locks in protection with no drilling, priced after a free termite inspection, up to $1,000,000 in EnviroCare damage repair coverage. <Link href="/services/wdo-letters" style={{ color: G, fontWeight: 600 }}>WDO letters</Link> available for closings.</>) },
    { title: "Mosquito Control in Chelsea Park", body: (<>The community lakes, pool area, and rolling wet-weather drainages breed mosquitoes March through October. <Link href="/services/mosquito" style={{ color: G, fontWeight: 600 }}>Mosquito control</Link> treats the yard barrier every 30 days at $45 a month — built to keep decks and playsets usable.</>) },
    { title: "Tick Control in Chelsea Park", body: (<>The rolling wooded lots and trail edges around Chelsea Park carry Lone Star and dog ticks. The <Link href="/services/tick-control" style={{ color: G, fontWeight: 600 }}>Mosquito + Tick program</Link> adds tick and chigger coverage at $65 a month.</>) },
    { title: "Fire Ant &amp; Perimeter Pest in Chelsea Park", body: (<>New Chelsea Park sod arrives with fire-ant colonies already in it — <Link href="/services/fire-ant" style={{ color: G, fontWeight: 600 }}>fire ant treatment</Link> starts at $150, priced by yard size. Carpenter ants off the wooded lot lines and the everyday 30+ are covered under the bi-monthly perimeter plan with free re-service.</>) },
    { title: "Commercial Pest Control in Chelsea Park", body: (<>EnviroCare services the <Link href="/services/commercial" style={{ color: G, fontWeight: 600 }}>Chelsea Park town-center shops and HOA common areas</Link> with documented service scheduled around your hours. Call (205)&nbsp;940-6360.</>) },
  ],
  faqs: [
    { q: "My Chelsea Park home is new construction — do I still need termite protection?", a: "Especially then. New slabs sit on disturbed soil that subterranean termites find first, and a slab gives no warning before damage starts. Sentricon® installed at or near build is the right time to lock in protection, with up to $1,000,000 in EnviroCare coverage available on qualifying homes." },
    { q: "How much is termite treatment in Chelsea Park?", a: "EnviroCare termite protection in Chelsea Park is priced after a free on-site termite inspection. It uses Sentricon baiting with no drilling. Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement." },
    { q: "Is there mosquito control in Chelsea Park?", a: "Yes. EnviroCare treats Chelsea Park yards every 30 days from March through October — eight treatments at $45/month, spread evenly across the year by ACH. Most homeowners see a clear seasonal reduction in mosquito activity." },
    { q: "What does bi-monthly pest control cover in Chelsea Park?", a: "EnviroCare's bi-monthly plan is $35 per month and covers 30+ common household pests including most ants, spiders, roaches, and rodents, with re-service between regular visits at no extra charge. Fire ant, flea, and tick are priced separately." },
    { q: "Which office serves Chelsea Park?", a: "Our Alabaster office at 2025 Butler Rd. Call (205) 940-6360 and we'll confirm your address is on our route." }
  ],
  siblings: [
    ["Chelsea", "/chelsea"],
    ["Mt Laurel", "/mt-laurel"],
    ["Greystone", "/greystone"],
    ["Highland Lakes", "/highland-lakes"],
    ["Birmingham", "/birmingham"],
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

export default function ChelseaParkPage() {
  return <DeepCityPage config={config} />;
}
