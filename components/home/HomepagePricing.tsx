'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ACH_TERMS, PRICING } from '@/data/pricing';
import styles from './HomepagePricing.module.css';

// One set of cards for every screen size (2026-12-26). There used to be two: a
// collapsed <details> list for phones and a separate desktop grid. Both were in
// the HTML, so every plan, price and quote link was repeated, and phone visitors
// had to open a card to see the terms. All terms are now visible text.

type BillingMode = 'perservice' | 'monthly';
type PlanKey = 'pest' | 'mosquito' | 'termite';

interface Plan {
  key: PlanKey;
  name: string;
  href: string;
  bullets: string[];
  cta: string;
}

const PLANS: Plan[] = [
  {
    key: 'pest',
    name: 'Pest Control',
    href: '/services/pest-control',
    bullets: [
      `${PRICING.plans.pest.visitsPerYear} exterior treatments a year; interior treatment when needed`,
      '30+ covered pests, including mice and rats',
      'Free re-service for covered pests between scheduled visits',
    ],
    cta: 'Get a pest control quote',
  },
  {
    key: 'termite',
    name: 'Termite Protection',
    href: '/services/termite-control',
    bullets: [
      'Sentricon® Always Active™ bait system',
      'No drilling or trenching in your yard',
      'Annual inspection; renewal priced for your home',
    ],
    cta: 'Request a termite inspection',
  },
  {
    key: 'mosquito',
    name: 'Mosquito Control',
    href: '/services/mosquito',
    bullets: [
      '8 yard treatments, March–October',
      'Targets adult mosquitoes and where they rest, to reduce their numbers',
      'Free re-treatment between scheduled visits',
    ],
    cta: 'Get a mosquito quote',
  },
];

const HOME_SERVICES = [
  { label: 'Tick control', href: '/services/tick-control' },
  { label: 'Fire ant control', href: '/services/fire-ant' },
  { label: 'Flea control', href: '/services/flea' },
];

const BUSINESS_SERVICES = [
  { label: 'Commercial pest control', href: '/services/commercial' },
  { label: 'Real estate / WDO letters', href: '/services/wdo-letters' },
  { label: 'Builder pre-treatment', href: '/builders' },
];

function initialServiceNote() {
  const { startup } = PRICING.plans.pest;
  const promo = PRICING.initialServicePromo;
  if (promo.active) {
    return `Initial pest service: $${PRICING.initialServiceRegular} standard, currently $${startup} with our ${promo.percentOff}%-off offer for qualifying new pest customers. The same offer applies to Pest + Mosquito.`;
  }
  return `$${startup} initial pest service.`;
}

function PlanPrice({ plan, mode }: { plan: PlanKey; mode: BillingMode }) {
  if (plan === 'termite') {
    return (
      <div className={styles.priceGroup}>
        <span className={styles.quotedPrice}>Priced after inspection</span>
        <span className={styles.priceNote}>Free termite protection inspection first</span>
      </div>
    );
  }

  if (plan === 'mosquito') {
    return (
      <div className={styles.priceGroup}>
        <span className={styles.priceLine}><span className={styles.amount}>${PRICING.addOns.mosquito.monthly}</span><span className={styles.unit}>/month by ACH</span></span>
        <span className={styles.priceNote}>{mode === 'perservice' && 'Monthly plan only · '}Average-size yard · 12-month agreement</span>
      </div>
    );
  }

  const { perVisit, fromMonthly } = PRICING.plans.pest;
  return (
    <div className={styles.priceGroup}>
      {mode === 'monthly' ? (
        <>
          <span className={styles.priceLine}><span className={styles.from}>From </span><span className={styles.amount}>${fromMonthly}</span><span className={styles.unit}>/month by ACH</span></span>
          <span className={styles.priceNote}>12-month agreement · or ${perVisit} per visit</span>
        </>
      ) : (
        <>
          <span className={styles.priceLine}><span className={styles.amount}>${perVisit}</span><span className={styles.unit}>/visit, every other month</span></span>
          <span className={styles.priceNote}>Or from ${fromMonthly}/month by ACH · 12-month agreement</span>
        </>
      )}
    </div>
  );
}

function PlanTerms({ plan }: { plan: PlanKey }) {
  if (plan === 'termite') {
    return (
      <p className={styles.planNote}>
        Up to $1,000,000 in termite damage repair coverage provided by EnviroCare on qualifying homes,
        subject to inspection and approval and subject to the terms of the agreement.
        Real estate WDO letters are a separate paid service.
      </p>
    );
  }
  if (plan === 'pest') return <p className={styles.planNote}>{initialServiceNote()}</p>;
  return (
    <p className={styles.planNote}>
      Firm price after a free inspection. No startup fee. ACH spreads the season&apos;s cost over 12 monthly payments.
      {' '}${PRICING.addOns.mosquito.monthlyWithPestOnly}/month only when paired with pest control.
    </p>
  );
}

export default function HomepagePricing() {
  const [mode, setMode] = useState<BillingMode>('perservice');

  return (
    <section className={styles.section} id="services-pricing" aria-labelledby="homepage-pricing-title">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <h2 className={`${styles.heading} ec-section-h2`} id="homepage-pricing-title">Services &amp; pricing</h2>
          <div className={styles.billing}>
            <div className={styles.toggle} role="group" aria-label="Pricing display">
              <button type="button" aria-pressed={mode === 'perservice'} onClick={() => setMode('perservice')}>Per Service</button>
              <button type="button" aria-pressed={mode === 'monthly'} onClick={() => setMode('monthly')}>Monthly ACH</button>
            </div>
          </div>
        </div>

        <div className={styles.cardGrid}>
          {PLANS.map(plan => (
            <article key={plan.key} className={styles.card} aria-labelledby={`homepage-plan-${plan.key}`}>
              <h3 className={styles.planName} id={`homepage-plan-${plan.key}`}><Link href={plan.href} prefetch={false}>{plan.name}</Link></h3>
              <PlanPrice plan={plan.key} mode={mode} />
              <ul className={styles.features}>
                {plan.bullets.map(bullet => (
                  <li key={bullet}><span className={styles.check} aria-hidden="true">✓</span><span>{bullet}</span></li>
                ))}
              </ul>
              <PlanTerms plan={plan.key} />
              <Link href={`/quote?service=${plan.key}`} className={styles.planCta} prefetch={false}>
                {plan.cta}<span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>

        <div className={styles.bundle}>
          <div className={styles.bundleCopy}>
            <h3>Pest + Mosquito</h3>
            <p>Year-round pest control and seasonal mosquito service on one monthly bill. The initial pest service fee above applies.</p>
          </div>
          <div className={styles.bundleAction}>
            <p className={styles.bundlePrice}>From <strong>${PRICING.plans.pestMosquito.fromMonthly}</strong><span>/month by ACH</span></p>
            <Link href="/quote?service=pest-mosquito" className={styles.bundleCta} prefetch={false}>Get a bundle quote<span aria-hidden="true">→</span></Link>
          </div>
        </div>

        <p className={styles.achTerms}>{ACH_TERMS} We use EPA-registered products and apply them per label directions.</p>
        <div className={styles.moreServices}>
          <div className={styles.serviceRow}>
            <span className={styles.serviceLabel}>Additional home services</span>
            <div className={styles.serviceLinks}>{HOME_SERVICES.map(service => <Link key={service.href} href={service.href} prefetch={false}>{service.label}</Link>)}</div>
          </div>
          <div className={styles.serviceRow}>
            <span className={styles.serviceLabel}>Business &amp; real estate</span>
            <div className={styles.serviceLinks}>{BUSINESS_SERVICES.map(service => <Link key={service.href} href={service.href} prefetch={false}>{service.label}</Link>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
