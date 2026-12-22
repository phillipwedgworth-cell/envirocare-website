import SentriconService from '../../../components/pages/SentriconService';

export const metadata = {
  title: "Sentricon® Termite Baiting in Alabama | Free Inspection",
  description: "Sentricon® Always Active™ termite baiting in Alabama: usually no drilling, priced after a free termite inspection, with repair agreements available.",
  alternates: { canonical: './' },
  openGraph: { url: 'https://www.envirocarellc.com/services/sentricon',
    title: "Sentricon® Termite Baiting in Alabama | Free Inspection",
    description: "Sentricon® Always Active™ termite baiting in Alabama: usually no drilling, priced after a free termite inspection, with repair agreements available.",
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Sentricon® Termite Baiting in Alabama | Free Inspection",
    description: "Sentricon® Always Active™ termite baiting in Alabama: usually no drilling, priced after a free termite inspection, with repair agreements available.",
    images: ['/og-image.png'],
  },
};

export default function Page() {
  return <>
      <SentriconService />
      <section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Comparing Sentricon® and liquid treatment for a slab home</h2>
        <p style={{ marginTop: '0.8rem' }}>For a Birmingham or Huntsville home with an attached patio, ask the inspector to sketch where bait stations would go and where a liquid treatment would require access through concrete. Compare the proposed work around the garage, porch and utility entries.</p>
        <p style={{ marginTop: '0.8rem' }}>Ask for installation, monitoring and annual renewal charges on separate lines. Confirm who checks the stations, how visits are documented and who replaces a station disturbed by landscaping. Compare any repair agreement separately from the treatment method.</p>
      </section>
    </>;
}
