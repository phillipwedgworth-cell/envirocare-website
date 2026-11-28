import type { Metadata } from 'next';
import { withOpenGraph } from '@/lib/seo/open-graph';
import CityPage from '@/components/pages/CityPage';

export const metadata: Metadata = withOpenGraph({
  alternates: { canonical: '/auburn' },
  openGraph: { url: 'https://www.envirocarellc.com/auburn', images: ['/og/og-auburn.png'] },
  title: 'Pest Control Auburn AL | Termite & Pest Service | EnviroCare',
  description: 'Auburn pest control — bi-monthly service and Sentricon termite protection with a free termite inspection. Serving Auburn and Opelika. Call (334) 332-3321.',
});

export default function AuburnPage() {
  return <CityPage slug="auburn" />;
}
