// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: data/services.ts
// Commit: feat(seo): money-page titles/H1s target the queries GSC already shows them for
// Push: main
// ─────────────────────────────────────
// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: data/services.ts
// Commit: fix(content+compliance): fire ant $150/most yards + 1-yr warranty; Mosquito+Tick excludes fleas; remove 'safe' and 'same technician' claims
// Push: main
// ─────────────────────────────────────
// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: data/services.ts
// Commit: fix(compliance): remove banned terms from service copy — 'guarantee' on $1M coverage, 'Bundle' wording, 'same tech' promise, 'safe' in FAQs
// Push: main
// ───────────────────────────────────

// data/services.ts — EnviroCare service catalog
// May 16, 2026 — Stage 2 of v2 site-wide rebrand
// Jun 14, 2026 — added pestsFeatured/pestsMore to pest-control (rank-protection for 301'd pest-library keywords)
// Real services only — NO bed bug, NO wildlife, NO bee/wasp removal

export type ServiceArt = 'pest' | 'termite' | 'mosquito' | 'tick' | 'fireant' | 'flea' | 'builder' | 'wdo' | 'commercial';

export type Service = {
  slug: string;
  name: string;
  shortName: string;
  category: 'core' | 'specialty';
  serviceArt: ServiceArt;
  price?: string;       // e.g. "$35/mo ACH"
  priceSub?: string;    // e.g. "or $70 bi-monthly"
  metaTitle: string;
  metaDescription: string;
  heroEyebrow: string;
  heroTagline: string;
  heroSubhead: string;
  features: string[];
  includes: { title: string; desc: string }[];
  wedgePoints: { lead: string; body: string }[];   // differentiation vs competitors
  faqs: { q: string; a: string }[];
  intro?: string[];                                   // long-form SEO body copy (rendered after hero)
  pestsFeatured?: { name: string; desc: string }[];   // named + described pests (SEO topical relevance)
  pestsMore?: string[];                                // additional covered pests (chip list)
  /**
   * Contextual in-body links to deeper reference pages. Rendered as real
   * anchors in the server HTML so they are crawlable without JS — added
   * 2026-08-08 because /faq/mosquito and /faq/termite-warranty existed in the
   * sitemap while being linked from nowhere in the codebase.
   */
  relatedLinks?: { href: string; label: string; note: string }[];
  /**
   * "Near you" hub links — crawlable anchors from a statewide service page to the
   * local pages that own city-level intent (added 2026-09-30). The service is
   * explained once here; each local page supplies the city-specific detail, so
   * this list is links plus a one-line office note, never duplicated copy.
   */
  nearYou?: { heading: string; lede: string; links: { href: string; label: string; note: string }[] };
};

export const SERVICES: Service[] = [
  // ── CORE 4
  {
    slug: 'pest-control',
    name: 'Pest Control',
    shortName: 'Pest',
    category: 'core',
    serviceArt: 'pest',
    price: '$35/mo ACH',
    priceSub: 'or $70 bi-monthly',
    metaTitle: 'Pest Control Services & Plans in Alabama | From $35/mo | EnviroCare',
    metaDescription: 'Bi-monthly home pest control for ants, roaches, spiders and more across EnviroCare service areas in Alabama. Four local offices serving surrounding communities.',
    heroEyebrow: 'Year-Round Pest Defense',
    heroTagline: 'Bi-Monthly Pest Control',
    heroSubhead: 'Bi-monthly perimeter service against ants, roaches, spiders & 30+ pests. Free re-services, two ways to pay, family-owned since 1958.',
    features: [
      'Bi-monthly exterior treatment',
      '30+ common pests covered',
      'Re-service between visits',
      'Familiar local team, prioritized scheduling',
      'EPA-registered, applied per label',
      'Sentricon® termite protection available',
    ],
    includes: [
      { title: 'Perimeter Treatment', desc: 'Targeted application around the foundation, door frames, and entry points where pests enter.' },
      { title: 'Eaves & Webbing', desc: 'Spider web knockdown and eave treatment that discourages wasps from building, at every visit. Active nests are an add-on.' },
      { title: 'Interior Treatment When Needed', desc: 'Visits focus on the exterior. If pests are active inside, your technician treats inside as needed, and if covered pests come back between scheduled visits, we return at no extra charge.' },
      { title: 'EPA-Registered', desc: 'EPA-registered products applied per label directions.' },
    ],
    wedgePoints: [
      { lead: 'Pay per visit', body: 'Pay as you go, every other month — we earn your business every time. Monthly plans use a 12-month ACH billing agreement with equal, averaged payments.' },
      { lead: 'Familiar local team', body: 'A familiar local team from your nearby office that gets to know your home: your dog\'s name, your gate code.' },
      { lead: 'Familiar local team', body: 'A local crew that knows your area, with urgent issues prioritized.' },
    ],
    faqs: [
      { q: 'Why bi-monthly instead of quarterly?', a: 'Exterior barrier products typically wear down after about 60 days. A quarterly (90-day) plan leaves roughly a month each cycle with no active barrier — which is when pests return. Bi-monthly re-treats every 60 days, right as the previous application wears off, so there\'s no gap.' },
      { q: 'What pests does the regular service cover?', a: 'Ants, cockroaches, spiders, silverfish, crickets, earwigs, and the common occasional invaders. Fire ants, fleas, and ticks are handled as separate targeted treatments, and stinging insects like wasps, hornets, and carpenter bees are available to pest customers as an add-on for an additional charge.' },
      { q: 'How much does pest control cost?', a: 'About $35/month on auto-draft, or $70 per bi-monthly service. There\'s a quarterly option around $98. The one-time initial service is $150 standard — $75 while our 50%-off initial-service offer runs.' },
      { q: 'What if pests show up between visits?', a: 'Let us know and we\'ll come back out between scheduled services.' },
      { q: 'Do you treat inside the home?', a: 'Our standard service focuses on the exterior perimeter to stop pests before they get in, and we treat interior areas as needed. Fleas specifically require a dedicated interior service.' },
      { q: 'What happens on the first visit?', a: 'Your technician starts by asking where you have seen activity, then walks the full perimeter: the foundation, doors and garage seals, the places where utility lines enter the wall, mulch against the slab, and the eaves. The exterior treatment goes where insects actually travel, interior areas are treated as needed, and you will hear what was found and what to watch for. You do not need to clean the house first; just have the problem areas reachable and pets secured.' },
    ],
    intro: [
      'Most pest problems aren\'t a one-time event — they\'re constant pressure from outside trying to get in. The real question isn\'t whether your home gets treated, it\'s whether the protective barrier is still working when the bugs show up. That\'s where EnviroCare\'s bi-monthly service is built differently, across Birmingham, Huntsville, Lake Martin, and Auburn.',
      'Here\'s something most homeowners are never told: the exterior barrier products that keep pests out typically break down after about 60 days — sooner in Alabama heat, sun, and rain. A standard quarterly plan treats every 90 days, which leaves roughly a month each cycle where the barrier has worn off and nothing new has been applied. That gap is when the ants and roaches come back. Our bi-monthly service treats every 60 days, re-applying the barrier right as the previous treatment wears off, so there\'s no open window for pests to exploit.',
      'Our regular service handles the common household pests that pressure Alabama homes — ants (excluding fire ants), cockroaches, spiders, silverfish, crickets, and earwigs, with eave treatment that discourages wasps from building (active nests are an add-on). We treat the exterior perimeter — entry points, foundation, eaves, and the zones where pests get in — so we\'re stopping them before they\'re inside. If something does show up between visits, we\'ll come back out. Some pests need their own targeted treatment and aren\'t part of the standard plan: fire ants, fleas (an interior service), and ticks (a seasonal yard treatment).',
      'Straightforward pricing: about $35/month on auto-draft (ACH), or $70 per bi-monthly service. A quarterly option runs about $98. The one-time initial service is $150 standard — $75 while our 50%-off initial-service offer runs. We serve Birmingham, Alabaster, Hoover, Mountain Brook, Vestavia Hills, Homewood, Trussville, and Chelsea; Huntsville, Madison, and Athens; and Alexander City, Lake Martin, and Auburn. A familiar local team handles your home whenever possible.',
    ],
    pestsFeatured: [
      { name: 'Millipede Control', desc: 'Slow, many-legged invaders that pour indoors by the dozen after heavy Alabama rain — along garages, baseboards, and foundation lines. Our perimeter barrier stops them at the door.' },
      { name: 'Centipede Control', desc: 'Fast, leggy hunters that turn up in bathrooms, basements, and crawlspaces chasing other insects. We treat the harborage points where they enter.' },
      { name: 'Cricket Control', desc: 'House and camel crickets that chirp through walls and chew paper and fabric — common in Alabama garages and crawlspaces. Treated at every bi-monthly visit.' },
      { name: 'Earwig Control', desc: 'Pincer-tailed insects that gather under mulch, pots, and door thresholds, then slip inside during dry spells. We knock down the outdoor population before they get in.' },
      { name: 'Spider Control', desc: 'House spiders, wolf spiders, and their webs knocked down at eaves, corners, and entry points on every visit, plus the perimeter treated to cut off their food source.' },
      { name: 'Silverfish Control', desc: 'Moisture-loving insects that damage books, wallpaper, and stored paper in closets, attics, and bathrooms. Targeted where they hide and breed.' },
      { name: 'Scorpion Control', desc: 'Alabama\'s native Hentz striped and southern devil scorpions wander into garages, crawlspaces, and laundry rooms hunting other insects — most often after rain. We treat the foundation, harborage zones, and the insect prey that draws them in.' },
    ],
    pestsMore: [
      'Odorous house ants','Little black ants','Carpenter ants',
      'American roaches','German roaches','Smokybrown roaches','Oriental roaches',
      'Pillbugs (roly-polies)','Stink bugs','Boxelder bugs','Ground beetles',
      'Asian lady beetles','Pantry weevils',
      'House flies','Fruit flies','Gnats',
      'House mice','Roof rats','Norway rats',
    ],
    nearYou: {
      heading: 'Pest Control Near You',
      lede: 'The service above is the same everywhere we work. What changes by town is the pest pressure, the neighborhoods, and the office that answers the phone — each local page covers that detail.',
      links: [
        { href: '/birmingham', label: 'Birmingham pest control', note: 'Jefferson County · 2120 16th Ave S · (205) 991-2882' },
        { href: '/alabaster', label: 'Alabaster pest control', note: 'Shelby County · 2025 Butler Rd · (205) 940-6360' },
        { href: '/helena', label: 'Helena pest control', note: 'Shelby County · Alabaster office' },
        { href: '/chelsea', label: 'Chelsea pest control', note: 'Shelby County · Alabaster office' },
        { href: '/trussville', label: 'Trussville pest control', note: 'Jefferson / St. Clair · Birmingham office' },
        { href: '/huntsville', label: 'Huntsville pest control', note: 'North Alabama · 7027 Old Madison Pike · (256) 937-7676' },
        { href: '/madison', label: 'Madison pest control', note: 'North Alabama · Huntsville office' },
        { href: '/decatur', label: 'Decatur pest control', note: 'Morgan County · Huntsville office' },
        { href: '/alexander-city', label: 'Alexander City pest control', note: 'Lake Martin · 1785 Tallapoosa St · (256) 234-6162' },
        { href: '/lake-martin', label: 'Lake Martin pest control', note: 'Lake homes and cabins · Alex City office' },
        { href: '/auburn', label: 'Auburn pest control', note: 'Lee County · (334) 332-3321' },
        { href: '/opelika', label: 'Opelika pest control', note: 'Lee County · (334) 332-3321' },
      ],
    },
  },
  {
    slug: 'termite-control',
    relatedLinks: [
      // 2026-11-27: hub that links every termite, Sentricon and WDO page.
      { href: '/termite-protection-alabama', label: 'the Alabama termite protection guide', note: 'Comparing termite bonds, Sentricon® and WDO letters? Start with' },
      // 2026-10-17 (Ahrefs): Google ranked THIS page #11 for "termite control birmingham"
      // ($18.58 CPC) instead of the dedicated city page. Point the Birmingham intent there.
      { href: '/birmingham-termite-control', label: 'termite control in Birmingham', note: 'Jefferson or St. Clair County homeowner? See' },
      { href: '/huntsville-termite-control', label: 'termite control in Huntsville', note: 'North Alabama homeowner? See' },
      { href: '/faq/termite-warranty', label: 'what the $1,000,000 damage repair coverage actually covers, subject to the terms of the agreement', note: 'Before you compare our termite protection against another company’s, it is worth reading' },
      { href: '/blog/is-sentricon-worth-it', label: 'Is Sentricon worth it?', note: 'Weighing the cost of a bait system against what it protects? A Certified Sentricon Specialist answers' },
      { href: '/blog/sentricon-vs-liquid-termite-treatment', label: 'Sentricon vs. liquid termite treatment', note: 'If you have been quoted a trench-and-drill liquid barrier instead, compare the two in' },
      // 2026-11-16: independent source for the method comparison (work order step 6). Read live that day.
      // Cited for how the methods differ only; it says nothing about EnviroCare's prices, coverage or agreement.
      { href: 'https://www.aces.edu/blog/topics/home/subterranean-termite-control-products-for-alabamians/', label: 'Subterranean Termite Control Products for Alabamians (Alabama Cooperative Extension System, ANR-1252)', note: 'For an independent explanation of how liquid termiticides and bait systems differ, see' },
    ],
    name: 'Termite Control',
    shortName: 'Termite',
    category: 'core',
    serviceArt: 'termite',
    price: 'Free inspection',
    priceSub: 'Sentricon® quote provided after free termite inspection & approval',
    metaTitle: 'Termite Control in Alabama & Sentricon® | EnviroCare',
    metaDescription: 'Termite control across Alabama with the Sentricon® bait system — usually no drilling, no tank trucks. Free termite inspection; Sentricon® is quoted after inspection in EnviroCare service areas.',
    heroEyebrow: 'Sentricon® Certified Specialist',
    heroTagline: 'Termite Control Across Alabama — Sentricon® Protection',
    heroSubhead: 'Sentricon® Always Active™ bait stations protect your Alabama home from subterranean termites — with up to $1,000,000 in EnviroCare damage repair coverage available on qualifying homes, subject to inspection and approval and subject to the terms of the agreement. Usually no drilling, no tank trucks, no concrete cutting.',
    features: [
      'Sentricon® Always Active™ termite control system',
      'Up to $1,000,000 EnviroCare damage repair coverage on qualifying homes',
      'Annual termite inspection and station service',
      'WDO letters as low as $125 (separate, paid service)',
      'Usually no drilling, no tank trucks',
      'Usually no concrete cutting',
    ],
    includes: [
      { title: 'Initial Installation', desc: 'Sentricon® bait stations placed around your home\'s perimeter. Usually no drilling, no mess, no disruption to landscaping.' },
      { title: 'Ongoing Monitoring', desc: 'Stations checked annually. Bait is always active — termites encountering the bait carry the lethal dose back to the colony.' },
      { title: '$1M Damage Repair Coverage for Qualifying Homes', desc: 'Backed by EnviroCare directly. Qualifying homes may receive up to $1,000,000 in termite damage repair coverage provided by EnviroCare, subject to the terms of the agreement — inspection, approval, exclusions and renewal requirements apply.' },
      { title: 'Real Estate WDO Letter', desc: 'Wood-Destroying Organism inspection letters as low as $125 — a separately quoted, paid service for refinancing or selling a home.' },
    ],
    wedgePoints: [
      { lead: 'Bait stations, not trenches', body: 'Sentricon® bait stations are generally installed in the soil around the house without drilling the slab. Some liquid treatment plans require drilling where soil access is limited. The right method depends on the property and what the inspection finds.' },
      { lead: '$1M is real coverage on qualifying homes', body: 'Real EnviroCare-backed damage repair coverage, subject to the terms of the agreement — written down, not a vague promise. The agreement spells out what qualifies, the exclusions, and the inspection and renewal obligations, so you can read exactly what is covered before you sign.' },
      { lead: 'No slab drilling for the stations', body: 'Sentricon® stations go in the ground around the perimeter, so the slab, patio, and driveway are generally left alone. Site access and utilities are confirmed at the inspection.' },
    ],
    faqs: [
      { q: 'How is Sentricon® different from liquid termite treatments?', a: 'Liquid termiticides treat the soil around or beneath a structure, and some applications require drilling where soil access is limited. Sentricon® uses in-ground bait stations: foraging termites feed on the bait and share it, which is designed to affect the colony. Both approaches need an inspection-based plan and follow-up. EnviroCare installs Sentricon®, and the inspection shows what your home needs.' },
      { q: 'What does the Alabama Extension say about baits versus liquid treatments?', a: 'The Alabama Cooperative Extension System publication Subterranean Termite Control Products for Alabamians (ANR-1252) describes both. Liquid termiticides are used before and after construction and need a continuous treated zone in the soil; application can involve trenching or drilling. Bait systems use stations with a food source and a slow-acting termiticide, are less intrusive to install, act more slowly, and depend on ongoing inspection and servicing. That publication explains the methods; it does not set EnviroCare\'s pricing, coverage, or agreement terms, which come from your written EnviroCare agreement.' },
      { q: 'What does the $1M coverage actually cover?', a: 'Qualifying homes on an active EnviroCare Sentricon® Always Active™ agreement may receive up to $1,000,000 in termite damage repair coverage provided by EnviroCare, subject to the terms of the agreement. Eligibility requires inspection and approval, and exclusions, inspection access and renewal obligations apply. Ask whether existing damage, concealed areas and additions are covered, and read the agreement before deciding. The coverage is EnviroCare\'s, not the manufacturer\'s.' },
      { q: 'Will Sentricon® mess up my landscaping?', a: 'No. Bait stations are small (about the size of a soda can) and installed flush with the ground around your home perimeter. Usually no drilling, no concrete cuts, no torn-up flowerbeds.' },
      { q: 'How long does installation take?', a: 'Most homes are installed in 1–2 hours. We mark station locations with you first, then place them. You\'ll see them but they don\'t disrupt anything.' },
      { q: 'How much does termite control cost in Birmingham, AL?', a: 'Sentricon® termite control is priced at inspection, never as a flat number, because no two Birmingham homes need the same system. What sets the price: the length of the foundation perimeter (which sets how many bait stations go in), the construction and slab type, whether termites are already active, and the ongoing monitoring that keeps the system working. The termite inspection that prices your Sentricon system is free. A real-estate WDO letter is a separate, paid service, as low as $125. You get a written quote for your home before anything is installed.' },
      { q: 'What are common signs of a termite infestation?', a: 'The most common signs are mud tubes running up foundation or crawlspace walls, wood that sounds hollow when tapped or looks rippled, discarded swarmer wings near windows after a spring swarm, and frass. A free termite inspection confirms whether you have an active termite infestation in your Birmingham home.' },
      { q: 'When do termites swarm around Birmingham?', a: 'Most swarms in central Alabama show up in spring, often on a warm day after rain, but the timing varies by species and by weather. Swarmers inside the house deserve an inspection. Save a few in a sealed bag or take a photo for the technician, and keep in mind that clearing away the swarmers does nothing to the colony that produced them.' },
      { q: 'What kinds of termites do Birmingham homes get?', a: 'The Eastern subterranean termite is the one most Birmingham-area homes deal with. It lives in the soil and reaches wood through mud tubes. The Formosan subterranean termite has been spreading north from Mobile and Baldwin County and forms much larger colonies, so getting the species identified matters. Both are subterranean termites, which is what Sentricon® baiting is designed for.' },
      { q: 'Does a newer home still need termite protection?', a: 'Yes. New construction can still face termite activity, and a builder pretreatment has its own terms. Sentricon® protection for a newer home is quoted after a free inspection.' },
      { q: 'What is a termite bond?', a: 'In Alabama, a termite bond is a service contract with a pest control company for ongoing protection: inspections, monitoring, treatment if termites show up, and, depending on the agreement, repair of termite damage. EnviroCare\'s program uses Sentricon® bait stations serviced on schedule, and repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.' },
      { q: 'Can my termite bond transfer when I sell my house?', a: 'Often it can, but transfer is never automatic and the conditions are set by the written agreement. Call us before closing to confirm whether your EnviroCare agreement can transfer, what steps or inspection apply, and the next renewal date. The purchase contract decides which party provides the Official Alabama Wood Infestation Inspection Report, which is a separate, paid service.' },
      { q: 'Can I treat termites myself?', a: 'Store-bought products can kill the termites you see, but the colony lives in the soil and keeps feeding out of sight, and a do-it-yourself treatment comes with no inspections and no damage coverage. A free inspection tells you whether termites are active and what protection fits the house.' },
      { q: 'Do I need to be a current customer?', a: 'No. We install Sentricon® for any Alabama home in our service area. Many customers add bi-monthly pest control after experiencing our termite service.' },
      { q: 'What about during a real estate transaction?', a: 'We provide WDO (Wood-Destroying Organism) inspection letters for refinancing and home sales. WDO letters are a separately quoted, paid service, as low as $125.' },
      { q: 'What if I already have an active termite infestation?', a: 'Sentricon® is used for active infestations as well as prevention: foraging workers feed on the bait and share it, and the system is designed to eliminate the colony over time. How long that takes varies with the colony and conditions, so ask the technician what to expect at your home, how activity will be checked, and what to do if you see more activity between visits. Do not disturb mud tubes before the inspection.' },
      { q: 'Is a termite inspection a structural survey?', a: 'No. A termite or WDO inspection covers accessible areas for its stated purpose. It cannot reveal every concealed condition or confirm the integrity of every structural component. Ask which areas could not be inspected, and if repairs or structural concerns come up, which other qualified professional should evaluate them.' },
      { q: 'What should I ask if a home already has a termite bond?', a: 'Ask whether it is active, which company holds it, which structures it covers, whether it provides retreatment, damage repair or both, the next renewal date, and whether transfer requires steps or a fee. Keep the documents. If it is an EnviroCare liquid program, renewals and retreatments continue for existing liquid customers; new EnviroCare termite customers are offered Sentricon®.' },
    ],
    intro: [
      'EnviroCare provides termite control across Alabama from four local offices: Birmingham, Alabaster, Huntsville, and Alexander City / Lake Martin. New termite customers are offered the Sentricon® Always Active™ bait system — in-ground stations that foraging termites feed on and share, designed to affect the subterranean termite colony rather than only the soil next to the foundation. Liquid termiticide treatments work differently, treating the soil around or beneath the structure, and some require drilling through a slab, patio, or driveway where soil access is limited. Sentricon® stations sit in the ground around your home\'s perimeter, usually with no drilling, no concrete cutting, and no tank trucks in the yard. Liquid treatment continues for existing liquid customers.',
      'EnviroCare prices termite protection only after seeing the house, so every new termite proposal starts with a free termite inspection. The price depends on the house: the length of the foundation, slab or crawlspace construction, whether termites are active now, and moisture conditions. You get the price in writing before anything is installed. A real-estate WDO letter is different: WDO letters are a separately quoted, paid service, as low as $125.',
      'Behind the program stands EnviroCare-backed coverage: up to $1,000,000 in EnviroCare damage repair coverage, subject to inspection and approval and subject to the terms of the agreement. Stations are serviced on schedule, and you do not need to be an existing pest control customer to start — though many families add bi-monthly pest control after their termite inspection.',
      'Watch for the early warning signs of a termite infestation: mud tubes running up your foundation, piers, or crawlspace walls; wood that sounds hollow when tapped or paint that looks rippled or bubbled; discarded wings near windows and doors after a spring swarm; and frass or visible galleries in damaged wood. If you spot any of these, schedule a free termite inspection with the office nearest you.',
    ],
    nearYou: {
      heading: 'Termite Control Near You',
      lede: 'Local termite pages cover the neighborhoods, the office and the phone number for each area.',
      links: [
        { href: '/birmingham-termite-control', label: 'Birmingham termite control', note: 'Jefferson / St. Clair · 2120 16th Ave S · (205) 991-2882' },
        { href: '/vestavia-hills-termite-control', label: 'Vestavia Hills termite control', note: 'Jefferson County · Birmingham office' },
        { href: '/huntsville-termite-control', label: 'Huntsville termite control', note: 'North Alabama · 7027 Old Madison Pike · (256) 937-7676' },
        { href: '/madison-termite-control', label: 'Madison termite control', note: 'North Alabama · Huntsville office' },
        { href: '/decatur-termite-control', label: 'Decatur termite control', note: 'Morgan County · Huntsville office' },
      ],
    },
  },
  {
    slug: 'mosquito',
    relatedLinks: [{ href: '/faq/mosquito', label: 'the mosquito service FAQ', note: 'Wondering how the 30-day barrier actually works, or when the season starts? We answer the questions we get most in' }],
    intro: [
      'From late spring through fall, mosquitoes are the reason a lot of Alabama families stop using their own backyard. Our warm, humid weather and frequent rain create exactly the standing water mosquitoes need to breed, so even a tidy yard can turn into a hatching ground. EnviroCare\'s seasonal mosquito program is built to push the population way down so you can get your evenings back — across Birmingham, Huntsville and Lake Martin.',
      'Mosquitoes don\'t need much: a bottle cap of standing water is enough to breed, and our climate keeps the cycle going roughly March through October. They rest during the heat of the day in shaded, humid spots — under decks, in dense shrubs, along fence lines, and in tall grass — then come out for you at dusk. Our service targets both the adult mosquitoes resting in those harborage areas and the breeding sites where the next generation is developing.',
      'We treat your property on a recurring schedule through the season — about eight treatments from March through October — and each visit knocks the active population back down and disrupts the breeding cycle before it rebuilds. One honest note: no legitimate company can promise to eliminate every mosquito, because they fly in from neighboring yards and common areas. What our program reliably does is significantly reduce the mosquito pressure on your property so the yard is comfortable and usable again. Every treatment uses EPA-registered products applied strictly according to label directions.',
      'Pricing is simple and predictable: the mosquito program is $45 a month for an average-size yard, covering eight treatments March through October, and ACH spreads it evenly across the year. Your firm price comes after a free inspection, because yard size drives it. If your yard backs up to woods, a field, or tall grass, ask about Mosquito + Tick — the same program plus tick and chigger coverage — at about $65 per month. The tick add-on does not cover fleas; fleas are a separate interior-access service.',
      'We provide seasonal mosquito control across our service area, including Birmingham, Huntsville, Madison, Decatur, Vestavia Hills, Pelham, Alabaster, and Chelsea. River-adjacent and wooded areas — like Decatur on the Tennessee River or the hillside lots in Vestavia Hills — tend to see the heaviest pressure and benefit most from starting early in the season.',
    ],
    name: 'Mosquito Control',
    shortName: 'Mosquito',
    category: 'core',
    serviceArt: 'mosquito',
    price: '$45/mo',
    priceSub: 'Average-size yard · 8 treatments Mar–Oct',
    metaTitle: 'Mosquito Control in Birmingham & Huntsville, AL | EnviroCare',
    metaDescription: 'Seasonal mosquito control across EnviroCare service areas in Alabama, with 8 scheduled treatments from March through October. Free inspection and local service.',
    heroEyebrow: 'Take Back Your Yard',
    heroTagline: 'Seasonal Mosquito Control',
    heroSubhead: '30-day yard barrier treatments March through October. Make your patio livable and your evenings outdoor again.',
    features: [
      '30-day refresh cycle',
      'March through October coverage',
      'Applied according to label directions once dry',
      '8 treatments per season',
      'Free re-treatment if needed',
    ],
    includes: [
      { title: 'Yard Barrier Application', desc: 'Targeted mist application to shrubs, eaves, fence lines, and harborage areas where mosquitoes rest.' },
      { title: 'Special Events Bonus', desc: 'Pre-event knockdown applications for backyard weddings, parties, or holidays at no extra charge.' },
      { title: 'Standing Water Inspection', desc: 'We identify breeding spots on your property and recommend fixes — gutters, planters, kiddie pools, etc.' },
      { title: 'EPA-Registered', desc: 'EPA-registered pyrethroids applied per label. Re-entry per label directions.' },
    ],
    wedgePoints: [
      { lead: 'Built for Alabama', body: 'Our mosquito season runs March through October, not the generic "warm months." We schedule accordingly.' },
      { lead: 'Pairs with tick control', body: 'The same visit can handle ticks — and chiggers — as Mosquito + Tick ($65/month). One trip, one invoice.' },
      { lead: 'No surprise charges', body: 'Flat monthly rate covers all season applications. Free re-treatments if mosquitoes return between visits.' },
    ],
    faqs: [
      { q: 'When is mosquito season in Alabama?', a: 'Roughly March through October. Our program runs about eight treatments across that window so your property stays covered for the whole season.' },
      { q: 'Do you guarantee I won\'t have any mosquitoes?', a: 'No honest company can — mosquitoes fly in from neighboring yards and common areas. What our seasonal program does is significantly reduce the mosquito population on your property so the yard is comfortable and usable again.' },
      { q: 'How much does mosquito control cost?', a: '$45 a month for an average-size yard, covering eight treatments March through October, with ACH spreading it evenly across the year. The mosquito + tick option (which also covers chiggers) is $65 a month. Your firm price comes after a free inspection.' },
      { q: 'Does the tick add-on cover fleas?', a: 'No. The mosquito + tick option covers ticks and chiggers around the yard. Fleas are handled as a separate interior-access service.' },
      { q: 'What can I do to help reduce mosquitoes?', a: 'Empty standing water weekly — saucers under potted plants, birdbaths, kids\' toys, clogged gutters, and any container that collects rain. Removing those breeding sites makes every treatment more effective.' },
      { q: 'What about my pets and kids on treatment day?', a: 'We apply only EPA-registered products and follow the label directions for every treatment. Your technician will explain any simple, label-directed steps to follow on treatment day.' },
    ],
    nearYou: {
      heading: 'Mosquito Control Near You',
      lede: 'Local mosquito pages cover the neighborhoods, the season and the office for each area.',
      links: [
        { href: '/birmingham-mosquito-control', label: 'Birmingham mosquito control', note: 'Jefferson / St. Clair · Birmingham office' },
        { href: '/vestavia-hills-mosquito-control', label: 'Vestavia Hills mosquito control', note: 'Jefferson County · Birmingham office' },
        { href: '/huntsville-mosquito-control', label: 'Huntsville mosquito control', note: 'North Alabama · Huntsville office' },
        { href: '/madison-mosquito-control', label: 'Madison mosquito control', note: 'North Alabama · Huntsville office' },
        { href: '/decatur-mosquito-control', label: 'Decatur mosquito control', note: 'Morgan County · Huntsville office' },
      ],
    },
  },
  {
    slug: 'tick-control',
    intro: [
      'If your yard backs up to woods, a field, or tall grass, ticks are more than a nuisance — they\'re carried in by deer, rodents, and other wildlife, and they\'re known to transmit diseases that affect both people and pets. EnviroCare\'s tick service treats the yard where ticks live and wait, so your family and animals can be outside with a lot less worry, across Birmingham, Huntsville, and the Lake Martin area.',
      'Ticks don\'t set up in the open lawn. They wait in the shaded, humid edges of a property — wooded borders, leaf litter, tall grass, ground cover, and along fence lines — then latch on to whatever brushes past. Wildlife and neighborhood pets bring fresh ticks in constantly, which is why a single DIY spray rarely makes a lasting dent. Our treatment focuses on exactly those harborage zones: the wood line, leaf-litter areas, tall grass, and shaded borders where ticks actually congregate.',
      'In central Alabama the mix is mostly lone star and American dog ticks, and lone star bites are the ones linked to alpha-gal syndrome, the red-meat allergy. Alabama ticks are also associated with Rocky Mountain spotted fever and ehrlichiosis; Lyme disease does occur in the Southeast, though spotted fever and ehrlichiosis are the better-documented risks in this region. Most tick bites transmit nothing, and none of this is meant to alarm — it is simply why cutting down tick encounters in your own yard, checking kids and pets after they\'ve been outside, and removing an attached tick promptly are all worth taking seriously.',
      'Tick control is a seasonal yard treatment, most often run alongside our mosquito program as a combined mosquito + tick service through the season (roughly March through October). One honest note, same as with mosquitoes: we can\'t guarantee zero ticks, because wildlife reintroduces them constantly. What our program reliably does is significantly reduce tick pressure around your property so the yard is far safer to use. We use EPA-registered products applied strictly according to label directions.',
      'Why this matters more than comfort: Alabama ticks are associated with Rocky Mountain spotted fever, ehrlichiosis, and alpha-gal syndrome — the red-meat allergy linked to lone star tick bites. Lyme disease gets the headlines nationally and does occur in the Southeast, though the better-documented risks in this region are spotted fever and ehrlichiosis. None of that is meant to alarm — most tick bites transmit nothing — but it is why reducing tick encounters in your own yard is worth taking seriously, and why prompt, careful tick removal and a tick check after time outdoors matter for your family and your pets.',
      'Pricing: tick control is most commonly delivered as the mosquito + tick yard program — about $65 per month, roughly eight treatments March through October. That option also covers chiggers, but does not cover fleas (a separate interior-access service). Want tick coverage on its own or a one-time treatment? Call and we\'ll quote it for your property.',
    ],
    name: 'Tick Control',
    shortName: 'Tick',
    category: 'core',
    serviceArt: 'tick',
    price: 'About $65/mo',
    priceSub: '~$65/month Mosquito + Tick · chiggers covered',
    metaTitle: 'Tick Control in Birmingham, AL | Yard Treatment | EnviroCare',
    metaDescription: 'Seasonal tick control that significantly reduces yard ticks & chiggers. Quoted with mosquito. Birmingham & across Alabama. Call (205) 940-6360.',
    heroEyebrow: 'Protect Family & Pets',
    heroTagline: 'Tick Yard Control',
    heroSubhead: 'Targeted yard applications to break the tick lifecycle. Critical for wooded lots, waterfront properties, and homes with kids or dogs that play outside.',
    features: [
      'Lone Star, Dog & Deer ticks',
      'Harborage-zone targeting',
      'Applied according to label directions once dry',
      'Runs with your mosquito visit',
      'Free re-treatment if needed',
      'Reduces tick pressure around the yard',
    ],
    includes: [
      { title: 'Targeted Harborage Treatment', desc: 'Tick-favored areas — leaf litter, woodpiles, fence lines, tall grass margins — get focused applications.' },
      { title: 'Lifecycle Disruption', desc: 'We time applications to break the egg-larva-nymph-adult cycle, reducing populations year-over-year.' },
      { title: 'Wooded Property Specialty', desc: 'Lake Martin and forested Birmingham/Huntsville homes need targeted edge treatment, not just yard spray.' },
      { title: 'EPA-Registered', desc: 'Same EPA-registered products applied per label directions.' },
    ],
    wedgePoints: [
      { lead: 'One visit, one invoice', body: 'No separate vendor for ticks — your mosquito technician handles it on the same visit.' },
      { lead: 'Built for AL tick pressure', body: 'Lone Star tick (most common in Alabama) is aggressive and bites humans. Our treatment is built for the AL species mix.' },
      { lead: 'Lower tick pressure where you live', body: 'Ticks are a real nuisance on wooded and waterfront Alabama lots. Our program targets the harborage zones where they concentrate so your yard is far more comfortable to use.' },
    ],
    faqs: [
      { q: 'Why should you never squish a tick?', a: 'Crushing an attached tick can force its stomach contents back into the bite, which is exactly the route tick-borne bacteria travel. Pull it straight out instead: fine-tipped tweezers as close to the skin as you can get, steady upward pressure, no twisting and no petroleum jelly or a hot match. Clean the bite, and keep the tick in a sealed bag if you want it identified later. In Jefferson County the species worth identifying are the lone star tick and the American dog tick.' },
      { q: 'Are ticks a bad problem in Birmingham and Jefferson County?', a: 'Yes — the metro sits in prime habitat. Jefferson and Shelby County yards back onto wooded ridges (Red Mountain, Shades Mountain, the Cahaba corridor), and deer, rodents and stray animals carry ticks across property lines all season. Over-the-mountain neighborhoods with mature tree lines see the heaviest pressure, and the transition zone where lawn meets woods is where most bites are picked up.' },
      { q: 'What tick species are common around Birmingham?', a: 'Three dominate central Alabama. The lone star tick is the most common and is the one linked to alpha-gal syndrome, the red-meat allergy. The American dog tick is the main carrier of Rocky Mountain spotted fever here. The blacklegged (deer) tick is present but less common in this part of the state. Ehrlichiosis is associated with the lone star tick as well.' },
      { q: 'Where do ticks hide in a yard?', a: 'Not in open, sunny turf — ticks dry out there. They sit in the shaded, humid edges: the leaf litter where lawn meets woods, tall grass along fence rows, ground cover and ivy, wood piles, and the shrub line against the house. That is where a yard treatment is targeted, because treating the middle of a mowed lawn accomplishes very little.' },
      { q: 'What should I do first if my yard is full of ticks?', a: 'Start with the habitat, because it works immediately and costs nothing: mow, clear leaf litter, cut back the brush line, and put a dry mulch or gravel border between the woods and the lawn. Then get the edges and transition zones treated on a schedule — a single application does not hold through an Alabama season. Your veterinarian handles prevention on the pets themselves; the yard and the animals have to be covered together or ticks shuttle between them.' },
      { q: 'When is tick season in Alabama?', a: 'Ticks are most active from spring through fall, overlapping mosquito season. Our combined program runs about eight treatments from March through October to cover that window.' },
      { q: 'How much does tick control cost?', a: 'It\'s most commonly run as the mosquito + tick program — about $65 per month. That option also covers chiggers.' },
      { q: 'Does the tick service cover fleas?', a: 'No. The mosquito + tick yard program covers ticks and chiggers. Fleas are handled separately as an interior-access service.' },
      { q: 'Can you guarantee I won\'t have any ticks?', a: 'No honest company can — wildlife and neighboring properties reintroduce ticks constantly. Our program significantly reduces tick pressure around your yard so it\'s much safer to use.' },
      { q: 'What diseases do ticks carry in Alabama?', a: 'Alabama ticks are associated with Rocky Mountain spotted fever, ehrlichiosis, and alpha-gal syndrome — the red-meat allergy linked to lone star tick bites. Lyme disease does occur in the Southeast, though spotted fever and ehrlichiosis are the better-documented risks in this region. Most tick bites transmit nothing, but prompt removal and a tick check after time outdoors are still the right habit.' },
      { q: 'When should tick treatments start?', a: 'March. Ticks are active well before summer feels like summer in Alabama, and starting early keeps the season\'s population from getting established.' },
      { q: 'What can I do to reduce ticks myself?', a: 'Keep grass short, clear leaf litter and tall weeds at the yard edges, put a dry mulch or gravel barrier between the lawn and the woods, and move woodpiles and brush away from play areas. Check kids and pets after they\'ve been in the yard, wear long sleeves on hikes and in genuinely wooded areas, and keep pets on a vet-recommended tick preventive — that covers both directions ticks travel.' },
      { q: 'What about pets and kids with tick treatment?', a: 'We use only EPA-registered products applied according to label directions, and your technician will explain any simple steps to follow on treatment day.' },
    ],
  },

  // ── SPECIALTY
  {
    slug: 'fire-ant',
    name: 'Fire Ant Control',
    shortName: 'Fire Ant',
    category: 'specialty',
    serviceArt: 'fireant',
    metaTitle: 'Fire Ant Control in Alabama | Colony Elimination | EnviroCare',
    metaDescription: 'Fire ant treatment that reaches the queen, not just the mound. $150 minimum, one-year warranty. Open to all. Birmingham & across Alabama. (205) 940-6360.',
    heroEyebrow: 'Critical For Lake Homes',
    heroTagline: 'Fire Ant Control',
    heroSubhead: 'Yard-wide elimination, not just spot mound treatment. Built for Alabama families who actually use their yards — kids, dogs, barefoot summer.',
    features: [
      'Yard-wide elimination',
      'Backed by a one-year warranty',
      'Applied per label directions',
      'Pairs with pest control',
      'Especially critical for lake homes',
      'Familiar local team, prioritized scheduling',
    ],
    includes: [
      { title: 'Yard-Wide Granular Application', desc: 'Treats the whole yard, not just visible mounds. Eliminates the foragers and queens you don\'t see.' },
      { title: 'Mound Drench (Visible Mounds)', desc: 'Active mounds get a targeted drench to eliminate the colony immediately.' },
      { title: 'Lake & Waterfront Specialty', desc: 'Lake Martin properties especially benefit — fire ants love sandy soil and disturbed lawns.' },
    ],
    wedgePoints: [
      { lead: 'Not just mound bait', body: 'Big-box mound bait kills visible mounds but new ones pop up. Yard-wide treatment hits foragers and queens.' },
      { lead: 'Priority for emergencies', body: 'Fire ant emergencies (kid stung, dog stung) get priority scheduling.' },
    ],
    faqs: [
      { q: 'How do I get rid of fire ants for good?', a: 'You have to reach the queen and the colony, not just the visible mound. Surface treatments scatter the ants and the queen survives, so the colony rebuilds nearby. Our treatment is carried back into the colony to take out the source.' },
      { q: 'How much does fire ant control cost?', a: '$150 minimum. Larger properties are quoted by the square footage we treat, and your technician gives you the number up front before any work starts. Every fire ant treatment is backed by a one-year warranty.' },
      { q: 'Do I have to be on a pest plan to get fire ant control?', a: 'No. Fire ant control is a standalone service available to anyone — you don\'t need a recurring plan.' },
      { q: 'Why do my fire ant mounds keep coming back?', a: 'Because DIY methods rarely reach the queen. As long as she\'s alive, the colony just relocates and rebuilds, often only a few feet from the old mound.' },
      { q: 'What about pets and kids with fire ant treatment?', a: 'We use only EPA-registered products and follow the label directions for every application. Your technician will explain any simple, label-directed steps to follow on the day of service.' },
    ],
    intro: [
      'Imported fire ants are one of the most aggravating pests in the Alabama yard. They build dome-shaped mounds across lawns, and the moment a mound is disturbed they swarm out and sting — painful, often in clusters, and a real problem for kids, pets, and anyone working in the yard. EnviroCare provides targeted fire ant control that goes after the colony, not just the mound you can see, across Birmingham, Huntsville, Lake Martin, and Auburn.',
      'Knocking the top off a mound, pouring boiling water, or dumping a hardware-store product usually does one thing: it scatters the colony and the queen survives. As long as the queen is alive, the colony simply relocates a few feet away and rebuilds. Real fire ant control has to reach the queen and the colony — our treatment is designed to be carried back into the mound and worked through the colony, so you\'re eliminating the source instead of chasing mounds around the yard all summer.',
      'Depending on the size of the area and how heavy the pressure is, we use targeted baiting the workers carry back to the colony, plus broadcast application across larger lawns for season-long suppression. Treatments use EPA-registered products applied strictly according to label directions. Fire ant control is a standalone service — you don\'t have to be on a recurring pest plan to get it, and it isn\'t included in the standard bi-monthly perimeter service.',
      'Pricing is straightforward: fire ant treatment starts at a $150 minimum, then is priced by the square footage of the area being treated, and it\'s open to everyone — current and new customers alike. Your technician will measure the treatment area and give you a firm number before any work begins.',
    ],
  },
  {
    slug: 'flea',
    intro: [
      'Fleas multiply fast, and by the time you\'re seeing them on a pet or getting bitten around the ankles, the real problem is already in your carpet, rugs, and pet bedding. Treating the pet alone almost never solves it — most of the flea population is in the environment, not on the animal. EnviroCare\'s flea service treats the home and breaks the life cycle so the infestation actually ends, across Birmingham, Huntsville, Lake Martin, and Auburn.',
      'The fleas you see are a small fraction of the problem. The rest of the population is hiding as eggs, larvae, and pupae tucked deep in carpet fibers, along baseboards, and in pet bedding. A single surface spray kills the adults you can see but misses the next generation — which hatches a few days later and starts the cycle over. Effective flea control has to knock down the adult fleas and interrupt the life cycle so the eggs and larvae don\'t mature, and that takes an interior treatment, not just an exterior barrier.',
      'Because fleas live inside, our flea service is an interior treatment that requires access to the home. We treat the areas where fleas develop — carpet, along baseboards, and pet resting areas — using EPA-registered products applied strictly according to label directions, and your technician will give you simple prep and treatment-day instructions. For the best result, coordinate with your veterinarian on pet treatment at the same time; treating the home and the pet together is what finally breaks the cycle.',
      'You do not need a pet to get fleas, and plenty of Birmingham homes without a cat or dog end up with them. Squirrels, raccoons, opossums, stray cats, and rodents all carry fleas through yards, crawlspaces, and attics, and they leave eggs where they travel. Buy a house whose previous owner had animals and dormant pupae can hatch weeks after closing, into what looks like an empty home. If you are being bitten and have no pets, the source is almost always a previous animal or the wildlife moving through - and finding that source is the first step of the treatment, not an afterthought.',
      'Pricing: flea control is an interior add-on to our quarterly interior pest service — $98 per quarter for the interior service, plus $30 per quarter for flea treatment, for $128 per quarter total. Flea service is not part of the standard bi-monthly perimeter plan, because that plan treats the exterior and fleas have to be handled inside.',
    ],
    name: 'Flea Control',
    shortName: 'Flea',
    category: 'specialty',
    serviceArt: 'flea',
    metaTitle: 'Flea Control in Birmingham, AL | Interior Treatment | EnviroCare',
    metaDescription: 'Flea control that breaks the life cycle in carpet & bedding, not just on pets. Interior service, $128/qtr. Birmingham & across Alabama. (205) 940-6360.',
    heroEyebrow: 'Interior Life-Cycle Treatment',
    heroTagline: 'Interior Flea Control',
    heroSubhead: 'Fleas reproduce indoors — which is why flea treatment is a +$30/quarter add-on to our $98/quarter interior + exterior plan ($128/quarter total). Treating both sides of the door is what breaks the lifecycle.',
    features: [
      'Interior life-cycle treatment',
      'Breaks the egg-larva-pupa cycle',
      'Applied according to label directions once dry',
      'Add-on to interior pest plan ($128/qtr)',
      'Requires inside access',
      'Familiar local team, prioritized scheduling',
    ],
    includes: [
      { title: 'Interior Treatment', desc: 'Targets the eggs, larvae, and pupae in carpet, along baseboards, and in pet bedding — where most of the flea population actually lives.' },
      { title: 'Life-Cycle Disruption', desc: 'Knocks down adult fleas and interrupts the cycle so the next generation doesn\'t mature and re-infest.' },
      { title: 'Built On The Interior Plan', desc: 'Flea treatment is a +$30/quarter add-on to our $98/quarter interior service ($128/quarter total) — because the inside stages are where infestations live. Best paired with your vet\'s pet treatment.' },
    ],
    wedgePoints: [
      { lead: 'Home, not just pet', body: 'Your vet treats the dog. We treat the home — carpet, baseboards, bedding — so the environment stops re-infesting the pet.' },
    ],
    faqs: [
      { q: 'Is it worth hiring an exterminator for fleas?', a: 'If store foggers and sprays have already failed, yes — and the reason they failed is the reason professional treatment works. Adult fleas are only about five percent of an infestation; the eggs, larvae and pupae in your carpet and pet bedding are the other ninety-five, and a fogger does not reach them. A quarterly plan that interrupts the life cycle usually costs less than months of repeat store products that only kill the adults you can see.' },
      { q: 'How do I get rid of fleas in my home?', a: 'Three things at once, or it does not hold. Treat the interior of the home where the eggs and larvae actually develop — carpet, rugs, pet resting areas, upholstery edges, baseboards. Treat the pets the same week through your veterinarian. And vacuum daily, emptying the canister outside, because the vibration triggers protected pupae to hatch onto treated surfaces. Skip any one of the three and the fleas come back.' },
      { q: 'What is the process for professional flea treatment?', a: 'A licensed technician inspects first to confirm fleas and find the source — pets, wildlife under the house, or animals a previous owner kept. Treatment is interior and targeted at the developing stages, using EPA-registered products applied according to label directions. Seeing some fleas for a week or two afterward is normal: pupae are protected until they hatch, and they die on contact with the treated surface. The quarterly cadence keeps the cycle from rebuilding.' },
      { q: 'Do I need flea control if I have no pets?', a: 'Sometimes, yes. Squirrels, raccoons, opossums, stray cats and rodents carry fleas through yards, crawlspaces and attics and drop eggs where they travel. Buy a home whose previous owner had animals and dormant pupae can hatch weeks after closing into an empty house. If you are being bitten and own no pets, finding the source is the first step of treatment, not an afterthought.' },
      { q: 'Why do I still have fleas after treating my pet?', a: 'Because most of the flea population isn\'t on the pet — it\'s in your home as eggs and larvae in carpet and bedding. Treating only the pet leaves the environment full of developing fleas that keep hatching.' },
      { q: 'Do you have to come inside to treat for fleas?', a: 'Yes. Fleas develop indoors, so flea service requires access to the home — it isn\'t something an exterior-only treatment can solve.' },
      { q: 'How much does flea control cost?', a: 'Flea treatment is an interior add-on to our quarterly interior service: $98/quarter for the base service plus $30/quarter for fleas, for $128/quarter total.' },
      { q: 'What should I do before the flea treatment?', a: 'Vacuum thoroughly, wash pet bedding in hot water, clear clutter off the floors, and have your pets treated by your vet around the same time.' },
      { q: 'What about pets and kids with flea treatment?', a: 'We apply only EPA-registered products and follow label directions for every treatment. Your technician will give you clear instructions to follow before and after service.' },
    ],
  },
  {
    slug: 'builder',
    intro: [
      'EnviroCare protects new Alabama homes with the Sentricon® Always Active system, installed once the lot is at final grade. There is no pre-pour treatment, so termite protection never has to be scheduled around trenching or the slab pour.',
      'Alabama\'s climate and soil make subterranean termites a constant threat. Sentricon® stations around the foundation are checked on a schedule and serviced as needed, so protection does not depend on treated soil staying undisturbed through grading, utility work, and landscaping.',
      'We set the install date with your superintendent, provide installation records for your file, and deliver the Official Alabama Wood Infestation Inspection Report at closing.',
      'At closing the stations are already in the ground, so the new homeowner can continue Sentricon® protection and add our residential pest services — a clean handoff that adds value for your buyers. We serve Birmingham, Huntsville, Lake Martin, Auburn, and across Alabama; builder work is quoted to your project.',
    ],
    name: 'Builder Termite Protection',
    shortName: 'Builder',
    category: 'specialty',
    serviceArt: 'builder',
    metaTitle: 'Pre-Construction Termite Protection for Alabama Builders | EnviroCare',
    metaDescription: 'Sentricon® termite protection for Alabama new construction — installed at final grade, no slab-pour scheduling, WDO report at closing. (205) 940-6360.',
    heroEyebrow: 'New Construction',
    heroTagline: 'Builder Termite Protection',
    heroSubhead: 'Sentricon® protection for new builds, installed after final grade so nothing waits on the slab pour.',
    features: [
      'Sentricon® install at final grade',
      'No slab-pour scheduling',
      'Builder partnership pricing',
      'WDO letter at closing',
      'Coordinated with GC scheduling',
      'Installation records for your file',
    ],
    includes: [
      { title: 'Sentricon® Bait Station Install', desc: 'Stations placed around the foundation once grading is final, ready to monitor from day one.' },
      { title: 'Installation Records', desc: 'Documentation for your file once the stations are in.' },
      { title: 'Closing-Ready WDO Letter', desc: 'Inspection letter at handoff so the buyer\'s lender doesn\'t hold things up.' },
    ],
    wedgePoints: [
      { lead: 'No slab-pour scheduling', body: 'Sentricon® goes in after final grade, so termite protection never sits on your critical path.' },
      { lead: 'One source for buyer', body: 'Buyer takes possession with active Sentricon® and you provide the WDO letter at closing. No vendor handoff for them to figure out.' },
    ],
    faqs: [
      { q: 'Why Sentricon® instead of a liquid pretreatment?', a: 'A liquid pretreatment has to land between trenching and the pour, and later grading and utility work can disturb the treated soil. Sentricon® goes in after final grade, never holds up a pour, and is serviced on a schedule from closing on.' },
      { q: 'Will it slow down my build?', a: 'No. There is nothing to do before the pour. We set the install date with your superintendent once grading is final.' },
      { q: 'How much does builder termite protection cost?', a: 'It\'s quoted to the specific project and build schedule. Call us and we\'ll put together a number for your job.' },
      { q: 'Can the home stay protected after it\'s built?', a: 'Yes. The stations are already in the ground, so the new homeowner can continue Sentricon® protection and add our full residential pest services.' },
    ],
  },

  {
    slug: 'real-estate-wdo',
    intro: [
      'Closing on a home in Alabama usually means producing a WDO report — the official "termite letter." EnviroCare provides Wood Destroying Organism inspections and reports for buyers, sellers, and real estate agents across Birmingham, Huntsville, Lake Martin, and Auburn, with the kind of turnaround a closing timeline actually requires.',
      'A WDO (Wood Destroying Organism) inspection is a documented inspection of a property for active or past damage from wood-destroying pests and conditions. The resulting report — commonly called the termite letter or termite bond — is the official form lenders, closing attorneys, and buyers rely on during a real estate transaction. Our licensed inspector checks the accessible areas of the home and documents any evidence of subterranean and other termites, wood-destroying beetles, wood-decay fungi, carpenter ants and bees, and conditions conducive to wood-destroying organisms such as moisture problems or wood-to-ground contact.',
      'WDO letters are needed by home buyers who want to know what they\'re buying, sellers preparing to go under contract, agents keeping a transaction on schedule, and the lenders and closing attorneys who require the report to close. We deliver licensed, thorough inspections on a turnaround that fits your closing timeline.',
      'If the inspection does reveal termites or conducive conditions, you\'re already working with the team that can handle the treatment — including our Sentricon® termite protection — and keep the transaction moving. We schedule WDO inspections around your closing date.',
    ],
    name: 'Real Estate / WDO Letters',
    shortName: 'WDO',
    category: 'specialty',
    serviceArt: 'wdo',
    metaTitle: 'WDO Inspections & Termite Letters in Alabama | EnviroCare',
    metaDescription: 'Real estate WDO inspections & termite letters across Alabama. Turnaround that fits your closing. Buyers, sellers & agents. Call (205) 940-6360.',
    heroEyebrow: 'Real Estate Closings',
    heroTagline: 'WDO Inspection Letters',
    heroSubhead: 'Wood-Destroying Organism inspection letters for refinancing and home sales. Fast turnaround, lender-ready format, accepted by every Alabama lender.',
    features: [
      'Fast turnaround (often 48 hours)',
      'Lender-ready format',
      'All Alabama lenders accepted',
      'Separate, paid service, as low as $125',
      'Includes recommendations if active issues',
    ],
    includes: [
      { title: 'Full WDO Inspection', desc: 'Trained inspector checks all accessible areas for subterranean termites, drywood termites, powderpost beetles, and wood-decay fungi.' },
      { title: 'Official Letter', desc: 'The Official Alabama Wood Infestation Inspection Report, accepted by VA, FHA, and conventional lenders.' },
      { title: 'Photos & Recommendations', desc: 'If we find active infestation or conducive conditions, you get photos and a treatment quote so you can negotiate at closing.' },
    ],
    wedgePoints: [
      { lead: 'Built around your closing', body: 'Tell us the closing date when you book and we will work to it.' },
      { lead: 'Trusted by AL lenders', body: 'Our WDO letters are accepted by every Alabama lender we\'ve dealt with — no surprises at closing.' },
    ],
    faqs: [
      { q: 'What is a WDO letter?', a: 'It\'s the official report from a Wood Destroying Organism inspection — commonly called the termite letter — that documents any evidence of wood-destroying pests or conducive conditions at a property. Lenders and closing attorneys typically require it for a real estate transaction.' },
      { q: 'What does a WDO inspection check for?', a: 'Termites, wood-destroying beetles, wood-decay fungi, and carpenter ants and bees, along with conditions that are conducive to wood-destroying organisms, such as moisture problems and wood-to-ground contact.' },
      { q: 'How fast can I get the report?', a: 'We know WDO inspections are tied to closing dates, so we schedule around your timeline. Call us with your closing date and we\'ll work to it.' },
      { q: 'What happens if the inspection finds termites?', a: 'You\'re already working with a full-service termite company. We can treat and protect the home — including with our Sentricon® termite system — so a finding doesn\'t have to derail your closing.' },
      { q: 'How much does a WDO inspection cost?', a: 'Call us for current WDO inspection pricing and to get on the schedule for your closing date.' },
    ],
  },
  {
    slug: 'commercial',
    intro: [
      'A pest problem at your business isn\'t just a nuisance — it\'s a threat to your reputation, your health-inspection score, and your bottom line. EnviroCare provides discreet, dependable commercial pest control for Alabama businesses, with the documentation and flexible scheduling that operators and property managers actually need, across Birmingham, Huntsville, Lake Martin, and Auburn.',
      'We work with a wide range of commercial properties — restaurants and food service, retail and grocery, offices and professional buildings, warehouses and distribution, data centers and technology facilities, property management and multi-family, and medical and assisted-living facilities. Every facility is different, so every commercial program starts with a walkthrough of your property rather than a one-size-fits-all package.',
      'Integrated Pest Management (IPM) is how every commercial program here is built. IPM means finding out why pests are getting in and what is feeding them, fixing the conditions where we can, and using the most targeted treatment that will do the job — not spraying on a calendar because it is Tuesday. In practice that is inspection and monitoring first, then exclusion and sanitation recommendations, then mechanical controls such as traps and glue boards, and targeted materials only where monitoring shows activity. Every step goes into the service record, so you can see what was found, what was done, and whether activity is trending down.',
      'Data centers, server rooms, and technology facilities need a different program than a restaurant. Routine aerosol and broadcast spraying is a poor fit around raised floors, cooling equipment, and sensitive electronics, and many facility managers restrict it outright. For these sites EnviroCare designs a low-aerosol IPM program: exclusion work at dock doors, cable and conduit penetrations, and roof and wall gaps; tamper-resistant rodent monitoring stations and mechanical traps on the exterior and in approved interior locations; pheromone and sticky monitors to detect insect activity early; and precise gel-bait placements in cracks and crevices where monitoring shows a problem. The program is documented station by station, and treatment methods are agreed with your facility team before work begins. The same approach suits labs, clean offices, and any building where you would rather not have routine spraying inside.',
      'Warehouses and distribution centers are mostly a rodent and exclusion problem. Dock doors, trailer seals, pallets, and stored goods give mice and rats cover and food. We map exterior and interior monitoring stations, seal the entry points we can reach, recommend door-sweep and dock-seal repairs where they are the real fix, and log activity at every station so a trend shows up before product damage does. Offices, retail, and property management work the other way — the pressure is ants, roaches, and occasional invaders around break rooms, trash rooms, and units — and multi-family programs are coordinated with management so vacant and turnover units are handled before the next resident moves in.',
      'Service includes a program built around your facility, flexible scheduling that works around your hours so service never disrupts customers or operations, service documentation and pest logs to support health inspections and audits, discreet professional technicians, and EPA-registered products applied strictly according to label directions. A familiar local team handles your account whenever possible, so the people servicing your property actually know your facility.',
      'We\'re a fourth-generation Alabama family company, and commercial accounts get the same responsiveness our residential customers count on — direct local phone numbers, real technicians, and follow-through. For restaurants, food handling, healthcare, and multi-family properties, we keep clear service records and pest activity logs so you\'re ready for a health inspection or third-party audit at any time. Every commercial program is quoted after a walkthrough of your property.',
      'What actually shows up in a commercial building: cockroaches follow food and moisture into kitchens, break rooms, and floor drains. Rodents — mice and rats both — come in through dock doors and utility penetrations as nights cool, and they chew what they find. Ants work dumpster pads and kitchens through mild Alabama winters. Wasps and yellow jackets build at entries and signage, right where they meet your customers. Mosquitoes hold patios and outdoor dining from March through October. And termites work commercial buildings the same way they work houses — quietly, from the soil up.',
      'Commercial termite protection is handled the same way it is on a home, and it is worth asking about separately: termites work every building in Jefferson County from the soil up, quietly, and a commercial slab gives no warning before the damage is structural. EnviroCare is a Sentricon Certified Specialist, and commercial buildings on Sentricon Always Active bait stations carry up to $1,000,000 in damage repair coverage provided by EnviroCare, subject to the terms of the agreement. No drilling through finished floors and no tank trucks in the parking lot — the stations go into the soil around the building and are monitored on a schedule. Priced after the same free walkthrough.',
      'How an account gets set up: a licensed technician walks the building first — kitchens, storage, dock, roofline, dumpster pad, landscaping — and identifies the pressure points before anything is quoted. You get a written scope and schedule matched to your industry, your building, and your inspection requirements; monthly and bi-monthly are both common, and food service usually runs more frequent. Treatment is exterior-first at entry points, the foundation line, and the perimeter, with interior work where the situation calls for it. Re-service between scheduled visits is included, so if activity returns you call and we come back out. A 1,200-square-foot cafe and a 40,000-square-foot warehouse are not the same job, which is why nobody should quote either one sight unseen.',
      'Where we service commercial accounts: the Birmingham metro from our Birmingham office at 2120 16th Ave S, Ste 302 ((205) 991-2882) and Shelby County from our Alabaster office at 2025 Butler Rd ((205) 940-6360); Huntsville, Madison, Research Park, Decatur, and Athens from our Huntsville office at 7027 Old Madison Pike, Ste 108 ((256) 937-7676); and Lake Martin and Alexander City from 1785 Tallapoosa St ((256) 234-6162). Paperwork your vendor file needs — license information, a certificate of insurance, and product labels and safety data sheets for the materials in your program — is available on request.',
    ],
    relatedLinks: [
      { href: '/birmingham', label: 'pest control in Birmingham', note: 'Commercial accounts in Birmingham, Hoover, Homewood, and the rest of Jefferson County are served from our 16th Ave S office — see' },
      { href: '/huntsville', label: 'pest control in Huntsville', note: 'North Alabama facilities, including Research Park and the Madison corridor, are served from our Old Madison Pike office — see' },
      { href: '/madison-commercial-pest-control', label: 'commercial pest control in Madison', note: 'For Madison businesses specifically, read' },
      { href: '/data-center-pest-control', label: 'data center pest control', note: 'Data centers, colocation sites and technology facilities get a zone-by-zone, low-aerosol program — see' },
      { href: '/services/termite-control', label: 'termite control and Sentricon® protection', note: 'Commercial buildings need termite protection too — see' },
    ],
    name: 'Commercial Service',
    shortName: 'Commercial',
    category: 'specialty',
    serviceArt: 'commercial',
    metaTitle: 'Commercial Pest Control — Birmingham & Huntsville AL | EnviroCare',
    metaDescription: 'Commercial pest control for restaurants, warehouses, offices & data centers in Birmingham & Huntsville AL. IPM, low-aerosol programs, audit-ready logs.',
    heroEyebrow: 'IPM & HACCP Programs',
    heroTagline: 'Commercial Pest Control',
    heroSubhead: 'Restaurants, warehouses, offices, data centers, and multi-unit properties across Birmingham, Huntsville, and Alabama. Integrated Pest Management, low-aerosol programs for sensitive facilities, and documentation ready for your auditor.',
    features: [
      'IPM (Integrated Pest Management) programs',
      'Low-aerosol programs for data centers & sensitive spaces',
      'HACCP food service compliance',
      'Discreet scheduling (after-hours available)',
      'Full audit-ready documentation',
      'Multi-unit & multi-location coordination',
    ],
    includes: [
      { title: 'IPM Program Design', desc: 'Custom integrated pest management plan based on facility type, layout, and risk profile.' },
      { title: 'Low-Aerosol Programs', desc: 'For data centers, server rooms, and labs: exclusion, mechanical controls, pheromone monitors, and targeted gel bait instead of routine spraying.' },
      { title: 'Rodent Monitoring & Exclusion', desc: 'Mapped, numbered monitoring stations and sealing of the entry points rodents actually use — docks, doors, and utility penetrations.' },
      { title: 'HACCP Documentation', desc: 'Full service logs, treatment records, and audit-ready binder for food service inspections.' },
      { title: 'Discreet After-Hours Service', desc: 'Restaurants, retail, and medical facilities get service after closing — your customers never see us.' },
      { title: 'Multi-Location Coordination', desc: 'Single point of contact for chains and franchises across our Alabama footprint.' },
    ],
    wedgePoints: [
      { lead: 'Audit-ready', body: 'Health inspectors and brand auditors want documentation. Service logs, station maps, treatment records, and activity trends are kept in one place, ready to hand over.' },
      { lead: 'Treatment matched to the building', body: 'A kitchen, a warehouse dock, and a server room are three different problems. We design the program around the facility — including low-aerosol IPM where spraying is restricted or unwanted.' },
      { lead: 'No franchise overhead', body: 'Family-owned means you talk to the people doing the work, not a regional manager three states away.' },
    ],
    faqs: [
      { q: 'Can you service a data center without routine aerosol spraying?', a: 'Yes. For data centers, server rooms, and other technology facilities we build a low-aerosol Integrated Pest Management program: exclusion at dock doors and cable, conduit, and wall penetrations; tamper-resistant rodent monitoring stations and mechanical traps; pheromone and sticky monitors for early insect detection; and targeted gel-bait placements only where monitoring shows activity. Methods and approved interior locations are agreed with your facility team before work starts, and every station and treatment is logged.' },
      { q: 'What is Integrated Pest Management (IPM)?', a: 'IPM is a way of running a pest program, not a product. It starts with inspection and monitoring to find where pests are and why, fixes conditions through exclusion and sanitation recommendations, uses mechanical controls such as traps where they work, and applies targeted materials only where they are needed. The result is fewer applications, better documentation, and a program that addresses the cause instead of the symptom.' },
      { q: 'Do you provide commercial pest control in Huntsville?', a: 'Yes. Huntsville, Madison, Research Park, Decatur, Athens, and the rest of North Alabama are served from our Huntsville office at 7027 Old Madison Pike, Ste 108 — call (256) 937-7676. Programs are quoted after a free walkthrough of the facility.' },
      { q: 'What commercial pest control services are available in Birmingham, AL?', a: 'Birmingham and Jefferson County accounts are served from our Birmingham office at 2120 16th Ave S, Ste 302 — (205) 991-2882 — and Shelby County from our Alabaster office at 2025 Butler Rd — (205) 940-6360. Commercial work is a scheduled perimeter and interior program built around your facility: routine service on a set frequency, monitoring and documentation for inspections, Sentricon® Always Active™ termite protection, and rodent work built around exclusion rather than bait alone. The Wedgworth family has served Alabama businesses since 1958, now in the fourth generation.' },
      { q: 'What pests do commercial pest control services treat?', a: 'The full Alabama commercial range: German cockroaches in kitchens, break rooms and floor drains; ants; rodents entering through dock doors and utility penetrations; spiders; wasps and hornets on the exterior; stored-product pests in dry goods; and subterranean termites in the structure itself. German roach work is a two-step job — a clean-out followed by a mandatory return visit — because a single treatment does not clear an established population.' },
      { q: 'How do I schedule a commercial pest inspection or get an estimate?', a: 'Call (205) 940-6360 and a licensed technician walks the facility before anyone quotes a number. Commercial pricing depends on square footage, the type of operation and the service frequency, so there is no list price — the inspection is what produces a firm figure, and it is free. You get the number in writing before work starts.' },
      { q: 'What should I look for when choosing a commercial pest control company?', a: 'Four things. A licensed technician who inspects before quoting rather than pricing over the phone. Written service records and pest activity logs you can hand an inspector. A named local office you can reach, not a call-center queue. And an integrated approach that fixes conditions — sanitation, exclusion, moisture — instead of only spraying. Ask any company how they handle a failed treatment between visits before you sign.' },
      { q: 'How often does a commercial property need pest control?', a: 'Most Birmingham facilities run monthly. Food service, healthcare and anything under a health inspection regime almost always do, because the documentation trail matters as much as the treatment. Lower-risk offices, retail and warehouse space often run quarterly or bi-monthly. The inspection sets the frequency — the goal is service often enough that problems never establish between visits.' },
      { q: 'How much does commercial pest control cost?', a: 'It depends on the facility — the size, the type of business, and the pest pressure. We quote every commercial program after walking the property so the number reflects your actual needs.' },
      { q: 'Will service disrupt my customers or operations?', a: 'No. We schedule around your hours and our technicians work discreetly, so service doesn\'t interfere with customers or staff.' },
      { q: 'Do you provide documentation for health inspections?', a: 'Yes. We keep service records and pest activity logs to support health inspections, audits, and compliance requirements.' },
      { q: 'What types of businesses do you service?', a: 'Restaurants and food service, retail, offices, warehouses, medical and assisted-living facilities, and property management / multi-family communities, among others.' },
      { q: 'What about your products around customers and staff?', a: 'We use only EPA-registered products applied according to label directions, and we schedule and apply them with your customers and employees in mind.' },
      { q: 'Do you handle commercial termite protection?', a: 'Yes. Sentricon® Always Active™ bait stations, installed and monitored by a Sentricon® Certified Specialist, with up to $1,000,000 in EnviroCare-backed damage repair coverage available on qualifying homes, subject to the terms of the agreement. Priced after inspection.' },
      { q: 'What if pests come back between scheduled visits?', a: 'Call and we come back out. Re-service between scheduled visits is included on commercial accounts.' },
    ],
  },
];

export function getServiceBySlug(slug: string): Service | undefined {
  return SERVICES.find(s => s.slug === slug);
}

export function getCoreServices(): Service[] {
  return SERVICES.filter(s => s.category === 'core');
}

export function getSpecialtyServices(): Service[] {
  return SERVICES.filter(s => s.category === 'specialty');
}
