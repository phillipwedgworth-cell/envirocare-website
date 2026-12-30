// data/local-service-links.ts — the city × service combo pages, with the
// descriptive anchor text used wherever the site links to them.
//
// Why this exists (2026-11-26): BrightLocal's AI Insights for the Alabaster
// location (run Oct 24 2026) listed these routes as under-linked — reachable
// only from the footer and /service-areas, never from the homepage or the nav.
// 2026-12-26 (Phillip: "i dont like all this"): the full list came out of the
// menu, homepage and footer. components/shared/LocalServicesRow.tsx now shows
// each city its own links from this list, the statewide service pages link them
// through nearYou in data/services.ts, and /service-areas is the complete list.
// A new combo page needs adding here, to COMBO_SLUGS in app/sitemap.ts, to
// /service-areas, and to nearYou.
//
// Anchor format: "{Service} in {City}, AL" — the same wording as the page title.
// Every href must be an existing app/<slug>/page.tsx route.

// skipInCityRow: leave this link out of the city's short row. Used where the row
// would show "Pest Control" and "Exterminator" side by side as the same choice.
// The page must still have a body link elsewhere (here: /madison-pest-control and
// /service-areas).
export type LocalServiceLink = { label: string; href: string; skipInCityRow?: boolean };
export type LocalServiceGroup = { city: string; links: LocalServiceLink[] };

export const LOCAL_SERVICE_GROUPS: LocalServiceGroup[] = [
  {
    city: 'Birmingham',
    links: [
      { label: 'Termite Control in Birmingham, AL', href: '/birmingham-termite-control' },
      { label: 'Mosquito Control in Birmingham, AL', href: '/birmingham-mosquito-control' },
      { label: 'Exterminator in Birmingham, AL', href: '/birmingham-exterminator' },
    ],
  },
  {
    city: 'Vestavia Hills',
    links: [
      { label: 'Termite Control in Vestavia Hills, AL', href: '/vestavia-hills-termite-control' },
      { label: 'Mosquito Control in Vestavia Hills, AL', href: '/vestavia-hills-mosquito-control' },
      { label: 'Exterminator in Vestavia Hills, AL', href: '/vestavia-hills-exterminator' },
    ],
  },
  {
    city: 'Huntsville',
    links: [
      { label: 'Termite Control in Huntsville, AL', href: '/huntsville-termite-control' },
      { label: 'Mosquito Control in Huntsville, AL', href: '/huntsville-mosquito-control' },
      { label: 'Exterminator in Huntsville, AL', href: '/huntsville-exterminator' },
      { label: 'Data Center Pest Control in Alabama', href: '/data-center-pest-control' },
    ],
  },
  {
    city: 'Madison',
    links: [
      { label: 'Pest Control in Madison, AL', href: '/madison-pest-control' },
      { label: 'Termite Control in Madison, AL', href: '/madison-termite-control' },
      { label: 'Mosquito Control in Madison, AL', href: '/madison-mosquito-control' },
      { label: 'Exterminator in Madison, AL', href: '/madison-exterminator', skipInCityRow: true },
      { label: 'Commercial Pest Control in Madison, AL', href: '/madison-commercial-pest-control' },
    ],
  },
  {
    city: 'Decatur',
    links: [
      { label: 'Termite Control in Decatur, AL', href: '/decatur-termite-control' },
      { label: 'Mosquito Control in Decatur, AL', href: '/decatur-mosquito-control' },
      { label: 'Exterminator in Decatur, AL', href: '/decatur-exterminator' },
    ],
  },
];

export const LOCAL_SERVICE_LINKS: LocalServiceLink[] = LOCAL_SERVICE_GROUPS.flatMap((g) => g.links);
