# GPT review packet — SpyFu Site Audit + NeuronWriter/Narrator, 2026-12-15

**DRAFT ONLY.** Review by Claude and Phillip before any NeuronWriter import, website edit, merge or release. No app, generated, manifest, CI or pricing files changed. Do not load these fragments automatically into Narrator. No SpyFu snippet or Publish. This packet is a new set of draft replacements for existing assets, not a new site audit or proposed new URLs. AGENTS.md and content-ledger.md read Dec 15.

## 1. Evidence and priority

GSC-derived page and query rows retrieved from Supabase on Dec 15: four nonoverlapping snapshots gsc-weekly-2026-11-24, -12-01, -12-08, -12-15 (Nov 15–Dec 12, inclusive). Sums of recorded rows; impression-weighted positions; absence is unknown; no query-to-page attribution. Direct GSC unavailable in earlier Dec 15 check (subscription); numbers below are not direct fresh query×page export. Page data include all queries, not just the named query. No causal inference from score to rank.

| Query | Impressions | Clicks | Position |
|---|---:|---:|---:|
| pest control plans | 1114 | 0 | 14.40 |
| termite bonds | 957 | 0 | 9.21 |
| termite bond | 447 | 0 | 17.51 |
| what is a termite bond | 214 | 0 | 19.16 |
| exterminator madison | 120 | 0 | 9.27 |
| pest control cost alabama | 110 | 0 | 11.01 |
| termite inspections | 64 | 0 | 16.25 |
| sentricon termite system cost | 46 | 0 | 5.15 |
| termite inspection birmingham al | 43 | 0 | 30.63 |
| termite inspection huntsville al | 43 | 0 | 28.63 |
| termite bond cost | 40 | 0 | 6.85 |
| is sentricon worth it | 40 | 3 | 3.65 |

| Existing page | Impressions | Clicks | Position |
|---|---:|---:|---:|
| /blog/termite-bond-alabama-explained | 3758 | 16 | 9.44 |
| /services/pest-control | 3084 | 3 | 36.23 |
| /pricing | 1857 | 5 | 22.55 |
| /blog/is-sentricon-worth-it | 1855 | 28 | 7.58 |
| /services/termite-control | 953 | 0 | 37.43 |
| /services/sentricon | 125 | 0 | 24.34 |
| /blog/termite-inspection-before-buying-home-alabama | 108 | 0 | 5.23 |
| /services/wdo-letters | 77 | 3 | 14.94 |
| /madison-exterminator | 260 | 0 | 15.71 |

Source: Supabase gsc_queries, gsc_pages, seo_snapshots (read only, Dec 15). QA agent_runs id 4764, Dec 14 12:01 UTC, reported pest control 50, termite control 49, Sentricon 49, WDO 66, Birmingham 85, Huntsville 90. These are agent-reported scores, not new independent editor scores. QA recommendations to include bed bugs or competing treatment brands are rejected; canonical target mismatch can explain some low scores. QA critic previously accepted empty review; require a nonempty verified review before import. Existing PR #384 corrects the retired Madison route, #400 WDO service copy, #404 four editor drafts, #401 site audit and related guides. Do not duplicate their work.

## 2. SpyFu audit triage

- #411 merged 2026-12-15 19:38:07 UTC at d5499dfb284b86418acb9458546402064656b6e6. Vercel production deployment dpl_3emb8XKBqQgrtkGrppA9s4cNHT6k reported READY; a newer #408 main deployment was building during the check. Source: GitHub PR metadata and Vercel deployment list Dec 15. Direct HTTP request failed DNS (curl code 6, HTTP 000); public web extracts predate merge. Do NOT count deployment readiness as post-deployment link validation.
- Existing #401 is open and not mergeable as of Dec 15. Its Dec 13 recheck of Dec 4 audit says 199 sitemap URLs vs 100 audited; it reports bad proposed metadata (competitor names, wrong places), a duplicate Formosan post, related guide links and two meta trims. These are PR author's reported checks, not independently executed here. Preserve the ranking Huntsville cost guide. #401, #384 and merged #411 overlap generated lastmod and test registration files; rebase and regenerate rather than overwrite either guard.
- For the specific owner-provided SpyFu links, reject unrelated Auburn/Gardendale/McCalla/Bessemer to Inverness on generic termite anchors; relevant geographic links are now in #411. Remaining links: add { name: 'Ballantrae pest and termite service', slug: 'ballantrae' } to Pelham's nearby array (data/cities.ts line 105 as read Dec 15); add { name: 'The Heritage pest and termite service', slug: 'the-heritage' } to Lake Martin's nearby array (line 123). CityDepth.tsx lines 113–119 renders these as anchors. No shared-template rewrite necessary. Leave #384 owner to coordinate.
- Termite coverage FAQ: in Birmingham's existing coverage paragraph at app/birmingham/page.tsx:268–270 append "Learn how EnviroCare's termite bond coverage works" with anchor "EnviroCare's termite bond coverage" to /faq/termite-warranty. In CityPage.tsx:379–382 append the same link to termite card description for Huntsville and Alabaster only. Check for duplicates and preserve #384's routing. No dollar figure in anchor.
- Ross Bridge office conflict remains owner decision: /ross-bridge metadata, summary, commercial paragraph, FAQ and default template say Alabaster; ZIP 35226 routes Birmingham; /hoover explicitly says Birmingham. Do not change phone/group until ruling.
- SpyFu dashboard and pending fixes not accessible: browser connector error "requires the originating browser context"; SpyFu plugin configured=false, verified=false. No pending-fix count or approvals claimed. Source: tool attempts Dec 15. SpyFu docs https://help.spyfu.com/en/articles/16112706-spyfu-site-audit-overview and https://help.spyfu.com/en/articles/17508598-site-audit-faq-javascript-settings read Dec 15: publishing uses a JS overlay; use repository changes instead. Re-crawl complete sitemap after approved releases, compare raw HTML and rendered separately; classify each suggested title/description/link by relevance and compliance, not tool confidence.

## 3. Draft A — /services/pest-control (existing page)

Target intent: what a recurring pest control plan includes; price table stays on /pricing. Existing title explicitly says plans; /pricing also says plans. Do NOT diagnose cannibalization without query×page export. Source: app/services/pest-control/page.tsx and app/pricing/page.tsx, current main read Dec 15; data/services.ts lines 66–115. QA target file currently scores this statewide service for "pest control birmingham al", same as /birmingham. Propose review of target mapping, not automatic analysis creation: statewide plan/service intent for this route, Birmingham local intent for /birmingham; confirm GSC association first. Retain pricing canon and page URL. No new analysis ID asserted.

Replace first two intro paragraphs (which currently assert a universal 60-day product expiration and a guaranteed quarterly gap) with the following; do not append a second intro. Replace matching "Why bi-monthly instead of quarterly?" answer to avoid contradicting body.

```html
<h2>What does a recurring pest control plan include?</h2>
<p>EnviroCare's bi-monthly pest control plan focuses on the exterior of your home, with interior treatment when needed. A technician checks common entry points and areas of pest activity, treats the appropriate areas and explains what to watch for between visits. If covered pests return between scheduled services, contact us for re-service at no extra charge.</p>
<p>Regular visits give your local team an opportunity to respond to changing pest pressure throughout the year. The treatment plan depends on the pest, property conditions and product label directions; no treatment schedule guarantees that pests cannot enter a home. Review the pests covered and the service schedule in your written plan.</p>
<p>Choose between per-visit billing and equal monthly ACH payments under a 12-month billing agreement. See our <a href="/pricing">pest control plans and pricing</a> for current options and initial-service details. Termite protection, seasonal mosquito treatment and targeted services such as fire ant, flea and tick control have their own scope and terms.</p>
```

FAQ replacement: **Why choose bi-monthly pest service?** "A bi-monthly schedule lets your technician address changing activity around the foundation, entry points and other areas throughout the year. Treatments and follow-up depend on the product label, pests and property conditions. If covered pests return between scheduled visits, contact us for re-service."

Suggested metadata draft (optional, compare existing snippet first): title "Alabama Pest Control Plans & Recurring Service | EnviroCare"; description "Compare recurring pest control plans: exterior visits, interior treatment when needed and re-service for covered pests. See plan options and request a quote." Do not remove a useful current price in metadata without evidence; A/B-style before/after observation only. No pricing change.

Source for company services: data/services.ts:66–115 and AGENTS.md Dec 1 interior ruling, read Dec 15. General label-dependent pest management: confirm EPA product labels before any duration claim. No proof of universal 60-day expiration supplied by current source.

## 4. Draft B — /services/termite-control and existing termite bond article

Commercial service page: make the current "What is a termite bond?" FAQ more useful and correct coverage expectations (data/services.ts:203, 215). Replace FAQ answer and third intro paragraph, not a second FAQ. QA score 49 is for wrong geographic intent; use statewide termite bond/service intent after confirming query-page data. Preserve local termite links and #384. 

```html
<p>A termite bond sets out your continuing termite protection, including the structures covered, inspection and station-service requirements, renewal terms and what the company will do if covered termite activity returns. Most EnviroCare termite bonds are retreatment-only. Qualifying homes may be eligible for a repair bond, which can include termite damage repair coverage subject to inspection and approval and the terms of the bond. Compare the written terms before enrolling.</p>
<p>New EnviroCare termite customers are offered Sentricon® baiting. Existing liquid-program customers may continue their liquid service. To learn more, read our <a href="/blog/termite-bond-alabama-explained">Alabama termite bond guide</a> and <a href="/faq/termite-warranty">EnviroCare's termite bond coverage FAQ</a>. Request a free termite evaluation to receive a property-specific proposal; a real estate wood infestation report is a separate paid service.</p>
```

Deduplicate the existing FAQ destination in relatedLinks if the inline link is retained; do not remove the hub or local links. Existing coverage amount, where kept elsewhere, must retain full qualifying language per AGENTS.md.

Existing article /blog/termite-bond-alabama-explained (data/blog-posts.ts:3130+, 3758 impressions, 16 clicks) is already successful. Preserve slug/title/date, useful links and headings. Replace opening definition section's absolute financial-risk-transfer and insurance statements (first two paragraphs under "What is a termite bond in Alabama?") with:

```html
<p>A termite bond is a written service contract between a property owner and a pest control company. It sets out the ongoing inspection or service requirements, which structures are covered, renewal terms, and what happens if covered termite activity is found. It does not automatically pay for every termite-related repair.</p>
<p>Before buying, transferring or renewing a bond, identify whether it provides retreatment only or also covers qualifying damage repairs. Ask about limits, exclusions, access requirements, additions to the home and the next renewal date. Review your homeowners insurance separately: insurance and a termite bond are different contracts, and coverage depends on their terms.</p>
```

Replace the "Types of termite bonds" definition paragraph with: "A retreatment-only bond provides for treatment of covered termite activity under its written terms; repairs are not included simply because the bond is active. A repair bond can also cover eligible termite damage, subject to its limit, exclusions and other conditions. Ask which type you are being offered before signing." Retain buyer questions and links; audit the rest for categorical insurance, universal inspection requirements, unsupported cost estimates and "transferable" claims; do not rewrite the entire high-performing article blindly. Source: current article and data/services.ts, AGENTS.md and FAQ read Dec 15; actual specimen bonds/insurance not checked, so draft does not assert their terms beyond documented company policy. No competitor names.

## 5. Draft C — annual inspection (same /services/termite-control, no new page)

Existing service features already say annual inspection and station service; FAQ page covers keeping bond active. Add exactly one practical answer under "Ongoing Monitoring" or replace its existing sentence, rather than creating a competing URL. Align with the actual customer bond and route service scope.

```html
<h2>What happens at an annual termite inspection?</h2>
<p>For an active EnviroCare termite bond, follow the inspection and station-service schedule in your written bond. At an inspection, provide access to the areas your technician needs to examine and point out any new mud tubes, discarded wings, leaks, changes to the foundation or additions to the structure. Ask which areas were accessible and what follow-up is recommended.</p>
<p>Keep the inspection record, the next renewal date and any maintenance recommendations together with your bond. Report suspected termite activity when you notice it rather than waiting for the annual visit. An inspection does not establish that concealed areas are free of termites or replace the other conditions of your bond.</p>
```

Existing content source: data/services.ts lines 173–185, FAQ page (read Dec 15). Alabama Extension, "Subterranean Termite Control Products for Alabamians", Apr 19 2019, read Dec 15, https://www.aces.edu/blog/topics/home/subterranean-termite-control-products-for-alabamians/ explains continuing bait monitoring and inspection, not exact EnviroCare schedule or repair terms. No blanket legal annual requirement asserted.

## 6. Draft D — existing buyer inspection article

/ blog / termite-inspection-before-buying-home-alabama (actual URL /blog/termite-inspection-before-buying-home-alabama) already covers the requested keyword. 108 recorded impressions, zero clicks, average position 5.23. Do not create another article. It currently includes categorical insurance language, blanket VA/FHA claims, "every buyer needs one", and overstates what the official report establishes. Replace title/excerpt/lede and first two H2 sections; keep transaction checklist and relevant internal links only after full retained-copy fact check. #400 is the distinct paid WDO conversion page, not this article. #401 proposes Formosan redirect: after approved merge update affected article link to final canonical destination if present.

Proposed title: "Termite Inspection Before Buying a Home in Alabama"
Meta: "Buying a home in Alabama? Learn what the termite letter documents, what it cannot establish, when to schedule it and what to ask about an existing bond."

```html
<p>When buying an Alabama home, ask your agent or lender whether the transaction requires the Official Alabama Wood Infestation Inspection Report, commonly called a termite letter or WDO report. Arrange the inspection early enough to review its findings and discuss any required next steps before closing.</p>
<h2>What does the termite letter tell a buyer?</h2>
<p>The official report records evidence of current or previous wood-destroying organism infestation that a qualified inspector can observe in accessible areas on the inspection date. Walls, flooring and other concealed or inaccessible areas can limit what an inspection reveals. The report is not a structural damage assessment and does not establish that every concealed part of the home is free of infestation.</p>
<p>Ask for an explanation of the findings and any limitations. If further investigation of damage or repairs is needed, discuss the appropriate qualified professional with your agent. The <a href="https://www.law.cornell.edu/regulations/alabama/Ala-Admin-Code-r-80-10-9-.18">Alabama inspection rule</a> explains the purpose and scope of the official report.</p>
<h2>Is a termite inspection required before closing?</h2>
<p>The purchase contract, lender and applicable loan-program requirements determine what is needed for a particular transaction. Confirm the report requirements, deadlines, payment responsibility and any follow-up with your closing professional. Even if a report is not required, a buyer may choose an inspection as part of due diligence.</p>
<h2>What should you ask about the existing termite bond?</h2>
<ul><li>Which company holds the bond, and is it active?</li><li>Does it provide retreatment only or qualifying damage repair coverage?</li><li>Which structures and additions are covered, and what exclusions apply?</li><li>What inspections, renewal payments or transfer steps are required?</li></ul>
<p>A termite bond and a closing report are separate documents. EnviroCare offers a free termite evaluation for a protection proposal; the <a href="/services/wdo-letters">official WDO report for a real estate transaction</a> is a separately quoted, paid service. Ask about its fee and scheduling before booking.</p>
```

Sources: Ala. Admin. Code r. 80-10-9-.18, state rule PDF text https://admincode.alaleg.gov/api/rule/80-10-9-.18 and corroborating accessible Cornell HTML above, read Dec 15; existing article in data/blog-posts.ts lines 3267+; owner paid WDO rule. No promise of lender acceptance, no loan-specific rules verified; keep those out pending separate primary lender check. Do not quote or paraphrase official PDF beyond scope evidence.

## 7. Draft E — Sentricon product service page (not the high-performing review article)

Target /services/sentricon; source components/pages/SentriconService.tsx ~103–145 and FAQ ~339, read Dec 15. Agent score 49, 125 impressions, no clicks. Already has mechanism, comparison and timing FAQ. Do not add competing brands or duplicate long explanations. Replace the overbroad "fully effective ... Colony elimination occurs whether or not damage is visible" FAQ answer, and use a short ownership distinction in the existing comparison/coverage block if absent.

FAQ question: Can Sentricon be used for an active termite infestation?
Answer: "Sentricon® baiting is designed for subterranean termite control and can be used when activity is present as well as for continuing protection. Foraging termites must encounter and feed on the bait, so the time to control an infestation varies. Your technician evaluates the property, explains the proposed station placement and follow-up, and checks activity during continuing service."

Coverage paragraph: "The Sentricon® system and your EnviroCare termite bond are separate parts of the proposal. The system is the treatment method. The bond defines the continuing service, retreatment obligations and any eligible damage repair coverage provided by EnviroCare. Read the written terms and ask what happens if activity is found between inspections." Link existing /faq/termite-warranty with anchor "EnviroCare's termite bond coverage" only if not already linked in the same section.

Source: Alabama Extension Apr 19 2019 article above (read Dec 15) on bait feeding and ongoing monitoring; AGENTS.md and FAQ on coverage. Existing /blog/is-sentricon-worth-it at 1855 impressions/28 clicks: preserve current content and URL; no wholesale revision.

## 8. Claude review queue and acceptance tests

1. Read #401, #384, #400, #404, #410 and merged #411; resolve their overlaps first. Do not change main, dispatch paid API workflows or apply migrations.
2. Recheck live SpyFu pending fixes: export URL, issue, existing value, proposed value, crawl date, rendering and scope. Reject competitor names, unrelated cities and unsupported claims. Keep SpyFu publish/snippet disabled. Implement accepted fixes in separate approval-gated PR.
3. In NeuronWriter project 9d0bec3a70f4743c, first list existing analyses/editor revisions and remaining credits. Reuse existing IDs; do not infer IDs or create duplicates. Evaluate only relevant routes/queries and compare saved body, title, score, words and revision date after reload. No imported/consumed credits in this session. Do not force score 70 by adding unrelated phrases; check source, usefulness, accurate service scope. Keep drafts outside active Narrator manifests until owner reviews. Verify #404 four unimported drafts and two saved revisions before another generation.
4. Correct manifest intent in a separate PR after GSC query×page verification: statewide pest-control and termite-control targets vs city-specific pages; do not rescore retired Madison route (#384). Existing pest service and pricing titles overlap "plans", but this is only a hypothesis of competing intent, not measured cannibalization. Use current 28-day data for each query×page; no automatic consolidation.
5. Preflight: full current source/retained text, no price/NAP changes, no free WDO, new termite Sentricon only, bond wording, qualifying repair terms, visible/schema/meta parity, no unsupported exclusivity/availability/safety claims. Check no duplicate heading/link, crawlable links and target HTTP 200, canonical, source controlled. Run build + guards + generated lastmod with full history before merge. If no valid critic response, mark partial/unverified rather than accepting.
6. After approved changes, verify #411 parents and targets in raw production HTML: /service-areas all nine, /hoover Ross Bridge/Inverness, /chelsea Chelsea Park, /mountain-brook Crestline/English Village/Cherokee Bend, /vestavia-hills Cahaba Heights, /greystone Inverness/Highland Lakes, /brook-highland Inverness. Compare next complete settled 28 days with the above baseline (pages and query×page, clicks/CTR, qualified quote submissions if available). External authority remains a separate workstream; do not promise ranking gains from internal links or score.

## Not checked
- Complete current authenticated SpyFu Site Audit queue, approved fixes, crawl settings or credits.
- Live NeuronWriter/Narrator query list, scores after edits, remaining credits or import/reload.
- Full direct 28-day GSC query×page, URL Inspection, geographic query intent and conversions.
- Actual #411 raw post-deploy HTML/HTTP status (DNS failure); no production checks passed by inference.
- Full retained article copy compliance, current specimen bonds, insurance or loan-program rules.
- Local build/guard execution; this is a documentation-only draft packet, not code ready to merge.
