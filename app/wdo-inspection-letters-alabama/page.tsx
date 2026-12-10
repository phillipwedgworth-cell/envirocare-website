// B2B landing page — aimed at real-estate agents, closing attorneys, and
// lenders, NOT homeowners (the homeowner page is /services/wdo-letters).
// Campaign-plan Track E4: WDO letters are recurring, referral-driven volume,
// relationship-sold to the people who order them for every closing.
//
// Deliberate omissions (compliance):
// - NO turnaround-hour promises ("24 hours"/"48-72") — that claim is flagged
//   for Phillip's review on the homeowner page; this page says "built around
//   your closing date" until ops confirms what they honor.
// - WDO fee: "as low as $125" (Phillip, Nov 17 2026); exact fee confirmed at scheduling.
// - No individual employee named.
import type { Metadata } from "next";
import Link from "next/link";

// TITLE 58 chars (was 71), DESC 156 (was 230). The old description used three
// em-dashes and buried the loan types Google never rendered.
const TITLE = "WDO Letters for Alabama Closings | EnviroCare";
const DESC =
  "Alabama WDO inspection reports for real estate closings. Contact EnviroCare to confirm the fee, property access and scheduling. (205) 940-6360.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/wdo-inspection-letters-alabama" },
  openGraph: { url: 'https://www.envirocarellc.com/wdo-inspection-letters-alabama', title: TITLE, description: DESC, images: ["/og-image.png"], type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og-image.png"] },
};

const GREEN = "#0A7935";
const DEEP = "#07642B";
const GOLD = "#F5A800";
const CREAM = "#FEFDF8";
const INK = "#0E1A0F";

const OFFICES = [
  { area: "Birmingham — Jefferson & St. Clair", phone: "(205) 991-2882", tel: "2059912882" },
  { area: "Alabaster — Shelby County", phone: "(205) 940-6360", tel: "2059406360" },
  { area: "Huntsville — Madison County", phone: "(256) 937-7676", tel: "2569377676" },
  { area: "Lake Martin / Alex City — Tallapoosa & Lee", phone: "(256) 234-6162", tel: "2562346162" },
];

const FAQS = [
  {
    q: "What is actually in an Alabama WDO report?",
    a: "The Official Alabama Wood Infestation Inspection Report has Part A and Part B. Review both parts, the findings, the scope and limitations, and the signature requirements on the current official form. Rule 80-10-9-.18 requires the inspecting company to retain both parts for one year following inspection.",
  },
  {
    q: "How long does the report cover the property?",
    a: "Rule 80-10-9-.18 provides that when an infestation covered by the report's certification is discovered within 90 days of issuance, the rule provides for treatment by the licensee without charge, subject to its specified conditions. That is a specific obligation under the rule and is separate from a lender's acceptance window, which the lender sets — confirm that requirement on each file.",
  },
  {
    q: "Which loan types does your WDO letter satisfy?",
    a: "We provide the Official Alabama Wood Infestation Inspection Report for transactions requiring it. Ask your lender or closing agent to confirm the required form, timing and any additional conditions for the specific transaction.",
  },
  {
    q: "How much does a WDO letter cost?",
    a: "WDO inspections start as low as $125. The exact fee depends on the property and is confirmed when you schedule.",
  },
  {
    q: "How do you handle a closing date?",
    a: "Provide the closing deadline, property access arrangements and authorized recipients when ordering. The office can confirm appointment availability and delivery arrangements before you commit.",
  },
  {
    q: "What happens when the inspection finds activity?",
    a: "The report documents the findings and inspection limitations. Ask the office about a separate treatment proposal where appropriate. Evidence of infestation or damage may warrant further evaluation; the report does not establish the structural condition of the building.",
  },
  {
    q: "Can the buyer keep termite coverage after closing?",
    a: "Ask whether the existing agreement can be transferred and what inspection, approval, fees or renewal terms apply. Most EnviroCare termite agreements are retreatment-only. Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.",
  },
  {
    q: "Do you work with the same offices repeatedly?",
    a: "We work with real estate agents, closing attorneys and lenders. Ask the office serving the property about scheduling and coordinating recurring inspection requests.",
  },
];

const schema = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Alabama WDO Inspection Letters (Real Estate Closings)",
    serviceType: "Wood-Destroying Organism Inspection Report",
    audience: { "@type": "BusinessAudience", name: "Real estate agents, closing attorneys, and mortgage lenders" },
    // The Alabaster office node (full NAP, parentOrganization) is emitted
    // sitewide by app/layout.tsx; reference it instead of restating it.
    provider: { "@id": "https://www.envirocarellc.com/#alabaster" },
    areaServed: [
      { "@type": "AdministrativeArea", name: "Jefferson County, Alabama" },
      { "@type": "AdministrativeArea", name: "Shelby County, Alabama" },
      { "@type": "AdministrativeArea", name: "Madison County, Alabama" },
      { "@type": "AdministrativeArea", name: "Tallapoosa County, Alabama" },
      { "@type": "AdministrativeArea", name: "Lee County, Alabama" },
    ],
    description:
      "Official Alabama Wood Infestation Inspection Reports for wood-destroying organisms, for Alabama real estate closings — VA, FHA, conventional, and refinance. Direct scheduling for agents, closing attorneys, and lenders.",
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.envirocarellc.com/" },
      { "@type": "ListItem", position: 2, name: "WDO Letters for Closings" },
    ],
  },
];

export default function Page() {
  const serif: React.CSSProperties = { fontFamily: "var(--font-serif)" };
  return (
    <main style={{ fontFamily: "var(--font-sans)", color: INK, background: "#fff" }}>
      {schema.map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
      ))}

      {/* HERO */}
      <section style={{ background: `linear-gradient(160deg, ${DEEP} 0%, ${GREEN} 70%)`, color: "#fff", padding: "clamp(48px, 8vw, 84px) 20px", textAlign: "center" }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <p style={{ fontSize: 14, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: GOLD, margin: "0 0 14px" }}>
            For Agents · Closing Attorneys · Lenders
          </p>
          <h1 style={{ ...serif, fontSize: "clamp(30px, 6.5vw, 50px)", lineHeight: 1.14, margin: "0 0 16px" }}>
            The WDO Letter Your Closing Is Waiting On
          </h1>
          <p style={{ fontSize: "clamp(16px, 2.4vw, 19px)", lineHeight: 1.6, opacity: 0.92, maxWidth: 620, margin: "0 auto 26px" }}>
            Official Alabama Wood Infestation Inspection Reports for real estate transactions. Confirm lender requirements, property access and your closing date when you request an inspection. The Wedgworth family's Alabama pest-control history began in Alexander City in 1958.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            <a href="tel:2059406360" style={{ background: GOLD, color: INK, padding: "16px 30px", borderRadius: 10, fontWeight: 800, textDecoration: "none", fontSize: 17 }}>
              Order a Letter: (205) 940-6360
            </a>
            <Link href="/quote" style={{ background: "transparent", color: "#fff", border: "2px solid rgba(255,255,255,0.5)", padding: "14px 28px", borderRadius: 10, fontWeight: 700, textDecoration: "none", fontSize: 17 }}>
              Request Online
            </Link>
          </div>
          <p style={{ fontSize: 15, margin: "22px auto 0", maxWidth: 620, opacity: 0.9 }}>
            Ordering one this week?{" "}
            <Link href="/wdo-letter-checklist-alabama" style={{ color: GOLD, fontWeight: 700 }}>
              Run the free pre-inspection checklist first
            </Link>{" "}
            &mdash; it&rsquo;s the handful of preventable things that hold letters up.
          </p>
        </div>
      </section>

      {/* WHY US — B2B angles */}
      <section style={{ padding: "clamp(48px, 7vw, 72px) 20px", maxWidth: 1000, margin: "0 auto" }}>
        <h2 style={{ ...serif, fontSize: "clamp(26px, 5vw, 34px)", color: DEEP, margin: "0 0 10px", textAlign: "center" }}>
          Built for the people who order these every week
        </h2>
        <p style={{ fontSize: 16, color: "#4b5563", textAlign: "center", maxWidth: 680, margin: "0 auto 36px", lineHeight: 1.65 }}>
          Ordering early and confirming access and lender requirements can help reduce preventable delays.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 16 }}>
          {[
            {
              t: "The right form, the first time",
              b: "Every letter is the Alabama Department of Agriculture and Industries Official Alabama Wood Infestation Inspection Report, completed by a licensed inspector. VA and FHA files clear without a form fight, because it's the form their appraisers expect.",
            },
            {
              t: "Scheduled to the closing, not to our route",
              b: "Give us the closing date when you order and we work backward from it. Every party — agent, lender, buyer — gets the completed letter as soon as the inspection is done.",
            },
            {
              t: "Findings come with a number attached",
              b: "When we find activity, you don't just get a problem — you get the documented findings plus a treatment quote at the same time, so repairs can be negotiated with a real figure and the file keeps moving.",
            },
            {
              t: "A closing perk your buyer keeps",
              b: "Existing EnviroCare termite coverage on a Sentricon® home can transfer with the home, and new buyers can start a plan at closing — up to $1,000,000 in damage repair coverage, subject to the terms of the agreement. That's a talking point at the table, and a client of yours we then take care of for years.",
            },
            {
              t: "Four offices, five counties of closings",
              b: "Birmingham metro (Jefferson & Shelby), Huntsville (Madison), and Lake Martin/Alex City (Tallapoosa & Lee) — each with a local team that runs these inspections constantly.",
            },
            {
              t: "A direct contact for your office",
              b: "Ask about a scheduling contact for recurring requests, and provide the property address, access arrangements and closing deadline for each file.",
            },
          ].map((c) => (
            <div key={c.t} style={{ background: CREAM, border: "1px solid rgba(14,142,64,0.18)", borderRadius: 12, padding: "22px 20px" }}>
              <h3 style={{ ...serif, fontSize: 19, color: DEEP, margin: "0 0 8px" }}>{c.t}</h3>
              <p style={{ fontSize: 15.5, color: "#4b5563", lineHeight: 1.6, margin: 0 }}>{c.b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* OFFICES */}
      <section style={{ background: CREAM, padding: "clamp(44px, 6vw, 64px) 20px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ ...serif, fontSize: "clamp(24px, 5vw, 32px)", color: DEEP, margin: "0 0 24px" }}>
            Order from the office that covers your closing
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 14 }}>
            {OFFICES.map((o) => (
              <a key={o.tel} href={`tel:${o.tel}`} style={{ display: "block", background: "#fff", border: "1px solid rgba(14,142,64,0.2)", borderRadius: 12, padding: "20px 16px", textDecoration: "none", color: INK }}>
                <div style={{ ...serif, fontSize: 17, color: DEEP, fontWeight: 700, marginBottom: 6 }}>{o.area}</div>
                <div style={{ fontSize: 17, color: GREEN, fontWeight: 700 }}>{o.phone}</div>
              </a>
            ))}
          </div>
          <p style={{ fontSize: 14, color: "#6b7280", marginTop: 18 }}>
            Report requirements:{" "}
            <a href="https://admincode.alaleg.gov/administrative-code/80-10-9-.18" target="_blank" rel="noopener" style={{ color: GREEN, fontWeight: 700 }}>
              Alabama Administrative Code r. 80-10-9-.18
            </a>
            . Confirm lender-specific requirements on each file.
          </p>
          <p style={{ fontSize: 14, color: "#6b7280", marginTop: 18 }}>
            Homeowner ordering a letter for your own sale?{" "}
            <Link href="/services/wdo-letters" style={{ color: GREEN, fontWeight: 700 }}>
              Start here instead
            </Link>
            .
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: "clamp(44px, 6vw, 64px) 20px", maxWidth: 820, margin: "0 auto" }}>
        <h2 style={{ ...serif, fontSize: "clamp(24px, 5vw, 32px)", color: DEEP, margin: "0 0 28px", textAlign: "center" }}>
          Closing-desk questions
        </h2>
        {FAQS.map((f, i) => (
          <details key={i} style={{ background: "#fff", border: "1px solid rgba(14,142,64,0.15)", borderRadius: 12, padding: "18px 20px", marginBottom: 12 }}>
            <summary style={{ ...serif, fontSize: 17, color: DEEP, fontWeight: 700, cursor: "pointer", listStyle: "none" }}>{f.q}</summary>
            <p style={{ fontSize: 16, color: "#4b5563", lineHeight: 1.65, marginTop: 12, marginBottom: 0 }}>{f.a}</p>
          </details>
        ))}
      </section>

      {/* CTA */}
      <section style={{ background: INK, color: "#fff", padding: "clamp(40px, 6vw, 56px) 20px", textAlign: "center" }}>
        <h2 style={{ ...serif, fontSize: "clamp(24px, 5vw, 30px)", color: GOLD, margin: "0 0 12px" }}>
          Put us on your closing checklist
        </h2>
        <p style={{ fontSize: 16, opacity: 0.85, marginBottom: 24, maxWidth: 520, marginLeft: "auto", marginRight: "auto" }}>
          One call orders the letter; every party gets it the moment it's done. Family-owned, four generations, since 1958.
        </p>
        <a href="tel:2059406360" style={{ background: GOLD, color: INK, padding: "16px 30px", borderRadius: 10, fontWeight: 800, textDecoration: "none", fontSize: 17 }}>
          Call (205) 940-6360
        </a>
      </section>
    </main>
  );
}
