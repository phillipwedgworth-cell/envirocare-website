"use client";
// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: components/pages/ServicePage.tsx
// Commit: fix(fonts): use font tokens
// Push: main
// ───────────────────────────────────
import Link from "next/link";
import Header from "@/components/shared/Header";
import Footer from "@/components/shared/Footer";
import { getFAQSchema, MultiSchemaScript } from "@/lib/schema";

/**
 * ServicePage.tsx — Shared template for all 10 EnviroCare service pages
 * Generated May 16, 2026 — Stage 2 of v2 site-wide rebrand
 *
 * Repo:   phillipwedgworth-cell/envirocare-website (PUBLIC)
 * Path:   components/pages/ServicePage.tsx
 * Commit: feat(service-page): render optional "Pests We Treat" section + styles
 * Push:   main
 * NOTE:   "use client" MUST stay line 1 — do not move the deploy header above it.
 * ─────────────────────────────────────
 *
 * Usage:
 *   import ServicePage from '@/components/pages/ServicePage';
 *   export default function PestControlPage() { return <ServicePage slug="pest-control" />; }
 *
 * Drop in: components/pages/ServicePage.tsx
 * Requires: data/services.ts (in this same Stage 2 zip)
 * Requires in /public: logo.png
 */

import { getServiceBySlug, type Service } from '@/data/services';
import { SERVICE_GUIDES } from '@/data/service-guides';
import RefreshedContent from '@/components/RefreshedContent';

import { breadcrumbList } from '@/lib/seo/breadcrumbs';
const SERVICE_ART_SVG: Record<string, string> = {
  'pest': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="psFol" cx="50%" cy="40%"><stop offset="0%" stop-color="#fff" stop-opacity="0.35"/><stop offset="100%" stop-color="#fff" stop-opacity="0.12"/></radialGradient></defs>
<g transform="translate(200,160)" opacity="0.92">
<ellipse cx="0" cy="0" rx="55" ry="75" fill="url(#psFol)"/>
<ellipse cx="0" cy="-10" rx="35" ry="20" fill="#fff" opacity="0.7"/>
<circle cx="-12" cy="-15" r="4" fill="#0A1A0E"/><circle cx="12" cy="-15" r="4" fill="#0A1A0E"/>
<path d="M-50 -45 Q-70 -75 -85 -70" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.85"/>
<path d="M50 -45 Q70 -75 85 -70" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.85"/>
<path d="M-50 10 Q-90 5 -100 25" stroke="#fff" stroke-width="2" fill="none" opacity="0.7"/>
<path d="M50 10 Q90 5 100 25" stroke="#fff" stroke-width="2" fill="none" opacity="0.7"/>
<path d="M-50 50 Q-80 70 -90 95" stroke="#fff" stroke-width="2" fill="none" opacity="0.7"/>
<path d="M50 50 Q80 70 90 95" stroke="#fff" stroke-width="2" fill="none" opacity="0.7"/>
</g>
<g fill="#F5A800" opacity="0.7"><circle cx="40" cy="60" r="2"/><circle cx="340" cy="50" r="2"/><circle cx="380" cy="280" r="1.5"/></g>
<text x="60" y="280" style="font-family:var(--font-sans)" font-size="9" fill="#fff" opacity="0.4" font-weight="700">EXIT, STAGE LEFT →</text>
</svg>`,
  'termite': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="tmFade" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.32"/><stop offset="100%" stop-color="#fff" stop-opacity="0.08"/></linearGradient></defs>
<g transform="translate(200,140)" opacity="0.95">
<rect x="-80" y="0" width="160" height="110" fill="url(#tmFade)"/>
<polygon points="-90,0 90,0 0,-60" fill="#fff" opacity="0.7"/>
<rect x="-15" y="40" width="30" height="70" fill="#0A7935"/>
<rect x="-65" y="20" width="22" height="22" fill="#F5A800" opacity="0.85"/>
<rect x="43" y="20" width="22" height="22" fill="#F5A800" opacity="0.85"/>
</g>
<g transform="translate(120,250)" fill="#fff" opacity="0.85"><circle r="14" stroke="#0F5C2E" stroke-width="3" fill="#fff"/><text x="0" y="5" style="font-family:var(--font-sans)" font-size="14" font-weight="900" fill="#0F5C2E" text-anchor="middle">S</text></g>
<g transform="translate(200,255)" fill="#fff" opacity="0.85"><circle r="14" stroke="#0F5C2E" stroke-width="3" fill="#fff"/><text x="0" y="5" style="font-family:var(--font-sans)" font-size="14" font-weight="900" fill="#0F5C2E" text-anchor="middle">S</text></g>
<g transform="translate(280,250)" fill="#fff" opacity="0.85"><circle r="14" stroke="#0F5C2E" stroke-width="3" fill="#fff"/><text x="0" y="5" style="font-family:var(--font-sans)" font-size="14" font-weight="900" fill="#0F5C2E" text-anchor="middle">S</text></g>
<g transform="translate(40,280)"><rect width="80" height="22" rx="4" fill="#F5A800"/><text x="40" y="15" style="font-family:var(--font-sans)" font-size="11" font-weight="900" fill="#0A1A0E" text-anchor="middle">PROTECTED</text></g>
<line x1="120" y1="240" x2="200" y2="240" stroke="#F5A800" stroke-width="2" stroke-dasharray="4,3" opacity="0.7"/>
<line x1="200" y1="240" x2="280" y2="240" stroke="#F5A800" stroke-width="2" stroke-dasharray="4,3" opacity="0.7"/>
</svg>`,
  'mosquito': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<g transform="translate(200,160)" opacity="0.94">
<ellipse cx="0" cy="0" rx="14" ry="32" fill="#fff" opacity="0.85"/>
<circle cx="0" cy="-30" r="10" fill="#fff" opacity="0.95"/>
<line x1="0" y1="-40" x2="0" y2="-60" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
<g stroke="#fff" stroke-width="1.5" fill="none" opacity="0.7">
<path d="M-5 -20 Q-30 -45 -55 -50"/><path d="M5 -20 Q30 -45 55 -50"/>
<path d="M-5 -5 Q-50 -10 -75 -5"/><path d="M5 -5 Q50 -10 75 -5"/>
<path d="M-5 10 Q-50 30 -65 50"/><path d="M5 10 Q50 30 65 50"/>
</g>
<ellipse cx="-30" cy="-25" rx="40" ry="14" fill="#fff" opacity="0.25"/>
<ellipse cx="30" cy="-25" rx="40" ry="14" fill="#fff" opacity="0.25"/>
</g>
<g transform="translate(200,160)"><circle r="100" fill="none" stroke="#F5A800" stroke-width="3" opacity="0.85"/><line x1="-78" y1="-78" x2="78" y2="78" stroke="#F5A800" stroke-width="5" opacity="0.85"/></g>
<g fill="#F5A800" opacity="0.7"><circle cx="60" cy="40" r="2"/><circle cx="340" cy="50" r="2"/><circle cx="380" cy="280" r="1.5"/></g>
<text x="200" y="295" style="font-family:var(--font-sans)" font-size="11" font-weight="700" fill="#fff" opacity="0.5" text-anchor="middle">30-DAY BARRIER · MAR–OCT</text>
</svg>`,
  'tick': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<g transform="translate(200,160)" opacity="0.92">
<ellipse cx="0" cy="0" rx="55" ry="44" fill="#fff" opacity="0.85"/>
<circle cx="0" cy="-30" r="14" fill="#fff" opacity="0.95"/>
<circle cx="-6" cy="-32" r="2.5" fill="#0A1A0E"/><circle cx="6" cy="-32" r="2.5" fill="#0A1A0E"/>
<g stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85">
<line x1="-48" y1="-12" x2="-80" y2="-30"/><line x1="-50" y1="0" x2="-85" y2="0"/><line x1="-48" y1="12" x2="-80" y2="30"/>
<line x1="48" y1="-12" x2="80" y2="-30"/><line x1="50" y1="0" x2="85" y2="0"/><line x1="48" y1="12" x2="80" y2="30"/>
</g>
</g>
<g transform="translate(200,160)"><circle r="100" fill="none" stroke="#F5A800" stroke-width="3" opacity="0.85"/><line x1="-78" y1="-78" x2="78" y2="78" stroke="#F5A800" stroke-width="5" opacity="0.85"/></g>
<g fill="#F5A800" opacity="0.7"><circle cx="60" cy="40" r="2"/><circle cx="340" cy="50" r="2"/></g>
<text x="200" y="295" style="font-family:var(--font-sans)" font-size="11" font-weight="700" fill="#fff" opacity="0.5" text-anchor="middle">YARD HARBORAGE TARGETED</text>
</svg>`,
  'fireant': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="fmGrad" cx="50%" cy="100%"><stop offset="0%" stop-color="#F5A800" stop-opacity="0.85"/><stop offset="100%" stop-color="#fff" stop-opacity="0.5"/></radialGradient></defs>
<ellipse cx="200" cy="240" rx="120" ry="50" fill="url(#fmGrad)" opacity="0.85"/>
<g opacity="0.92">
<g transform="translate(140,180)"><ellipse rx="8" ry="5" fill="#fff"/><circle cx="6" cy="-3" r="3" fill="#fff"/><line x1="-7" y1="0" x2="-15" y2="-3" stroke="#fff" stroke-width="1.5"/><line x1="-7" y1="2" x2="-15" y2="5" stroke="#fff" stroke-width="1.5"/><line x1="0" y1="-3" x2="-3" y2="-8" stroke="#fff" stroke-width="1.5"/></g>
<g transform="translate(170,160)"><ellipse rx="8" ry="5" fill="#fff"/><circle cx="6" cy="-3" r="3" fill="#fff"/><line x1="-7" y1="0" x2="-15" y2="-3" stroke="#fff" stroke-width="1.5"/></g>
<g transform="translate(220,170)"><ellipse rx="8" ry="5" fill="#fff"/><circle cx="6" cy="-3" r="3" fill="#fff"/></g>
<g transform="translate(255,190)"><ellipse rx="8" ry="5" fill="#fff"/><circle cx="6" cy="-3" r="3" fill="#fff"/></g>
</g>
<g transform="translate(290,140)" opacity="0.92"><rect x="-25" y="-15" width="50" height="35" rx="3" fill="#fff"/><polygon points="-25,-15 25,-15 0,-30" fill="#fff" opacity="0.7"/><rect x="-5" y="5" width="10" height="15" fill="#0F5C2E"/></g>
<g fill="#F5A800" opacity="0.7"><circle cx="40" cy="50" r="2"/><circle cx="350" cy="40" r="2"/></g>
<text x="200" y="295" style="font-family:var(--font-sans)" font-size="11" font-weight="700" fill="#fff" opacity="0.55" text-anchor="middle">YARD-WIDE ELIMINATION</text>
</svg>`,
  'flea': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<g transform="translate(150,180)" opacity="0.92">
<ellipse cx="0" cy="0" rx="20" ry="14" fill="#fff" opacity="0.9"/>
<circle cx="14" cy="-5" r="6" fill="#fff" opacity="0.95"/>
<line x1="-15" y1="5" x2="-30" y2="20" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<line x1="-10" y1="8" x2="-22" y2="25" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<line x1="-15" y1="-5" x2="-30" y2="-15" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
</g>
<g stroke="#F5A800" stroke-width="2" fill="none" stroke-dasharray="3,4" opacity="0.85">
<path d="M170 175 Q230 100 280 130"/>
</g>
<g transform="translate(280,135)" opacity="0.7">
<ellipse cx="0" cy="0" rx="12" ry="8" fill="#fff" opacity="0.5"/>
<circle cx="8" cy="-3" r="4" fill="#fff" opacity="0.5"/>
</g>
<g transform="translate(320,210)"><circle r="30" fill="#fff" opacity="0.18"/>
<g transform="scale(0.9)"><path d="M-5 -22 C-15 -22 -22 -12 -22 0 C-22 12 -10 18 0 22 C10 18 22 12 22 0 C22 -12 15 -22 5 -22 C2 -22 0 -20 0 -18 C0 -20 -2 -22 -5 -22 Z" fill="#fff"/><circle cx="-7" cy="-8" r="3" fill="#0F5C2E"/><circle cx="7" cy="-8" r="3" fill="#0F5C2E"/></g>
</g>
<g fill="#F5A800" opacity="0.7"><circle cx="40" cy="40" r="2"/><circle cx="370" cy="60" r="2"/></g>
<text x="200" y="295" style="font-family:var(--font-sans)" font-size="11" font-weight="700" fill="#fff" opacity="0.55" text-anchor="middle">BREAK THE LIFECYCLE</text>
</svg>`,
  'builder': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="bdFade" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.32"/><stop offset="100%" stop-color="#fff" stop-opacity="0.08"/></linearGradient></defs>
<g transform="translate(200,150)" opacity="0.95">
<rect x="-90" y="0" width="180" height="120" fill="url(#bdFade)"/>
<polygon points="-100,0 100,0 0,-65" stroke="#fff" stroke-width="3" fill="none" opacity="0.85" stroke-dasharray="6,4"/>
<g stroke="#fff" stroke-width="2" fill="none" opacity="0.7">
<line x1="-90" y1="30" x2="90" y2="30"/><line x1="-90" y1="60" x2="90" y2="60"/><line x1="-90" y1="90" x2="90" y2="90"/>
<line x1="-60" y1="0" x2="-60" y2="120"/><line x1="-30" y1="0" x2="-30" y2="120"/><line x1="0" y1="0" x2="0" y2="120"/><line x1="30" y1="0" x2="30" y2="120"/><line x1="60" y1="0" x2="60" y2="120"/>
</g>
</g>
<rect x="50" y="280" width="300" height="6" fill="#F5A800" opacity="0.85"/>
<g fill="#F5A800" opacity="0.7"><circle cx="55" cy="290" r="3"/><circle cx="120" cy="290" r="3"/><circle cx="200" cy="290" r="3"/><circle cx="280" cy="290" r="3"/><circle cx="345" cy="290" r="3"/></g>
<g transform="translate(80,260)"><rect width="110" height="22" rx="4" fill="#F5A800"/><text x="55" y="15" style="font-family:var(--font-sans)" font-size="11" font-weight="900" fill="#0A1A0E" text-anchor="middle">SENTRICON READY</text></g>
<g fill="#F5A800" opacity="0.7"><circle cx="50" cy="40" r="1.5"/><circle cx="350" cy="50" r="2"/></g>
</svg>`,
  'wdo': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="wdFade" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.4"/><stop offset="100%" stop-color="#fff" stop-opacity="0.15"/></linearGradient></defs>
<g transform="translate(200,150)">
<rect x="-70" y="-90" width="140" height="180" fill="url(#wdFade)" rx="4"/>
<g stroke="#0F5C2E" stroke-width="2" fill="none" opacity="0.85">
<line x1="-50" y1="-60" x2="50" y2="-60"/><line x1="-50" y1="-40" x2="50" y2="-40"/><line x1="-50" y1="-20" x2="50" y2="-20"/><line x1="-50" y1="0" x2="50" y2="0"/><line x1="-50" y1="20" x2="50" y2="20"/><line x1="-50" y1="40" x2="30" y2="40"/>
</g>
<g transform="translate(40,55)" fill="#F5A800"><circle r="20"/><path d="M-8 0 L-3 6 L9 -7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
<rect x="-70" y="-90" width="140" height="20" fill="#0F5C2E"/>
<text x="0" y="-75" style="font-family:var(--font-sans)" font-size="11" font-weight="900" fill="#fff" text-anchor="middle">WDO LETTER</text>
</g>
<g fill="#F5A800" opacity="0.7"><circle cx="50" cy="40" r="2"/><circle cx="350" cy="50" r="2"/></g>
<text x="200" y="295" style="font-family:var(--font-sans)" font-size="11" font-weight="700" fill="#fff" opacity="0.55" text-anchor="middle">WDO LETTER LENDER-READY</text>
</svg>`,
  'crawlspace': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="csFade" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.32"/><stop offset="100%" stop-color="#fff" stop-opacity="0.08"/></linearGradient></defs>
<g transform="translate(200,100)">
<rect x="-100" y="0" width="200" height="90" fill="url(#csFade)"/>
<polygon points="-110,0 110,0 0,-50" fill="#fff" opacity="0.7"/>
<rect x="-15" y="40" width="30" height="50" fill="#0A7935"/>
<rect x="-65" y="15" width="22" height="22" fill="#F5A800" opacity="0.85"/>
<rect x="43" y="15" width="22" height="22" fill="#F5A800" opacity="0.85"/>
</g>
<rect x="100" y="190" width="200" height="60" fill="#fff" opacity="0.18" stroke="#fff" stroke-width="2" stroke-dasharray="6,4" opacity="0.55"/>
<text x="200" y="218" style="font-family:var(--font-sans)" font-size="11" font-weight="800" fill="#fff" opacity="0.85" text-anchor="middle">CRAWLSPACE ZONE</text>
<text x="200" y="234" style="font-family:var(--font-sans)" font-size="9" font-weight="500" fill="#fff" opacity="0.65" text-anchor="middle">VAPOR BARRIER · MOISTURE CONTROL</text>
<g stroke="#F5A800" stroke-width="2" fill="none" opacity="0.7"><circle cx="140" cy="220" r="4"/><circle cx="200" cy="220" r="4"/><circle cx="260" cy="220" r="4"/></g>
<g fill="#F5A800" opacity="0.7"><circle cx="50" cy="40" r="2"/><circle cx="350" cy="50" r="2"/></g>
</svg>`,
  'commercial': `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="cmFade" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#fff" stop-opacity="0.32"/><stop offset="100%" stop-color="#fff" stop-opacity="0.08"/></linearGradient></defs>
<g transform="translate(120,140)">
<rect x="0" y="0" width="60" height="140" fill="url(#cmFade)"/>
<g fill="#F5A800" opacity="0.7"><rect x="8" y="12" width="14" height="14"/><rect x="38" y="12" width="14" height="14"/><rect x="8" y="38" width="14" height="14"/><rect x="38" y="38" width="14" height="14"/><rect x="8" y="64" width="14" height="14"/><rect x="38" y="64" width="14" height="14"/><rect x="8" y="90" width="14" height="14"/><rect x="38" y="90" width="14" height="14"/></g>
<rect x="20" y="115" width="20" height="25" fill="#0A7935"/>
</g>
<g transform="translate(200,170)">
<rect x="0" y="0" width="80" height="110" fill="url(#cmFade)"/>
<g fill="#F5A800" opacity="0.7"><rect x="8" y="12" width="14" height="14"/><rect x="32" y="12" width="14" height="14"/><rect x="56" y="12" width="14" height="14"/><rect x="8" y="38" width="14" height="14"/><rect x="32" y="38" width="14" height="14"/><rect x="56" y="38" width="14" height="14"/><rect x="8" y="64" width="14" height="14"/><rect x="32" y="64" width="14" height="14"/><rect x="56" y="64" width="14" height="14"/></g>
<rect x="30" y="85" width="20" height="25" fill="#0A7935"/>
</g>
<g transform="translate(295,155)">
<rect x="0" y="0" width="50" height="125" fill="url(#cmFade)"/>
<g fill="#F5A800" opacity="0.7"><rect x="6" y="12" width="12" height="12"/><rect x="32" y="12" width="12" height="12"/><rect x="6" y="34" width="12" height="12"/><rect x="32" y="34" width="12" height="12"/><rect x="6" y="56" width="12" height="12"/><rect x="32" y="56" width="12" height="12"/><rect x="6" y="78" width="12" height="12"/><rect x="32" y="78" width="12" height="12"/></g>
<rect x="15" y="100" width="20" height="25" fill="#0A7935"/>
</g>
<g fill="#F5A800" opacity="0.7"><circle cx="60" cy="40" r="2"/><circle cx="200" cy="30" r="2"/><circle cx="340" cy="50" r="2"/></g>
<text x="200" y="298" style="font-family:var(--font-sans)" font-size="11" font-weight="700" fill="#fff" opacity="0.55" text-anchor="middle">IPM · HACCP · DISCRETE</text>
</svg>`,
};


export default function ServicePage({ slug }: { slug: string }) {
  const service = getServiceBySlug(slug);


  if (!service) {
    return (
      <div style={{padding:'4rem',textAlign:'center',fontFamily:'var(--font-sans)'}}>
        <h1>Service not found: {slug}</h1>
        <p>Check that this service exists in data/services.ts.</p>
      </div>
    );
  }

  const svg = SERVICE_ART_SVG[service.serviceArt] || SERVICE_ART_SVG['pest'];

  // Service-specific JSON-LD. Template pages previously emitted only the sitewide
  // LocalBusiness/Organization (layout.tsx). Service + FAQPage here gives every
  // template service page rich-result + local-pack eligibility.
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${service.name} — Alabama`,
    serviceType: service.name,
    url: `https://www.envirocarellc.com/services/${service.slug}`,
    description: service.metaDescription,
    provider: {
      '@id': 'https://www.envirocarellc.com/#organization',
    },
    areaServed: { '@type': 'State', name: 'Alabama' },
  };
  const faqSchema = service.faqs && service.faqs.length
    ? getFAQSchema(service.faqs.map((f) => ({ question: f.q, answer: f.a })))
    : null;
  const serviceSchemas: object[] = faqSchema ? [serviceSchema, faqSchema] : [serviceSchema];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...breadcrumbList([{ name: 'Services', path: '/services' }, { name: service.name, path: `/services/${slug}` }]) }) }} />
      <MultiSchemaScript schemas={serviceSchemas} />
      <style dangerouslySetInnerHTML={{ __html: SERVICE_CSS }} />


      <section className="svc-hero">
        <div className="svc-hero-inner">
          <div>
            <div className="city-eyebrow"><span className="city-eyebrow-txt">{service.heroEyebrow}</span></div>
            <h1>{service.heroTagline.split(' ').slice(0, -1).join(' ')}{' '}<em>{service.heroTagline.split(' ').slice(-1)[0]}</em></h1>
            <p className="svc-hero-sub">{service.heroSubhead}</p>

            {service.price && (
              <div className="svc-price-card">
                <span className="price">{service.price}</span>
                {service.priceSub && <span className="price-sub">{service.priceSub}</span>}
              </div>
            )}

            <div className="svc-features">
              {service.features.map((f, i) => (
                <div key={i} className="svc-feat">{f}</div>
              ))}
            </div>

            <div className="city-cta-row">
              <a href="tel:2059406360" className="btn-gold" style={{overflow:'visible'}}>Call (205) 940-6360</a>
              <a href="/pricing" className="btn-outline-white">See Pricing →</a>
            </div>
          </div>
          <div className="svc-art-box">
            <div dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
        </div>
      </section>

      <div className="trust">
        <div className="trust-inner">
          <div className="ti"><div className="ti-chk">★</div>★★★★★ Google Rated</div>
          <div className="ti"><div className="ti-chk">✓</div>Sentricon® Certified Specialist</div>
          <div className="ti"><div className="ti-chk">✓</div>Alabama Dept. of Ag. Licensed</div>
          <div className="ti"><div className="ti-chk">✓</div>AL Pest Control Association</div>
          <div className="ti"><div className="ti-chk">✓</div>4th-Generation Wedgworth Family</div>
        </div>
      </div>

      {service.relatedLinks && service.relatedLinks.length > 0 && (
        <section className="svc-intro" aria-label="Related reading">
          <div className="container">
            {service.relatedLinks.map((r) => (
              <p key={r.href} className="svc-intro-p">
                {r.note}{" "}
                <Link href={r.href} style={{ color: "var(--green, #0A7935)", fontWeight: 700 }}>
                  {r.label}
                </Link>
                .
              </p>
            ))}
          </div>
        </section>
      )}

      {service.intro && service.intro.length > 0 && (
        <section className="svc-intro">
          <div className="container">
            {service.intro.map((para, i) => (
              <p key={i} className="svc-intro-p">{para}</p>
            ))}
          </div>
        </section>
      )}

      {service.nearYou && service.nearYou.links.length > 0 && (
        <section className="svc-intro" aria-labelledby="near-you-heading">
          <div className="container">
            <h2 id="near-you-heading" className="section-title">{service.nearYou.heading}</h2>
            <p className="svc-intro-p">{service.nearYou.lede}</p>
            <ul style={{ listStyle: "none", padding: 0, margin: "1.25rem 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: ".75rem" }}>
              {service.nearYou.links.map((l) => (
                <li key={l.href} style={{ border: "1px solid rgba(14,142,64,.18)", borderRadius: 12, padding: ".85rem 1rem", background: "#FEFDF8" }}>
                  <Link href={l.href} style={{ color: "var(--green, #0A7935)", fontWeight: 700 }}>{l.label}</Link>
                  <div style={{ fontSize: 13.5, color: "#4b5563", marginTop: 4 }}>
                    {/* Patch 0022 (S24): a phone number in a note is a tap-to-call link. The
                        href is built from the digits of the number DISPLAYED, so the two can
                        never disagree (the defect test:citynap guards against elsewhere). */}
                    {l.note.split(/(\(\d{3}\)\s?\d{3}-\d{4})/).map((part, i) =>
                      /^\(\d{3}\)\s?\d{3}-\d{4}$/.test(part)
                        ? <a key={i} href={`tel:+1${part.replace(/\D/g, "")}`} style={{ color: "inherit", fontWeight: 600 }}>{part}</a>
                        : part
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="includes">
        <div className="container">
          <div className="section-eyebrow">What's Included</div>
          <h2 className="section-title">Your <span>{service.name}</span> Program</h2>
          <div className="includes-grid">
            {service.includes.map((inc, i) => (
              <div key={i} className="include-card">
                <div className="include-title">{inc.title}</div>
                <div className="include-desc">{inc.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {service.pestsFeatured && service.pestsFeatured.length > 0 && (
        <section className="pests">
          <div className="container">
            <div className="section-eyebrow">30+ Pests Covered</div>
            <h2 className="section-title">Pests We <span>Treat</span></h2>
            <p className="pests-intro">Your bi-monthly plan covers 30+ common Alabama pests — including the invaders homeowners search for most. Fire ants, fleas, and our mosquito and tick yard service are handled by separate programs.</p>
            <div className="pests-grid">
              {service.pestsFeatured.map((p, i) => (
                <div key={i} className="pest-card">
                  <div className="pest-name">{p.name}</div>
                  <div className="pest-desc">{p.desc}</div>
                </div>
              ))}
            </div>
            {service.pestsMore && service.pestsMore.length > 0 && (
              <>
                <div className="pests-more-label">Plus many more we treat at no extra charge:</div>
                <div className="pest-chips">
                  {service.pestsMore.map((p, i) => (
                    <span key={i} className="pest-chip">{p}</span>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      <section className="wedge">
        <div className="container">
          <div className="section-eyebrow">Why EnviroCare</div>
          <h2 className="section-title">The <span>{service.shortName}</span> Difference</h2>
          <div className="wedge-grid">
            {service.wedgePoints.map((w, i) => (
              <div key={i} className="wedge-card">
                <div className="wedge-lead">{w.lead}</div>
                <div className="wedge-body">{w.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RefreshedContent route={`/services/${service.slug}`} />

      <section className="faqs">
        <div className="container">
          <div className="section-eyebrow">Common Questions</div>
          <h2 className="section-title">About <span>{service.name}</span></h2>
          <div className="faq-list">
            {service.faqs.map((f, i) => (
              <details key={i} className="faq-item">
                <summary className="faq-q">{f.q}</summary>
                <div className="faq-a">{f.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Related guides (2026-12-13): links this service to the blog posts and
          pest-library entries that previously had one inbound link (the index).
          Data: data/service-guides.ts; guard: scripts/test-service-guides.mjs. */}
      {SERVICE_GUIDES[service.slug] && (SERVICE_GUIDES[service.slug].posts.length + SERVICE_GUIDES[service.slug].pests.length) > 0 && (
        <section className="svc-intro" aria-labelledby="service-guides-heading">
          <div className="container">
            <h2 id="service-guides-heading" className="section-title">Related <span>Guides</span></h2>
            {SERVICE_GUIDES[service.slug].posts.length > 0 && (
              <ul style={{ listStyle: "none", padding: 0, margin: "1rem 0 0", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: ".6rem" }}>
                {SERVICE_GUIDES[service.slug].posts.map((g) => (
                  <li key={g.href} style={{ border: "1px solid rgba(14,142,64,.18)", borderRadius: 12, padding: ".7rem 1rem", background: "#FEFDF8" }}>
                    <Link href={g.href} style={{ color: "var(--green, #0A7935)", fontWeight: 700 }}>{g.label}</Link>
                  </li>
                ))}
              </ul>
            )}
            {SERVICE_GUIDES[service.slug].pests.length > 0 && (
              <p className="svc-intro-p" style={{ marginTop: "1rem" }}>
                From our pest library:{" "}
                {SERVICE_GUIDES[service.slug].pests.map((g, i) => (
                  <span key={g.href}>
                    {i > 0 ? " · " : ""}
                    <Link href={g.href} style={{ color: "var(--green, #0A7935)", fontWeight: 700 }}>{g.label}</Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        </section>
      )}

      <section className="office-cta">
        <div className="office-cta-inner">
          <div className="section-eyebrow">Ready To Start?</div>
          <h3>Get Your Free {service.shortName} Quote</h3>
          <div className="office-cta-addr">Birmingham · Alabaster · Lake Martin · Huntsville</div>
          <div className="office-cta-row">
            <a href="tel:2059406360" className="btn-gold" style={{overflow:'visible'}}>Call (205) 940-6360</a>
            <a href="/pricing" className="btn-outline-white">See All Plans →</a>
          </div>
        </div>
      </section>

    </>
  );
}

const SERVICE_CSS = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  /* REAL ENVIROCARE BRAND — vibrant mint, not generic emerald */
  --green:#0A7935; --green-mid:#22C55E; --green-dk:#0A7935; --green-deep:#07642B; --green-darkest:#062514;
  --green-lt:#DCFCE7; --green-xlt:#F0FDF4;
  --gold:#F5A800; --gold-dk:#CA8A04; --gold-lt:#FEF3C7; --gold-deep:#A16207;
  --white:#fff; --cream:#FFFDF8;
  --ink:#0A1A0E; --ink-mid:#1E293B; --ink-soft:#475569;
  --border:#BBF7D0; --border-soft:#D1FAE5;
  --r:16px;
  --sh-sm:0 2px 12px rgba(22,163,74,.09);
  --sh-md:0 8px 32px rgba(22,163,74,.14);
  --sh-lg:0 24px 60px rgba(22,163,74,.18);
  --sh-xl:0 30px 80px rgba(15,92,46,.28);
}
html{scroll-behavior:smooth}
body{font-family:var(--font-sans);background:var(--white);color:var(--ink);overflow-x:hidden;-webkit-font-smoothing:antialiased}

/* ─── ANNOUNCEMENT BAR */
.ann{background:var(--green-deep);color:rgba(255,255,255,.9);font-size:12.5px;font-weight:500;padding:9px 2rem;text-align:center;letter-spacing:.02em}
.ann strong{color:var(--gold)}
.ann a{color:var(--gold);text-decoration:none;font-weight:600;margin-left:4px}
.ann a:hover{text-decoration:underline}

/* ─── NAV */
.legacy-nav-unused{position:sticky;top:0;z-index:100;background:rgba(255,255,255,.97);backdrop-filter:blur(18px);border-bottom:1px solid var(--border-soft);padding:0 clamp(1.5rem,5vw,4rem)}
.nav-inner{max-width:1320px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;height:96px}
.logo-wrap{width:300px;flex-shrink:0;animation:logoIn 1.4s cubic-bezier(.16,1,.3,1) both;transform-origin:left center}
@keyframes logoIn{0%{transform:scale(1.4) translateX(4%);opacity:0;filter:blur(2px)}100%{transform:scale(1) translateX(0);opacity:1;filter:blur(0)}}
#ec-logo{filter:drop-shadow(0 1px 2px rgba(15,92,46,.18)) drop-shadow(0 4px 12px rgba(15,92,46,.1));transition:filter .3s;width:100%;height:auto;display:block}
#ec-logo:hover{filter:drop-shadow(0 2px 6px rgba(15,92,46,.28)) drop-shadow(0 6px 18px rgba(15,92,46,.16))}

.nav-links{display:flex;gap:2rem;list-style:none;align-items:center}
.nav-links a{font-size:13.5px;font-weight:500;color:var(--ink-mid);text-decoration:none;transition:color .2s;position:relative}
.nav-links a::after{content:'';position:absolute;left:0;bottom:-2px;width:0;height:2px;background:var(--green);transition:width .25s}
.nav-links a:hover{color:var(--green)}
.nav-links a:hover::after,.nav-links a.active::after{width:100%}
.nav-links a.active{color:var(--green);font-weight:600}
.nav-right{display:flex;align-items:center;gap:.7rem}
.nav-phone{font-size:13px;font-weight:600;color:var(--green-dk);text-decoration:none;display:flex;align-items:center;gap:6px;padding:.4rem .85rem;border-radius:50px;border:1.5px solid rgba(22,163,74,.25);transition:all .2s}
.nav-phone:hover{background:var(--green-lt);border-color:var(--green)}
.nav-cta{background:var(--gold);color:var(--ink);border:none;border-radius:50px;padding:.6rem 1.4rem;font-size:13px;font-weight:700;cursor:pointer;text-decoration:none;display:inline-block;font-family:var(--font-sans);transition:all .2s;white-space:nowrap;box-shadow:0 2px 12px rgba(234,179,8,.32)}
.nav-cta:hover{background:var(--gold-dk);transform:translateY(-1px);box-shadow:0 6px 20px rgba(234,179,8,.45)}

/* ─── HERO */
.hero{position:relative;overflow:hidden;background:var(--white);padding:5rem clamp(1.5rem,5vw,4rem) 5rem}
.hero-wash{position:absolute;top:0;right:0;bottom:0;width:55%;background:linear-gradient(140deg,var(--green-xlt) 0%,var(--green-lt) 50%,#86EFAC 100%);clip-path:polygon(12% 0,100% 0,100% 100%,0 100%);z-index:0;pointer-events:none}
.hero-wash::before{content:'';position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='rgba(22,163,74,0.07)' stroke-width='1'%3E%3Cpath d='M30 0 Q30 30 60 30'/%3E%3Cpath d='M0 30 Q30 30 30 60'/%3E%3C/g%3E%3C/svg%3E") repeat;opacity:.5}
.orb{position:absolute;border-radius:50%;filter:blur(80px);pointer-events:none;z-index:0}
.orb-a{width:520px;height:520px;background:radial-gradient(circle,rgba(34,197,94,.18) 0%,transparent 70%);top:-100px;right:10%;animation:oa 16s ease-in-out infinite alternate}
.orb-b{width:380px;height:380px;background:radial-gradient(circle,rgba(234,179,8,.12) 0%,transparent 70%);bottom:-50px;left:4%;animation:ob 12s ease-in-out infinite alternate}
@keyframes oa{from{transform:translate(0,0)}to{transform:translate(-55px,45px)}}
@keyframes ob{from{transform:translate(0,0)}to{transform:translate(38px,-38px)}}
.hero-inner{position:relative;z-index:10;max-width:1320px;margin:0 auto;display:grid;grid-template-columns:1fr 1.05fr;gap:4rem;align-items:center}

.eyebrow-pill{display:inline-flex;align-items:center;gap:8px;background:var(--green-lt);border:1px solid rgba(22,163,74,.3);border-radius:40px;padding:.4rem 1rem .4rem .65rem;margin-bottom:1.5rem}
.dot-wrap{position:relative;width:10px;height:10px;display:flex;align-items:center;justify-content:center}
.dot-core{width:8px;height:8px;border-radius:50%;background:var(--green-mid);z-index:1;animation:dcb 2.2s ease-in-out infinite}
.dot-ring{position:absolute;inset:-4px;border-radius:50%;border:1.5px solid var(--green-mid);animation:drx 2.2s ease-out infinite}
@keyframes dcb{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.82);opacity:.7}}
@keyframes drx{0%{transform:scale(.5);opacity:.9}100%{transform:scale(2.4);opacity:0}}
.eyebrow-txt{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--green-dk)}

.hero h1{font-family:var(--font-serif);font-size:clamp(2.4rem,4.6vw,4rem);font-weight:900;line-height:1.05;color:var(--ink);margin-bottom:1.4rem;letter-spacing:-.5px}
.hero h1 em{color:var(--green-dk);font-style:italic;display:block}
.hero h1 .gd{color:var(--gold-dk)}
.hero-sub{font-size:1.08rem;line-height:1.75;color:var(--ink-soft);max-width:480px;margin-bottom:2.2rem}
.cta-row{display:flex;gap:.9rem;flex-wrap:wrap;margin-bottom:2.5rem}

.btn-gold{position:relative;background:var(--gold);color:var(--ink);border:none;border-radius:50px;padding:.95rem 2.1rem;font-family:var(--font-sans);font-size:1rem;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:8px;transition:transform .25s,box-shadow .25s;box-shadow:0 4px 18px rgba(234,179,8,.4);overflow:visible}
.btn-gold::before,.btn-gold::after{content:"";position:absolute;border-radius:50px;border:2px solid rgba(234,179,8,.65);pointer-events:none}
.btn-gold::before{inset:-5px;animation:gp 2.8s ease-out infinite}
.btn-gold::after{inset:-11px;border-color:rgba(234,179,8,.28);animation:gp 2.8s ease-out .55s infinite}
.btn-gold:hover{transform:translateY(-3px);box-shadow:0 14px 36px rgba(234,179,8,.55)}
@keyframes gp{0%{transform:scale(1);opacity:1}70%,100%{transform:scale(1.28);opacity:0}}
.btn-green{background:transparent;color:var(--green-dk);border:2px solid var(--green-dk);border-radius:50px;padding:.92rem 1.8rem;font-family:var(--font-sans);font-size:1rem;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:8px;transition:all .25s}
.btn-green:hover{background:var(--green-dk);color:var(--white);box-shadow:0 6px 20px rgba(21,128,61,.32)}
.btn-outline-white{background:transparent;color:var(--white);border:2px solid rgba(255,255,255,.5);border-radius:50px;padding:.75rem 1.6rem;font-family:var(--font-sans);font-size:.95rem;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:8px;transition:all .25s}
.btn-outline-white:hover{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.85)}

.stats{display:flex;gap:2rem;flex-wrap:wrap;margin-bottom:2rem}
.stat{border-left:3px solid var(--gold);padding-left:.9rem}
.stat-n{font-family:var(--font-serif);font-size:1.85rem;font-weight:700;color:var(--green-dk);line-height:1}
.stat-l{font-size:10.5px;color:var(--ink-soft);letter-spacing:.05em;margin-top:3px;text-transform:uppercase;font-weight:600}

.badges{display:flex;gap:.7rem;flex-wrap:wrap}
.badge{display:flex;align-items:center;gap:6px;background:var(--green-lt);border:1px solid rgba(22,163,74,.2);border-radius:8px;padding:.45rem .85rem;font-size:12px;font-weight:500;color:var(--ink-mid)}
.badge .ck{color:var(--green-dk);font-weight:700;font-size:13px}

/* ─── HERO VISUAL */
.visual{position:relative}
.img-frame{position:relative;border-radius:24px;aspect-ratio:1/1;background:linear-gradient(135deg,var(--green-deep) 0%,var(--green-darkest) 100%);box-shadow:var(--sh-xl);overflow:hidden}
/* image slot — drop your real Alabama home photo here */
.img-frame img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s ease}
.img-frame:hover img{transform:scale(1.04)}
.img-fade{position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(6,37,20,.4) 100%);pointer-events:none}
/* fallback illustration, hidden when image loads */
.hero-illust-bg{position:absolute;inset:0;background:linear-gradient(135deg,var(--green-deep) 0%,var(--green-darkest) 100%)}
.hero-illust-bg::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 30% 20%,rgba(234,179,8,.18) 0%,transparent 55%),radial-gradient(circle at 80% 80%,rgba(34,197,94,.22) 0%,transparent 55%)}
.hero-illust-bg .grid-p{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.04) 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(ellipse at center,black 30%,transparent 75%)}
.hero-illust-bg svg{position:absolute;inset:0;width:100%;height:100%}

/* glass cards */
.gc{position:absolute;background:rgba(255,255,255,.96);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.6);border-radius:16px;box-shadow:0 12px 36px rgba(15,92,46,.32),0 2px 8px rgba(0,0,0,.08),inset 0 1px 0 rgba(255,255,255,.95);z-index:5}
.gc-rating{bottom:-22px;left:-26px;padding:.95rem 1.2rem;display:flex;align-items:center;gap:12px;animation:bob1 3.8s ease-in-out infinite}
@keyframes bob1{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.gc-svc{top:-16px;right:-22px;padding:.85rem 1.1rem;display:flex;flex-direction:column;gap:6px;animation:bob2 2.8s ease-in-out infinite}
@keyframes bob2{0%,100%{transform:translateY(0)}50%{transform:translateY(-13px)}}
.gc-stars{display:flex;gap:2px;margin-bottom:3px}
.gc-star{color:var(--gold);font-size:14px}
.gc-rn{font-size:1.4rem;font-weight:700;color:var(--ink);line-height:1;font-family:var(--font-serif)}
.gc-rl,.gc-rc{font-size:10px;color:var(--ink-soft);white-space:nowrap;font-weight:500}
.gc-rc{opacity:.75}
.gc-row{display:flex;align-items:center;gap:10px}
.gc-ic{width:36px;height:36px;border-radius:10px;background:var(--green-lt);border:1px solid rgba(22,163,74,.25);display:flex;align-items:center;justify-content:center;color:var(--green-dk)}
.gc-st{font-size:13px;font-weight:700;color:var(--ink);white-space:nowrap}
.gc-ss{font-size:10px;color:var(--ink-soft);white-space:nowrap}
.gc-avail{display:inline-flex;align-items:center;gap:5px;background:var(--green-lt);border:1px solid rgba(22,163,74,.25);border-radius:20px;padding:3px 10px;font-size:9.5px;font-weight:700;color:var(--green-dk);letter-spacing:.06em;text-transform:uppercase;width:fit-content}
.gc-dot{width:6px;height:6px;border-radius:50%;background:var(--green-mid);animation:dcb 1.8s ease-in-out infinite}
.gc-est{position:absolute;top:30%;left:-26px;padding:.7rem 1rem;display:flex;flex-direction:column;gap:2px;animation:bob1 4.4s ease-in-out infinite}
.gc-est-label{font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--green-dk)}
.gc-est-val{font-family:var(--font-serif);font-size:1.5rem;font-weight:700;color:var(--ink);line-height:1}

/* ─── SECTION SHARED */
.section{padding:5.5rem clamp(1.5rem,5vw,4rem)}
.container{max-width:1320px;margin:0 auto}
.section-eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--green-dk);background:var(--green-lt);border:1px solid rgba(22,163,74,.25);border-radius:40px;padding:.32rem .9rem;margin-bottom:1rem}
.section-title{font-family:var(--font-serif);font-size:clamp(2rem,3.6vw,3rem);font-weight:900;color:var(--ink);line-height:1.1;margin-bottom:.85rem;letter-spacing:-.4px}
.section-title span{color:var(--green-dk)}
.section-sub{font-size:1.05rem;line-height:1.75;color:var(--ink-soft);max-width:580px}

/* ─── TRUST STRIP */
.trust{background:var(--white);border-top:3px solid var(--gold);border-bottom:1px solid var(--border-soft);padding:1.2rem clamp(1.5rem,5vw,4rem)}
.trust-inner{max-width:1320px;margin:0 auto;display:flex;justify-content:center;gap:2.5rem;flex-wrap:wrap}
.ti{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:500;color:var(--ink-soft)}
.ti-chk{width:20px;height:20px;border-radius:50%;background:var(--green);display:flex;align-items:center;justify-content:center;font-size:11px;color:white;flex-shrink:0;font-weight:700}

/* ─── MARQUEE */
.mq{background:var(--green-deep);padding:.95rem 0;overflow:hidden}
.mq-track{display:flex;width:max-content;animation:mqs 38s linear infinite}
.mq-track:hover{animation-play-state:paused}
.mq-item{display:flex;align-items:center;gap:.7rem;padding:0 2.2rem;font-size:12.5px;font-weight:600;color:rgba(255,255,255,.55);letter-spacing:.05em;white-space:nowrap}
.mq-item strong{color:rgba(255,255,255,.92)}
.mq-item::after{content:"";display:inline-block;width:5px;height:5px;border-radius:50%;background:rgba(234,179,8,.6);margin-left:2.2rem}
@keyframes mqs{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}

/* ─── CORE PROGRAMS — 4 PILLARS */
.programs{background:linear-gradient(180deg,var(--green-deep) 0%,var(--green-darkest) 100%);padding:6rem clamp(1.5rem,5vw,4rem);position:relative;overflow:hidden}
.programs::before{content:'';position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='40' cy='40' r='1.5' fill='rgba(255,255,255,0.04)'/%3E%3C/svg%3E") repeat}
.programs::after{content:'';position:absolute;top:-40%;right:-10%;width:600px;height:600px;border-radius:50%;background:radial-gradient(circle,rgba(234,179,8,.1) 0%,transparent 70%);pointer-events:none}
.programs .section-eyebrow{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.2);color:#86EFAC}
.programs .section-title{color:var(--white)}
.programs .section-title span{color:var(--gold)}
.programs .section-sub{color:rgba(255,255,255,.72);max-width:680px}
.prog-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1.25rem;margin-top:3rem;position:relative;z-index:2}
.prog-card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:0;position:relative;overflow:hidden;transition:all .35s cubic-bezier(.16,1,.3,1);cursor:pointer;backdrop-filter:blur(8px)}
.prog-card:hover{background:rgba(255,255,255,.09);transform:translateY(-6px);box-shadow:0 24px 50px rgba(0,0,0,.35);border-color:rgba(255,255,255,.22)}
.prog-card.featured{background:linear-gradient(180deg,rgba(234,179,8,.16) 0%,rgba(234,179,8,.04) 100%);border-color:rgba(234,179,8,.5)}
.prog-card.featured:hover{background:linear-gradient(180deg,rgba(234,179,8,.22) 0%,rgba(234,179,8,.06) 100%)}
.prog-badge{position:absolute;top:.9rem;right:.9rem;background:var(--gold);color:var(--ink);font-size:8.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:3px 10px;border-radius:20px;z-index:3}
.prog-art{width:100%;height:140px;border-radius:20px 20px 0 0;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
.prog-art-1{background:linear-gradient(135deg,#16A34A 0%,#15803D 100%)}
.prog-art-2{background:linear-gradient(135deg,#CA8A04 0%,#A16207 100%)}
.prog-art-3{background:linear-gradient(135deg,#22C55E 0%,#16A34A 100%)}
.prog-art-4{background:linear-gradient(135deg,#15803D 0%,#0F5C2E 100%)}
.prog-art svg{position:relative;z-index:2;width:80%;height:80%}
.prog-art-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px);background-size:32px 32px;opacity:.7}
.prog-body{padding:1.4rem 1.4rem 1.5rem}
.prog-name{font-family:var(--font-serif);font-size:1.2rem;font-weight:700;color:var(--white);margin-bottom:.45rem;letter-spacing:-.2px}
.prog-desc{font-size:.85rem;line-height:1.6;color:rgba(255,255,255,.72);margin-bottom:1rem}
.prog-features{list-style:none;margin-bottom:1.25rem}
.prog-features li{display:flex;align-items:flex-start;gap:7px;font-size:.8rem;color:rgba(255,255,255,.78);margin-bottom:.4rem}
.prog-chk{color:#86EFAC;font-size:12px;flex-shrink:0;margin-top:1px;font-weight:700}
.prog-link{display:inline-flex;align-items:center;gap:6px;font-size:.83rem;font-weight:600;color:var(--gold);text-decoration:none;transition:gap .2s}
.prog-link:hover{gap:11px}

/* ─── SERVICES GRID — premium icon cards */
.services-bg{background:var(--cream);position:relative}
.svc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.25rem;margin-top:3rem}
.svc-card{background:var(--white);border:1px solid var(--border-soft);border-radius:18px;padding:1.75rem 1.5rem;transition:all .3s cubic-bezier(.16,1,.3,1);cursor:pointer;position:relative;overflow:hidden}
.svc-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,var(--green) 0%,var(--green-mid) 50%,var(--gold) 100%);transform:scaleX(0);transform-origin:left;transition:transform .35s ease}
.svc-card:hover{border-color:var(--green);transform:translateY(-4px);box-shadow:var(--sh-md)}
.svc-card:hover::before{transform:scaleX(1)}
.svc-icon-box{width:56px;height:56px;border-radius:14px;background:linear-gradient(135deg,var(--green-lt) 0%,#BBF7D0 100%);display:flex;align-items:center;justify-content:center;margin-bottom:1.1rem;position:relative;transition:all .3s}
.svc-icon-box::after{content:'';position:absolute;inset:0;border-radius:14px;background:linear-gradient(135deg,var(--green) 0%,var(--green-mid) 100%);opacity:0;transition:opacity .3s}
.svc-card:hover .svc-icon-box::after{opacity:1}
.svc-icon-box svg{position:relative;z-index:2;width:28px;height:28px;color:var(--green-dk);transition:color .3s}
.svc-card:hover .svc-icon-box svg{color:var(--white)}
.svc-name{font-family:var(--font-serif);font-size:1.15rem;font-weight:700;color:var(--ink);margin-bottom:.4rem;letter-spacing:-.2px}
.svc-desc{font-size:.875rem;color:var(--ink-soft);line-height:1.6;margin-bottom:.9rem}
.svc-tag{display:inline-block;background:var(--green-lt);color:var(--green-dk);font-size:10px;font-weight:700;padding:3px 9px;border-radius:20px;letter-spacing:.05em;text-transform:uppercase}

/* ─── LOCATIONS */
.loc-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem;margin-top:3rem}
.loc-card{border-radius:22px;overflow:hidden;border:1px solid var(--border-soft);box-shadow:var(--sh-sm);transition:all .35s cubic-bezier(.16,1,.3,1);background:var(--white)}
.loc-card:hover{transform:translateY(-5px);box-shadow:var(--sh-md);border-color:var(--green)}
.loc-art{position:relative;height:170px;overflow:hidden;display:flex;align-items:flex-end;padding:1.1rem}
.loc-art-1{background:linear-gradient(160deg,#16A34A 0%,#15803D 60%,#0F5C2E 100%)}
.loc-art-2{background:linear-gradient(160deg,#22C55E 0%,#16A34A 50%,#15803D 100%)}
.loc-art-3{background:linear-gradient(160deg,#15803D 0%,#0F5C2E 60%,#062514 100%)}
.loc-art svg{position:absolute;inset:0;width:100%;height:100%}
.loc-art-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:24px 24px;opacity:.5}
.loc-city-name{position:relative;z-index:2;font-family:var(--font-serif);font-size:1.3rem;font-weight:700;color:var(--white);text-shadow:0 2px 8px rgba(0,0,0,.3);display:flex;align-items:center;gap:8px}
.loc-body{padding:1.4rem 1.5rem 1.6rem}
.loc-office{font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--green-dk);margin-bottom:.5rem}
.loc-addr{font-size:.875rem;color:var(--ink-mid);margin-bottom:.6rem;line-height:1.5;font-weight:500}
.loc-serves{font-size:.8rem;color:var(--ink-soft);line-height:1.55;margin-bottom:1rem}
.loc-phone{display:inline-flex;align-items:center;gap:6px;font-size:.9rem;font-weight:700;color:var(--green-dk);text-decoration:none;padding:.5rem 1.05rem;border-radius:50px;border:1.5px solid var(--green-dk);transition:all .2s}
.loc-phone:hover{background:var(--green-dk);color:var(--white)}

/* ─── REVIEWS */
.reviews-bg{background:linear-gradient(180deg,var(--green-xlt) 0%,var(--green-lt) 100%)}
.review-track-wrap{overflow:hidden;margin-top:2.5rem;position:relative}
.review-track-wrap::before,.review-track-wrap::after{content:'';position:absolute;top:0;bottom:0;width:90px;z-index:2;pointer-events:none}
.review-track-wrap::before{left:0;background:linear-gradient(90deg,var(--green-xlt),transparent)}
.review-track-wrap::after{right:0;background:linear-gradient(-90deg,var(--green-lt),transparent)}
.review-track{display:flex;gap:1.25rem;width:max-content;animation:revScroll 50s linear infinite}
.review-track:hover{animation-play-state:paused}
.rev-card{width:320px;flex-shrink:0;background:var(--white);border:1px solid var(--border-soft);border-radius:18px;padding:1.65rem;box-shadow:var(--sh-sm);position:relative}
.rev-quote{position:absolute;top:-10px;right:18px;font-family:var(--font-serif);font-size:3.5rem;color:var(--gold);line-height:1;opacity:.3}
.rev-stars{display:flex;gap:2px;margin-bottom:.8rem}
.rev-star{color:var(--gold);font-size:14px}
.rev-text{font-size:.92rem;line-height:1.65;color:var(--ink-mid);margin-bottom:1.1rem;font-style:italic}
.rev-who{display:flex;align-items:center;gap:10px;padding-top:1rem;border-top:1px solid var(--border-soft)}
.rev-avatar{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--green) 0%,var(--green-mid) 100%);color:white;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;flex-shrink:0;box-shadow:0 2px 8px rgba(22,163,74,.3)}
.rev-name{font-size:.88rem;font-weight:600;color:var(--ink)}
.rev-loc{font-size:.78rem;color:var(--ink-soft)}
@keyframes revScroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}

/* ─── PLANS */
.plans-bg{background:var(--white)}
.plans-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5rem;margin-top:3rem}
.plan-card{border-radius:22px;border:1.5px solid var(--border-soft);padding:2.1rem 1.85rem;position:relative;transition:all .3s;background:var(--white)}
.plan-card:hover{transform:translateY(-5px);box-shadow:var(--sh-md)}
.plan-card.featured{border-color:var(--green);box-shadow:0 0 0 3px rgba(22,163,74,.1),var(--sh-md);background:linear-gradient(180deg,#F8FFF9 0%,var(--white) 50%)}
.plan-tag{position:absolute;top:-13px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,var(--green) 0%,var(--green-mid) 100%);color:white;font-size:9.5px;font-weight:700;padding:5px 16px;border-radius:20px;white-space:nowrap;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 4px 14px rgba(22,163,74,.4)}
.plan-name{font-family:var(--font-serif);font-size:1.4rem;font-weight:700;color:var(--ink);margin-bottom:.5rem}
.plan-icon-row{display:flex;align-items:center;gap:.45rem;margin-bottom:.85rem;flex-wrap:wrap}
.plan-icon-pill{display:inline-flex;align-items:center;gap:5px;background:var(--green-lt);border:1px solid rgba(22,163,74,.25);border-radius:30px;padding:4px 11px;font-size:11px;font-weight:600;color:var(--green-dk)}
.plan-icon-pill svg{width:11px;height:11px}
.plan-tag-line{font-size:.88rem;color:var(--ink-soft);margin-bottom:1.3rem;line-height:1.5;font-style:italic}
.plan-price{margin-bottom:1.4rem}
.plan-price sup{font-size:1.1rem;font-weight:700;color:var(--green-dk);vertical-align:top;margin-top:.4rem;display:inline-block}
.plan-price .num{font-size:3rem;font-weight:700;color:var(--green-dk);font-family:var(--font-serif);line-height:1}
.plan-price .per{font-size:.85rem;color:var(--ink-soft);margin-left:2px}
.plan-price-note{font-size:11px;color:var(--ink-soft);margin-top:.4rem;display:block}
.plan-features{list-style:none;margin-bottom:1.6rem}
.plan-features li{display:flex;align-items:flex-start;gap:9px;font-size:.88rem;color:var(--ink-mid);margin-bottom:.55rem;line-height:1.5}
.plan-chk{color:var(--green);font-weight:700;flex-shrink:0;margin-top:2px}
.plan-cta{display:block;text-align:center;background:var(--green-dk);color:var(--white);border:none;border-radius:50px;padding:.85rem;font-family:var(--font-sans);font-size:.95rem;font-weight:700;cursor:pointer;text-decoration:none;transition:all .2s}
.plan-cta:hover{background:var(--green-deep);transform:translateY(-1px);box-shadow:0 6px 16px rgba(15,92,46,.32)}
.plan-card.featured .plan-cta{background:var(--gold);color:var(--ink)}
.plan-card.featured .plan-cta:hover{background:var(--gold-dk);box-shadow:0 6px 16px rgba(234,179,8,.45)}

/* coupons */
.coupon-row{display:flex;gap:1rem;flex-wrap:wrap;margin-top:2.5rem}
.coupon{flex:1;min-width:240px;border-radius:var(--r);padding:1.4rem 1.3rem;text-align:center;position:relative;overflow:hidden}
.coupon-1{background:var(--gold-lt);border:2px dashed var(--gold)}
.coupon-2{background:var(--green-lt);border:2px dashed var(--green)}
.coupon-3{background:var(--green-lt);border:2px dashed var(--green-dk)}
.coupon-icon{width:42px;height:42px;border-radius:12px;background:var(--white);display:flex;align-items:center;justify-content:center;margin:0 auto .65rem;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.coupon-title{font-family:var(--font-serif);font-size:1.05rem;margin-bottom:.3rem;font-weight:700;color:var(--ink)}
.coupon-sub{font-size:.8rem;color:var(--ink-soft);line-height:1.5}

/* ─── BUNDLE BANNER */
.bundle{background:linear-gradient(135deg,var(--green) 0%,var(--green-dk) 50%,var(--green-deep) 100%);padding:3.5rem clamp(1.5rem,5vw,4rem);text-align:center;position:relative;overflow:hidden}
.bundle::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 20% 50%,rgba(234,179,8,.14) 0%,transparent 50%),radial-gradient(circle at 80% 50%,rgba(134,239,172,.12) 0%,transparent 50%);pointer-events:none}
.bundle-inner{position:relative;z-index:2}
.bundle-title{font-family:var(--font-serif);font-size:clamp(1.6rem,3vw,2.3rem);font-weight:700;color:var(--white);margin-bottom:.6rem;letter-spacing:-.3px}
.bundle-sub{color:rgba(255,255,255,.82);margin-bottom:1.8rem;font-size:1.02rem}
.bundle-pills{display:flex;justify-content:center;gap:.85rem;flex-wrap:wrap;margin-bottom:2rem}
.bundle-pill{background:rgba(255,255,255,.13);border:1px solid rgba(255,255,255,.27);border-radius:50px;padding:.5rem 1.15rem;font-size:.875rem;color:rgba(255,255,255,.92);font-weight:500}
.bundle-pill strong{color:var(--gold);font-weight:700}

/* ─── FOOTER */
.legacy-footer-unused{background:var(--ink);color:rgba(255,255,255,.7);padding:4.5rem clamp(1.5rem,5vw,4rem) 2rem;position:relative}
.legacy-footer-unused::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,var(--green) 0%,var(--gold) 50%,var(--green) 100%)}
.footer-grid{max-width:1320px;margin:0 auto;display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:3rem;margin-bottom:3rem}
.footer-brand{font-size:.9rem;line-height:1.7;color:rgba(255,255,255,.55)}
.footer-brand strong{color:var(--white);display:block;margin-bottom:.6rem;font-size:1.05rem;font-family:var(--font-serif)}
.footer-phone{color:var(--gold);text-decoration:none;font-weight:600;font-size:.875rem;display:inline-block;margin-top:.4rem;transition:color .2s}
.footer-phone:hover{color:#FCD34D}
.footer-head{font-size:.8rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.45);margin-bottom:1.1rem}
.footer-links{list-style:none}
.footer-links li{margin-bottom:.55rem}
.footer-links a{color:rgba(255,255,255,.6);text-decoration:none;font-size:.875rem;transition:color .2s}
.footer-links a:hover{color:var(--gold)}
.footer-bottom{max-width:1320px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;border-top:1px solid rgba(255,255,255,.08);padding-top:1.5rem;font-size:.8rem;color:rgba(255,255,255,.35)}
.footer-bottom a{color:rgba(255,255,255,.35);text-decoration:none;transition:color .2s}
.footer-bottom a:hover{color:rgba(255,255,255,.6)}

/* ─── RESPONSIVE */
@media(max-width:1100px){
  .prog-grid{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:1000px){
  .hero-inner,.loc-grid,.plans-grid{grid-template-columns:1fr}
  .svc-grid{grid-template-columns:repeat(2,1fr)}
  .nav-links{display:none}
  .logo-wrap{width:240px}
  .hero-wash{display:none}
  .footer-grid{grid-template-columns:1fr 1fr}
  /* Heritage block stacks on tablet */
  section[style*="background:var(--cream)"] .container > div{grid-template-columns:1fr !important;gap:2.5rem !important}
}
@media(max-width:600px){
  .hero h1{font-size:2.1rem}
  .svc-grid,.prog-grid{grid-template-columns:1fr}
  .footer-grid{grid-template-columns:1fr}
  .logo-wrap{width:200px}
  .nav-inner{height:78px}
  .section{padding:4rem 1.5rem}
  .visual{display:none} /* hide hero truck photo only on phone, keeps tablet rich */
}

/* ─── CITY HERO */
.city-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,var(--green-deep) 0%,var(--green-dk) 50%,var(--green) 100%);padding:5rem clamp(1.5rem,5vw,4rem) 5rem;color:#fff}
.city-hero::before{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='rgba(255,255,255,0.06)' stroke-width='1'%3E%3Cpath d='M30 0 Q30 30 60 30'/%3E%3Cpath d='M0 30 Q30 30 30 60'/%3E%3C/g%3E%3C/svg%3E") repeat;opacity:.7;pointer-events:none}
.city-hero-inner{position:relative;z-index:2;max-width:1320px;margin:0 auto;display:grid;grid-template-columns:1.1fr 1fr;gap:4rem;align-items:center}
.city-eyebrow{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:40px;padding:.4rem 1rem;margin-bottom:1.4rem;backdrop-filter:blur(8px)}
.city-eyebrow-txt{font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:rgba(255,255,255,.92)}
.city-hero h1{font-family:var(--font-serif);font-size:clamp(2.6rem,5vw,4.4rem);font-weight:900;line-height:1.02;color:#fff;margin-bottom:1.2rem;letter-spacing:-.5px}
.city-hero h1 em{color:var(--gold);font-style:italic;display:block;font-weight:700}
.city-hero-sub{font-size:1.1rem;line-height:1.7;color:rgba(255,255,255,.88);max-width:520px;margin-bottom:2rem}
.city-stats{display:flex;gap:1.6rem;flex-wrap:wrap;margin-bottom:2rem}
.city-stat{border-left:3px solid var(--gold);padding-left:.9rem}
.city-stat-n{font-family:var(--font-serif);font-size:1.85rem;font-weight:700;color:#fff;line-height:1}
.city-stat-l{font-size:10.5px;color:rgba(255,255,255,.75);letter-spacing:.05em;margin-top:3px;text-transform:uppercase;font-weight:600}
.city-cta-row{display:flex;gap:.9rem;flex-wrap:wrap}
.city-art-box{position:relative;border-radius:24px;overflow:hidden;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);aspect-ratio:5/4;backdrop-filter:blur(4px)}
.city-art-box svg{position:absolute;inset:0;width:100%;height:100%}
.city-art-name{position:absolute;bottom:1.4rem;left:1.6rem;font-family:var(--font-serif);font-size:1.6rem;font-weight:700;color:#fff;letter-spacing:.5px;z-index:3;text-shadow:0 2px 8px rgba(0,0,0,.35)}

/* ─── NEIGHBORHOODS */
.nbhd-section{padding:5rem clamp(1.5rem,5vw,4rem);background:var(--cream)}
.nbhd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:.7rem;max-width:1100px;margin:2rem auto 0}
.nbhd-chip{background:#fff;border:1.5px solid var(--border);border-radius:50px;padding:.7rem 1.2rem;font-size:13px;font-weight:600;color:var(--green-dk);text-align:center;transition:all .25s;cursor:default}
.nbhd-chip:hover{background:var(--green-lt);border-color:var(--green);transform:translateY(-2px);box-shadow:var(--sh-sm)}

/* ─── WHY HERE */
.whyhere{padding:5rem clamp(1.5rem,5vw,4rem);background:var(--white)}
.whyhere-inner{max-width:920px;margin:0 auto;text-align:center}
.whyhere h2{font-family:var(--font-serif);font-size:clamp(1.8rem,3.5vw,2.6rem);font-weight:900;color:var(--ink);margin-bottom:1.4rem;line-height:1.1}
.whyhere h2 span{color:var(--green-dk);font-style:italic}
.whyhere p{font-size:1.15rem;line-height:1.75;color:var(--ink-soft);max-width:720px;margin:0 auto}

/* ─── OFFICE CARD */
.office-cta{padding:4rem clamp(1.5rem,5vw,4rem);background:linear-gradient(135deg,var(--green-deep) 0%,var(--green-darkest) 100%);color:#fff}
.office-cta-inner{max-width:920px;margin:0 auto;text-align:center}
.office-cta h3{font-family:var(--font-serif);font-size:clamp(1.6rem,3vw,2.2rem);font-weight:900;color:#fff;margin-bottom:.6rem}
.office-cta-addr{font-size:1.05rem;color:rgba(255,255,255,.85);margin-bottom:1.6rem}
.office-cta-row{display:flex;justify-content:center;gap:1rem;flex-wrap:wrap}

@media(max-width:1000px){
  .city-hero-inner{grid-template-columns:1fr}
  .city-art-box{aspect-ratio:16/9}
}

/* ─── SERVICE HERO */
.svc-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,var(--green-deep) 0%,var(--green-dk) 50%,var(--green) 100%);padding:5rem clamp(1.5rem,5vw,4rem) 5rem;color:#fff}
.svc-hero::before{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='rgba(255,255,255,0.06)' stroke-width='1'%3E%3Cpath d='M30 0 Q30 30 60 30'/%3E%3Cpath d='M0 30 Q30 30 30 60'/%3E%3C/g%3E%3C/svg%3E") repeat;opacity:.7;pointer-events:none}
.svc-hero-inner{position:relative;z-index:2;max-width:1320px;margin:0 auto;display:grid;grid-template-columns:1.1fr 1fr;gap:4rem;align-items:center}
.svc-hero h1{font-family:var(--font-serif);font-size:clamp(2.6rem,5vw,4.4rem);font-weight:900;line-height:1.02;color:#fff;margin-bottom:1.2rem;letter-spacing:-.5px}
.svc-hero h1 em{color:var(--gold);font-style:italic;display:block;font-weight:700}
.svc-hero-sub{font-size:1.15rem;line-height:1.7;color:rgba(255,255,255,.88);max-width:540px;margin-bottom:2rem}
.svc-price-card{display:inline-flex;align-items:baseline;gap:.6rem;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:14px;padding:1rem 1.4rem;margin-bottom:1.8rem;backdrop-filter:blur(8px)}
.svc-price-card .price{font-family:var(--font-serif);font-size:1.9rem;font-weight:900;color:var(--gold)}
.svc-price-card .price-sub{font-size:13px;color:rgba(255,255,255,.78);font-weight:500}
.svc-features{display:grid;grid-template-columns:1fr 1fr;gap:.6rem .9rem;margin-bottom:2rem}
.svc-feat{font-size:13.5px;color:rgba(255,255,255,.92);display:flex;align-items:flex-start;gap:.6rem;font-weight:500}
.svc-feat::before{content:"✓";color:var(--gold);font-weight:900;flex-shrink:0}
.svc-art-box{position:relative;border-radius:24px;overflow:hidden;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.15);aspect-ratio:5/4;backdrop-filter:blur(4px)}
.svc-art-box svg{position:absolute;inset:0;width:100%;height:100%}

/* ─── INCLUDES */
.svc-intro{padding:4.5rem clamp(1.5rem,5vw,4rem) 1rem;background:#fff}
.svc-intro .container{max-width:880px}
.svc-intro-p{font-size:1.07rem;line-height:1.85;color:var(--ink-soft);margin:0 0 1.25rem}
.svc-intro-p:first-child{font-size:1.18rem;color:var(--ink);font-weight:500}
.svc-intro-p strong{color:var(--green-deep);font-weight:700}
.includes{padding:5rem clamp(1.5rem,5vw,4rem);background:var(--cream)}
.includes-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1.4rem;max-width:1180px;margin:2.4rem auto 0}
.include-card{background:#fff;border:1px solid var(--border);border-radius:16px;padding:1.6rem 1.5rem;transition:transform .25s,box-shadow .25s}
.include-card:hover{transform:translateY(-4px);box-shadow:var(--sh-md)}
.include-title{font-family:var(--font-serif);font-size:1.15rem;font-weight:700;color:var(--green-dk);margin-bottom:.6rem;line-height:1.25}
.include-desc{font-size:14px;color:var(--ink-soft);line-height:1.55}

/* ─── WEDGE (why us) */
.wedge{padding:5rem clamp(1.5rem,5vw,4rem);background:#fff}
.wedge-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1.6rem;max-width:1180px;margin:2.4rem auto 0}
.wedge-card{background:linear-gradient(135deg,var(--green-xlt) 0%,#fff 100%);border:1.5px solid var(--border);border-radius:18px;padding:1.8rem 1.6rem;position:relative;overflow:hidden}
.wedge-card::before{content:"";position:absolute;top:0;left:0;width:5px;height:100%;background:linear-gradient(180deg,var(--gold) 0%,var(--gold-deep) 100%)}
.wedge-lead{font-family:var(--font-serif);font-size:1.25rem;font-weight:700;color:var(--green-deep);margin-bottom:.7rem;line-height:1.2}
.wedge-body{font-size:14.5px;color:var(--ink-mid);line-height:1.65}

/* ─── FAQ */
.faqs{padding:5rem clamp(1.5rem,5vw,4rem);background:var(--cream)}
.faq-list{max-width:880px;margin:2.4rem auto 0}
.faq-item{background:#fff;border:1px solid var(--border);border-radius:14px;margin-bottom:.85rem;overflow:hidden;transition:box-shadow .25s}
.faq-item:hover{box-shadow:var(--sh-sm)}
.faq-q{padding:1.2rem 1.4rem;font-family:var(--font-sans);font-size:1.02rem;font-weight:700;color:var(--green-deep);cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:1rem;line-height:1.3}
.faq-q::after{content:"+";font-size:1.6rem;color:var(--gold);font-weight:900;flex-shrink:0;transition:transform .25s}
.faq-item[open] .faq-q::after{transform:rotate(45deg)}
.faq-a{padding:0 1.4rem 1.4rem;font-size:14.5px;color:var(--ink-soft);line-height:1.7}

/* ─── PESTS WE TREAT */
.pests{padding:5rem clamp(1.5rem,5vw,4rem);background:#fff}
.pests .container{max-width:1180px}
.pests-intro{font-size:1.02rem;line-height:1.7;color:var(--ink-soft);max-width:760px;margin:.4rem 0 0}
.pests-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1.2rem;margin:2.4rem 0 0}
.pest-card{background:linear-gradient(135deg,var(--green-xlt) 0%,#fff 100%);border:1px solid var(--border);border-radius:16px;padding:1.4rem 1.4rem;transition:transform .25s,box-shadow .25s}
.pest-card:hover{transform:translateY(-4px);box-shadow:var(--sh-md)}
.pest-name{font-family:var(--font-serif);font-size:1.18rem;font-weight:700;color:var(--green-dk);margin-bottom:.5rem}
.pest-desc{font-size:14px;color:var(--ink-soft);line-height:1.6}
.pests-more-label{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--green-dk);margin:2.4rem 0 1rem}
.pest-chips{display:flex;flex-wrap:wrap;gap:.55rem}
.pest-chip{background:var(--green-lt);border:1px solid rgba(22,163,74,.22);border-radius:50px;padding:.45rem 1rem;font-size:13px;font-weight:600;color:var(--green-deep)}

@media(max-width:1000px){
  .svc-hero-inner{grid-template-columns:1fr}
  .svc-art-box{aspect-ratio:16/9}
  .svc-features{grid-template-columns:1fr}
}
@media(max-width:560px){
  .svc-price-card{flex-wrap:wrap;gap:.2rem .6rem;padding:.9rem 1.2rem}
  .svc-price-card .price{font-size:1.6rem;white-space:nowrap}
  .svc-price-card .price-sub{flex-basis:100%}
}
`;
