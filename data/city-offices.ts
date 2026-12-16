/**
 * data/city-offices.ts — route (city slug) → which office answers the phone.
 *
 * Repo:   phillipwedgworth-cell/envirocare-website (PUBLIC)
 * Path:   data/city-offices.ts
 * Commit: fix(header): Auburn/Opelika call button dials the direct Auburn line
 * Push:   main
 *
 * WHY THIS FILE EXISTS (and is not just derived from data/cities.ts):
 * The sitewide <Header /> is a CLIENT component. data/cities.ts is ~130KB of
 * per-city copy, FAQs, and pest content — importing it into the client bundle to
 * read one phone number would be a serious regression. This module is tiny and
 * safe to ship to the browser; it only pulls in data/offices.ts (the declared
 * single source of truth for phones).
 *
 * SOURCE OF TRUTH for the mapping below:
 *   1. data/cities.ts  — each city spreads BHM / LKM / HSV (its office)
 *   2. each area page's own body copy — verified every non-Birmingham page renders
 *      exactly one office phone, with zero conflicts (audit 2026-07-12)
 *
 * DEFAULT IS BIRMINGHAM. Anything not listed here falls back to the main
 * (205) 940-6360 line — i.e. the previous sitewide behavior — so an unmapped or
 * new route can never render a wrong number, only the main one.
 *
 * If you add a Huntsville- or Lake-Martin-area page, add its slug here too.
 */
import { OFFICES, SERVICE_CITY_NUMBERS, type OfficeId } from './offices';

/** Huntsville office — (256) 937-7676 */
const HUNTSVILLE_SLUGS = [
  'huntsville',
  'huntsville-exterminator',
  'huntsville-mosquito-control',
  'huntsville-termite-control',
  'madison',
  'madison-pest-control',
  'madison-exterminator',
  'madison-mosquito-control',
  'madison-termite-control',
  'madison-commercial-pest-control',
  'decatur-exterminator',
  'decatur-mosquito-control',
  'decatur-termite-control',
  'redstone-arsenal',
  'athens',
  'decatur',
  'hartselle',
  'harvest',
  'hampton-cove',
  'meridianville',
  'north-alabama',
] as const;

/** Alexander City / Lake Martin office — (256) 234-6162 */
const LAKE_MARTIN_SLUGS = [
  'lake-martin',
  'lake-martin-area',
  'alexander-city',
  'dadeville',
  'eclectic',
  'sylacauga',
  'stillwaters',
  'willow-point',
  'the-ridge',
  'the-heritage',
  // Auburn/Opelika DISPATCH from the Lake Martin office, so they stay mapped here
  // for office/address purposes — but they do NOT show the Lake Martin phone.
  // They have their own local Auburn line; see SERVICE_CITY_SLUGS + phoneForPath.
  'auburn',
  'opelika',
] as const;

/**
 * Service cities that publish their OWN local number instead of their dispatch
 * office's. These are not offices (no staffed address) — the number forwards to
 * the office in SERVICE_CITY_NUMBERS[key].routesTo.
 *
 * Auburn: data/cities.ts markets '(334) 332-3321' as the direct Auburn line in
 * that page's metaTitle, metaDescription and FAQs ("you'll reach us fastest on
 * the direct Auburn line"). The header must dial the number the page advertises,
 * or the sticky call button silently contradicts the page copy — and the paid
 * Auburn presence number gets no attribution. Opelika is the same Lee County
 * market and its page promises that same line.
 */
const SERVICE_CITY_SLUGS: Record<
  string,
  { key: keyof typeof SERVICE_CITY_NUMBERS; label: string }
> = {
  auburn: { key: 'auburn', label: 'Auburn' },
  opelika: { key: 'auburn', label: 'Auburn / Opelika' },
};

export const CITY_OFFICE: Record<string, OfficeId> = Object.fromEntries([
  ...HUNTSVILLE_SLUGS.map((s): [string, OfficeId] => [s, 'huntsville']),
  ...LAKE_MARTIN_SLUGS.map((s): [string, OfficeId] => [s, 'lake-martin']),
  // These nine used to route to 'birmingham-downtown' (2120 16th Ave S,
  // (205) 991-2882) under the Aug-06 Jefferson/Shelby split.
  //
  // RESOLVED 2026-08-24 (Phillip: "940 is the main line"): the whole metro
  // displays the Butler Rd office, so they route to 'birmingham' — which IS
  // the Alabaster office, see the naming note in data/offices.ts. Left as an
  // explicit list rather than deleted, so restoring the split is a one-word
  // change if the 16th Ave office gets its own Google Business Profile.
  //
  // This entry is load-bearing: phoneForPath() reads data/offices.ts by
  // OfficeId, not the page copy, so leaving these on 'birmingham-downtown'
  // would have put 991-2882 in the sitewide header of pages whose body says
  // 940-6360 — the same header-vs-body split this comment used to describe,
  // just pointed the other way.
  // RESTORED 2026-09-05 (Phillip, option B): the 16th Ave office has a verified
  // GBP (place_id ChIJjXGa0ZsbiYgR1mB0oEKnqUo), so Jefferson + St Clair route to
  // 'birmingham-downtown' and Shelby stays on 'birmingham' (= Butler Rd, see the
  // naming note in data/offices.ts). Hoover goes Over-the-Mountain with
  // Homewood / Mountain Brook / Vestavia per Phillip.
  ...(['birmingham', 'hoover', 'vestavia-hills', 'mountain-brook', 'homewood',
       'trussville', 'irondale', 'leeds', 'moody', 'fultondale', 'bessemer', 'mccalla', 'gardendale',
       'crestline', 'english-village', 'cherokee-bend', 'cahaba-heights',
       'mountain-brook-village', 'liberty-park',
       // Added 2026-09-29 (sweep 0008). Each of these renders (205) 991-2882 in its
       // own body copy but was unmapped, so the sitewide header fell back to the
       // 940-6360 default -- header and body disagreeing on the same page.
       'best-pest-control-birmingham', 'birmingham-exterminator',
       'birmingham-mosquito-control', 'birmingham-termite-control',
       'east-birmingham', 'north-birmingham', 'over-the-mountain',
       'vestavia-hills-mosquito-control',
       // Added 2026-11-26 with the pages (Jefferson County, body copy says 991-2882).
       'vestavia-hills-termite-control', 'vestavia-hills-exterminator',
       // Ross Bridge: ruled Birmingham by Phillip 2026-12-16 — Hoover/Jefferson, ZIP 35226.
       // Until then the page fell back to the Alabaster defaults for want of a mapping.
       'ross-bridge'] as const)
      .map((s): [string, OfficeId] => [s, 'birmingham-downtown']),
  ...(['chelsea', 'greystone', 'mt-laurel', 'inverness', 'brook-highland',
       'meadow-brook', 'eagle-point', 'highland-lakes', 'chelsea-park'] as const)
      .map((s): [string, OfficeId] => [s, 'birmingham']),
]);

/**
 * Which office should the header phone show for this pathname?
 * Handles top-level city routes (/huntsville) and nested ones
 * (/service-areas/madison). Everything else → Birmingham.
 */
export function officeForPath(pathname: string): OfficeId {
  const post = blogPostOffice(pathname);
  if (post) return post;
  const slug = slugForPath(pathname);
  if (!slug) return 'birmingham';
  return CITY_OFFICE[slug] ?? 'birmingham';
}

/**
 * Market blog posts whose body tells the reader to call one specific office.
 * Every /blog/* path has the slug "blog", so these fell back to the Alabaster
 * main line: on 2026-10-20 (GPT audit, checked in the live HTML) the header and
 * mobile call bar on the Huntsville guide and cost post dialed (205) 940-6360
 * while the post said to call Huntsville, and the three Lake Martin posts did
 * the same. Statewide posts are deliberately absent and keep the main line.
 */
export const BLOG_POST_OFFICE: Record<string, OfficeId> = {
  'huntsville-pest-control-guide': 'huntsville',
  'pest-control-cost-huntsville': 'huntsville',
  'lake-martin-mosquito-guide': 'lake-martin',
  'lake-martin-home-pest-checklist': 'lake-martin',
  'spiders-on-boat-docks-lake-martin': 'lake-martin',
};
function blogPostOffice(pathname: string): OfficeId | undefined {
  const parts = pathname.split('/').filter(Boolean);
  return parts[0] === 'blog' && parts[1] ? BLOG_POST_OFFICE[parts[1]] : undefined;
}

/** First meaningful path segment, unwrapping /service-areas/<city>. */
function slugForPath(pathname: string): string | null {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  return parts[0] === 'service-areas' && parts[1] ? parts[1] : parts[0];
}

/**
 * True when this pathname maps to a specific office or service-city line
 * (i.e. phoneForPath is NOT falling back to the default). Used by
 * lib/use-office-phone.ts to remember the visitor's office across the
 * neutral quote/pricing/contact pages.
 */
export function hasOwnOffice(pathname: string): boolean {
  if (blogPostOffice(pathname)) return true;
  const slug = slugForPath(pathname);
  if (!slug) return false;
  return Boolean(SERVICE_CITY_SLUGS[slug]) || CITY_OFFICE[slug] !== undefined;
}

/**
 * Which phone should the header call button dial for this pathname?
 *
 * Service cities with their own local number win over their dispatch office
 * (see SERVICE_CITY_SLUGS). Everything else uses its office's number, and
 * anything unmapped falls back to Birmingham — so a new route can never render
 * a wrong number, only the main one.
 */
export function phoneForPath(pathname: string): {
  phone: string;
  phoneHref: string;
  label: string;
} {
  const slug = slugForPath(pathname);
  const serviceCity = slug ? SERVICE_CITY_SLUGS[slug] : undefined;
  if (serviceCity) {
    const num = SERVICE_CITY_NUMBERS[serviceCity.key];
    return { phone: num.phone, phoneHref: num.phoneHref, label: serviceCity.label };
  }
  const office = OFFICES[officeForPath(pathname)];
  return { phone: office.phone, phoneHref: office.phoneHref, label: office.name };
}
