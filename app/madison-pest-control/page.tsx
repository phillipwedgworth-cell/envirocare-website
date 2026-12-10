import type { Metadata } from "next";
import ComboPage, { type ComboContent } from "@/components/ComboPage";
import { PRICING } from "@/data/pricing";

const TITLE = "Pest Control in Madison, AL | EnviroCare";
const DESC =
  "Recurring pest control in Madison, AL: exterior service every other month, interior treatment when needed and covered re-service. Request a quote.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "./" },
  openGraph: { url: 'https://www.envirocarellc.com/madison-pest-control', title: TITLE, description: DESC, images: ["/og/og-madison.png"], type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/og/og-madison.png"] },
};

const c: ComboContent = {
  eyebrow: "Pest Control · Madison, Alabama",
  h1: "Pest Control in Madison,",
  h1Accent: "Built for a City That's Still Being Built.",
  intro: [
    "EnviroCare provides recurring residential pest control in Madison, Alabama, including exterior perimeter service every other month, interior treatment when needed and covered re-service between scheduled visits. The North Alabama team can confirm service availability and provide a quote for your address.",
    "New construction around Clift Farm, Town Madison and County Line Road and established homes near Mill Creek can present different pest issues. At the first visit, discuss entry points, moisture, the pests you have noticed and the parts of your property that need attention.",
  ],
  anglesHeading: "What pest pressure looks like in Madison specifically",
  localAngles: [
    {
      title: "New-construction ant surges",
      body: "If ants appear in a new home, note where you see trails, including slab edges, doors and utility penetrations. Identifying the ant and its entry points helps determine the treatment approach.",
    },
    {
      title: "Moisture around foundations",
      body: "Check for damp areas near the foundation and garage, especially after rain. Crickets, millipedes and other occasional invaders may be associated with moisture and sheltered entry points. Discuss those conditions during the service visit.",
    },
    {
      title: "Greenway and creek-line spiders",
      body: "For homes near the Bradford Creek greenway or Mill Creek, note where spiders, webs and insects are appearing. The technician can assess accessible entry points and explain which treatments are included.",
    },
    {
      title: "Transplant-friendly, contract-honest",
      body: "A lot of Madison is new to Alabama — Redstone, defense, aerospace. If you've never dealt with Southern pest pressure, we'll walk the property with you on the first visit and explain what's normal here, what isn't, and exactly what the plan covers.",
    },
  ],
  price: {
    label: "Bi-Monthly Pest Control — Madison",
    amount: `From $${PRICING.plans.pest.fromMonthly}/mo`,
    sub: `$${PRICING.plans.pest.startup} initial service (reg. $${PRICING.initialServiceRegular}, 50% off) · ${PRICING.achFootnoteShort}`,
    bullets: [
      "Every-other-month exterior perimeter treatment",
      "30+ Alabama pests covered",
      "Covered re-service between scheduled visits at no extra charge",
      "Interior treated on request — no extra charge",
      "EPA-registered products applied per label directions",
    ],
  },
  faqs: [
    {
      q: "Why am I seeing ants in a brand-new Madison house?",
      a: "New construction can disturb pest habitats. Ants may enter a house through small gaps around doors, slabs or utility lines. Note where trails appear and ask the technician to identify the ants and recommend an appropriate approach.",
    },
    {
      q: "Do you treat inside the house or just outside?",
      a: "The program is exterior-first. Interior treatment is included when needed, and covered re-service between scheduled visits is available at no extra charge. Contact the office to discuss the pest and arrange service.",
    },
    {
      q: "What happens if pests show up between visits?",
      a: "Covered re-service between scheduled visits is part of the plan. Contact the office if a covered pest returns and describe where you are seeing activity.",
    },
    {
      q: "Does paying monthly mean I receive a pest control visit every month?",
      a: `No. The bi-monthly pest plan has six scheduled visits per year. ${PRICING.achTerms} Ask the office to explain the initial service and ongoing charges before signing.`,
    },
    {
      q: "Does the Madison plan cover mosquitoes, fire ants, or termites?",
      a: `Those are separate services — mosquito treatment runs seasonally March through October, fire ant control is priced by yard size, and termite protection is quoted after a free termite inspection. Many Madison customers pair one or more with pest control for one technician and one invoice.`,
    },
  ],
  office: { name: "North Alabama Office", phone: "(256) 937-7676", tel: "2569377676", address: "7027 Old Madison Pike Ste 108, Huntsville, AL 35806" },
  cityHub: { name: "Madison Service Area", href: "/madison" },
  servicePage: { name: "Pest Control Service", href: "/services/pest-control" },
  related: [
    { name: "Madison exterminator and pest identification", href: "/madison-exterminator" },
    { name: "Pest control pricing and plan details", href: "/pricing" },
    { name: "Huntsville termite protection", href: "/huntsville-termite-control" },
  ],
  schemaName: "EnviroCare Pest Control — Madison, AL",
  city: "Madison",
  serviceType: "Pest control",
  offers: ["fireAnt", "mosquito"],
  canonicalPath: "/madison-pest-control",
};

export default function Page() {
  return <ComboPage c={c} />;
}
