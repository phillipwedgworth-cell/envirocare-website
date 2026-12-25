# EnviroCare Brand Knowledge Base
# Updated: 2026-10-28 — removed stale price, identity and staffing instructions; current source files govern.

## Company Identity
- **Family history**: The Wedgworth family began Alabama pest control in Alexander City in 1958. Do not describe the current legal entity as founded then.
- **Name**: "EnviroCare Pest Services" in public prose, bylines and closers (Phillip, Oct 19 2026 — the descriptor helps search). "EnviroCare" alone is fine as a short second reference. Legal name EnviroCare, LLC appears only in schema legalName and legal notices. Per-location Google Business Profile titles keep their own verified names. The retired “EnviroCare Pest & Termite Services” is not an approved company name.
- **1958 wording**: "Local service. Since 1958." is approved for public copy and social posts (Phillip, Oct 29 2026). Do not say the place-specific "served <city> since 1958".
- **Current owner**: Kevin Wedgworth (3rd-generation owner). The BUSINESS spans FOUR generations (William Lex, 4th gen, joined 2024). Say "four generations" / "family-owned since 1958"; NEVER "third-generation company".
- **Structure**: Family-owned, never franchised, never sold
- **Tagline**: "No One Cares Like EnviroCare"
- **Logo**: Green circle with white sunflower — use /logo.png, NEVER 🌻 emoji

## Four Offices
| Office | Address | Phone | Market |
|--------|---------|-------|--------|
| Alabaster | 2025 Butler Rd, Alabaster AL 35007 | (205) 940-6360 | Shelby County suburbs: Pelham, Helena, Chelsea, Calera, Greystone, Mt Laurel, Inverness, Brook Highland |
| Birmingham | 2120 16th Ave S, Ste 302, Birmingham AL 35205 | (205) 991-2882 | Jefferson County + Hoover: Birmingham, Homewood, Mountain Brook, Vestavia Hills, Trussville, Irondale, Fultondale, Over-the-Mountain neighborhoods |
| Lake Martin / Alex City | 1785 Tallapoosa St, Alexander City AL 35010 | (256) 234-6162 | Lake Martin, Dadeville, Eclectic, Jacksons Gap, Auburn (service area — NO Auburn office) |
| Huntsville | 7027 Old Madison Pike Ste 108, Huntsville AL 35806 | (256) 937-7676 | North Alabama: Madison, Harvest, Hampton Cove, Athens, Decatur |
| Auburn call routing | — | (334) 332-3321 | Routes to Alex City office |
| BANNED number | (205) 649-5278 | DEAD — never use anywhere | Legacy Scorpion tracking number |

## Core Services & Pricing — source files govern
- Read `data/pricing.ts` and `data/compliance.ts` before writing prices. Historical notes are not a substitute.
- Termite work is quoted after inspection; do not publish a flat price or renewal range.
- Tick and flea pricing is quoted; do not publish internal add-on amounts.
- A standalone real-estate WDO report is a paid service, as low as $125 (Phillip, Nov 17 2026). Say "as low as $125"; the exact fee is confirmed at scheduling. Do not quote any other amount or call the report free.
- Monthly prices require the 12-month ACH agreement and equal averaged payment disclosure from `PRICING.achTerms`.
- Mosquito service uses eight treatments March–October; monthly payments are not per-treatment charges.
- Initial service differs by plan: read `plans.<plan>.startup` and the current promotion terms.
- Commercial and data center scope and pricing are quoted after a walkthrough. Do not invent credentials, clients, SLAs or equipment compatibility.

## Compliance — hard rules for every agent
- NO "safe/pet-safe/eco-safe/non-toxic/eco-friendly" — use "EPA-registered products applied per label directions." EPA REGISTERS pesticides; "EPA-approved" is factually wrong and banned.
- NO same-day service claims, availability promises, or scheduling guarantees
- NO competitor names on any public page or post
- NO public review counts ("500+ homes served" etc.)
- NO "eliminate" for mosquito — always "reduce/control"
- Sentricon $1M damage coverage = EnviroCare's OWN — NEVER attributed to Sentricon/Corteva/Dow, NEVER called a "guarantee" or "warranty"
- Describe agreement and billing terms from current pricing; do not make an unqualified contract-free promise.
- TUSCALOOSA is NOT a service area
- Crawlspace encapsulation is KILLED — EnviroCare does NOT offer it
- No bed bug, wildlife, raccoon, or lawn services
- Carpenter bees = existing customers only, never marketed
- Liquid termite treatment = existing liquid customers only (Phillip, 2026-11-23); new termite customers get Sentricon only
- "Bundle & Save" language is banned — bundling is convenience, never a discount
- No fabricated reviews or testimonials
- AI-generated images that could be mistaken for real photos must carry a visible "Illustration" label

## Strongest Differentiators (in order of impact)
1. **Sentricon® Certified Specialist** — repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement (Phillip, Nov 27 2026: ~8% of agreements carry it; most are retreatment-only). This is EnviroCare's OWN coverage — never attribute it to the manufacturer.
2. **Since 1958** — predates most competitors. Say "since 1958", not "68 years".
3. **Four generations of ownership** — same family, same values. NEVER write "third generation."
4. **Lake Martin presence** — service through the Alexander City office; no exclusivity claim.
5. **Two ways to pay** — $35/mo on a 12-month ACH billing agreement, or $70 per bi-monthly visit. NEVER claim "no contract", "no long-term contract", "no agreement" or "cancel anytime."
6. **Local humans answer the phone** — no call center routing
7. **Familiar local team** — no promise of the same technician at every visit.

## Brand Voice
- Warm, direct, Southern
- Never corporate-sounding
- Specific over vague ("since 1958" not "decades of experience")
- Local references (Alabama weather, clay soil, lake country)
- Honest about what works and what doesn't

## Website
- **Production domain**: https://www.envirocarellc.com (LIVE since Jun 29 2026)
- **GitHub repo**: phillipwedgworth-cell/envirocare-website (PUBLIC)
- **Vercel project**: envirocare-web-only-testing (this IS production despite the name)
