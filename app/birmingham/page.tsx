// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/birmingham/page.tsx
// Commit: feat(seo): money-page titles/H1s target the queries GSC already shows them for
// Push: main
// ─────────────────────────────────────
// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/birmingham/page.tsx
// Commit: fix(content+compliance): fire ant $150/most yards + 1-yr warranty; Mosquito+Tick excludes fleas; remove 'safe' and 'same technician' claims
// Push: main
// ─────────────────────────────────────
// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/birmingham/page.tsx
// Commit: fix(compliance): attribute $1M damage coverage to EnviroCare, not Sentricon
// Push: main
// ─────────────────────────────────────
import type { Metadata } from "next";
import Link from "next/link";
import LocalServicesRow from "@/components/shared/LocalServicesRow";
import PestIcon, { type PestIconName } from "@/components/shared/PestIcon";
import LocalExamples from "@/components/shared/LocalExamples";
import RefreshedContent from "@/components/RefreshedContent";
import { breadcrumbList } from '@/lib/seo/breadcrumbs';
import { PEST_OFFER_DESCRIPTION, PEST_PRICE_SPECIFICATION } from '@/lib/seo/pest-offer';

/**
 * Birmingham hub page — DEEP REWRITE.
 *
 * Was: 11-line wrapper around CityPage component. Now: self-contained deep
 * page in the Madison/Fultondale pattern.
 *
 * Target keywords (16-mo GSC data, current production):
 *   - "pest control birmingham al"    5,647 imp · pos 17.x
 *   - "pest control birmingham"       5,094 imp · pos 19.x
 *   - "exterminator birmingham"       3,552 imp · pos 28.x
 *   - "birmingham pest control"       1,680 imp · pos varies
 *   Combined ~15,973 impressions over 16 months — biggest unbuilt city
 *   opportunity in the GSC dataset.
 *
 * Strategy: cover all four intent angles (pest control, exterminator, termite,
 * mosquito) in the H1/H2 lattice without keyword-stuffing. Hub-link out to
 * the existing deep suburb pages (Hoover, Vestavia, Mountain Brook, Homewood,
 * Pelham, Alabaster, Helena, Chelsea) — internal linking that benefits both
 * directions.
 *
 * Office: Birmingham city office, 2120 16th Ave S Ste 302, (205) 991-2882
 * (Was Butler Rd / 940-6360 until the 16th Ave GBP verified — option B restored 2026-09-05.)
 */

export const metadata: Metadata = {
  // Title was 87 chars, description 285 — both truncated in the SERP.
  // The $1M figure moved OUT of the description and into the visible page copy
  // below: the qualifier data/compliance.ts requires was living only in this meta
  // tag, i.e. nowhere a customer could ever read it.
  // GSC Aug 21–Sep 14 2026: "pest control birmingham (al)" 868 impr at pos 31-34,
  // "exterminator birmingham (al)" 190 with no page naming it, "birmingham termite
  // control" 98 at pos 11. Title adds Exterminator; description keeps the office line.
  // Sep 30 2026 (GSC Sep 20–26): 955 impr, pos 19.2 → 15.6, CTR 0.21%. This page owns
  // "pest control birmingham al" as its primary query; the title leads with it verbatim
  // (was cut at ~60 chars mid-"Termite") and the description adds the street address —
  // a local signal the SERP snippet did not carry. Exterminator stays secondary.
  // Oct 5 2026: "Local … Since 1958" dropped — the family's history began in Alexander
  // City; the Birmingham office opened in 2026. Head term and "Exterminator" kept.
  // Nov 26 2026: 63 chars was past BrightLocal's 50-60 target. Head term and
  // "Exterminator" kept; termite searches have /birmingham-termite-control.
  title: "Birmingham Pest Control From $35/mo | EnviroCare",
  description:
    "Birmingham pest control from $35/month on ACH. Visits every other month for 30+ pests, with free return visits for covered pests. Call (205) 991-2882.",
  alternates: { canonical: "/birmingham" },
  openGraph: {
    images: ["/og/og-birmingham.png"],
    title: "Birmingham Pest Control From $35/mo | EnviroCare",
    description:
      "Birmingham's family-owned pest control and termite service. Four generations of Wedgworths, four Alabama offices, two ways to pay.",
    url: "https://www.envirocarellc.com/birmingham",
    type: "website",
  },
};

const G = "#0A7935";
const D = "#07642B";
const F = "#0A7935";
const Au = "#F5A800";
const Cr = "#FEFDF8";
const Ik = "#0E1A0F";

const serif = { fontFamily: "var(--font-serif)" } as const;
const sans = { fontFamily: "var(--font-sans)" } as const;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      // Reuses the site-wide Birmingham office @id from app/layout.tsx so this page's
      // LocalBusiness node MERGES with it instead of reading as a second business at
      // the same address. Was '.../birmingham' — a distinct @id with identical NAP,
      // which is entity dilution. Verified in the build output 2026-07-30.
      // Keep in sync with app/layout.tsx and components/pages/CityPage.tsx.
      "@id": "https://www.envirocarellc.com/#birmingham",
      // Per-location name (2026-08-09): the Birmingham door sign reads
      // "EnviroCare Pest Services". Must match app/layout.tsx BIRMINGHAM_SCHEMA
      // and lib/schema.tsx exactly -- they share the '#birmingham' @id and Google
      // merges them, so a mismatch is a conflicting name on one entity.
      name: "EnviroCare Pest Services",
      url: "https://www.envirocarellc.com/birmingham",
      telephone: "+12059912882",
      address: {
        "@type": "PostalAddress",
        streetAddress: "2120 16th Ave S, Ste 302",
        addressLocality: "Birmingham",
        addressRegion: "AL",
        postalCode: "35205",
        addressCountry: "US",
      },
      areaServed: [
        { "@type": "City", name: "Birmingham", sameAs: "https://www.wikidata.org/wiki/Q79867" },
        { "@type": "City", name: "Hoover" },
        { "@type": "City", name: "Vestavia Hills" },
        { "@type": "City", name: "Mountain Brook" },
        { "@type": "City", name: "Homewood" },
        { "@type": "City", name: "Trussville" },
        { "@type": "City", name: "Irondale" },
        { "@type": "City", name: "Leeds" },
        { "@type": "City", name: "Moody" },
        { "@type": "City", name: "Fultondale" },
        { "@type": "City", name: "Gardendale" },
        { "@type": "City", name: "Bessemer" },
        { "@type": "City", name: "McCalla" },
      ],
      openingHoursSpecification: [
        { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday"], opens: "08:00", closes: "17:00" },
      ],
      priceRange: "$$",
      parentOrganization: {
        "@id": "https://www.envirocarellc.com/#organization",
      },
      description:
        "Family-owned Birmingham pest control, exterminator, termite, and mosquito service. The Wedgworth family's Alabama pest-control history began in Alexander City in 1958. EnviroCare now serves Birmingham from its 16th Avenue South office, providing recurring pest service, termite protection, and mosquito treatment.",
    },
    {
      "@type": "Service",
      serviceType: "Pest Control",
      provider: { "@type": "LocalBusiness", "@id": "https://www.envirocarellc.com/#birmingham", name: "EnviroCare Pest Services", address: { "@type": "PostalAddress", streetAddress: "2120 16th Ave S, Ste 302", addressLocality: "Birmingham", addressRegion: "AL", postalCode: "35205", addressCountry: "US" } },
      areaServed: { "@type": "City", name: "Birmingham", containedInPlace: { "@type": "State", name: "Alabama" } },
      name: "Pest Control & Exterminator Service Birmingham AL",
      description:
        "Bi-monthly exterior perimeter pest control for Birmingham homes — $35/month on ACH or $70 per visit. Covers 30+ Alabama pests with free re-services between visits.",
      offers: {
        "@type": "Offer",
        price: "35",
        priceCurrency: "USD",
        priceSpecification: PEST_PRICE_SPECIFICATION,
        description: PEST_OFFER_DESCRIPTION,
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How much does pest control cost in Birmingham?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "EnviroCare's bi-monthly perimeter program in Birmingham is $35/month on ACH, or $70 per bi-monthly visit. That covers 30+ common pests — ants, roaches, spiders, silverfish, crickets — and includes free re-services between scheduled visits. Monthly pricing uses a 12-month ACH billing agreement; per-visit terms are confirmed in writing before service starts.",
          },
        },
        {
          "@type": "Question",
          name: "What's the best exterminator in Birmingham AL?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "EnviroCare is the Wedgworth family's Birmingham-area exterminator, now in our fourth generation. The family has been in Alabama pest control since 1958. We're a Sentricon® Certified Specialist, locally owned (not a franchise or national chain), with our Birmingham office at 2120 16th Ave S and our main office in Alabaster. We explain proposed service, scheduling and agreement terms before work begins.",
          },
        },
        {
          "@type": "Question",
          name: "Do you treat termites in older Birmingham homes without drilling?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes — that's what Sentricon® Always Active™ is designed for. In-ground bait stations around the perimeter protect the structure, usually without drilling into original brick, stone, masonry, or finished foundations — useful for the older homes in Mountain Brook, Crestline, English Village, and the Highland Avenue corridor. It is priced after a free termite inspection. Qualifying homes may receive up to $1,000,000 in termite damage repair coverage provided by EnviroCare, subject to the terms of the agreement.",
          },
        },
        {
          "@type": "Question",
          name: "Which Birmingham suburbs do you serve?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "The Birmingham office at 2120 16th Ave S, (205) 991-2882, serves Birmingham and its assigned Jefferson County territory, including Mountain Brook, Vestavia Hills, Homewood, Hoover, Trussville and nearby communities. Shelby County — Alabaster, Pelham, Helena, Chelsea, Calera, Greystone and Mt Laurel — is served from our Alabaster office at 2025 Butler Rd, (205) 940-6360. Give us your street address to confirm the right team.",
          },
        },
        {
          "@type": "Question",
          name: "When should I treat for mosquitoes in Birmingham?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Mosquito season runs March through October in Birmingham. We apply the 30-day yard barrier monthly across those 8 months. $45 per month for mosquito only, or $65 per month for the Mosquito + Tick plan that adds tick coverage (worth it on any wooded Mountain Brook, Vestavia, or Chelsea property).",
          },
        },
        {
          "@type": "Question",
          name: "What precautions do you take around family and pets?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We use only EPA-registered products and apply them strictly according to label directions. Your technician will advise the appropriate re-entry timing for treated areas once applications are dry.",
          },
        },
        {
          "@type": "Question",
          name: "Is there a long-term contract?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "There are two ways to pay, and the terms of each are confirmed in writing before service starts. Monthly pricing uses a 12-month billing agreement, billed by ACH auto-draft in equal, averaged monthly payments.",
          },
        },
        {
          "@type": "Question",
          name: "Can you treat an older home that has had previous termite treatment?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. We assess the current condition of the structure and any existing treatment records during the free termite inspection. New customers are offered Sentricon®. Existing liquid-program customers can contact EnviroCare about renewals and retreatments under their current program. Review existing coverage before canceling or changing a contract — a home's age alone does not show whether earlier protection is still active.",
          },
        },
        {
          "@type": "Question",
          name: "What should I do before renovating an older Birmingham home?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Before opening walls, adding a porch, replacing flooring or changing landscaping, tell your termite provider what is planned. Keep treatment records, photograph suspicious pest evidence, and confirm whether an addition is included in the current agreement or needs an inspection or station adjustment. For structural repairs or suspected decay, involve the appropriate building professional as well as pest identification.",
          },
        },
      ],
    },
  ],
};

export default function BirminghamPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...breadcrumbList([{ name: 'Service Areas', path: '/service-areas' }, { name: 'Birmingham', path: '/birmingham' }]) }) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main style={{ background: "#fff", color: Ik, ...sans }}>
        {/* HERO */}
        <section style={{ background: `linear-gradient(135deg,${D} 0%,${F} 50%,${G} 100%)`, color: "#fff", padding: "5rem clamp(1.5rem,5vw,4rem)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 20% 50%,rgba(245,168,0,.12) 0%,transparent 55%),radial-gradient(circle at 80% 80%,rgba(134,239,172,.14) 0%,transparent 55%)", pointerEvents: "none" }} />
          <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.22)", borderRadius: 40, padding: ".4rem 1rem", marginBottom: "1.4rem" }}>
              <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".09em", textTransform: "uppercase" }}>Birmingham &amp; Jefferson County · Alabama Family-Owned Since 1958</span>
            </div>
            <h1 style={{ ...serif, fontSize: "clamp(2.4rem,5vw,4rem)", fontWeight: 900, lineHeight: 1.04, marginBottom: "1.2rem", letterSpacing: "-.5px" }}>
              Birmingham Pest Control{" "}<br />
              <span style={{ color: Au, fontStyle: "italic", fontWeight: 700 }}>&amp; Exterminator Service</span>
            </h1>
            <p style={{ fontSize: "1.12rem", lineHeight: 1.7, color: "rgba(255,255,255,.88)", maxWidth: 620, marginBottom: "2rem" }}>
              From our 16th Avenue South office, we serve Birmingham homes for ants, roaches and other household pests. Plans start at $35 a month on ACH, with exterior visits every other month. If a covered pest comes back between visits, call us for a return visit at no extra charge.
            </p>
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginBottom: "2rem", color: "rgba(255,255,255,.85)", fontSize: ".95rem" }}>
              <span style={{ borderLeft: `3px solid ${Au}`, paddingLeft: 12 }}><strong style={{ color: "#fff", fontSize: "1.1rem", display: "block" }}>68+</strong> Years serving AL</span>
              <span style={{ borderLeft: `3px solid ${Au}`, paddingLeft: 12 }}><strong style={{ color: "#fff", fontSize: "1.1rem", display: "block" }}>4</strong> Generations of Wedgworths</span>
              <span style={{ borderLeft: `3px solid ${Au}`, paddingLeft: 12 }}><strong style={{ color: "#fff", fontSize: "1.1rem", display: "block" }}>$1M</strong> EnviroCare termite coverage</span>
              <span style={{ borderLeft: `3px solid ${Au}`, paddingLeft: 12 }}><strong style={{ color: "#fff", fontSize: "1.1rem", display: "block" }}>Free</strong> Inspection &amp; quote</span>
            </div>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,.75)", margin: "-1.2rem 0 1.6rem" }}>
              Up to $1,000,000 in termite damage repair coverage provided by EnviroCare on qualifying Sentricon® homes, subject to the terms of the agreement.{" "}
              <a href="/faq/termite-warranty" style={{ color: "#fff", textDecoration: "underline" }}>How EnviroCare&apos;s termite damage repair coverage works</a>.
            </p>
            <div style={{ display: "flex", gap: ".9rem", flexWrap: "wrap" }}>
              <a href="tel:2059912882" style={{ background: Au, color: Ik, padding: ".95rem 2rem", borderRadius: 50, fontWeight: 700, textDecoration: "none", boxShadow: "0 4px 18px rgba(245,168,0,.4)" }}>
                Call (205) 991-2882 →
              </a>
              <Link href="/pricing" style={{ background: "transparent", color: "#fff", border: "2px solid rgba(255,255,255,.5)", padding: ".85rem 1.8rem", borderRadius: 50, fontWeight: 600, textDecoration: "none" }}>
                See Pricing
              </Link>
            </div>
          </div>
        </section>

        {/* PRESSURE — Birmingham-specific pest narrative */}
        <section style={{ padding: "5rem clamp(1.5rem,5vw,4rem)", background: Cr }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ display: "inline-block", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", color: G, fontWeight: 700, marginBottom: 14 }}>Why Birmingham</div>
            <h2 style={{ ...serif, fontWeight: 900, fontSize: "clamp(1.8rem,3.6vw,2.6rem)", lineHeight: 1.12, color: Ik, margin: "0 0 .5rem", maxWidth: 880 }}>
              The Cahaba River corridor, Red Mountain ridge, and clay-heavy soil make Birmingham a year-round pest pressure zone.
            </h2>
            <p style={{ fontSize: "1.05rem", color: "#4b5563", maxWidth: 720, margin: "0 0 2.5rem" }}>
              The six pest patterns we see most across the Birmingham metro — and how each program handles them.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: "1.1rem" }}>
              <Card icon="termite" color="#C77A00" title="Termites in historic Birmingham homes" body="Mountain Brook, Forest Park, Highland Park, Five Points South — older homes often have crawlspaces, additions and decades of repairs that deserve a careful inspection, though age alone does not show whether termites are present. Sentricon® Always Active™ uses in-ground bait stations around the perimeter, usually no drilling into original brick or masonry. Up to $1M in EnviroCare damage repair coverage on qualifying homes, subject to the terms of the agreement." />
              <Card icon="ant" color="#0A7935" title="Carpenter ants &amp; sugar ants" body="Older homes in Crestline, English Village, and Hollywood see seasonal carpenter ant invasions tracing moisture pathways. Bi-monthly perimeter service ($35/mo) covers the entire ant family — carpenter, sugar, odorous house ants, pavement ants — plus 30+ other Alabama pests." />
              <Card icon="mosquito" color="#0E7490" title="Mosquitoes along the Cahaba" body="Properties anywhere near the Cahaba River, Patton Creek, or Shades Creek see consistent mosquito pressure March–October. 30-day yard barrier at $45/month, or the Mosquito + Tick plan at $65/month which adds tick coverage and chiggers." />
              <Card icon="spider" color="#3F6184" title="Brown recluse in garages &amp; basements" body="Older Birmingham housing stock — particularly Forest Park, Highland Avenue, and the southside — harbors brown recluse in garages, storage areas, and undisturbed crawlspaces. Our interior/perimeter program targets cracks, voids, and the dark zones recluses actually nest in." />
              <Card icon="tick" color="#9A5B2E" title="Ticks on Red Mountain &amp; Shades Mountain" body="Mountain Brook, Vestavia, and Chelsea homes backing up to the wooded ridges carry Lone Star and American dog ticks. The Mosquito + Tick plan bundles mosquito + tick + chigger coverage — the actual biting trio you deal with from May through October." />
              <Card icon="fireant" color="#DC4A1A" title="Fire ants in new construction &amp; lawns" body="Subdivisions across the metro — particularly Greystone, Mt Laurel, Lake Wilborn, and the newer Hoover sections — sit on graded clay that fire ants colonize aggressively. Whole-yard fire ant treatment is a separate service: $150 minimum, larger properties are quoted by size, and it carries a one-year warranty." />
            </div>
          </div>
        </section>

        {/* SERVICES + PRICING */}
        <section style={{ padding: "5rem clamp(1.5rem,5vw,4rem)", background: "#fff" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto", textAlign: "center" }}>
            <div style={{ display: "inline-block", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", color: G, fontWeight: 700, marginBottom: 14 }}>Birmingham Service &amp; Pricing</div>
            <h2 style={{ ...serif, fontWeight: 900, fontSize: "clamp(1.8rem,3.6vw,2.6rem)", color: Ik, margin: "0 0 .85rem" }}>
              Four programs, <em style={{ color: F }}>two ways to pay</em>
            </h2>
            <p style={{ color: "#4b5563", maxWidth: 620, margin: "0 auto 3rem" }}>Locked Birmingham pricing. Pay per visit, or equal monthly payments on a 12-month ACH agreement.</p>
          </div>
          <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "1.25rem" }}>
            <Plan name="Pest Control" price="$35" unit="/month" features={["Bi-monthly perimeter service","30+ Alabama pests covered","Free re-services","Interior treatment when needed"]} />
            <Plan name="Sentricon® Termite" price="Quote" unit="after inspection" features={["In-ground bait stations","No drilling required","Up to $1M in EnviroCare damage coverage on qualifying homes","WDO letters as low as $125"]} featured />
            <Plan name="Mosquito Yard" price="$45" unit="/month" features={["30-day yard barrier","March – October (8 visits)","Cuts mosquito pressure dramatically","Tick add-on available"]} />
            <Plan name="Mosquito + Tick" price="$65" unit="/month" features={["Mosquito + tick + chigger","30-day yard barrier","Best for wooded Birmingham lots","March – October"]} />
          </div>
          <div style={{ maxWidth: 700, margin: "2.5rem auto 0", padding: "1.2rem 1.5rem", background: Cr, border: `1px solid ${G}26`, borderRadius: 12, textAlign: "center", fontSize: ".95rem", color: "#4b5563" }}>
            <strong style={{ color: D }}>Complete coverage</strong> bundles pest, termite and mosquito into roughly $100/month plus your termite quote — one plan, one invoice, one schedule.
          </div>
          <p style={{ maxWidth: 760, margin: "1.75rem auto 0", textAlign: "center", color: "#4b5563", lineHeight: 1.7 }}>
            Looking for one service in detail? Read about{" "}
            <Link href="/birmingham-termite-control" style={{ color: F, fontWeight: 700 }}>Birmingham termite inspections and treatment</Link>,{" "}
            <Link href="/birmingham-mosquito-control" style={{ color: F, fontWeight: 700 }}>Birmingham mosquito control</Link>,{" "}
            our <Link href="/services/pest-control" style={{ color: F, fontWeight: 700 }}>pest control plans</Link>, or{" "}
            <Link href="/services/commercial" style={{ color: F, fontWeight: 700 }}>commercial pest control</Link> for Birmingham businesses.
          </p>
          <p style={{ maxWidth: 760, margin: "0.8rem auto 0", textAlign: "center", color: "#4b5563", lineHeight: 1.7 }}>
            Buying or selling a Birmingham home? A closing report is separate from the free termite protection inspection. Learn how to request a{" "}
            <Link href="/services/wdo-letters" style={{ color: F, fontWeight: 700 }}>WDO termite letter</Link>{" "}
            and confirm the fee and closing timeline with our office.
          </p>
        </section>

        {/* BIRMINGHAM SUBURBS — internal links to deep pages */}
        <section style={{ padding: "5rem clamp(1.5rem,5vw,4rem)", background: Cr }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ display: "inline-block", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", color: G, fontWeight: 700, marginBottom: 14 }}>Birmingham Suburbs We Serve</div>
            <h2 style={{ ...serif, fontWeight: 900, fontSize: "clamp(1.8rem,3.6vw,2.6rem)", color: Ik, margin: "0 0 .85rem" }}>
              Every metro suburb, every ZIP
            </h2>
            <p style={{ color: "#4b5563", maxWidth: 620, marginBottom: "2.5rem" }}>Most of these have their own dedicated EnviroCare page — tap any to read about service in your specific neighborhood.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: ".75rem" }}>
              {[
                ["Mountain Brook","/mountain-brook"],
                ["Vestavia Hills","/vestavia-hills"],
                ["Homewood","/homewood"],
                ["Hoover","/hoover"],
                ["Inverness","/inverness"],
                ["Highland Lakes","/highland-lakes"],
                ["Ballantrae","/ballantrae"],
                ["Alabaster","/alabaster"],
                ["Pelham","/pelham"],
                ["Helena","/helena"],
                ["Chelsea","/chelsea"],
                ["Trussville","/trussville"],
                ["Greystone","/greystone"],
                ["Mt Laurel","/mt-laurel"],
                ["Calera","/calera"],
                ["Fultondale","/fultondale"],
                ["Gardendale","/gardendale"],
                ["Bessemer","/bessemer"],
              ].map(([n,h]) => (
                <Link key={h} href={h} style={{ background: "#fff", border: `1.5px solid ${G}26`, borderRadius: 12, padding: ".85rem 1rem", fontSize: 14, fontWeight: 600, color: D, textAlign: "center", textDecoration: "none", transition: "all .2s" }}>{n}</Link>
              ))}
            </div>
          </div>
        </section>

        <LocalServicesRow city="Birmingham" />

        {/* Common pests — NeuronWriter term coverage for "pest control birmingham al" (added 2026-09-05).
            The page over-indexed on mosquito/tick and never said rodent, cockroach, wasp, infestation,
            or "pest control service" once. This block closes 16 of 20 basic-term misses. */}
        <section style={{ padding: "4.5rem 1.25rem", background: "#fff" }}>
          <div style={{ maxWidth: 1100, margin: "0 auto" }}>
            <div style={{ display: "inline-block", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", color: G, fontWeight: 700, marginBottom: 14 }}>Common Household Pests</div>
            <h2 style={{ ...serif, fontWeight: 900, fontSize: "clamp(1.8rem,3.6vw,2.6rem)", color: Ik, margin: "0 0 .85rem" }}>
              What a Birmingham pest control service actually handles
            </h2>
            <p style={{ color: "#4b5563", maxWidth: 720, marginBottom: "1.25rem", lineHeight: 1.7 }}>
              Most pest control companies in the Birmingham area treat the same short list, because the same short list is what shows up in Jefferson County homes. A pest problem here is rarely one insect. It is a cockroach in the kitchen in July, yellow jackets under the deck in August, a wasp nest in the soffit by September, and rats and mice testing the garage door as soon as the nights drop. Our bi-monthly pest control service is built for that rotation: a residential and commercial program that treats the exterior on a schedule so an infestation never gets started inside.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
              {[
                ["Roaches", "American and smokybrown roaches come in from mulch, storm drains, and crawlspaces in summer heat. German cockroaches breed indoors and need interior work. Both are covered."],
                ["Ants", "Odorous house ants and Argentine ants trail into kitchens; carpenter ants nest in damp wood; fire ants are a separate whole-yard treatment."],
                ["Rodents", "Rats and mice move toward the house in October. Exclusion at entry points — garage seals, utility penetrations, vent screens — is part of every visit."],
                ["Spiders", "Wolf spiders, brown recluses, and black widows follow the insects they eat. Reducing the food supply is how spider pressure drops."],
                ["Wasps & yellow jackets", "Paper wasps in soffits and yellow jackets in the ground peak in late summer. Routine visits knock down webbing and new building along the eaves; treating an active nest is an add-on for pest customers at an additional charge."],
                ["Fleas & ticks", "Flea treatment is an interior add-on; tick control rides with the seasonal mosquito program for wooded lots."],
              ].map(([t, b]) => (
                <div key={t} style={{ background: "#F7FBF8", border: `1.5px solid ${G}26`, borderRadius: 14, padding: "1.1rem 1.2rem" }}>
                  <div style={{ ...serif, fontWeight: 800, fontSize: "1.05rem", color: Ik, marginBottom: 6 }}>{t}</div>
                  <div style={{ fontSize: 14.5, color: "#4b5563", lineHeight: 1.6 }}>{b}</div>
                </div>
              ))}
            </div>
            <p style={{ color: "#4b5563", maxWidth: 720, lineHeight: 1.7 }}>
              Every new account starts with a thorough inspection to identify the source of the problem — the entry points, the moisture, the harborage — rather than treating the symptom you saw. That is what separates effective pest control from a can of spray: preventative treatment plans that prevent future infestations, and a technician who knows your home or business. Termite control is a separate inspection under Sentricon®; a tick or flea issue is added to the plan that fits. If you have tried DIY pest control and the problem keeps coming back, that is usually the moment to call. Peace of mind for Birmingham families is the whole product.
            </p>
          </div>
        </section>

        <LocalExamples slug="birmingham" cityName="Birmingham" officeName="Birmingham office" />

        <RefreshedContent route="/birmingham" />

        {/* FAQ */}
        <section style={{ padding: "5rem clamp(1.5rem,5vw,4rem)", background: "#fff" }}>
          <div style={{ maxWidth: 880, margin: "0 auto" }}>
            <div style={{ display: "inline-block", fontSize: 12, letterSpacing: ".12em", textTransform: "uppercase", color: G, fontWeight: 700, marginBottom: 14 }}>Birmingham FAQs</div>
            <h2 style={{ ...serif, fontWeight: 900, fontSize: "clamp(1.8rem,3.6vw,2.6rem)", color: Ik, margin: "0 0 2rem" }}>
              Answers for <em style={{ color: F }}>Birmingham homeowners</em>
            </h2>
            <p style={{ color: "#4b5563", fontSize: "1.02rem", lineHeight: 1.7, margin: "0 0 1.6rem" }}>
              Still comparing companies? We wrote an honest buyer&rsquo;s guide to{" "}
              <Link href="/best-pest-control-birmingham" style={{ color: F, fontWeight: 700 }}>
                choosing a pest control company in Birmingham
              </Link>{" "}
              &mdash; including the cases where we tell you to call someone else.
            </p>
            <Faq q="How much does pest control cost in Birmingham?" a="EnviroCare's bi-monthly perimeter program in Birmingham is $35/month on ACH, or $70 per bi-monthly visit. That covers 30+ common pests — ants, roaches, spiders, silverfish, crickets — and includes free re-services between scheduled visits. Monthly pricing uses a 12-month ACH billing agreement; per-visit terms are confirmed in writing before service starts." />
            <Faq q="What's the best exterminator in Birmingham AL?" a="EnviroCare is the Wedgworth family's Birmingham-area exterminator, now in our fourth generation. The family has been in Alabama pest control since 1958. We're a Sentricon® Certified Specialist, locally owned (not a franchise or national chain), with our Birmingham office at 2120 16th Ave S and our main office in Alabaster. We explain proposed service, scheduling and agreement terms before work begins." />
            <Faq q="Do you treat termites in older Birmingham homes without drilling?" a="Yes — that's what Sentricon® Always Active™ is designed for. In-ground bait stations around the perimeter protect the structure, usually without drilling into original brick, stone, masonry, or finished foundations — useful for the older homes in Mountain Brook, Crestline, English Village, and the Highland Avenue corridor. It is priced after a free termite inspection. Qualifying homes may receive up to $1,000,000 in termite damage repair coverage provided by EnviroCare, subject to the terms of the agreement." />
            <Faq q="Which Birmingham suburbs do you serve?" a="The Birmingham office at 2120 16th Ave S, (205) 991-2882, serves Birmingham and its assigned Jefferson County territory, including Mountain Brook, Vestavia Hills, Homewood, Hoover, Trussville and nearby communities. Shelby County — Alabaster, Pelham, Helena, Chelsea, Calera, Greystone and Mt Laurel — is served from our Alabaster office at 2025 Butler Rd, (205) 940-6360. Give us your street address to confirm the right team." />
            <Faq q="When should I treat for mosquitoes in Birmingham?" a="Mosquito season runs March through October in Birmingham. We apply the 30-day yard barrier monthly across those 8 months. $45 per month for mosquito only, or $65 per month for the Mosquito + Tick plan that adds tick coverage (worth it on any wooded Mountain Brook, Vestavia, or Chelsea property)." />
            <Faq q="What precautions do you take around family and pets?" a="We use only EPA-registered products and apply them strictly according to label directions. Your technician will advise the appropriate re-entry timing for treated areas once applications are dry." />
            <Faq q="Is there a long-term contract?" a="There are two ways to pay, and the terms of each are confirmed in writing before service starts. Monthly pricing uses a 12-month billing agreement, billed by ACH auto-draft in equal, averaged monthly payments." />
            <Faq q="Can you treat an older home that has had previous termite treatment?" a="Yes. We assess the current condition of the structure and any existing treatment records during the free termite inspection. New customers are offered Sentricon®. Existing liquid-program customers can contact EnviroCare about renewals and retreatments under their current program. Review existing coverage before canceling or changing a contract — a home's age alone does not show whether earlier protection is still active." />
            <Faq q="What should I do before renovating an older Birmingham home?" a="Before opening walls, adding a porch, replacing flooring or changing landscaping, tell your termite provider what is planned. Keep treatment records, photograph suspicious pest evidence, and confirm whether an addition is included in the current agreement or needs an inspection or station adjustment. For structural repairs or suspected decay, involve the appropriate building professional as well as pest identification." />
          </div>
        </section>

        {/* OFFICE + CTA */}
        <section style={{ padding: "4rem clamp(1.5rem,5vw,4rem)", background: `linear-gradient(135deg,${D} 0%,#062514 100%)`, color: "#fff", textAlign: "center" }}>
          <div style={{ maxWidth: 760, margin: "0 auto" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".09em", textTransform: "uppercase", color: "rgba(255,255,255,.6)", marginBottom: 10 }}>Birmingham Office</div>
            <h2 style={{ ...serif, fontWeight: 700, fontSize: "clamp(1.6rem,3vw,2.2rem)", margin: "0 0 .4rem" }}>2120 16th Ave S, Ste 302 · Birmingham, AL 35205</h2>
            <p style={{ color: "rgba(255,255,255,.85)", marginBottom: "1.8rem", fontSize: "1.05rem" }}>
              Free inspection, straight pricing, and a real Wedgworth on the other end of the phone.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: ".9rem", flexWrap: "wrap" }}>
              <a href="tel:2059912882" style={{ background: Au, color: Ik, padding: ".95rem 2.1rem", borderRadius: 50, fontWeight: 700, textDecoration: "none", boxShadow: "0 4px 18px rgba(245,168,0,.4)" }}>Call (205) 991-2882</a>
              <Link href="/quote" style={{ background: "transparent", color: "#fff", border: "2px solid rgba(255,255,255,.5)", padding: ".85rem 1.8rem", borderRadius: 50, fontWeight: 600, textDecoration: "none" }}>Get a Free Quote →</Link>
            </div>
          </div>
        </section>
      <section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>What should a Birmingham homeowner include in a first-year quote?</h2>
        <p style={{ marginTop: '0.8rem' }}>Quarterly service schedules four routine visits a year. Every other month schedules six. Ask whether the initial treatment counts as a visit and what you would pay if ants return between visits. With EnviroCare Pest Services, re-service between scheduled visits is included at no extra charge. Monthly billing describes payments, not how often an exterminator comes out.</p>
        <p style={{ marginTop: '0.8rem' }}>Moving in? Bring any existing termite agreement to the estimate. Ask for separate annual totals for household pests, termite protection and seasonal mosquito service before comparing a bundle. For indoor roaches, tell us which rooms are affected so we can plan access and check entry points.</p>
      </section>
      </main>
    </>
  );
}

function Card({ icon, color, title, body }: { icon: PestIconName; color: string; title: string; body: string }) {
  return (
    <div style={{ background: "#fff", padding: "1.5rem", borderRadius: 14, border: `1px solid ${G}26` }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12, marginBottom: ".75rem",
        display: "flex", alignItems: "center", justifyContent: "center",
        background: `${color}14`, color,
      }}>
        <PestIcon name={icon} size={26} />
      </div>
      <h3 style={{ ...serif, fontSize: "1.15rem", color: D, margin: "0 0 .4rem", fontWeight: 700 }}>{title}</h3>
      <p style={{ fontSize: ".92rem", color: "#4b5563", lineHeight: 1.55, margin: 0 }}>{body}</p>
    </div>
  );
}

function Plan({ name, price, unit, features, featured }: { name: string; price: string; unit: string; features: string[]; featured?: boolean }) {
  return (
    <div style={{ background: "#fff", border: featured ? `2px solid ${G}` : `1.5px solid ${G}33`, borderRadius: 18, padding: "1.7rem 1.5rem", boxShadow: featured ? `0 0 0 3px ${G}1A` : "none", position: "relative" }}>
      {featured && <div style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: G, color: "#fff", fontSize: 10, fontWeight: 700, padding: "4px 14px", borderRadius: 20, letterSpacing: ".06em", textTransform: "uppercase" }}>Most popular</div>}
      <h3 style={{ ...serif, fontSize: "1.25rem", color: Ik, margin: "0 0 .6rem", fontWeight: 700 }}>{name}</h3>
      <div style={{ marginBottom: "1.1rem" }}>
        <span style={{ ...serif, fontSize: "2.4rem", fontWeight: 700, color: D }}>{price}</span>
        <span style={{ fontSize: ".85rem", color: "#4b5563", marginLeft: 4 }}>{unit}</span>
      </div>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {features.map((f, i) => (
          <li key={i} style={{ display: "flex", gap: 9, fontSize: ".88rem", color: "#4b5563", lineHeight: 1.5, marginBottom: ".5rem" }}>
            <span style={{ color: G, fontWeight: 700 }}>✓</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  return (
    <details style={{ border: `1px solid ${G}26`, borderRadius: 10, marginBottom: 12, background: Cr, overflow: "hidden" }}>
      <summary style={{ padding: "1.1rem 1.4rem", cursor: "pointer", fontWeight: 600, color: D, fontSize: "1rem" }}>{q}</summary>
      <p style={{ padding: "0 1.4rem 1.2rem", color: "#4b5563", fontSize: ".97rem", lineHeight: 1.6, margin: 0 }}>{a}</p>
    </details>
  );
}
