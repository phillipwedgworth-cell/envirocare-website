// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/huntsville-termite-control/page.tsx
// Commit: fix(compliance): attribute $1M damage coverage to EnviroCare, not Sentricon
// Push: main
// ─────────────────────────────────────
import type { Metadata } from "next";
import ComboPage, { type ComboContent } from "@/components/ComboPage";

export const metadata: Metadata = {
  title: "Huntsville Termite Control & Bonds | Sentricon® | EnviroCare",
  description:
    "Compare Huntsville termite bonds, Sentricon® service and repair options for qualifying homes. Schedule a free inspection at (256) 937-7676.",
  alternates: { canonical: "./" },
  openGraph: { url: 'https://www.envirocarellc.com/huntsville-termite-control',
    title: "Huntsville Termite Control & Bonds | Sentricon® | EnviroCare",
    description: "Compare Huntsville termite bonds, Sentricon® service and repair options for qualifying homes. Schedule a free inspection at (256) 937-7676.",
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Huntsville Termite Control & Bonds | Sentricon® | EnviroCare",
    description: "Compare Huntsville termite bonds, Sentricon® service and repair options for qualifying homes. Schedule a free inspection at (256) 937-7676.",
    images: ['/og-image.png'],
  },
};

const c: ComboContent = {
  eyebrow: "Termite Control · Huntsville, Alabama",
  h1: "Termite Control in Huntsville —",
  h1Accent: "Termite Bonds & Sentricon® Service",
  intro: [
    "EnviroCare provides termite inspections and Sentricon® termite protection for Huntsville homeowners. The first termite inspection is free; treatment and the continuing service agreement are quoted after inspection. A WDO report for a real estate closing is a separate paid service.",
    "Huntsville homes range from new slab construction along the Research Park corridor, in Providence, and out toward Hampton Cove to older houses near downtown. New construction can still face termite activity, so an inspection is a useful starting point.",
    "On the other end of the spectrum, Twickenham, Five Points, and Monte Sano have many historic homes with original foundations. EnviroCare offers Sentricon® protection for both. Most agreements are retreatment-only. Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.",
  ],
  introLinks: [{ name: "Huntsville pest control", href: "/huntsville" }],
  anglesHeading: "Where we check for termites in Huntsville homes",
  localAngles: [
    {
      title: "New builds still need an inspection",
      body: "New construction can still face termite activity. Ask the builder for any pretreatment records, and have the accessible foundation and surrounding areas inspected before choosing a continuing protection plan.",
    },
    {
      title: "Slab homes hide the evidence",
      body: "Some slab foundations conceal entry points near joints or plumbing penetrations. A professional inspection reviews accessible areas and explains any limits. Bait stations are part of a maintained termite program, not a substitute for investigating evidence of activity.",
    },
    {
      title: "Historic homes, usually without drilling",
      body: "Sentricon® bait stations can often be installed in soil around historic foundations without drilling original masonry. Inspecting the specific structure first helps determine appropriate placement and whether additional work is needed.",
    },
    {
      title: "Clay soil + Tennessee Valley moisture",
      body: "North Alabama's clay holds the soil moisture termites travel through. The valley's humidity keeps colonies active essentially year-round — there's no off-season to count on.",
    },
  ],
  price: {
    label: "Sentricon® Protection — Huntsville",
    amount: "Free inspection",
    sub: "Quoted after a termite inspection; WDO closing reports are separate",
    bullets: [
      "Sentricon® Always Active™ bait stations",
      "Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.",
      "Annual inspection + station service",
      "Ask which inspection documents your agreement includes",
      "Free termite inspection to start — no obligation",
    ],
  },
  faqs: [
    {"q":"My Huntsville builder’s termite agreement is about to expire. What should I bring?","a":"Bring the agreement, renewal notice and any station diagram from closing. Check the expiration date, who owns the stations and whether the agreement covers retreatment alone or also includes repairs. Ask for the proposed start date and annual renewal cost in writing before changing providers."},
    {
      q: "My Huntsville home is brand new — do I really need termite protection?",
      a: "New homes can still have termite activity. Review the builder's pretreatment records and request a property inspection. We can then explain whether a monitored Sentricon® program is appropriate for the foundation and any existing service agreement.",
    },
    {
      q: "Didn't the builder already treat for termites?",
      a: "The builder may have arranged a pretreatment, but the product, service terms and renewal obligations vary. Request the records and ask what ongoing inspection or protection is included before adding a separate program.",
    },
    {
      q: "Can you treat historic homes in Twickenham or Five Points?",
      a: "In-ground stations can often be installed without drilling historic brick or stone. A termite inspection helps determine what the structure needs; no bait system can promise that termites will always encounter a station before reaching the home.",
    },
    {
      q: "What's included in the free inspection?",
      a: "We discuss accessible inspection areas, visible evidence and any limitations at the property. The time and scope vary. If a lender or realtor needs an Official Alabama Wood Infestation Inspection Report for closing, request that document specifically.",
    },
    {
      q: "What should I compare in a Huntsville termite bond quote?",
      a: "Compare the installation charge, annual renewal, station service schedule, retreatment terms, repair eligibility and exclusions. Ask what happens if termite activity is found after installation and whether the agreement can transfer when the house is sold. A termite bond is a written service agreement; its exact terms determine the coverage.",
    },
    {
      q: "Is a free termite inspection the same as a WDO letter for a Huntsville closing?",
      a: "No. An initial termite evaluation and the Official Alabama Wood Infestation Inspection Report used in a real estate transaction are different. Tell our Huntsville office what your closing agent or lender requires so the document and any applicable fee are confirmed before scheduling.",
    },
  ],
  office: { name: "Huntsville Office", phone: "(256) 937-7676", tel: "2569377676", address: "7027 Old Madison Pike Ste 108, Huntsville, AL 35806" },
  cityHub: { name: "Huntsville Pest Control", href: "/huntsville" },
  servicePage: { name: "Termite Control Service", href: "/services/termite-control" },
  related: [
    { name: "Alabama termite protection guide", href: "/termite-protection-alabama" },
    { name: "What a termite bond covers", href: "/blog/termite-bond-alabama-explained" },
    { name: "Is Sentricon worth it?", href: "/blog/is-sentricon-worth-it" },
    { name: "WDO letters for real estate closings", href: "/services/wdo-letters" },
  ],
  schemaName: "EnviroCare Termite Control — Huntsville, AL",
  city: "Huntsville",
  serviceType: "Termite control",
  offers: ["termite"],
  canonicalPath: "/huntsville-termite-control",
};

export default function Page() {
  return <>
      <ComboPage c={c} />
      <section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Found mud tubes in a Huntsville garage?</h2>
        <p style={{ marginTop: '0.8rem' }}>Photograph the tubes where the slab meets the wall and leave them intact for the inspection. Tell us about any previous termite work and make the garage perimeter accessible. Ask the inspector to mark visible evidence, inaccessible areas and recommended treatment on a written estimate.</p>
        <p style={{ marginTop: '0.8rem' }}>Before choosing a subterranean termite treatment, compare the initial cost, monitoring schedule and renewal terms. For a real estate closing, request the wood infestation report separately.</p>
      </section>
    </>;
}
