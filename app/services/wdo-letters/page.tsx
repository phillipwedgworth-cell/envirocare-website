import type { Metadata } from "next";
import Link from "next/link";
import { EmojiIcon } from "@/components/shared/PestIcon";

export const metadata: Metadata = {
  title: "Alabama Termite Letters & WDO Inspections | EnviroCare",
  description:
    "Buying or selling a home? Request an Alabama WDO termite letter in Birmingham, Huntsville, Shelby County or Lake Martin. Fees confirmed when scheduling.",
  alternates: { canonical: "/services/wdo-letters" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Alabama Termite Letters & WDO Inspections | EnviroCare",
    description: "Buying or selling a home? Request an Alabama WDO termite letter in Birmingham, Huntsville, Shelby County or Lake Martin. Fees confirmed when scheduling.",
    url: 'https://www.envirocarellc.com/services/wdo-letters',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Alabama Termite Letters & WDO Inspections | EnviroCare",
    description: "Buying or selling a home? Request an Alabama WDO termite letter in Birmingham, Huntsville, Shelby County or Lake Martin. Fees confirmed when scheduling.",
    images: ['/og-image.png'],
  },
};

const BRAND_GREEN = "#0A7935";
const FOREST = "#0A7935";
const DEEP = "#07642B";
const GOLD = "#F5A800";
const CREAM = "#FEFDF8";
const INK = "#0E1A0F";

const serviceLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "WDO Inspection Letter",
  serviceType: "Wood-Destroying Organism Inspection Report",
  provider: {
    "@type": "LocalBusiness",
    name: "EnviroCare",
    telephone: "+1-205-940-6360",
    areaServed: "Alabama",
    address: { "@type": "PostalAddress", streetAddress: "2025 Butler Rd", addressLocality: "Alabaster", addressRegion: "AL", postalCode: "35007", addressCountry: "US" },
  },
  description:
    "Official Alabama Wood Infestation Inspection Reports (WDO or termite letters) for real estate transactions and applicable financing requirements.",
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.envirocarellc.com/" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://www.envirocarellc.com/services" },
    { "@type": "ListItem", position: 3, name: "WDO Inspection Letters", item: "https://www.envirocarellc.com/services/wdo-letters" },
  ],
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is a WDO letter?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A WDO letter, also called a termite letter, is the Official Alabama Wood Infestation Inspection Report that may be required for a real estate transaction. It records visible evidence of active or previous infestation by listed wood-destroying organisms in accessible areas on the inspection date. It is not a report of structural damage or a separate ongoing termite protection agreement.",
      },
    },
    {
      "@type": "Question",
      name: "How much does a WDO letter cost?",
      acceptedAnswer: { "@type": "Answer", text: "WDO inspections start as low as $125. The exact fee depends on the property and is confirmed when you schedule." },
    },
    {
      "@type": "Question",
      name: "How fast can I get a WDO inspection?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Contact the office serving the property to confirm inspection availability, the closing date, access arrangements and report delivery before scheduling.",
      },
    },
    {
      "@type": "Question",
      name: "Do you accept VA and FHA loan inspections?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We provide the Official Alabama Wood Infestation Inspection Report. Confirm the inspection and report requirements for your particular VA, FHA, conventional or refinance transaction with your lender or closing professional.",
      },
    },
    {
      "@type": "Question",
      name: "What if the inspection finds active termites?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We document visible findings and discuss the next steps with you. If termite treatment is appropriate, new termite customers are offered Sentricon® protection, quoted after inspection. Ask your closing professional how the findings affect your transaction.",
      },
    },
    {
      "@type": "Question",
      name: "Can the buyer get a termite plan at closing?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Ask about transferring any existing agreement or starting a new Sentricon® termite protection plan after inspection. Most EnviroCare termite agreements are retreatment-only. On qualifying homes, repair coverage is available under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.",
      },
    },
  ],
};

export default function WDOLettersPage() {
  const serif: React.CSSProperties = { fontFamily: "var(--font-serif)" };
  const sans: React.CSSProperties = { fontFamily: "var(--font-sans)" };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <main style={{ background: CREAM, minHeight: "100vh", color: INK, ...sans }}>

        {/* HERO */}
        <section
          style={{
            background: `linear-gradient(135deg, ${DEEP} 0%, ${FOREST} 60%, ${BRAND_GREEN} 100%)`,
            color: "#fff",
            padding: "80px 24px 64px",
            textAlign: "center",
          }}
        >
          <div style={{ maxWidth: 920, margin: "0 auto" }}>
            <div
              style={{
                display: "inline-block",
                background: GOLD,
                color: INK,
                padding: "6px 14px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginBottom: 18,
              }}
            >
              For Home Buyers &amp; Sellers
            </div>
            <h1 style={{ ...serif, fontSize: "clamp(36px, 5.5vw, 52px)", fontWeight: 700, margin: "0 0 18px", lineHeight: 1.1 }}>
              WDO &amp; Termite Letters
              <br />
              <em style={{ color: GOLD, fontWeight: 500 }}>For Alabama Closings</em>
            </h1>
            <p style={{ fontSize: 18, lineHeight: 1.6, opacity: 0.92, maxWidth: 720, margin: "0 auto 36px" }}>
              Buying or selling a home in Birmingham, Huntsville, Shelby County or Lake Martin? Request the Official Alabama Wood Infestation Inspection Report and confirm the fee, property access and closing timeline with your local EnviroCare office.
            </p>
            <Link
              href="tel:2059406360"
              style={{
                display: "inline-block",
                background: GOLD,
                color: "#000",
                padding: "14px 36px",
                borderRadius: 8,
                fontWeight: 700,
                fontSize: 17,
                textDecoration: "none",
              }}
            >
              Call to Request a WDO Inspection →
            </Link>
          </div>
        </section>

        {/* TRUST STRIP */}
        <section
          style={{
            background: "#fff",
            borderBottom: `1px solid rgba(14,142,64,0.12)`,
            padding: "20px 24px",
          }}
        >
          <div
            style={{
              maxWidth: 860,
              margin: "0 auto",
              display: "flex",
              gap: 32,
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {["Alabama Licensed & Insured", "Official Alabama WDO Report", "VA / FHA / Conventional", "Family-owned since 1958"].map((t) => (
              <span key={t} style={{ fontSize: 13.5, fontWeight: 600, color: DEEP, letterSpacing: "0.02em" }}>
                ✓ {t}
              </span>
            ))}
          </div>
        </section>

        {/* WHAT'S COVERED */}
        <section style={{ padding: "64px 24px", maxWidth: 920, margin: "0 auto" }}>
          <h2 style={{ ...serif, fontSize: 30, color: DEEP, textAlign: "center", marginBottom: 10 }}>
            What the WDO inspection covers
          </h2>
          <p style={{ textAlign: "center", color: "#666", fontSize: 16, marginBottom: 48 }}>
            Alabama's official report is defined by{' '}<a href="https://admincode.alaleg.gov/administrative-code/80-10-9-.18" style={{ color: DEEP, fontWeight: 600 }}>Ala. Admin. Code r. 80-10-9-.18</a>. It records visible evidence of infestation in accessible areas; hidden conditions may not be discovered. Review the issued report for its scope, limitations and applicable treatment obligations.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
            {[
              { label: "Subterranean termites", icon: "🐜" },
              { label: "Drywood termites", icon: "🐜" },
              { label: "Powderpost beetles", icon: "🪲" },
              { label: "Old house borers", icon: "🪲" },
              { label: "Wood-decay fungi", icon: "🍄" },
              { label: "Visible evidence of previous infestation", icon: "🏠" },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  background: "#fff",
                  border: `1px solid rgba(14,142,64,0.15)`,
                  borderRadius: 10,
                  padding: "20px 18px",
                  textAlign: "center",
                }}
              >
                <div style={{ marginBottom: 8, display: "flex", justifyContent: "center" }}><EmojiIcon glyph={item.icon} /></div>
                <p style={{ fontSize: 14, fontWeight: 600, color: DEEP, margin: 0 }}>{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* TIMELINE */}
        <section style={{ background: "#fff", padding: "56px 24px", borderTop: `1px solid rgba(14,142,64,0.1)`, borderBottom: `1px solid rgba(14,142,64,0.1)` }}>
          <div style={{ maxWidth: 860, margin: "0 auto" }}>
            <h2 style={{ ...serif, fontSize: 28, color: DEEP, textAlign: "center", marginBottom: 36 }}>
              From your first call to the closing report
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 16 }}>
              {[
                { day: "Call or request", text: "Provide the address, closing date and any additional structures" },
                { day: "Confirm timing", text: "Agree on availability, fee and property access" },
                { day: "Inspection day", text: "Qualified inspector examines visible, accessible areas" },
                { day: "Report delivery", text: "Confirm delivery arrangements for the completed report" },
              ].map((s, i) => (
                <div key={i} style={{ background: CREAM, padding: 20, borderRadius: 10, border: `1px solid rgba(14,142,64,0.15)`, textAlign: "center" }}>
                  <div style={{ ...serif, fontSize: 13, color: GOLD, fontWeight: 700, letterSpacing: "0.05em", marginBottom: 8, textTransform: "uppercase" }}>
                    {s.day}
                  </div>
                  <p style={{ fontSize: 14, color: INK, fontWeight: 500, margin: 0, lineHeight: 1.5 }}>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LOAN TYPES */}
        <section style={{ padding: "64px 24px", maxWidth: 860, margin: "0 auto" }}>
          <h2 style={{ ...serif, fontSize: 28, color: DEEP, textAlign: "center", marginBottom: 40 }}>
            Confirm the report your transaction requires
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
            {[
              {
                type: "VA Loans",
                detail: "Ask your VA lender or closing professional to confirm the inspection and report requirements for your property.",
              },
              {
                type: "FHA Loans",
                detail: "Ask your FHA lender which inspection documents are required and how any findings will be handled.",
              },
              {
                type: "Conventional",
                detail: "Requirements can vary. Confirm whether your lender or purchase agreement calls for the Official Alabama Wood Infestation Inspection Report.",
              },
              {
                type: "Refinance",
                detail: "Ask whether a new report is required for your refinance, and allow time for inspection and review.",
              },
            ].map((loan, i) => (
              <div
                key={i}
                style={{
                  background: "#fff",
                  border: `1px solid rgba(14,142,64,0.18)`,
                  borderLeft: `4px solid ${BRAND_GREEN}`,
                  borderRadius: 10,
                  padding: "22px 20px",
                }}
              >
                <h3 style={{ ...serif, fontSize: 19, color: DEEP, marginBottom: 8 }}>{loan.type}</h3>
                <p style={{ fontSize: 14.5, color: "#555", lineHeight: 1.65, margin: 0 }}>{loan.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section style={{ background: "#fff", padding: "64px 24px" }}>
          <div style={{ maxWidth: 760, margin: "0 auto" }}>
            <h2 style={{ ...serif, fontSize: 28, color: DEEP, textAlign: "center", marginBottom: 40 }}>
              Questions from home buyers and sellers
            </h2>
            {[
              {
                q: "What is a WDO letter?",
                a: "A WDO letter, also called a termite letter, is the Official Alabama Wood Infestation Inspection Report that may be required for a real estate transaction. It records visible evidence of active or previous infestation by listed wood-destroying organisms in accessible areas on the inspection date. It is not a report of structural damage or a separate ongoing termite protection agreement.",
              },
              {
                q: "How much does a WDO letter cost?",
                a: "WDO inspections start as low as $125. The exact fee depends on the property and is confirmed when you schedule.",
              },
              {
                q: "How fast can I get a WDO inspection?",
                a: "Contact the office serving the property to confirm inspection availability, the closing date, access arrangements and report delivery before scheduling.",
              },
              {
                q: "Do you accept VA and FHA loan inspections?",
                a: "We provide the Official Alabama Wood Infestation Inspection Report. Confirm the inspection and report requirements for your particular VA, FHA, conventional or refinance transaction with your lender or closing professional.",
              },
              {
                q: "What if the inspection finds active termites?",
                a: "We document visible findings and discuss the next steps with you. If termite treatment is appropriate, new termite customers are offered Sentricon® protection, quoted after inspection. Ask your closing professional how the findings affect your transaction.",
              },
              {
                q: "Can the buyer get a termite plan at closing?",
                a: "Yes. Ask about transferring any existing agreement or starting a new Sentricon® termite protection plan after inspection. Most EnviroCare termite agreements are retreatment-only. On qualifying homes, repair coverage is available under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.",
              },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  borderBottom: "1px solid rgba(14,142,64,0.15)",
                  padding: "24px 0",
                }}
              >
                <h3 style={{ ...serif, fontSize: 18, color: DEEP, marginBottom: 10 }}>{item.q}</h3>
                <p style={{ fontSize: 15.5, lineHeight: 1.7, color: "#444", margin: 0 }}>{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CROSS-LINK */}
        <section style={{ padding: "32px 24px", background: DEEP, color: "#fff", textAlign: "center" }}>
          <p style={{ fontSize: 15, opacity: 0.85, margin: 0 }}>
            A WDO closing report is a separate paid service, not the free initial termite evaluation for ongoing protection. See our{' '}
            <Link href="/wdo-letter-checklist-alabama" style={{ color: GOLD, textDecoration: "underline" }}>WDO closing checklist</Link>,{' '}
            <Link href="/termite-protection-alabama" style={{ color: GOLD, textDecoration: "underline" }}>Alabama termite protection guide</Link>, or{' '}
            <Link href="/wdo-inspection-letters-alabama" style={{ color: GOLD, textDecoration: "underline" }}>WDO services for agents and closing professionals</Link>.
          </p>
        </section>

        {/* OFFICE CONTACTS */}
        <section style={{ padding: "48px 24px", maxWidth: 860, margin: "0 auto" }}>
          <h2 style={{ ...serif, fontSize: 24, color: DEEP, textAlign: "center", marginBottom: 32 }}>
            Call Your Nearest Office
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
            {[
              { city: "Birmingham", phone: "(205) 991-2882", href: "tel:2059912882" },
              { city: "Alabaster", phone: "(205) 940-6360", href: "tel:2059406360" },
              { city: "Alex City / Lake Martin", phone: "(256) 234-6162", href: "tel:2562346162" },
              { city: "Huntsville", phone: "(256) 937-7676", href: "tel:2569377676" },
            ].map((o) => (
              <Link
                key={o.city}
                href={o.href}
                style={{
                  display: "block",
                  background: BRAND_GREEN,
                  color: "#fff",
                  borderRadius: 10,
                  padding: "22px 20px",
                  textDecoration: "none",
                  textAlign: "center",
                }}
              >
                <p style={{ fontWeight: 700, fontSize: 15, margin: "0 0 6px" }}>{o.city}</p>
                <p style={{ fontSize: 20, fontWeight: 700, margin: 0 }}>{o.phone}</p>
              </Link>
            ))}
          </div>
        </section>

      <section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Working backward from a Birmingham or Huntsville closing</h2>
        <p style={{ marginTop: '0.8rem' }}>Give the office the property address, closing date, report deadline and the name of the person arranging access. Confirm the inspection fee and the expected report delivery date separately. The appointment date alone does not tell your agent when the letter will arrive.</p>
        <p style={{ marginTop: '0.8rem' }}>Ask who should receive the completed wood infestation report and provide the approved email address. If the inspector cannot reach part of the property, ask whether another visit is needed and whether it changes the fee.</p>
      </section>
      </main>
    </>
  );
}
