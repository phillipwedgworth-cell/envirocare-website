/**
 * Related guides shown at the foot of each ServicePage (2026-12-13).
 *
 * WHY: a live crawl of all 199 sitemap URLs on 2026-12-13 found 15 of 72 blog
 * posts linked only from the /blog index, and all 12 /pest-library/* entries
 * linked only from /pest-library. Each list below links a service page to the
 * posts and pest-library entries that answer the questions people ask before
 * buying that service, so those pages get an internal link from a relevant page.
 *
 * WHY STATIC LABELS: ServicePage is a client component. Importing data/blog-posts.ts
 * here would ship the whole blog archive in browser JavaScript (see the note at the
 * top of components/BlogPostPage.tsx). Labels are short plain topic names, not post
 * titles; every href is checked against BLOG_POSTS / PESTS by
 * scripts/test-service-guides.mjs, so a renamed or removed post fails the guard.
 *
 * Labels are customer-facing copy: AGENTS.md compliance rules apply to them.
 */

export type GuideLink = { href: string; label: string };

export const SERVICE_GUIDES: Record<string, { posts: GuideLink[]; pests: GuideLink[] }> = {
  'pest-control': {
    posts: [
      { href: '/blog/argentine-ants-alabama-supercolony', label: 'Argentine ants in Alabama' },
      { href: '/blog/sugar-ants-in-house-alabama', label: 'Sugar ants in the house' },
      { href: '/blog/ant-control-alabama', label: 'Ant control in Alabama' },
      { href: '/blog/wolf-spiders-birmingham', label: 'Keeping wolf spiders out' },
      { href: '/blog/black-widow-spiders-alabama', label: 'Black widow spiders in Alabama' },
      { href: '/blog/wasps-yellow-jackets-hornets-alabama', label: 'Wasps, yellow jackets and hornets' },
      { href: '/blog/carpenter-bees-alabama', label: 'Carpenter bees in Alabama' },
      { href: '/blog/centipede-millipede-control-alabama', label: 'Centipedes and millipedes' },
      { href: '/blog/silverfish-control-alabama', label: 'Silverfish control' },
      { href: '/blog/cricket-control-alabama', label: 'Cricket control' },
      { href: '/blog/bug-bombs-foggers-do-they-work', label: 'Do bug bombs work?' },
      { href: '/blog/more-bugs-after-pest-control-treatment', label: 'More bugs after a treatment?' },
      { href: '/blog/best-time-pest-control-alabama', label: 'Best time to start pest control' },
      { href: '/blog/emergency-pest-control-alabama', label: 'What counts as a pest emergency' },
    ],
    pests: [
      { href: '/pest-library/ants', label: 'Ants' },
      { href: '/pest-library/cockroaches', label: 'Cockroaches' },
      { href: '/pest-library/spiders', label: 'Spiders' },
      { href: '/pest-library/silverfish', label: 'Silverfish' },
      { href: '/pest-library/crickets', label: 'Crickets' },
      { href: '/pest-library/centipedes', label: 'Centipedes' },
      { href: '/pest-library/millipedes', label: 'Millipedes' },
      { href: '/pest-library/pill-bugs', label: 'Pill bugs' },
      { href: '/pest-library/sow-bugs', label: 'Sow bugs' },
    ],
  },
  'termite-control': {
    posts: [
      { href: '/blog/termite-season-2026-alabama', label: 'Termite season in Alabama' },
      { href: '/blog/how-to-identify-termites-alabama', label: 'How to identify termites' },
      { href: '/blog/how-long-does-sentricon-take-to-work', label: 'How long Sentricon® takes to work' },
    ],
    pests: [{ href: '/pest-library/termites', label: 'Termites' }],
  },
  mosquito: {
    posts: [
      { href: '/blog/mosquito-season-birmingham-al', label: 'Mosquito season in Birmingham' },
      { href: '/blog/lake-martin-mosquito-guide', label: 'Lake Martin mosquito guide' },
      { href: '/blog/fultondale-mosquito-control', label: 'Mosquito control in Fultondale' },
      { href: '/blog/spiders-on-boat-docks-lake-martin', label: 'Spiders on Lake Martin boat docks' },
    ],
    pests: [{ href: '/pest-library/mosquitoes', label: 'Mosquitoes' }],
  },
  'tick-control': {
    posts: [
      { href: '/blog/prevent-tick-bites-alabama', label: 'Preventing tick bites in Alabama' },
      { href: '/blog/chiggers-alabama-yard', label: 'Chiggers in Alabama yards' },
    ],
    pests: [{ href: '/pest-library/ticks', label: 'Ticks' }],
  },
  flea: {
    posts: [{ href: '/blog/fleas-in-house-no-pets', label: 'Fleas in a house with no pets' }],
    pests: [],
  },
  commercial: {
    posts: [
      { href: '/blog/pest-control-rental-property-landlords-alabama', label: 'Pest control for rental property' },
    ],
    pests: [{ href: '/pest-library/cockroaches', label: 'Cockroaches' }],
  },
};
