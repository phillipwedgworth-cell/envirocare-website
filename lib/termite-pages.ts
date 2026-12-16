/**
 * lib/termite-pages.ts — which termite page a city or office should link to.
 *
 * WHY (2026-12-09, Dec 9 local/AI visibility audit): the two regional termite
 * pages losing hardest in Local Falcon were also the least linked-to money pages
 * on the site in body copy. Measured on the main build (eb77d51), nav/footer
 * excluded: /huntsville-termite-control and /birmingham-termite-control each had
 * 6 inbound body links, against 33 for /huntsville and 52 for /birmingham. (The
 * sitewide nav and footer do link both from every page; what was missing is the
 * contextual link from the pages about that area.) CityPage linked
 * termite to a local page for only four cities and sent every other city —
 * Athens, Hampton Cove, Mountain Brook, even Vestavia Hills, which HAS its own
 * termite page — to the generic /services/termite-control. DeepCityPage (Hoover,
 * Homewood, Trussville, Vestavia) linked termite nowhere.
 *
 * Rule: a city's own termite page if it has one; otherwise the termite page of
 * the office that serves it (data/city-offices.ts, the same map that sets the
 * phone number); otherwise the generic service page. No new URLs.
 */
import { CITY_OFFICE } from '@/data/city-offices';
import type { OfficeId } from '@/data/offices';

export type TermiteLink = { href: string; label: string };

/** Cities with a termite page of their own (each is a live route under app/). */
const CITY_TERMITE_PAGES: Record<string, TermiteLink> = {
  birmingham: { href: '/birmingham-termite-control', label: 'Birmingham termite control' },
  'vestavia-hills': { href: '/vestavia-hills-termite-control', label: 'Vestavia Hills termite control' },
  huntsville: { href: '/huntsville-termite-control', label: 'Huntsville termite control' },
  madison: { href: '/madison-termite-control', label: 'Madison termite control' },
  decatur: { href: '/decatur-termite-control', label: 'Decatur termite control' },
};

/**
 * One termite destination per office. Alabaster and Lake Martin have no
 * termite-specific route, so they point at their office's main city page,
 * which carries that office's termite content and phone.
 */
export const OFFICE_TERMITE_PAGE: Record<OfficeId, TermiteLink> = {
  'birmingham-downtown': { href: '/birmingham-termite-control', label: 'Birmingham termite control' },
  huntsville: { href: '/huntsville-termite-control', label: 'Huntsville-area termite control' },
  birmingham: { href: '/alabaster', label: 'Alabaster & Shelby County service' }, // 'birmingham' = Alabaster office, see data/offices.ts
  'lake-martin': { href: '/lake-martin', label: 'Lake Martin service' },
};

const GENERIC: TermiteLink = { href: '/services/termite-control', label: 'Termite control' };

/** Termite link for a city slug: own page → serving office's page → generic. */
export function termiteLinkForCity(slug: string): TermiteLink {
  const own = CITY_TERMITE_PAGES[slug];
  if (own) return own;
  const office = CITY_OFFICE[slug];
  // Only the two offices with a dedicated termite route get a regional link from
  // city pages; Shelby and Lake Martin cities keep the generic service page
  // rather than being sent to another city's page.
  if (office === 'huntsville' || office === 'birmingham-downtown') return OFFICE_TERMITE_PAGE[office];
  return GENERIC;
}
