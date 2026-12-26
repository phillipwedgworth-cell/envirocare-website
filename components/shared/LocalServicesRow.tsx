// One short row of the city × service pages for ONE city, e.g.
// "In Madison: Pest Control · Termite Control · Mosquito Control · Commercial …".
//
// 2026-12-26: replaces the full list of every city × service page that used to
// repeat in the menu, the homepage and the footer. Visitors now see only their
// own city's links; /service-areas stays the one complete list. Links come from
// data/local-service-links.ts, so a new combo page only needs adding there.
import Link from 'next/link';
import { LOCAL_SERVICE_GROUPS } from '@/data/local-service-links';

export default function LocalServicesRow({ city }: { city: string }) {
  const group = LOCAL_SERVICE_GROUPS.find((g) => g.city === city);
  if (!group) return null;
  const suffix = ` in ${city}, AL`;
  return (
    <section aria-label={`Services in ${city}`} style={{ padding: '1.5rem 1.25rem', background: '#FEFDF8' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '.35rem 1.1rem', alignItems: 'center', justifyContent: 'center', lineHeight: 1.6 }}>
        <strong style={{ color: '#0E1A0F' }}>In {city}:</strong>
        {group.links.filter((l) => !l.skipInCityRow).map(({ label, href }) => (
          <Link key={href} href={href} style={{ color: '#0A7935', fontWeight: 600, padding: '.35rem 0' }}>
            {label.replace(suffix, '')}
          </Link>
        ))}
      </div>
    </section>
  );
}
