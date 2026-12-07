// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/sitemap.ts
// Commit: fix(sitemap): STATIC_LASTMOD to 2026-09-25
// Push: main
// ─────────────────────────────────────
/**
 * app/sitemap.ts — EnviroCare site sitemap
 * Rebuilt 2026-06-10 (speed/SEO audit): the old map listed redirect SOURCES
 * (/pricing, /why-envirocare, /contact, real-estate-wdo) instead of canonical
 * pages, omitted sentricon + builder-pre-treat, and had zero blog URLs. Blog
 * slugs now come straight from data/blog-posts.ts.
 *
 * CORRECTED 2026-07-25: the 2026-06-10 note also listed /services and /realtor
 * as redirect sources. They are NOT — next.config.ts un-shadowed both on the
 * same day and they have been real 200-status pages since. They are now in the
 * map, along with /special-offers, /privacy and /terms. See the ADDED block below.
 */

import type { MetadataRoute } from 'next';
import { getPublishedPosts } from '@/data/blog-posts';
import { getAllPests } from '@/data/pest-library';
import ROUTE_LASTMOD from '@/data/route-lastmod.json';

// Update this when you flip DNS from envirocarellc.com (flipped)
const BASE_URL = 'https://www.envirocarellc.com';

// Cities served (from data/cities.ts)
const CITY_SLUGS = [
  'birmingham', 'hoover', 'vestavia-hills', 'mountain-brook', 'homewood',
  'alabaster', 'chelsea', 'pelham', 'helena', 'calera',
  'trussville', 'greystone', 'mt-laurel',
  'lake-martin', 'alexander-city', 'dadeville', 'eclectic',
  'willow-point', 'the-ridge', 'stillwaters', 'the-heritage',
  'auburn', 'opelika',
  'huntsville', 'athens', 'decatur', 'hartselle',
  'harvest', 'hampton-cove',
  // Premium-tier neighborhood pages (Jun 2026)
  'liberty-park', 'highland-lakes', 'indian-springs',
  'eagle-point', 'brook-highland', 'meadow-brook',
  // 280-corridor & affluent gaps (Jul 20, 2026)
  'inverness', 'cahaba-heights', 'ballantrae', 'ross-bridge', 'chelsea-park',
  // Mountain Brook sub-areas (Jul 2026)
  'crestline', 'english-village', 'mountain-brook-village', 'cherokee-bend',
  // New market pages (Jun 25, 2026) — competitor/radius expansion
  'bessemer', 'mccalla', 'gardendale', 'meridianville', 'sylacauga',
  'irondale', 'leeds', 'moody', 'fultondale',
  // Birmingham-metro cluster pages (Jul 11, 2026 metro rebuild)
  'over-the-mountain', 'south-birmingham', 'east-birmingham', 'north-birmingham',
  'north-alabama', 'lake-martin-area',
  // Madison moved out of SERVICE_AREA_SLUGS 2026-08-17 -- it is a city page now.
  'madison',
];

// Cities that live under /service-areas/* (deep pages with self-canonicals).
// /service-areas/madison 301s to /madison as of 2026-08-17 (reversed).
const SERVICE_AREA_SLUGS = ['redstone-arsenal'];

// City×service combo pages (top-level routes)
const COMBO_SLUGS = [
  'birmingham-mosquito-control',
  'huntsville-mosquito-control',
  'birmingham-termite-control',
  'huntsville-termite-control',
  'birmingham-exterminator',
  'huntsville-exterminator',
  // Track A wave 1 (2026-07-24) — Madison + Decatur, chosen from the 16-month
  // GSC export (natural demand curves, winnable positions). Verify indexation
  // in GSC before shipping wave 2.
  'madison-pest-control',
  'madison-termite-control',
  'madison-mosquito-control',
  'madison-exterminator',
  'madison-commercial-pest-control',
  // 2026-10-27 — data center / critical-facility landing page (commercial vertical).
  'data-center-pest-control',
  'decatur-mosquito-control',
  'decatur-exterminator',
  'decatur-termite-control',
  // 2026-09-25 — gap from the NeuronWriter Optimize audit (query c97f28b04ed3004b).
  'vestavia-hills-mosquito-control',
  // 2026-11-26 — BrightLocal AI Insights (Alabaster): Vestavia Hills termite + exterminator.
  'vestavia-hills-termite-control',
  'vestavia-hills-exterminator',
];

// Service pages that exist as REAL routes (no redirect sources here).
// Removed 2026-06-29 (SEO audit): mosquito-control→mosquito, real-estate-wdo→
// wdo-letters, and crawlspace→termite-control all 308-redirect (see next.config.ts),
// so the sitemap now lists only the final destination URLs.
const SERVICE_SLUGS = [
  'pest-control',
  'interior-pest-control',
  'termite-control',
  'sentricon',
  'mosquito',
  'tick-control',
  'fire-ant',
  'flea',
  // 'builder' + 'builder-pre-treat' removed 2026-07-24 — both 301 to /builders (canonical)
  'wdo-letters',
  'commercial',
];

/**
 * lastmod policy (2026-08-11)
 * --------------------------------------------------------------------------
 * This file used `new Date()` for every entry, so all 156 URLs carried an
 * IDENTICAL lastmod that also changed on every single build. Google discards a
 * lastmod that behaves like that — it is indistinguishable from a build stamp,
 * which is exactly what it was. The signal was worth nothing.
 *
 * Two changes:
 *   1. Blog posts now emit their OWN date (`updatedAt ?? publishedAt`), which is
 *      real per-URL data already sitting in data/blog-posts.ts.
 *   2. Everything without a per-item date uses STATIC_LASTMOD — a hand-maintained
 *      constant, NOT a build stamp. Bump it when the static pages actually change.
 *      A date that stops moving on rebuilds is believable; one that moves nightly
 *      is not.
 *
 * When pest-library entries gain a date field, give them the same treatment as
 * the blog rather than folding them back into the constant.
 *
 * `npm run test:lastmod` fails the suite if this constant falls behind the
 * newest commit touching app/ or components/. Set it to the date you are
 * committing on, not the date of the previous change — the bump commit itself
 * touches app/, so an older date is stale the moment it lands.
 *
 * SUPERSEDED FOR MOST URLS 2026-12-06
 * --------------------------------------------------------------------------
 * The 2026-08-11 policy fixed the build-stamp problem but left a smaller one:
 * ONE constant for ~100 URLs. Every city, service, combo and pest-library page
 * carried the same lastmod and all of them moved together on every bump, so
 * editing /birmingham restamped /huntsville, /hoover and 60 other city pages
 * that had not changed. Google reads a lastmod that moves in lockstep across
 * unrelated URLs the way it reads a build stamp.
 *
 * data/route-lastmod.json now carries a real per-route date, generated by
 * scripts/gen-route-lastmod.mjs from the git author-date of each route's own
 * files PLUS the shared modules it imports (so a change to data/services.ts
 * moves every route that reads it, and nothing else). That file is COMMITTED,
 * not built: Vercel builds from a shallow clone with no usable git history, so
 * generating it at build time would collapse every date to the build date —
 * the original bug. See the header of that script.
 *
 * STATIC_LASTMOD stays as the per-route FALLBACK. A route missing from the map
 * degrades to the old shared constant rather than to a wrong date or none.
 */

const STATIC_LASTMOD = new Date('2026-12-06T00:00:00.000Z');

const ROUTE_DATES: Record<string, string> = ROUTE_LASTMOD.routes;

/**
 * lastmod for one route path ('/birmingham', '/services/sentricon').
 * Dynamic routes are keyed by their pattern, e.g. '/pest-library/[pest]'.
 */
function lastmodFor(route: string, pattern?: string): Date {
  const d = ROUTE_DATES[route] ?? (pattern ? ROUTE_DATES[pattern] : undefined);
  return d ? new Date(`${d}T00:00:00.000Z`) : STATIC_LASTMOD;
}

export default function sitemap(): MetadataRoute.Sitemap {

  // Main pages — canonical URLs only
  const mainPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: lastmodFor('/'), changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/quote`, lastModified: lastmodFor('/quote'), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/pricing`, lastModified: lastmodFor('/pricing'), changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/about-us`, lastModified: lastmodFor('/about-us'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/service-areas`, lastModified: lastmodFor('/service-areas'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/builders`, lastModified: lastmodFor('/builders'), changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE_URL}/faq`, lastModified: lastmodFor('/faq'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/faq/mosquito`, lastModified: lastmodFor('/faq/mosquito'), changeFrequency: 'monthly', priority: 0.65 },
    { url: `${BASE_URL}/faq/termite-warranty`, lastModified: lastmodFor('/faq/termite-warranty'), changeFrequency: 'monthly', priority: 0.65 },
    { url: `${BASE_URL}/contact-us`, lastModified: lastmodFor('/contact-us'), changeFrequency: 'yearly', priority: 0.6 },
    { url: `${BASE_URL}/reviews`, lastModified: lastmodFor('/reviews'), changeFrequency: 'weekly', priority: 0.6 },
    { url: `${BASE_URL}/find-office`, lastModified: lastmodFor('/find-office'), changeFrequency: 'yearly', priority: 0.6 },
    { url: `${BASE_URL}/blog`, lastModified: lastmodFor('/blog'), changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE_URL}/family-owned-vs-national-chains`, lastModified: lastmodFor('/family-owned-vs-national-chains'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/best-pest-control-birmingham`, lastModified: lastmodFor('/best-pest-control-birmingham'), changeFrequency: 'monthly', priority: 0.7 },
    // B2B WDO page for agents/closing attorneys (campaign-plan Track E4) — the
    // homeowner-facing page remains /services/wdo-letters.
    { url: `${BASE_URL}/wdo-inspection-letters-alabama`, lastModified: lastmodFor('/wdo-inspection-letters-alabama'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/wdo-letter-checklist-alabama`, lastModified: lastmodFor('/wdo-letter-checklist-alabama'), changeFrequency: 'yearly', priority: 0.7 },
    // Termite hub (2026-11-27): links every termite, Sentricon and WDO page.
    { url: `${BASE_URL}/termite-protection-alabama`, lastModified: lastmodFor('/termite-protection-alabama'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/what-pest-problem`, lastModified: lastmodFor('/what-pest-problem'), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/pest-calendar`, lastModified: lastmodFor('/pest-calendar'), changeFrequency: 'monthly', priority: 0.7 },
    // ADDED 2026-07-25 (live-site audit): these five were linked in the global
    // nav/footer and returned 200, but were absent from the sitemap. The header
    // comment above lists /services and /realtor as "redirect SOURCES" — that was
    // true when this file was rebuilt on 2026-06-10, but next.config.ts un-shadowed
    // both the SAME DAY (see the "UN-SHADOWED per SHADOWED-PAGES-RECOMMENDATION.md"
    // block, ~line 178). They are real pages and have been for six weeks.
    { url: `${BASE_URL}/services`, lastModified: lastmodFor('/services'), changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/realtor`, lastModified: lastmodFor('/realtor'), changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE_URL}/special-offers`, lastModified: lastmodFor('/special-offers'), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/privacy`, lastModified: lastmodFor('/privacy'), changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/terms`, lastModified: lastmodFor('/terms'), changeFrequency: 'yearly', priority: 0.3 },
    // RESOLVED 2026-08-05: /request-quote is gone. It and /quote were two
    // 200-status pages with near-identical titles, both self-canonical, both
    // posting to /api/quote — cannibalization, not two products. /quote survives
    // (already the sitemap entry, line ~96) and /request-quote now 308s to it via
    // next.config.ts. All 13 internal links were repointed at /quote in the same
    // commit so nothing hops through the redirect.
    //
    // STILL OPEN — which FORM /quote renders. The deleted page used
    // RequestQuoteForm (name, phone, email, address, zip, plan, service, message);
    // /quote uses ScheduleRequest (name, email, tel). Richer data vs. lower
    // friction. Both post to the same endpoint, so swapping is a one-line change
    // in app/quote/page.tsx with no URL churn. Phillip's call.
  ];

  const servicePages: MetadataRoute.Sitemap = SERVICE_SLUGS.map((slug) => ({
    url: `${BASE_URL}/services/${slug}`,
    lastModified: lastmodFor(`/services/${slug}`),
    changeFrequency: 'monthly' as const,
    priority: 0.85,
  }));

  const cityPages: MetadataRoute.Sitemap = CITY_SLUGS.map((slug) => ({
    url: `${BASE_URL}/${slug}`,
    lastModified: lastmodFor(`/${slug}`),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const serviceAreaPages: MetadataRoute.Sitemap = SERVICE_AREA_SLUGS.map((slug) => ({
    url: `${BASE_URL}/service-areas/${slug}`,
    lastModified: lastmodFor(`/service-areas/${slug}`),
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const comboPages: MetadataRoute.Sitemap = COMBO_SLUGS.map((slug) => ({
    url: `${BASE_URL}/${slug}`,
    lastModified: lastmodFor(`/${slug}`),
    changeFrequency: 'monthly' as const,
    priority: 0.85,
  }));

  // Published posts ONLY. BLOG_POSTS includes future-dated drafts, and listing
  // one here hands Google a URL that /blog/[slug] now 404s — a self-inflicted
  // soft-404 in the sitemap. Verified 2026-09-07: fifteen posts were dated ahead
  // of today, the furthest a month out.
  const blogPages: MetadataRoute.Sitemap = getPublishedPosts().map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    // Real per-post date — see the lastmod policy note above.
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  const pestLibraryPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/pest-library`, lastModified: lastmodFor('/pest-library'), changeFrequency: 'monthly' as const, priority: 0.7 },
    ...getAllPests().map((p) => ({
      url: `${BASE_URL}/pest-library/${p.slug}`,
      // Pest entries carry no per-item date, so every pest URL takes the date of
      // the dynamic route that renders them: app/pest-library/[pest]/page.tsx and
      // data/pest-library.ts. Give them their own dates here when the data does.
      lastModified: lastmodFor(`/pest-library/${p.slug}`, '/pest-library/[pest]'),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];

  return [...mainPages, ...servicePages, ...comboPages, ...cityPages, ...serviceAreaPages, ...pestLibraryPages, ...blogPages];
}
