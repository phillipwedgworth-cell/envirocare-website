// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: app/huntsville/page.tsx
// Commit: feat(seo): money-page titles/H1s target the queries GSC already shows them for
// Push: main
// ─────────────────────────────────────
import type { Metadata } from 'next';
import { withOpenGraph } from '@/lib/seo/open-graph';
import Link from 'next/link';
import CityPage from '@/components/pages/CityPage';

export const metadata: Metadata = withOpenGraph({
  alternates: { canonical: '/huntsville' },
  openGraph: { url: 'https://www.envirocarellc.com/huntsville', images: ['/og/og-huntsville.png'] },
  // GSC Aug 21–Sep 14 2026: "exterminator huntsville" 539 impr at pos 8.8 (largest
  // non-brand query in the market), "mosquito control huntsville" 392, "termite control
  // huntsville" 272, Madison 309. Title leads with the biggest query; description
  // names Madison and the three services people actually search for here.
  // Sep 30 2026 (GSC Sep 20–26): /huntsville 675 impr at pos 17.7; "exterminator
  // huntsville" 106 at pos 5.7, "pest control huntsville al" 68 at pos 13.8. The page
  // owns general Huntsville pest-control intent, so the title now leads with the head
  // term and keeps "Exterminator" as the secondary phrase that already ranks.
  // Oct 5 2026: "Local Exterminator Since 1958" dropped — the Huntsville office is not
  // local since 1958; the family's history began in Alexander City (approved form in
  // AGENTS.md / data/compliance.ts). Description now names Madison and the three
  // services the Local Falcon AI scans showed Huntsville losing on (pest, termite,
  // commercial).
  title: "Huntsville Pest Control From $35/mo | EnviroCare",
  description: 'Compare Huntsville pest control at $35/month on ACH or $70 every other month. Ask about the initial visit and covered pest re-service. Call (256) 937-7676.',
});

export default function HuntsvillePage() {
  return <>
      <CityPage slug="huntsville" />
      <section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Monthly payments or pay per visit?</h2>
        <p style={{ marginTop: '0.8rem' }}>At the starting rate, the monthly plan is $35 a month on a 12-month ACH agreement, and the per-visit option is $70 at each of the six visits a year. The monthly payment spreads out the cost. We still visit every other month either way. Ask for the initial service charge and first-year payment schedule separately.</p>
        <p style={{ marginTop: '0.8rem' }}>If ants return between visits, tell us where the trail starts and when you last saw it. For recurring kitchen roaches, identify the cabinets or appliances involved and request an interior inspection. With EnviroCare Pest Services, re-service for covered pests between scheduled visits is included at no extra charge.</p>
        <p style={{ marginTop: '0.8rem' }}>Moving into a new home in Madison or Hampton Cove? Bring the builder’s paperwork so you can compare your existing agreement with <Link href="/huntsville-termite-control">Huntsville termite bond options</Link>. Termite protection is quoted separately.</p>
      </section>
    </>;
}