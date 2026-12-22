import ServicePage from '@/components/pages/ServicePage';

export const metadata = {
  alternates: { canonical: '/services/termite-control' },
  title: 'Termite Control in Alabama & Sentricon® | EnviroCare',
  description: 'Termite control across Alabama with the Sentricon® bait system, usually no drilling. Free termite inspection; Sentricon® is quoted after the inspection.',
  openGraph: {
    title: 'Termite Control in Alabama & Sentricon® | EnviroCare',
    description: 'Termite control across Alabama with the Sentricon® bait system, usually no drilling. Free termite inspection; Sentricon® is quoted after the inspection.',
    url: 'https://www.envirocarellc.com/services/termite-control',
    images: ['/og-image.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Termite Control in Alabama & Sentricon® | EnviroCare',
    description: 'Termite control across Alabama with the Sentricon® bait system, usually no drilling. Free termite inspection; Sentricon® is quoted after the inspection.',
    images: ['/og-image.png'],
  },
};

export default function TermiteControlPage() {
  return <>
      <ServicePage slug="termite-control" />
      <section style={{ maxWidth: 920, margin: '2rem auto', padding: '0 1.5rem', lineHeight: 1.65 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Booking a termite inspection in Birmingham</h2>
        <p style={{ marginTop: '0.8rem' }}>If you find mud tubes along a garage wall, photograph them and leave them in place. Tell the inspector about past leaks, additions and any prior subterranean termite treatment. Have the previous bond handy if you have one.</p>
        <p style={{ marginTop: '0.8rem' }}>Ask for written findings that distinguish visible evidence from areas the inspector could not reach. Compare the treatment quote with the yearly renewal charge. If you are buying or selling, specify whether the closing agent needs a separate wood infestation report.</p>
      </section>
    </>;
}
