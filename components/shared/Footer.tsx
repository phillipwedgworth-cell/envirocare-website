// components/shared/Footer.tsx — unified site footer. Self-contained (inline
// styles, no page CSS dependency) so any template can drop it in. Light cream
// palette matching the homepage footer. Content mirrors the homepage: correct
// phones, services, areas, legal links.

import { GREEN, FOREST, DEEP, displayFont, bodyFont, TAGLINE, HERITAGE } from "@/lib/brand";
import { OFFICES, type OfficeId } from "@/data/offices";

/** Footer office list, derived from data/offices.ts. Order is fixed here; the
 *  address, phone and tel: href always come from the source of truth. */
const FOOTER_LABELS: Record<OfficeId, string> = {
  'birmingham-downtown': "Birmingham",
  birmingham: "Alabaster",
  'lake-martin': "Lake Martin / Alex City",
  huntsville: "Huntsville",
};

const FOOTER_OFFICES = (
  ['birmingham-downtown', 'birmingham', 'lake-martin', 'huntsville'] as OfficeId[]
).map((id) => ({
  id,
  phone: OFFICES[id].phone,
  phoneHref: OFFICES[id].phoneHref,
  footerLabel: FOOTER_LABELS[id],
  // Full street address (2026-11-26): BrightLocal's AI Insights for the
  // Birmingham location asked for the footer NAP to match each Google profile
  // exactly. Read from data/offices.ts so a block's address always pairs with
  // its own phone.
  address: `${OFFICES[id].address.street}, ${OFFICES[id].address.city}, ${OFFICES[id].address.region} ${OFFICES[id].address.postalCode}`,
}));

const TEXT = "#4a5750";
const MUTED = "#5f6d63";
const SURFACE = "#F2F6EF";
const HAIRLINE = "#d6e2d8";

const COL_HEAD: React.CSSProperties = {
  fontFamily: bodyFont,
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: DEEP,
  marginBottom: 14,
};

const LINK: React.CSSProperties = {
  color: TEXT,
  textDecoration: "none",
  fontFamily: bodyFont,
  fontSize: 14,
  lineHeight: 2.1,
  display: "block",
};

const PHONE: React.CSSProperties = {
  color: FOREST,
  textDecoration: "none",
  fontFamily: bodyFont,
  fontSize: 14,
  fontWeight: 700,
  lineHeight: 2,
  display: "flex",
  alignItems: "center",
  gap: 8,
};

function PhoneIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

const SERVICES: [string, string][] = [
  ["All Services", "/services"],
  ["What Pest Problem Do You Have?", "/what-pest-problem"],
  ["Pest Control", "/services/pest-control"],
  ["Termite Control", "/services/termite-control"],
  ["Mosquito Control", "/services/mosquito"],
  ["Tick Control", "/services/tick-control"],
  ["Commercial Pest Control", "/services/commercial"],
  ["WDO Letters", "/services/wdo-letters"],
  ["Plans & Pricing", "/pricing"],
];

const SPECIALTY: [string, string][] = [
  ["Fire Ant Control", "/services/fire-ant"],
  ["Interior Pest Control", "/services/interior-pest-control"],
  ["Flea Control", "/services/flea"],
  ["Builder Pre-Treat", "/builders"],
  ["Real Estate / WDO Letters", "/realtor"],
  ["Pest Library", "/pest-library"],
  ["Seasonal Pest Calendar", "/pest-calendar"],
  ["Pest Tips & Blog", "/blog"],
  ["FAQ", "/faq"],
  ["Local vs National Chains", "/family-owned-vs-national-chains"],
  ["Special Offers", "/special-offers"],
];

// Crawlable Birmingham-metro cluster + the other two regions. Every link is a
// real routed page — this is the site-wide internal-link mesh for local SEO.
const AREAS: [string, string][] = [
  ["Birmingham, AL", "/birmingham"],
  ["Hoover, AL", "/hoover"],
  ["Vestavia Hills, AL", "/vestavia-hills"],
  ["Mountain Brook, AL", "/mountain-brook"],
  ["Homewood, AL", "/homewood"],
  ["Trussville, AL", "/trussville"],
  ["Chelsea, AL", "/chelsea"],
  ["Pelham, AL", "/pelham"],
  ["Helena, AL", "/helena"],
  ["Alabaster, AL", "/alabaster"],
];

const AREAS_2: [string, string][] = [
  ["Calera, AL", "/calera"],
  ["Greystone", "/greystone"],
  ["Gardendale, AL", "/gardendale"],
  ["Bessemer, AL", "/bessemer"],
  ["Huntsville, AL", "/huntsville"],
  ["Madison, AL", "/madison"],
  ["Athens, AL", "/athens"],
  ["Decatur, AL", "/decatur"],
  ["Lake Martin / Alex City", "/lake-martin"],
  ["Alexander City, AL", "/alexander-city"],
  ["Auburn, AL", "/auburn"],
  ["Opelika, AL", "/opelika"],
  ["Find Your Office", "/find-office"],
  ["All Service Areas →", "/service-areas"],
];

// Local service pages (BrightLocal insight, Oct 2026): these city + service
// pages already exist but were linked only from /service-areas and a few
// sibling pages — none from the site-wide header, footer or homepage. One
// footer column puts every one of them a single click from every page. Links
// only: no new pages, prices or claims.
const LOCAL_SERVICES: [string, string][] = [
  ["Birmingham Termite Control", "/birmingham-termite-control"],
  ["Birmingham Mosquito Control", "/birmingham-mosquito-control"],
  ["Birmingham Exterminator", "/birmingham-exterminator"],
  ["Vestavia Hills Mosquito Control", "/vestavia-hills-mosquito-control"],
  ["Vestavia Hills Termite Control", "/vestavia-hills-termite-control"],
  ["Vestavia Hills Exterminator", "/vestavia-hills-exterminator"],
  ["Huntsville Termite Control", "/huntsville-termite-control"],
  ["Huntsville Mosquito Control", "/huntsville-mosquito-control"],
  ["Huntsville Exterminator", "/huntsville-exterminator"],
  ["Madison Pest Control", "/madison-pest-control"],
  ["Madison Termite Control", "/madison-termite-control"],
  ["Madison Mosquito Control", "/madison-mosquito-control"],
  ["Madison Exterminator", "/madison-exterminator"],
  ["Madison Commercial Pest Control", "/madison-commercial-pest-control"],
  ["Decatur Termite Control", "/decatur-termite-control"],
  ["Decatur Mosquito Control", "/decatur-mosquito-control"],
  ["Decatur Exterminator", "/decatur-exterminator"],
];

export default function Footer() {
  return (
    <footer style={{ background: SURFACE, borderTop: `4px solid ${GREEN}`, padding: "56px clamp(20px,5vw,64px) 28px" }}>
      <div
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 36,
        }}
      >
        <div>
          {/* Footer masthead = the PUBLISHED BRAND NAME (ruling 2026-08-09).
              Distinct from the legal entity in the copyright line below
              ("EnviroCare, LLC") and from the per-location GBP titles, which
              keep whatever is on that location's door sign. */}
          <div style={{ fontFamily: displayFont, color: DEEP, fontSize: 18, fontWeight: 600, marginBottom: 6 }}>
            EnviroCare Pest Services
          </div>
          <div style={{ fontFamily: displayFont, fontStyle: "italic", color: FOREST, fontSize: 14, marginBottom: 10 }}>
            {TAGLINE}
          </div>
          <p style={{ ...LINK, color: MUTED, lineHeight: 1.7, marginBottom: 14 }}>
            {HERITAGE} of the Wedgworth family. Serving Alabama from four offices.
          </p>
          {/* Rendered from data/offices.ts — the single source of truth.
              Until 2026-09-06 these four lines were hard-coded and the first two
              BOTH read "(205) 940-6360", one labelled Birmingham and one
              Alabaster, while the real Birmingham office ((205) 991-2882,
              2120 16th Ave S) appeared only in JSON-LD. Deriving the list means
              adding or moving an office can never again leave the footer stale. */}
          {FOOTER_OFFICES.map((o) => (
            <div key={o.id}>
              <a href={o.phoneHref} style={PHONE}>
                <PhoneIcon /> {o.phone} — {o.footerLabel}
              </a>
              <div style={{ fontSize: 12.5, color: MUTED, lineHeight: 1.45, margin: "0 0 8px 22px" }}>{o.address}</div>
            </div>
          ))}
          {/* PAY BILL (2026-09-22): the footer had no payment or customer-portal
              link anywhere. Sits directly under the office numbers because that is
              the block customers already scan for "how do I reach you". Points at
              /pay, the same single internal URL the header and mobile bar use. */}
          <a href="/pay" style={{ ...LINK, color: FOREST, fontWeight: 700, marginTop: 10 }}>
            Pay My Bill
          </a>
        </div>
        <div>
          <div style={COL_HEAD}>Core Services</div>
          {SERVICES.map(([label, href]) => (
            <a key={href} href={href} style={LINK}>{label}</a>
          ))}
        </div>
        <div>
          <div style={COL_HEAD}>Specialty</div>
          {SPECIALTY.map(([label, href]) => (
            <a key={href} href={href} style={LINK}>{label}</a>
          ))}
        </div>
        <div>
          <div style={COL_HEAD}>Birmingham Metro</div>
          {AREAS.map(([label, href]) => (
            <a key={href} href={href} style={LINK}>{label}</a>
          ))}
        </div>
        <div>
          <div style={COL_HEAD}>More Service Areas</div>
          {AREAS_2.map(([label, href]) => (
            <a key={href} href={href} style={LINK}>{label}</a>
          ))}
        </div>
        <div>
          <div style={COL_HEAD}>Local Services</div>
          {LOCAL_SERVICES.map(([label, href]) => (
            <a key={href} href={href} style={LINK}>{label}</a>
          ))}
        </div>
      </div>
      <div
        style={{
          maxWidth: 1120,
          margin: "40px auto 0",
          paddingTop: 22,
          borderTop: `1px solid ${HAIRLINE}`,
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          fontFamily: bodyFont,
          fontSize: 12.5,
          color: MUTED,
        }}
      >
        <span>© 2026 EnviroCare, LLC. All rights reserved. Licensed in Alabama · Sentricon® Certified Specialist</span>
        <span style={{ display: "flex", gap: 22 }}>
          <a href="/privacy" style={{ ...LINK, display: "inline", fontSize: 12.5, color: MUTED }}>Privacy Policy</a>
          <a href="/terms" style={{ ...LINK, display: "inline", fontSize: 12.5, color: MUTED }}>Terms of Service</a>
        </span>
      </div>
    </footer>
  );
}
