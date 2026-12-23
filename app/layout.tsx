// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/layout.tsx
// Commit: feat: add Meta Pixel + GA4 enhanced event tracking (phone clicks, chat leads, CTA auto-track)
// Push: main
// ─────────────────────────────────────
/**
 * app/layout.tsx — EnviroCare root layout with full SEO stack
 * Updated May 16, 2026 — bakes in all known SEO assets from project history
 *
 * INCLUDES:
 *  - Site-wide metadata (title, description, og:image, Twitter card)
 *  - Google Analytics tag (G-CELEB90NKX) — confirmed from prior layout
 *  - Google Search Console verification meta tag
 *  - 3 LocalBusiness JSON-LD schemas (Birmingham, Lake Martin, Huntsville)
 *  - Playfair Display + DM Sans font preconnect
 *  - NO global Header/Footer wrapper — new pages have integrated nav/footer
 *
 * IMPORTANT: This REPLACES your existing app/layout.tsx.
 * Before pasting, compare with your current file to make sure you don't
 * lose anything custom you added. The pieces this file definitely includes:
 *   ✓ GA G-CELEB90NKX
 *   ✓ GSC verification jsPqwOPMFt1Felwq6xg6-SBxM1w0Sf1zybHX6MXth1M
 *   ✓ 3 LocalBusiness schemas
 *   ✓ og-image references
 *
 * If your current layout.tsx has anything else important (other tracking
 * pixels, additional schemas, custom providers, etc.), preserve those.
 */

import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import ChatWidgetLazy from '../components/ChatWidgetLazy';
import DeferredTracking from '../components/DeferredTracking';
import LeadAttribution from '../components/LeadAttribution';
import MobileActionBar from '../components/MobileActionBar';
import Header from '../components/shared/Header';
import America250Banner from '../components/America250Banner';
import Footer from '../components/shared/Footer';

// Self-hosted via next/font — removes the render-blocking Google Fonts
// stylesheet, applies font-display: swap, and preloads only what we use.
// This is the biggest lever on mobile LCP.
// Fonts live in the repo. next/font/google downloads them on every build, and when Google
// returns a font URL without a file extension the build crashes ("reading '1'"), which
// kept failing Guards and Vercel at random (Dec 22-23 2026). Weight ranges match what
// Google served before, so text keeps its thickness.
const playfair = localFont({
  src: [
    { path: './fonts/playfair-display-latin-wght-normal.woff2', weight: '700 900', style: 'normal' },
    { path: './fonts/playfair-display-latin-wght-italic.woff2', weight: '700 900', style: 'italic' },
  ],
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
  variable: '--font-playfair',
});

const dmSans = localFont({
  src: './fonts/dm-sans-latin-wght-normal.woff2',
  weight: '300 700',
  display: 'swap',
  variable: '--font-dm-sans',
});
import {
  ENVIROCARE_ORGANIZATION_SCHEMA,
  WEBSITE_SCHEMA,
  SPEAKABLE_HOMEPAGE,
} from '../lib/seo/organization-schema';
import './globals.css';
import './seasonal-base.css';
import { seasonMode, seasonScript } from '../lib/season';
import { SEASONAL_CSS_VERSION } from '../lib/seasonal-css-version';

// Mobile viewport — without this, phones render the desktop layout zoomed out,
// causing element overlap, a cropped logo, and buttons running off-screen.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://www.envirocarellc.com'),
  title: {
    default: 'EnviroCare Pest Services — Family-Owned Alabama Pest Control',
    template: '%s',
  },
  description:
    // 160 chars (JS length). Was 293 — Google truncates around 160, so the office list
    // and the coverage disclaimer never rendered. The 2026-12-04 site audit measured
    // the previous text at 163, not the 155 this comment claimed; "four" → "4" trims
    // it without dropping a service. The $1M figure is deliberately NOT here:
    // data/compliance.ts requires it be qualified wherever it appears, and the
    // qualifier does not fit a snippet. It stays on the pages that can carry it.
    'Family-owned Alabama pest control from 4 offices. Bi-monthly pest service, Sentricon® termite protection, mosquito and tick yard treatment. Call (205) 940-6360.',
  // meta keywords removed 2026-07-24 — Google has ignored the tag since 2009;
  // it only signals "template site" to anything parsing the markup.
  authors: [{ name: 'EnviroCare, LLC' }],
  creator: 'EnviroCare, LLC',
  publisher: 'EnviroCare, LLC',
  formatDetection: { telephone: false, address: true, email: true },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    // NOTE: no hard-coded `url` here — a root-level og:url is inherited by every
    // page that doesn't set its own, so og:url pointed at the homepage while each
    // page's canonical pointed at itself (Ahrefs: "OG URL not matching canonical").
    siteName: 'EnviroCare',
    title: 'EnviroCare Pest Services — Family-Owned Alabama Pest Control',
    description:
      'Bi-monthly pest control, Sentricon® termite protection, mosquito and tick yard service. Four Alabama offices, family-owned, fourth generation.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'EnviroCare Pest Services — Family-Owned Alabama Pest Control',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'EnviroCare Pest Services — Alabama Pest Control',
    description:
      'Family-owned bi-monthly pest control, Sentricon® termite protection, mosquito and tick yard service. Four Alabama offices.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    // Google Search Console verification from May 15 setup
    google: 'jsPqwOPMFt1Felwq6xg6-SBxM1w0Sf1zybHX6MXth1M',
    other: {
      // Business profile verification (ChatGPT), added 2026-12-15.
      // Renders <meta name="business-profile-verification" content="...">
      'business-profile-verification': '53iTJByHFzDAx3RgRU1WhhegCqDtP-cRINy35zxieqk',
    },
  },
};

// ─── 4 LocalBusiness JSON-LD schemas (one per office)
//
// ⚠ FIXED 2026-08-09 — ENTITY COLLISION. This block previously held ONE node named
// BIRMINGHAM_SCHEMA that carried '@id': '.../#birmingham' with the ALABASTER NAP
// (2025 Butler Rd, +1-205-940-6360, Alabaster's GBP cid) while pointing url at
// /birmingham. lib/schema.tsx:91 used the SAME '#birmingham' @id with the real
// Birmingham NAP (2025 Butler Rd, +1-205-940-6360). Google merges nodes by @id,
// so every page emitted one business with two addresses and two phone numbers.
// Live /birmingham showed both: 940-6360 in 6 places, 991-2882 in 10.
//
// Cause is the documented naming trap: OfficeId 'birmingham' in data/offices.ts IS
// the Alabaster office (named for the metro it served). When the real city office
// opened 2026-08-05 this node was never split. Territory split below matches
// data/cities.ts exactly.
// areaServed as Alabama-qualified places, not bare names (patch 0023). Bare
// "Madison", "Decatur", "Athens", "Auburn" or "Hoover" are ambiguous to search
// engines and AI answer engines — Madison WI, Athens GA, Decatur IL, Auburn WA
// — and the out-of-state "leads" in Oct–Nov 2026 are what that ambiguity costs.
// Same shape lib/seo/organization-schema.ts already uses.
const AL_STATE = { '@type': 'State', name: 'Alabama' } as const;
// Neighborhoods and communities that are not incorporated cities are a Place.
const NOT_A_CITY = new Set(['Greystone','Mt Laurel','Inverness','Brook Highland','Meadow Brook','Eagle Point','Highland Lakes','Chelsea Park','Crestline','English Village','Cherokee Bend','Cahaba Heights','Mountain Brook Village','Liberty Park','Hampton Cove','Lake Martin']);
const inAlabama = (names: string[]) =>
  names.map((name) => ({ '@type': NOT_A_CITY.has(name) ? 'Place' : 'City', name: `${name}, Alabama`, containedInPlace: AL_STATE }));

const ALABASTER_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  // schema.org has no pest-control type; 'PestControlService' failed strict
  // validation on all 184 pages (Ahrefs Site Audit, 2026-10-07). additionalType
  // carries the category without inventing a type.
  additionalType: 'https://en.wikipedia.org/wiki/Pest_control',
  '@id': 'https://www.envirocarellc.com/#alabaster',
  name: 'EnviroCare — Alabaster',
  image: 'https://www.envirocarellc.com/og-image.png',
  description:
    'Family-owned Alabaster and Shelby County pest control and termite service. Sentricon® termite protection, bi-monthly perimeter service, mosquito and tick yard treatment.',
  url: 'https://www.envirocarellc.com/alabaster',
  telephone: '+1-205-940-6360',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '2025 Butler Rd',
    addressLocality: 'Alabaster',
    addressRegion: 'AL',
    postalCode: '35007',
    addressCountry: 'US',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 33.2106, longitude: -86.8164 },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '08:00', closes: '17:00' },
  ],
  // Shelby County markets route to the Alabaster office.
  areaServed: inAlabama(['Alabaster','Pelham','Helena','Calera','Chelsea','Greystone','Mt Laurel','Inverness','Brook Highland','Meadow Brook','Eagle Point','Highland Lakes','Chelsea Park']),
  sameAs: ['https://www.envirocarellc.com','https://www.google.com/maps?cid=7378341068021381374'],
  parentOrganization: {
    '@id': 'https://www.envirocarellc.com/#organization',
  },
};

const BIRMINGHAM_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  additionalType: 'https://en.wikipedia.org/wiki/Pest_control',
  '@id': 'https://www.envirocarellc.com/#birmingham',
  // Per-location name: the Birmingham door sign reads "EnviroCare Pest Services".
  name: 'EnviroCare Pest Services',
  image: 'https://www.envirocarellc.com/og-image.png',
  description:
    'Family-owned Birmingham pest control and termite service. Sentricon® termite protection, bi-monthly perimeter service, mosquito and tick yard treatment across the Birmingham metro.',
  url: 'https://www.envirocarellc.com/birmingham',
  telephone: '+1-205-991-2882',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '2120 16th Ave S, Ste 302',
    addressLocality: 'Birmingham',
    addressRegion: 'AL',
    postalCode: '35205',
    addressCountry: 'US',
  },
  // GBP verified 2026-09-05 (place_id ChIJjXGa0ZsbiYgR1mB0oEKnqUo). geo from Places.
  geo: { '@type': 'GeoCoordinates', latitude: 33.4968567, longitude: -86.7916696 },
  // ONE sameAs. This object used to declare `sameAs` twice — here with the GBP
  // link, and again 16 lines below with just the website. A duplicate key in an
  // object literal is not an error at runtime, the LAST one simply wins, so the
  // verified Google Business Profile link was silently discarded and the shipped
  // JSON-LD read `"sameAs":["https://www.envirocarellc.com"]` — the one office
  // whose GBP association matters most had no GBP link in its schema. The other
  // three offices (Alabaster, Lake Martin, Huntsville) each carry site + GBP in
  // a single array; Birmingham now matches them. tsc flagged this as TS1117, but
  // next.config.ts sets ignoreBuildErrors, so the build never surfaced it.
  sameAs: [
    'https://www.envirocarellc.com',
    'https://www.google.com/maps/place/?q=place_id:ChIJjXGa0ZsbiYgR1mB0oEKnqUo',
  ],
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '08:00', closes: '17:00' },
  ],
  // Jefferson and St. Clair County markets route to the Birmingham office.
  areaServed: inAlabama(['Birmingham','Homewood','Mountain Brook','Vestavia Hills','Hoover','Trussville','Irondale','Leeds','Moody','Fultondale','Gardendale','Bessemer','McCalla','Crestline','English Village','Cherokee Bend','Cahaba Heights','Mountain Brook Village','Liberty Park']),
  parentOrganization: {
    '@id': 'https://www.envirocarellc.com/#organization',
  },
};

const LAKE_MARTIN_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  additionalType: 'https://en.wikipedia.org/wiki/Pest_control',
  '@id': 'https://www.envirocarellc.com/#lake-martin',
  name: 'EnviroCare — Alex City / Lake Martin',
  image: 'https://www.envirocarellc.com/og-image.png',
  description:
    'EnviroCare\'s Alexander City / Lake Martin office. The Wedgworth family\'s Alabama pest-control history began in Alexander City in 1958. Family-owned pest control, Sentricon® termite protection, mosquito and tick service for Lake Martin and East Alabama.',
  url: 'https://www.envirocarellc.com/lake-martin',
  telephone: '+1-256-234-6162',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '1785 Tallapoosa St',
    addressLocality: 'Alexander City',
    addressRegion: 'AL',
    postalCode: '35010',
    addressCountry: 'US',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 32.9539, longitude: -85.9536 },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '08:00', closes: '17:00' },
  ],
  areaServed: inAlabama(['Lake Martin','Alexander City','Dadeville','Eclectic','Auburn','Opelika']),
  sameAs: ['https://www.envirocarellc.com','https://www.google.com/maps?cid=12101127141767078247'],
  parentOrganization: {
    '@id': 'https://www.envirocarellc.com/#organization',
  },
};

const HUNTSVILLE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  additionalType: 'https://en.wikipedia.org/wiki/Pest_control',
  '@id': 'https://www.envirocarellc.com/#huntsville',
  name: 'EnviroCare — Huntsville',
  image: 'https://www.envirocarellc.com/og-image.png',
  description:
    // The qualifier is stated HERE rather than relying on the site-wide meta
    // description to carry it. data/compliance.ts scopes the $1M rule per FILE,
    // so this schema passed only because an unrelated string 180 lines above
    // happened to contain the clause — shortening that string turned this line
    // into a blocking hit. Schema is live copy (AGENTS.md §6); it states its own
    // terms. The other three office schemas do not cite the figure at all.
    'Family-owned Huntsville pest control and termite service. Sentricon® baiting with up to $1,000,000 in EnviroCare damage repair coverage on qualifying homes, subject to inspection and approval and subject to the terms of the agreement. Bi-monthly perimeter service, mosquito and tick yard treatment across North Alabama.',
  url: 'https://www.envirocarellc.com/huntsville',
  telephone: '+1-256-937-7676',
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '7027 Old Madison Pike, Ste 108',
    addressLocality: 'Huntsville',
    addressRegion: 'AL',
    postalCode: '35806',
    addressCountry: 'US',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 34.7121, longitude: -86.6867 },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '08:00', closes: '17:00' },
  ],
  areaServed: inAlabama(['Huntsville','Madison','Athens','Decatur','Hartselle','Harvest','Hampton Cove']),
  sameAs: ['https://www.envirocarellc.com','https://maps.app.goo.gl/p5fJg2GoAr3Vk3Ua8'],
  parentOrganization: {
    '@id': 'https://www.envirocarellc.com/#organization',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the seasonal script below may add data-season to
    // <html> before React hydrates. It touches only that one attribute.
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`} suppressHydrationWarning>
      <head>
        {/* Seasonal decorations switch (lib/season.ts). Runs before first paint so
            the holiday look appears with no flash and no layout shift; without
            JavaScript the standard site shows. Downloads public/seasonal.css only in season. */}
        <script dangerouslySetInnerHTML={{ __html: seasonScript(seasonMode(process.env.NEXT_PUBLIC_SEASON_THEME), `/seasonal.css?v=${SEASONAL_CSS_VERSION}`) }} />
        {/* Fonts are now self-hosted via next/font (see top of file) —
            no external Google Fonts stylesheet needed. */}

        {/* LocalBusiness structured data — one per office (4 as of 2026-08-05) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(BIRMINGHAM_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ALABASTER_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(LAKE_MARTIN_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(HUNTSVILLE_SCHEMA) }}
        />
        {/* AEO master schemas — Organization (with sameAs for AI entity verification),
            WebSite (publisher reference), and Speakable (voice assistant pickup).
            These are the highest-leverage schemas for ChatGPT / Perplexity / Gemini
            and Google AI Overview visibility. See lib/seo/organization-schema.ts. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ENVIROCARE_ORGANIZATION_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_SCHEMA) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SPEAKABLE_HOMEPAGE) }}
        />
      </head>
      <body>
        {/*
          SITEWIDE HEADER (2026-06-27): the single sticky <Header /> renders once
          here so every route — homepage, deep city/service pages, /pricing — gets
          the same nav. Individual pages must NOT render their own <Header /> or it
          will double up. (Footer stays per-page.)
        */}
        <America250Banner />
        <Header />
        {children}
        <Footer />
        {/*
          SITEWIDE MOBILE ACTION BAR (2026-09-22): Call / Pay Bill / Quote, mounted
          here for the same reason <Header /> is — it has to reach city, service and
          blog pages, not just the homepage. Replaces StickyCallButton, which was
          mounted inside Homepage.tsx and so never appeared anywhere else.
        */}
        <MobileActionBar />
        <ChatWidgetLazy />

        {/* GA4 + Meta Pixel — deferred until first user interaction or 5 s idle.
            Saves ~345 KiB from the LCP window; see components/DeferredTracking.tsx. */}
        <DeferredTracking metaEnabled={process.env.VERCEL_ENV === 'production'} />
        {/* Landing-page attribution for web leads (2026-11-27). No cookies, no
            personal data; see lib/leads/attribution.ts. */}
        <LeadAttribution />
      </body>
    </html>
  );
}
