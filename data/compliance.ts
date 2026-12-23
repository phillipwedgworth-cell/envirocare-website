// ─── CLAUDE CODE: DEPLOY THIS FILE ───
// Repo: phillipwedgworth-cell/envirocare-website (PUBLIC)
// Path: data/compliance.ts
// Commit: feat(pricing): flat $75 initial service on all plans; de-list tick/flea pricing
// Push: main
// ─────────────────────────────────────
/**
 * data/compliance.ts — SINGLE SOURCE OF TRUTH: compliance & approved language
 *
 * Repo:   phillipwedgworth-cell/envirocare-website (PUBLIC)
 * Path:   data/compliance.ts
 * Commit: feat(data): add compliance rules for the source-of-truth auditor
 * Push:   main
 * ─────────────────────────────────────────────────────────
 * These are MACHINE-CHECKABLE. agents/source-of-truth-auditor.mjs imports
 * BANNED_PATTERNS and scans built pages; any hit blocks the deploy.
 * Approved replacements are provided so fixes are unambiguous.
 */

export interface BannedTerm {
  /** Case-insensitive regex source */
  pattern: string;
  reason: string;
  approvedInstead: string;
  /** Optional: if the SAME line also matches this regex, the hit is suppressed
   *  (e.g. founder ≠ owner — a history reference to Phillip M. Wedgworth). */
  notIf?: string;
  /** Where the rule applies. 'content' (default) = static copy in app/components/data.
   *  'chat' = the chatbot prompt/output only (app/api/chat). Use 'chat' for
   *  AI-tell / stylistic rules so they never flag ordinary site punctuation. */
  scope?: 'content' | 'chat';
  /** 'line' (default) flags each matching line. 'file' flags the FILE only when it
   *  matches `pattern` somewhere AND fails to match `requires` anywhere — for
   *  obligations satisfied once per page (a disclosure), not once per sentence. */
  granularity?: 'line' | 'file';
  /** Only with granularity 'file': the text whose PRESENCE clears the file. */
  requires?: string;
  /** 'block' (default) fails the deploy. 'warn' reports for human review without
   *  blocking — for decision-gated language (e.g. discounts, which Phillip may
   *  approve per-offer) and rules with an open business question. */
  severity?: 'block' | 'warn';
}

export const BANNED_PATTERNS: BannedTerm[] = [
  // NEGATIVE CONTEXT, 2026-09-13. These nine rules matched LITERALS with no notIf,
  // so the one register of copy that exists to DISCLAIM them tripped every one.
  // app/llms.txt/route.ts:64 is the whole case:
  //     "EnviroCare does not claim guaranteed pest elimination, same-day service,
  //      pet-safe, kid-safe, non-toxic, or automatic bundle discounts."
  // That single line produced FOUR blocking hits. public/llms-full.txt:80 --
  // "Do not promise same-day service unless a current scheduling source explicitly
  // confirms it" -- produced a fifth. These files are instructions TO AI crawlers
  // telling them not to make the claim; flagging them inverts their meaning.
  //
  // Five of the eleven blocking hits on main were this. A guard suite that is red
  // on false positives is a guard suite nobody reads, which is how a REAL defect
  // ships into an already-failing build. The carve-out is the same shape the
  // wildlife rule below has always used ('not\\s+offer'), generalised to the verbs
  // this repo's disclaimer register actually uses. It is deliberately NOT an ALLOW
  // entry in scan-source-compliance.mjs: allow entries are anchored to a substring
  // and rot the moment the copy is reworded — 7 of that list's 14 anchors were
  // already dead when this was written, which is what let these hits through.
  // TEMPLATED CITY-PAGE COPY, 2026-12-01. Rendering /mountain-brook for scoring showed three
  // defects that no rule caught, and the same template carried them to ~13 other pages:
  //   1. "with EnviroCare damage repair coverage up to $1,000,000 subject to the terms of the
  //      agreement" (and "coverage runs up to") -- no qualifying-home / repair-agreement limit,
  //      so it reads as every Sentricon job (Nov 27 ruling: ~8% of agreements carry it).
  //   2. (Rule REMOVED 2026-12-01.) "Interior on request" was flagged as a claim that pest
  //      plans include interior work. Phillip ruled the same day that they do: "for bimonthly
  //      yes if needed or need a respray". Bi-monthly is exterior-first, with interior
  //      treatment when needed and re-service between visits. See AGENTS.md section 5.
  //   3. "on-site WDO inspection ... always free" (/pricing) -- the free one is the TERMITE
  //      inspection; WDO reports are paid (as low as $125).
  // NOTE: keep pattern and notIf on ONE line -- see the comment on the WDO-form rule.
  { pattern: '\\b(damage\\s+)?repair\\s+coverage\\s+(runs\\s+)?up\\s+to\\s+\\$1(,000,000|M\\b|\\s*million)', notIf: 'qualifying|repair agreement|if your agreement|retreatment-only|not every|do(es)?\\s+not\\s+(say|claim|write)|banned', reason: 'repair coverage stated without the qualifying-home / repair-agreement limit - Phillip Nov 27 2026: about 8% of agreements carry repair coverage', approvedInstead: 'Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.' },
  { pattern: '\\bon-site\\s+WDO\\s+inspection\\b', notIf: 'paid|\\$125|separately\\s+(quoted|priced)|banned', reason: 'the free inspection is the termite inspection; WDO reports are a paid service (as low as $125)', approvedInstead: 'free on-site termite inspection' },
  { pattern: 'pet[\\s-]?safe',        notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'safety claim',  approvedInstead: 'EPA-registered, applied per label directions' },
  { pattern: 'kid[\\s-]?safe',        notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'safety claim',  approvedInstead: 'EPA-registered, applied per label directions' },
  { pattern: 'child[\\s-]?safe',      notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'safety claim',  approvedInstead: 'EPA-registered, applied per label directions' },
  { pattern: 'non[\\s-]?toxic',       notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'safety claim',  approvedInstead: 'EPA-registered products' },
  { pattern: 'eco[\\s-]?(safe|friendly)', notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'safety/green claim', approvedInstead: 'EPA-registered products' },
  { pattern: 'safe once dry',         notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'safety claim',  approvedInstead: 'allow applications to dry per label directions' },
  { pattern: 'same[\\s-]?day',        notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'availability claim', approvedInstead: 'prompt scheduling' },
  { pattern: 'there today',           notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'availability claim', approvedInstead: 'prompt scheduling' },
  { pattern: 'available now',         notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned', reason: 'availability claim', approvedInstead: 'prompt scheduling' },
  // 24/7 AVAILABILITY, 2026-11-18 (Wednesday open-items run, sweep C6). AGENTS.md section 2
  // bans "24/7 service" and no rule matched it at all. Matched as a SHAPE: 24/7 within a
  // short span of a service/availability word, either order. "24/7 Always-active protection"
  // on /services/sentricon describes the bait system, not a service promise, and is left to
  // Phillip's ruling; it does not match because "protection" is not an availability word.
  // NOTE: keep pattern and notIf on ONE line -- see the comment on the WDO rule.
  { pattern: '\\b24\\s*/\\s*7\\b[^.!?\\n]{0,40}?\\b(service|support|availab\\w*|emergenc\\w*|response|respond|call|answer\\w*|dispatch\\w*|technicians?|team|help|open|on[\\s-]?call)\\b|\\b(service|support|availab\\w*|emergenc\\w*|response|respond|call|answer\\w*|dispatch\\w*|technicians?|team|help|open|on[\\s-]?call)\\b[^.!?\\n]{0,40}?\\b24\\s*/\\s*7\\b', notIf: 'do(es)?\\s+not\\s+(claim|state|promise|offer|market|advertise)|never\\s+(say|claim|promise|write)|banned|no\\s+"?24', reason: 'availability claim (24/7 service)', approvedInstead: 'prompt scheduling during business hours' },
  // CALLBACK-TIME PROMISE, 2026-08-20. The three rules above match availability
  // LITERALS (same-day / there today / available now). None matched a promise stated
  // as a clock, so "We call back within 2 hours" sat live on /contact-us in three
  // places and the guard returned PASS. Seventh instance of matching a literal where
  // a shape was needed.
  //
  // Deliberately narrow: it requires a RESPONSE VERB near the clock, because
  // "within 24 hours of your treatment" on /faq/mosquito is legitimate and must keep
  // passing (see the note further down this file). notIf covers the other real uses --
  // treatment, re-service, rain delay, inspection report, closing.
  // NOTE: keep pattern and notIf on ONE line -- see the comment on the WDO rule.
  { pattern: '\\b(call(ing)?\\s+(you\\s+)?back|respond|reply|get\\s+back\\s+to\\s+you|contact\\s+you|reach\\s+out|be\\s+in\\s+touch)\\b[^.!?]{0,40}?\\bwithin\\s+\\d+\\s*hours?\\b|\\bwithin\\s+\\d+\\s*hours?\\b[^.!?]{0,40}?\\b(call(ing)?\\s+(you\\s+)?back|respond|reply|get\\s+back\\s+to\\s+you|be\\s+in\\s+touch)\\b', notIf: 'treatment|application|re-?service|rain|inspection\\s+report|closing',
    reason: 'callback-time promise - a clock the office cannot guarantee across four markets',
    approvedInstead: 'we will call you back as soon as we can during business hours' },
  // "same technician" alone is fine ("real people, same technician on your route"); only a
  // PROMISE of it is a staffing claim. Require an every-time/guaranteed qualifier nearby.
  // Added 2026-09-29 (sweep 0008). Both shipped live in data/cities.ts and neither
  // rule existed, so nothing caught them.
  // 'contract-free' is a no-contract claim (ruled out 2026-08-08). The replacement is
  // the house phrase, NOT a cancellation promise: nobody has approved one, and
  // approvedInstead is fed verbatim into the drafting prompt by
  // agents/lib/build-drafting-prompt.mjs, so a promise written here becomes copy.
  // It also has to agree with the existing cancel-anytime rule below.
  { pattern: 'contract[\\s-]?free', reason: 'no-contract claim', approvedInstead: 'terms confirmed in writing before service starts' },
  // A 'flat $75' initial contradicts pricing canon twice: the $75 is 50% off a $150
  // regular price, not a flat rate, and a mosquito-only plan has no $75 startup.
  { pattern: 'flat\\s+\\$\\s?75', reason: 'pricing claim ($75 is 50% off $150, not a flat price; mosquito-only has no $75 startup)', approvedInstead: '$75 initial service, 50% off the $150 regular price (Pest and Pest + Mosquito only)' },
  // Bare $75 initial (no $150 anchor) shipped on /pricing, its schema, the chatbot prompt and
  // ~30 blog/city FAQ answers because the Sep 7 2026 ruling lived only in the prose rules below and
  // nothing tested it. Added 2026-11-02 (patch 0019). notIf is per line: a line that names
  // the $150 regular price anywhere passes.
  // WIDENED 2026-11-10 (patch 0022, sweep C3): the literal "$75 initial" missed every live
  // offender ("$75 for pest", "$75 startup", startup: "$75", "initial service fee is $75").
  // Match the figure next to the words the site uses for it, in EITHER order. No WDO
  // exemption: notIf is per LINE, and the FaqPage offender sits on a line that also says
  // "free WDO inspection", so a 'wdo' notIf let it through. The $75 WDO inspection fee
  // (blog-posts.ts, awaiting a ruling, sweep S6a) never sits next to initial/startup, so
  // the pattern itself does not reach it.
  // Same rule for the TEMPLATE form: `$${PRICING.plans.pest.startup} startup` renders "$75
  // startup" on /madison-pest-control, /madison-exterminator and /decatur-exterminator, but
  // no text pattern can see a figure that only exists at render time. A line that renders a
  // Pest / Pest+Mosquito startup must also render the regular-price anchor.
  { pattern: 'PRICING\\.plans\\.(?:pest|pestMosquito)\\.startup\\s*\\}', notIf: 'initialServiceRegular|150', reason: 'bare $75 initial (template) - Phillip Sep 7 2026: render PRICING.initialServiceRegular next to the startup figure', approvedInstead: '$${PRICING.plans.pest.startup} initial service (50% off the $${PRICING.initialServiceRegular} regular price)' },
  { pattern: '\\$\\s?75\\b[^.$\\n]{0,30}\\b(?:initial|start-?up|set-?up|service\\s+fee|for pest|on pest)|\\b(?:initial|start-?up|set-?up)\\b[^.$\\n]{0,40}\\$\\s?75\\b', notIf: '150', reason: 'bare $75 initial - Phillip Sep 7 2026: the $75 is 50% off the $150 regular price and must carry that anchor', approvedInstead: '$75 initial service (50% off the $150 regular price)' },
  { pattern: '\\bsame tech(?:nician)?\\b[^.]*\\b(every (time|visit)|always|guaranteed?|each (visit|service)|your (property|home|house))\\b', reason: 'staffing promise', approvedInstead: 'a familiar local team whenever possible' },
  { pattern: 'bundle\\s*&\\s*save',   reason: 'bundle-discount claim', approvedInstead: 'bundle for convenience (one invoice, one tech)' },
  // GUARANTEE — the word is banned as a CLAIM, but three uses are legitimate and a
  // bare token match will destroy all three. Match the claim SHAPE, never the word.
  //
  //  1. NEGATED HEDGES — "we never guarantee elimination", "we can't guarantee zero
  //     ticks". These say the OPPOSITE of a guarantee and are what keeps mosquito and
  //     tick copy from over-promising. Stripping them inverts the meaning and creates
  //     exactly the exposure this rule exists to prevent. The lookbehind below exempts
  //     a preceding negation.
  //  2. STATUTORY QUOTATION — Ala. Admin. Code r. 80-10-9-.18 reads "Such instrument
  //     shall carry a guarantee that if an infestation ... is found within ninety (90)
  //     days ... shall be treated by the licensee, free of charge." Our WDO pages
  //     paraphrase this ("treats the structure at no charge") and should keep doing so,
  //     but if anyone ever quotes the rule directly, removing the word would make the
  //     QUOTATION WRONG. Never sweep inside a quotation of the rule.
  //  3. The re-service commitment is real; only its framing as a "guarantee" is the
  //     issue. Reword, do not delete the substance.
  //  ── two gaps found 2026-08-09 by checking the guard against the pages it was
  //     supposed to have caught. Both were real misses, not theory:
  //     (a) HTML-ENTITY POSSESSIVE. /mountain-brook line 153 reads
  //         "EnviroCare&apos;s guarantee of up to $1,000,000". The character class
  //         [’'] matches the two literal apostrophes but NOT the entity, so the
  //         claim sailed through. &apos; / &#39; / &#x27; / &rsquo; now all match.
  //     (b) BARE DURATION. "a 30-day guarantee" (both exterminator pages) has no
  //         possessive at all, so the claim-shape pattern skipped it entirely.
  //         Covered by the second rule below.
  //     (c) INTERVENING WORD. "our satisfaction guarantee" (live on /special-offers)
  //         also slipped past: the old pattern only allowed digits/currency or the
  //         literal "damage repair" between the possessive and the word. Now allows
  //         up to three intervening words, which is what caught it.
  { pattern: "(?<!\\b(?:never|not|don[’']t|doesn[’']t|cannot|can[’']t|no)\\s)\\b(our|your|its|EnviroCare(?:[’']|&apos;|&#39;|&#x27;|&rsquo;)s)\\s+(own\\s+)?(?:[$\\w,.]+\\s+){0,3}guarantee\\b",
    reason: 'coverage asserted as a guarantee',
    approvedInstead: 'up to $1,000,000 in damage repair coverage, subject to the terms of the agreement' },
  //  ── 2026-10-05: "up to $1,000,000 in property coverage" was live on 12 city pages and no rule caught it. The figure is DAMAGE REPAIR coverage (AGENTS.md §1).
  { pattern: '\\$\\s?1(,000,000|\\s?(m|million))\\b[^.]{0,40}\\bproperty\\s+coverage', reason: '$1M described as property coverage', approvedInstead: 'up to $1,000,000 in EnviroCare damage repair coverage, subject to the terms of the agreement' },
  //  ── third gap found 2026-08-24, still live 2026-08-31. Same method as (a)-(c):
  //     check the guard against a page it should have caught.
  //     (d) DEMONSTRATIVE + QUOTED PHRASE. /blog/pest-control-cost-huntsville has
  //         read, since 2026-07-24, 'That "we will make it right" guarantee is a
  //         big part of the price'. There is no possessive and no duration, so the
  //         two rules above both skip it. The claim is carried by a demonstrative
  //         pointing back at a promise, with the promise itself in quotes.
  //         The article matters: "that/this/the guarantee" asserts a specific
  //         guarantee exists; "A guarantee" does not, which is what keeps the
  //         statutory quotation in note 2 above passing. Do NOT add "a" here.
  //         The intervening span deliberately excludes '.' and any negation word:
  //         without that, "the season. We never guarantee elimination" matched —
  //         the lookbehind guards the demonstrative, not the verb, so the span
  //         walked across a sentence boundary into a legitimate hedge. Caught by
  //         running this rule over data/blog-posts.ts before shipping it.
  { pattern: "(?<!\\b(?:never|not|don[’']t|doesn[’']t|cannot|can[’']t|no)\\s)\\b(that|this|the)\\s+(?:[\"“”'’][^\"“”]{1,80}[\"“”'’]\\s+)?(?:(?!(?:never|not|cannot|no)\\b)[$\\w,-]+\\s+){0,3}guarantee\\b",
    reason: 'a specific guarantee asserted by demonstrative — often with the promise in quotes',
    approvedInstead: 'name the commitment without the word: e.g. "unlimited re-service between scheduled visits, at no extra charge"' },
  // A duration attached to "guarantee" is a claim no matter whose it is:
  // "a 30-day guarantee", "90 day guarantee", "12-month guarantee".
  { pattern: "\\b\\d{1,3}[\\s-]?(day|days|month|months|year|years)\\s+guarantee\\b",
    reason: 'time-bounded guarantee asserted as a claim',
    approvedInstead: 'state the commitment without the word: e.g. "if pests return within 30 days we come back at no charge"' },
  // Dead Scorpion tracking number — must never appear.
  { pattern: '649[\\s-]?5278',        reason: 'dead tracking number', approvedInstead: 'the correct office line from data/offices.ts' },
  // GENERATION — company is FOURTH-generation; Kevin is the THIRD-generation OWNER.
  // Allowed (never flagged): "fourth/4th-generation" and "third/3rd-generation owner".
  // Flag only company-level third-gen: "(3rd|third)-generation [Wedgworth] family/business/company".
  { pattern: '(third|3rd)[ -]generation\\s+(wedgworth\\s+)?(family|business|company)', reason: 'wrong generation (company is fourth)', approvedInstead: 'fourth-generation Wedgworth family (see data/business.ts)' },
  // OWNERSHIP — owner is Kevin Wedgworth (gen 3). Flag an "owner" claim naming anyone else.
  // notIf excludes founder/history references (Phillip M. Wedgworth is the gen-1 FOUNDER, not owner).
  // ── Added 2026-07-28 (approval-queue item 9): the 3 classes packs kept sneaking past self-scans ──
  // Discounts are DECISION-GATED, not always banned (Phillip approves real offers, e.g. the $75
  // initial promo) — severity 'warn' surfaces them for review instead of blocking the deploy.
  { pattern: '\\d+\\s*%\\s*off|percent\\s+off|half[\\s-]off|\\bdiscount(s|ed)?\\b', notIf: 'NOT discounts|aren.{0,2}t discounts|No promo|not a discount', severity: 'warn', reason: 'discount language — needs per-offer approval', approvedInstead: 'no discount framing unless the specific offer is approved; bundling is convenience only' },
  // RULED 2026-07-28 (Phillip): rodent CONTROL PROGRAMS ARE OFFERED - residential (with
  // regular pest control) and commercial (restaurants, commercial, governmental buildings).
  // The old 'rodent removal' entry in SERVICES_NOT_OFFERED conflated rodent control with
  // wildlife removal and caused false scrubs. Rodent marketing is legitimate; only
  // WILDLIFE removal (raccoon/squirrel/bat) stays banned - and now hard-blocks:
  // notIf widened 2026-09-13: public/llms-full.txt:51 says "EnviroCare does not
  // currently market bed-bug treatment, wildlife removal, or lawn-care service" --
  // the disclaimer itself. 'not\\s+offer' could not see "does not currently market".
  { pattern: 'wildlife\\s+(removal|control|trapping)', notIf: 'not\\s+(currently\\s+)?(offer|market|advertis)|refuge|exclud|no raccoons', reason: 'wildlife service marketing — not offered', approvedInstead: 'do not market wildlife services' },
  // 'unlimited' is approved ONLY in the re-service/re-treatment phrasings. Anything else
  // ('unlimited protection', 'unlimited treatments') is a service-scope overpromise. BLOCKS.
  { pattern: '\\bunlimited\\b', notIf: 'unlimited\\s+(free|covered|visits|pest|re-?servic|re-?treatment)', reason: 'unapproved unlimited claim', approvedInstead: 'unlimited (free) re-service / re-treatment is the only approved unlimited phrasing' },
  { pattern: '\\bowner\\b[^.\\n]*\\b(phillip|lex|william)\\b', notIf: '(Phillip M\\.|founder|founded)', reason: 'wrong owner', approvedInstead: 'Kevin Wedgworth (owner, gen 3); Phillip M. Wedgworth is the founder (gen 1)' },

  // ── Added 2026-08-09 after a live audit of all 156 sitemap pages ─────────────
  // Every one of these was already a stated rule with NO machine check behind it,
  // which is why each kept coming back after being fixed by hand. Same failure
  // mode as the retired $32/mo price: the rule lived in prose, not in a regex.

  // CONTRACT-FREE CLAIMS — banned outright (owner direction, Aug 2026). Agreement
  // practice is not uniform, so ANY absence-framing is inaccurate. State the two
  // billing options positively instead. Found live on /best-pest-control-birmingham
  // and /family-owned-vs-national-chains as "pay per visit with no long-term agreement".
  // 2026-10-12: widened to allow ONE word before the noun. The old pattern missed
  // "No long-term PEST contract" — live on 17 pages (incl. /birmingham, /pricing,
  // /about-us) and "no long-term pest agreement" on 8 city records, while
  // test:source reported PASS.
  { pattern: '\\bno[\\s-]+(long[\\s-]?term[\\s-]+)?([a-z]+[\\s-]+)?(contract|agreement|commitment)s?\\b',
    reason: 'contract-free claim — agreement practice is not uniform',
    approvedInstead: 'pay per visit billed as serviced, or equal monthly ACH payments under a 12-month billing agreement; terms confirmed in writing before service starts' },
  // WASP / HORNET NESTS — ruled 2026-10-12 (Phillip): routine visits include eave treatment
  // that discourages building; treating an ACTIVE nest is a paid add-on for pest customers.
  // Found live as "Wasp nest removal is included in the bi-monthly pest control service" in
  // two cost posts and "nests ... are treated on routine visits" on four pages.
  { pattern: '\\b(wasp|hornet|yellow ?jacket)s?(\\s+nests?)?(\\s+(removal|treatment))?\\s+(is|are)\\s+(included|covered)\\b|\\bnests?\\b[^.]{0,60}\\btreated on (every |each )?routine visits?\\b',
    reason: 'wasp/hornet nest coverage claim — active nests are a paid add-on',
    approvedInstead: 'routine visits include eave treatment that discourages building; treating an active nest is an add-on at an additional charge' },
  { pattern: '\\bcancel\\s+(any\\s?time|whenever)\\b',
    reason: 'cancel-anytime claim',
    approvedInstead: 'terms are confirmed in writing before service starts' },

  // ── Added 2026-09-07 after the SameDay outbound audit ────────────────────────
  // The AI phone campaign's Launch Day script read "That's EnviroCare's own
  // guarantee — up to $1,000,000 …", plus "$380 a year" and "$32 a month" for
  // termite renewal. It had already run against 47 customers.
  //
  // The possessive-guarantee rule and the $1M rule DID both match that line when
  // tested against it — those two were doing their job; SameDay simply is not a
  // surface anything scans. The three rules below are the ones that were missing
  // entirely: the retracted renewal figures, the superseded mosquito season and
  // the superseded fire-ant minimum all passed clean.
  //
  // The $32/mo price is called "retired" twice in this file's own comments (see
  // above and the AEO block) and was never encoded. That is the failure mode this
  // file exists to end: a rule that lives in prose is not a rule.
  { pattern: '\\$\\s?380(\\.00)?\\b[^.\\n]{0,40}\\b(year|yr|annual|renewal)|\\b(renewal|termite)\\b[^.\\n]{0,40}\\$\\s?380(\\.00)?\\b',
    reason: 'retracted termite renewal price ($380/yr) — traced to pre-2026 website data',
    approvedInstead: 'as low as $360/year, always subject to inspection' },
  { pattern: '\\$\\s?32(\\.00)?\\s*(a|per|/)\\s*month|\\$\\s?32(\\.00)?\\s*/\\s*mo\\b',
    reason: 'retracted termite renewal price ($32/mo) — traced to pre-2026 website data',
    approvedInstead: 'as low as $30/month, always subject to inspection' },
  // Season canon: Phillip ruled 2026-08-26 that mosquito runs March–October, about
  // 8 treatments. The repo was already uniformly Mar–Oct; the inbound phone agent
  // was not, and nothing here would have caught it.
  { pattern: '\\bmarch\\b[^.\\n]{0,24}\\bnovember\\b|\\bmar\\b[^.\\n]{0,12}\\bnov\\b',
    reason: 'superseded mosquito season (March–November) — replaced 2026-08-26',
    approvedInstead: 'March through October, about 8 treatments' },
  // Billing canon: mosquito changed from per-treatment to monthly on 2026-08-26.
  // These are deliberately price-shaped so legitimate $70 per-visit pest copy passes.
  { pattern: '\\$\\s?(45|65)(\\.00)?\\b[^.\\n]{0,40}\\b(per[\\s-]+(treatment|visit|service)|each)\\b',
    reason: 'superseded per-treatment mosquito pricing',
    approvedInstead: '$45/month for mosquito or $65/month for Mosquito + Tick; 8 treatments March–October with equal monthly ACH payments across the year' },
  { pattern: '\\b(mosquito|tick)\\b[^.\\n]{0,180}\\b(per[\\s-]?visit basis|billed per service|charged at each service|per service only|per visit,? no monthly|monthly only when bundled with pest)\\b',
    reason: 'superseded per-service mosquito billing model',
    approvedInstead: 'monthly pricing with 8 treatments March–October and equal monthly ACH payments across the year' },
  { pattern: '\\b(nine|9)[\\s-]+(visit|treatment|round)s?\\b',
    reason: 'superseded nine-treatment mosquito season',
    approvedInstead: '8 treatments March through October' },
  { pattern: '\\btick\\b[^.\\n]{0,100}\\$\\s?20\\b|\\$\\s?20\\b[^.\\n]{0,100}\\btick\\b',
    reason: 'derived standalone tick price published instead of a property quote',
    approvedInstead: 'standalone tick and flea work is quoted for the property; Mosquito + Tick is $65/month' },
  { pattern: '\\bfire\\s?ant[^.\\n]{0,60}\\$\\s?200\\b|\\$\\s?200\\b[^.\\n]{0,40}\\bfire\\s?ant',
    reason: 'superseded fire ant minimum ($200) — the real minimum is $150',
    approvedInstead: '$150 minimum, priced by yard size, with a year of coverage and re-service included' },
  // Phillip 2026-11-25: fire ant is "$150 minimum" / "as low as $150". "$150 for most
  // yards" / "$150 covers most yards" reads as the typical price, which it is not.
  // PR #342 fixed the "for" form only; ~37 "covers" copies survived until 2026-11-27.
  // Widened 2026-11-27: the fire-ant page title said "$150 Most Yards" (no verb) and
  // passed, so the verb is now optional.
  { pattern: '\\$\\s?150\\s+(?:(?:covers|for)\\s+)?most\\s+yard|covers\\s+most\\s+yards?\\s+for\\s+\\$\\s?150',
    reason: 'fire ant "$150 for/covers most yards" reads as the typical price (Phillip 2026-11-25)',
    approvedInstead: '$150 minimum, or as low as $150; larger properties quoted by size' },

  // TURNAROUND-TIME PROMISES on WDO/termite work. Matches the PROMISE SHAPE (a
  // deliverable + a clock), never a bare time reference — "if heavy rain falls
  // within 24 hours of your treatment" on /faq/mosquito is legitimate and must
  // keep passing. Verified against both in the test at the bottom of this comment.
  { pattern: '\\b\\d{1,3}[\\s-]hour turnaround\\b',
    reason: 'turnaround-time promise',
    approvedInstead: 'tell us the closing date when you book and we will work to it' },
  // WARN, not block: the owner's rule is scoped to WDO/termite pages, and this
  // schema can't express page scope. As a hard block it would fail the build on
  // legitimate copy — e.g. the /contact-us form's "we call back within 2 hours",
  // which is a real commitment the office makes, not a WDO turnaround claim.
  // A human decides per hit; the WDO/termite ones were cleared 2026-08-09.
  { pattern: '\\b(letters?|reports?|visits?|inspections?|appointments?)\\b[^.!?]{0,70}?\\b(with)?in\\s+\\d{1,3}\\s*(hours|hrs)\\b', severity: 'warn',
    reason: 'turnaround-time promise — banned on WDO/termite pages, judgment call elsewhere',
    approvedInstead: 'tell us the closing date when you book and we will work to it' },

  // WRONG WDO FORM. Alabama does NOT use the NPMA-33. Ala. Admin. Code r. 80-10-9-.18
  // (rule text read directly 2026-08-08) makes the instrument the "Official Alabama
  // Wood Infestation Inspection Report", Exhibit "A" to the rule, obtained from the
  // Commissioner. "WDIIR-100" and "ADAI-WDO-100" are designations that appear
  // nowhere in the rule. This mattered more than a typo: /realtor sold the wrong
  // form to realtors and closing attorneys — the exact readers who would know.
  // NOTE: keep `pattern` and `notIf` on ONE line. Several scan harnesses parse this
  // file line-by-line rather than importing it, and a notIf on its own line is
  // silently dropped — which turns a carve-out into a false positive.
  { pattern: '\\bNPMA[\\s-]?33\\b|\\bWDIIR[\\s-]?100\\b|\\bADAI[\\s-]?WDO[\\s-]?100\\b', notIf: 'not the NPMA-33|no .{0,12}(ADAI-WDO-100|WDIIR-100).{0,20}(exists|designation)',
    reason: 'wrong/nonexistent WDO form designation for Alabama',
    approvedInstead: 'Official Alabama Wood Infestation Inspection Report (Ala. Admin. Code r. 80-10-9-.18, Exhibit A)' },

  // FREE YEARLY WDO LETTER, 2026-11-25 (Wednesday open-items run, sweep 11-23 C1).
  // Phillip, Nov 17 2026: active customers do NOT get a free yearly WDO letter; a WDO
  // letter is a separate, paid service (as low as $125). PRs #317 and #321 removed the
  // claim from the pages they named, and it stayed live on /faq because no rule existed,
  // so two PRs and a "verified" doc all missed it. Ninth instance of matching literals
  // where a shape was needed: the live copies were "One free per year on active
  // accounts", "1 free per year for active customers" and "free for existing customers
  // once a year" -- no shared substring.
  // SHAPE: within ONE sentence, in ANY order: a free-word, a yearly-word, and either a
  // WDO/letter word or an existing-customer word. The three lookaheads all start at the
  // same position and stop at sentence punctuation, so they test co-occurrence inside the
  // sentence that contains the match. "Free full-home inspection", "Annual inspection
  // included" (CityPage termite plan bullets) carry no WDO or customer word and pass.
  // NOTE: keep pattern and notIf on ONE line -- see the comment on the WDO-form rule.
  { pattern: '(?=[^.!?\\n]*\\b(free|complimentary|no[\\s-]charge)\\b)(?=[^.!?\\n]*\\b((per|a|each|every)\\s+year|annual(ly)?|yearly)\\b)(?=[^.!?\\n]*\\b(wdo|wood[\\s-]destroying|wood[\\s-]infestation|letters?|(active|existing|current)\\s+(customers?|accounts?))\\b)[^.!?\\n]*?\\b(free|complimentary|no[\\s-]charge)\\b[^.!?\\n]{0,40}', notIf: 'do(es)?\\s+not|don.t|never|no\\s+longer|is\\s+not|isn.t|banned',
    reason: 'free yearly WDO letter - Phillip Nov 17 2026: active customers do not get a free WDO letter; it is a separate paid service',
    approvedInstead: 'A WDO letter is a separate, paid service, as low as $125. The free termite inspection is not a WDO letter.' },
  // FREE WDO INSPECTION, any frequency (2026-11-29 Neuron cleanup). The rule above only
  // fires when a YEARLY word is present, so "termite pricing is confirmed after a free
  // WDO inspection" passed every gate: the Narrator auto-wrote it into two NeuronWriter
  // drafts on Nov 29 and it was live in data/page-refresh.ts. The termite inspection is
  // free; a WDO report is paid, as low as $125 (Phillip, Nov 17 2026).
  // NOTE: keep pattern and notIf on ONE line -- see the comment on the WDO-form rule.
  { pattern: '\\b(free(?!\\s+(of|from)\\b)|complimentary|no[\\s-]charge)\\b[^.!?\\n]{0,40}\\b(wdo|wood[\\s-]destroying)\\b|\\b(wdo|wood[\\s-]destroying(\\s+organism)?)\\s+(inspections?|reports?|letters?)\\s+(is|are)\\s+(free|complimentary)\\b', notIf: 'not\\s+(a\\s+)?(wdo|wood)|never\\s+(call|say)|is\\s+not\\s+free|paid|\\$\\s?125|banned|do(es)?\\s+not\\s+(say|claim|write|get|include|receive)|the\\s+same\\s+as',
    reason: 'free WDO inspection/report - Phillip Nov 17 2026: the termite inspection is free; a WDO report is a separate paid service (as low as $125)',
    approvedInstead: 'a free termite inspection (a WDO report for a real-estate sale is a separate paid service, as low as $125)' },
  // $1M AS IF EVERY CUSTOMER GETS IT (2026-11-29 Neuron cleanup). Phillip, Nov 27 2026:
  // about 8% of termite agreements carry repair coverage; most are retreatment-only.
  // "Qualifying Sentricon customers receive up to $1,000,000", "Sentricon termite
  // protection from EnviroCare includes up to $1,000,000" and "coverage includes up to
  // $1,000,000" all passed every gate (the file-level qualifier rule is satisfied by
  // "subject to the terms of the agreement") and the Narrator wrote all three on Nov 29.
  // "carry" added 2026-11-30 (Phillip, via cleanup PR): "Qualifying homes carry up to $1 million" was on 17
  // live spots; read as every qualifying home already has coverage. Now the approved sentence.
  // "Homes on the plan carry up to $1,000,000" added 2026-12-16 (Neuron cleanup): live in the
  // /bessemer and /mccalla FAQs since Nov 28, passed because it has no qualifying/every word.
  // NOTE: keep pattern and notIf on ONE line -- see the comment on the WDO-form rule.
  { pattern: '\\b(qualifying|eligible|all|every|each)\\s+(sentricon\\s*(®|\\(r\\))?\\s+)?(termite\\s+)?(customers?|homeowners?|homes?|agreements?|plans?)\\s+(receive|receives|get|gets|include|includes|come\\s+with|carry|carries|are\\s+covered)\\b[^.]{0,40}\\$1(,000,000|M|\\.0M|\\s*million)\\b|\\b(homes?|homeowners?|customers?)\\s+on\\s+(the|a|an|our|this|that)\\s+(sentricon\\s*(®|\\(r\\))?\\s+)?(termite\\s+)?(plan|program|agreement)\\s+(receive|receives|get|gets|carry|carries|have|has|are\\s+covered)\\b[^.]{0,40}\\$1(,000,000|M|\\.0M|\\s*million)\\b|\\b(protection|program|service|plan|coverage|sentricon\\s*(®|\\(r\\))?)\\s+(from\\s+envirocare\\s+)?(includes?|comes?\\s+with)\\s+(up\\s+to\\s+)?\\$1(,000,000|M|\\.0M|\\s*million)\\b', notIf: 'repair agreement|if your agreement|only (on|where|if|when)|not every|retreatment|do(es)?\\s+not\\s+(say|claim|write)|banned',
    reason: '$1M repair coverage implied for every customer - Phillip Nov 27 2026: about 8% of agreements carry repair coverage; most are retreatment-only',
    approvedInstead: 'Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.' },
  // REPAIR COVERAGE AS A FEATURE OF EVERY SENTRICON JOB (2026-11-30). Same Nov 27 ruling
  // (about 8% of agreements carry repair coverage). These passed every gate because they
  // use no "qualifying ... receive" verb: the Sentricon meta description said "usually no
  // drilling, EnviroCare damage repair coverage", the Birmingham termite page said
  // "backed by EnviroCare damage repair coverage", and nine city Service schemas said
  // "(no drilling, up to $1M EnviroCare coverage)".
  // NOTE: keep pattern and notIf on ONE line -- see the comment on the WDO-form rule.
  { pattern: '\\bbacked\\s+by\\s+(envirocare\\s+)?(termite\\s+)?(damage\\s+)?repair\\s+coverage\\b|\\bno\\s+drilling,\\s+(envirocare\\s+)?(damage\\s+)?repair\\s+coverage\\b|\\bno\\s+drilling,\\s+up\\s+to\\s+\\$1(,000,000|M|\\s*million)\\s+(envirocare\\s+)?coverage\\)', notIf: 'qualifying|repair agreement|if your agreement|only (on|where|if|when)|not every|do(es)?\\s+not\\s+(say|claim|write)|banned',
    reason: 'repair coverage presented as part of every Sentricon job - Phillip Nov 27 2026: about 8% of agreements carry repair coverage; most are retreatment-only',
    approvedInstead: 'usually no drilling, with up to $1M EnviroCare repair coverage available on qualifying homes (or: repair agreements available)' },

  // "FOUNDED 1958" -- the company was not. EnviroCare LLC began 1993 and
  // incorporated 2005; 1958 is when the FAMILY started, as Wedgworth Pest Control.
  // BBB publishes both dates, so this is a visible contradiction.
  //
  // There was NO pattern for this in this file at all, and the only one that existed
  // (agents/oneup-push.mjs) required the word "in" -- so "founded 1958", which is what
  // five live pages actually said including the /about-us meta description, matched
  // nothing. Third time this week a guard matched a literal instead of a shape.
  // Matches founded/established/est. with or without "in", and "since 1958" only when
  // it attaches to the COMPANY rather than the family.
  // WIDENED again 2026-08-10. The rule matched founded/established/est. and missed
  // "Lex Wedgworth STARTED THIS COMPANY in 1958" -- a queued Facebook draft marked
  // ready to publish. Any verb that attaches the COMPANY's origin to 1958 is the
  // same claim; the verb is not the point. Fourth time in one day that a guard here
  // matched a literal instead of a shape.
  // "the family started in 1958" and "in Alabama since 1958" stay legal via notIf.
  // NOTE: pattern and notIf MUST stay on one line — see the comment on the WDO rule.
  // I broke that here on 2026-08-10 and a scan of data/cities.ts immediately
  // false-flagged /alexander-city, whose "the Wedgworth family started in 1958" is
  // the APPROVED form. Carve-outs are the FAMILY forms only: "since 1958" alone must
  // NOT exempt, or "started this company in 1958, family-owned since 1958" passes on
  // the strength of its own second clause.
  // WIDENED AGAIN 2026-08-12, fifth time. The pattern still required the origin verb
  // and "1958" to be nearly adjacent, so a PLACE between them walked straight through:
  //     "EnviroCare was founded in Alabama in 1958"   <- live in a queued builder draft
  //     "The company was founded in Birmingham in 1958"
  // Both name the COMPANY's origin as 1958, which is the banned claim; the words in
  // between were never the point. Now matched as a SHAPE: an origin verb followed by
  // 1958 anywhere in the same sentence. The carve-outs move to notIf, where they are
  // readable, and now include the two legitimate FAMILY/OFFICE forms:
  //   - "the Wedgworth family started in 1958"           (family, not company)
  //   - "the family opened the Alexander City office in 1958"  (the OFFICE did open then)
  // WIDENED AGAIN 2026-09-13, and for the same reason as every other time: the
  // carve-outs matched PHRASINGS, and the approved sentence was reworded into a
  // shape none of them covered. Three blocking hits on main, all of them the
  // APPROVED family form written possessively with the subject noun in between:
  //     "The Wedgworth family's Alabama pest-control history began in Alexander
  //      City in 1958"                       <- app/llms.txt/route.ts:54,
  //                                             public/llms-full.txt:10
  //     "led by the Wedgworth family, whose pest-control history in Alabama began
  //      in Alexander City in 1958"          <- lib/seo/organization-schema.ts:37
  // 'family (has|been)? (started|doing|opened)' cannot reach either: the verb is
  // 'began', its subject is 'history', and 'family' is possessive.
  // The new carve-out requires all three of family + (pest-control|Alabama) history
  // + began on the same sentence, so it exempts the family-history form WITHOUT
  // exempting a bare company-origin claim ("EnviroCare was founded in 1958" still
  // blocks -- it has no 'family ... history' span).
  // WIDENED 2026-10-12: 45 chars let "EnviroCare started as Wedgworth Pest Control in
  // Alexander City in 1958" (48 chars between) through, live on a blog post.
  // Also: 'do not say' did not cover 'Do not state', which is how llms.txt:55 and
  // llms-full.txt:11 phrase the SAME prohibition they exist to state.
  { pattern: '\\b(founded|established|est\\.?|started|began|opened|launched)\\b[^.!?]{0,90}?\\b1958\\b', notIf: 'family (has |been )?(started|doing|opened)|started the [A-Za-z ]{0,20}family [A-Za-z ]{0,20}business|the family (started|opened|has)|(started|founded|began) the family|family[^.]{0,60}(pest[\\s-]control|Alabama)\\s+history[^.]{0,30}began|opened the [A-Za-z ]{0,24}office|office (in|opened)|never say|do not (say|state)|does not state|banned|NEVER write',
    reason: '"founded 1958" -- the FAMILY started in 1958; the company began 1993/2005',
    approvedInstead: 'the family has been doing pest control in Alabama since 1958 / family-owned since 1958' },

  // $1M COVERAGE ATTRIBUTION. It is EnviroCare's own; attributing it to Corteva,
  // Sentricon's maker, or "the manufacturer" misrepresents who is actually liable.
  // This existed only as a SOFT_RULE in prose, so nothing checked it -- and three
  // GBP posts scheduled for 2026-08-13 carried "damage repair coverage from
  // Corteva" across all three locations. Being a Sentricon Certified Specialist is
  // a real credential and is deliberately NOT matched here; only the attribution is.
  //
  // EIGHTH SHAPE, 2026-09-09. The rule above knew two constructions -- PASSIVE
  // ("backed by Corteva") and POSSESSIVE ("Corteva's warranty"). It knew nothing
  // about ACTIVE VOICE, and so returned PASS over two live blog pages:
  //
  //   data/blog-posts.ts:1699  "Corteva BACKS Sentricon with damage repair coverage"
  //   data/blog-posts.ts:2585  "Corteva -- the manufacturer -- UPDATED THEIR WARRANTY
  //                             terms ... your $1,000,000 damage warranty may no
  //                             longer be active"
  //
  // The first is subject-verb-object with the party first; the second puts an
  // appositive between the party and the noun, so neither adjacency test fired.
  // Same literal-vs-shape failure documented for the retired name, AI imagery,
  // "founded 1958" and the callback promise. So the rule now also matches:
  //   (a) the party as SUBJECT of a backing verb  -- Corteva backs/provides/offers/
  //       stands behind/guarantees/warrants/covers -- with a coverage/warranty noun
  //       downstream in the same sentence. The verb must FOLLOW the party (<=2
  //       filler words), so "Sentricon is made by Corteva, and EnviroCare backs
  //       every installation" is NOT matched: EnviroCare is the subject there.
  //       The noun is required too, so coverage-agnostic verbs ("Corteva updated
  //       the EPA registration") do not trip it. (Vercel Agent caught both
  //       over-matches on PR #171; the first draft had neither constraint.)
  //   (b) the party and the coverage noun separated by an appositive or dash --
  //       "Corteva -- the manufacturer -- updated THEIR WARRANTY terms"
  // notIf keeps the corrective sentences legal: the site says, correctly and in
  // several places, that the coverage is "not Corteva's and not the manufacturer's".
  { pattern: '(coverage|repair|warrant\\w*)[^.]{0,40}\\b(from|by|backed by|through)\\s+(corteva|the\\s+manufacturer|sentricon)|\\b(corteva|manufacturer)([\'’]s)?\\s+(guarantee|warranty|coverage)\\b|\\b(corteva|the\\s+manufacturer)\\s+(?:\\w+\\s+){0,2}(backs|back|backed|provides|offers|stands\\s+behind|guarantees|warrants|covers)\\b[^.]{0,40}\\b(coverage|repair|warrant\\w*|guarantee)\\b|\\b(corteva|the\\s+manufacturer)\\b[^.]{0,40}\\b(their|its)\\s+(guarantee|warranty|coverage)\\b', notIf: 'not (a )?corteva|not the manufacturer|never attribut|rather than the manufacturer|EnviroCare[\'’]s own|banned|do not say|NEVER',
    reason: 'coverage attributed to the manufacturer (passive, possessive or active voice)',
    approvedInstead: 'up to $1,000,000 in damage repair coverage, subject to the terms of the agreement (EnviroCare-backed; never attributed to Corteva or Sentricon)' },

  // SENTRICON POSSESSIVE (added 2026-10-05). The rule above caught "Corteva's
  // warranty" but not "the Sentricon® warranty": the ® sits between the brand and
  // the noun, and Sentricon was only matched after from/by/through. app/highland-
  // lakes/page.tsx carried "How does the Sentricon® warranty work…" in its FAQ and
  // FAQPage schema while every guard passed. AGENTS.md §1 bans it by name.
  //
  // COVERAGE (added 2026-10-29). The noun list was guarantee|warranty|warranties;
  // it did not include the word the site actually uses most. AGENTS.md §1 lists
  // "Sentricon® $1M coverage" verbatim as a blocking error, yet the hero stat
  // "$1M / Sentricon® coverage" and the disclosure "Sentricon® damage repair
  // coverage is up to $1,000,000" shipped on 11 routes (NeighborhoodPage x10,
  // mountain-brook) while every guard passed. So the rule now also matches:
  //   (a) "Sentricon® (damage) repair coverage" -- always an attribution of money
  //   (b) "Sentricon® coverage" with a $1M figure within 30 chars either side --
  //       what a stat tile looks like once the markup between them is counted.
  // Bare "Sentricon® coverage" is NOT matched: "transfer Sentricon® coverage from
  // a prior owner" is plan shorthand with no money claim, and "EnviroCare's
  // Sentricon coverage" names EnviroCare as the possessor (also in notIf). The
  // first draft matched both -- the same over-match as PR #171's first draft.
  //
  // CARVE-OUT REMOVED 2026-11-08. The first version of this rule shipped with
  // `EnviroCare['’]s\s+sentricon` in notIf. notIf suppresses the WHOLE rule, not
  // the branch it was written for, so it also switched off the guarantee/warranty
  // branch above: "EnviroCare's Sentricon warranty protects your home" and
  // "...warranties cover repairs" both passed every guard. That is the exact
  // defect this rule exists to stop -- AGENTS.md section 1 bans the possessive
  // outright ("any possessive: Sentricon's guarantee, the Sentricon warranty")
  // regardless of who is named as possessor, because the warranty still is not
  // Sentricon's. The carve-out was also unnecessary: bare "EnviroCare's Sentricon
  // coverage" carries no money figure, so only the two $1M-proximity branches
  // could match it, and neither does. Both forms are asserted in
  // scripts/test-compliance-guarantee.mjs so this cannot regress unseen again.
  { pattern: '\\bsentricon\\s*(?:®|\\(r\\))?(?:[\'’]s)?\\s+(?:guarantee|warranty|warranties|(?:damage\\s+)?repair\\s+coverage)\\b|\\$1(?:,000,000|M|\\.0M|\\s*million)\\b[^.]{0,30}\\bsentricon\\s*(?:®|\\(r\\))?(?:[\'’]s)?\\s+coverage\\b|\\bsentricon\\s*(?:®|\\(r\\))?(?:[\'’]s)?\\s+coverage\\b[^.]{0,30}\\$1(?:,000,000|M|\\.0M|\\s*million)\\b', notIf: 'do(es)?\\s+not\\s+(say|claim|write)|never\\s+(say|attribut|write)|banned|not a sentricon',
    reason: 'coverage attributed to Sentricon (possessive, or "Sentricon® coverage" beside the $1M figure)',
    approvedInstead: "EnviroCare's termite damage repair coverage, subject to the terms of the agreement" },

  // $1M WITHOUT THE QUALIFIER (added 2026-08-11). The approved phrasing has always
  // carried "subject to the terms of the agreement", and 29 pages used it correctly
  // -- so the standard was understood. But nothing CHECKED it, and the sitewide
  // header band ("Up to $1M repair coverage · No drilling") therefore shipped the
  // bare figure to all 156 URLs, 158 occurrences, with no qualifier anywhere near it.
  // Same failure mode as "founded 1958" and the retired $32/mo price: the rule lived
  // in prose, not in a regex, so the one place it was missing was invisible.
  // notIf carries the qualifier plus the negative-context forms (the "does NOT claim"
  // list in llms-full.txt and the chatbot's own banned-phrase prompt).
  //
  // GRANULARITY IS 'file', NOT 'line', AND THAT IS THE WHOLE POINT. A line-scoped
  // version of this rule produced 253 hits and would have been useless: a ribbon
  // reading `$1M Coverage`, a 60-char page title, and an og:description physically
  // cannot carry a nine-word clause, so the only way to satisfy a line rule is to
  // delete the figure everywhere. The obligation is that the QUALIFIER APPEARS ON
  // THE PAGE -- which is also exactly how the Aug 11 audit tested it ("no qualifier
  // within 300 characters"). So: if a file states the figure anywhere, that file
  // must also state the qualifier somewhere. Badges stay; unqualified pages fail.
  // NOTE: keep pattern, notIf and requires on ONE line -- see the WDO rule comment.
  { pattern: '\\$1(?:,000,000|M|\\.0M|\\s*million)\\b', granularity: 'file', requires: 'subject to the terms of the agreement', notIf: 'not a Corteva|not the manufacturer|never attribut|NEVER|does not claim|do not say|banned',
    reason: '$1M coverage figure appears in this file with no "subject to the terms of the agreement" anywhere in it',
    approvedInstead: 'up to $1,000,000 in damage repair coverage, subject to the terms of the agreement' },

  // SIXTH SHAPE, 2026-08-12. Reported by the Cowork session and verified here: the
  // rule above only knows ORIGIN verbs (founded/started/began/...). It says nothing
  // about DURATION verbs, so attaching the ENTITY to 1958 with one sailed through:
  //     "EnviroCare has handled pest control in Alabama since 1958"
  //     "EnviroCare has worked Alabama since 1958"
  // Both assert that EnviroCare has been operating since 1958. It has not — the LLC
  // began 1993 and incorporated 2005; 1958 is the FAMILY, as Wedgworth Pest Control.
  // Identical claim, different subject and tense, and all six drafts I pushed to the
  // NeuronWriter editor that morning carried it.
  // The carve-out is the SUBJECT, not the verb: family/Wedgworth forms are approved
  // and must keep passing, as must a bare "Family-owned since 1958" with no entity.
  // NOTE: keep pattern and notIf on ONE line — see the comment on the WDO rule.
  // A DURATION VERB is required, not bare juxtaposition. Dropping that requirement
  // produced 93 hits, and most were the approved brand shorthand — the live header
  // tagline "EnviroCare · Since 1958" and ~60 page titles ending "…Since 1958".
  // Those state no verb and assert no operating history; "Family-owned since 1958"
  // is explicitly approved and is the same shape. The claim is the VERB:
  // "EnviroCare HAS PROTECTED homes since 1958" says the entity was operating, and
  // that is the part that is untrue.
  // CARVE-OUT TIGHTENED 2026-09-14. `notIf: 'family|Wedgworth'` exempted the line
  // if those words appeared ANYWHERE on it — including after the claim, where they
  // cannot possibly be its subject. So the approved-sounding tail defeated the rule:
  //
  //   "EnviroCare has been treating Alabama properties since 1958, across four
  //    generations of the Wedgworth family."        <- PASSED. It should not.
  //
  // That is the entity claim this rule exists to catch, wearing the family clause as
  // a shield. Not hypothetical: it shipped in the Sep 11 blog pack (#172) and the
  // same shape sits in app/birmingham-termite-control/page.tsx:35.
  //
  // The carve-out now requires the family to be the SUBJECT — family/Wedgworth
  // followed by the duration verb — which is what the approved forms all look like
  // ("the Wedgworth family has been doing pest control in Alabama since 1958",
  // "Four generations of the Wedgworth family have been working Alabama yards
  // since 1958", "Our family has been doing pest control in Alabama since 1958").
  // A trailing family mention no longer exempts anything.
  //
  // The negative lookahead is the second half of the same idea. Without it,
  // "A family-owned Alabama company, EnviroCare has protected homes since 1958"
  // still passed — "family" does precede the verb, but EnviroCare sits between
  // them and is the actual subject. That exact sentence was in 12 city-page
  // summaries.
  //
  // It keys on the COMMA, not on EnviroCare alone, and that is load-bearing.
  // A bare `(?!...EnviroCare)` also killed an approved form that
  // test:compliance asserts must pass:
  //   "The Wedgworth family BEHIND EnviroCare has been doing pest control in
  //    Alabama since 1958"     — family is still the subject; EnviroCare is
  //                              inside a prepositional phrase.
  // `, EnviroCare` is the appositive that actually re-subjects the clause
  // ("A family-owned Alabama company, EnviroCare has ..."), so that is what
  // the lookahead refuses. Caught by test:compliance at 76/77, not by review.
  { pattern: '\\bEnviroCare\\b[^.!?]{0,40}?\\b(has|have|had)\\b(\\s+been)?[^.!?]{0,90}?\\bsince\\s+1958\\b', notIf: '(family|Wedgworth)(?![^.!?]{0,60},\\s*EnviroCare)[^.!?]{0,60}\\b(has|have|had)\\b|never say|do not (say|state)|does not state|banned|NEVER write',
    reason: 'entity attached to 1958 via a duration verb — EnviroCare began 1993/2005; the FAMILY started 1958',
    approvedInstead: 'the family has been doing pest control in Alabama since 1958 / family-owned since 1958' },

  // PLACE SHAPE, 2026-10-17. Every 1958 rule above checks WHO the date attaches to
  // (company vs family). None checks WHERE. The family began in Alexander City; the
  // Birmingham (16th Ave S), Alabaster and Huntsville offices are newer. So these all
  // passed every guard and were live on 20 pages (Ahrefs/GPT review, 2026-10-17):
  //     "The Wedgworth family has been Birmingham's family-owned pest control company since 1958"
  //     "serving Hoover and the Birmingham area since 1958"
  //     "the Wedgworth family has protected homes here since 1958"   (12 city summaries)
  //     "We've been doing this in North Alabama since 1958"
  //     "Family-owned pest control in Huntsville, AL since 1958"     (meta description)
  // Shape: a serve/treat/protect/in verb, then a non-Lake-Martin place, then 1958, in one
  // sentence. Tallapoosa / Lake Martin / Alexander City ARE true (the original office).
  // Titles reading "EnviroCare — Since 1958" are deliberately NOT matched here: that is
  // an open wording ruling for Phillip, not a place claim.
  // NOTE: pattern and notIf MUST stay on one line (see the WDO rule comment).
  { pattern: "\\b(serv\\w*|treat\\w*|protect\\w*|answer\\w*|doing this|company|been|in)\\b[^.!?]{0,60}?\\b(here|Birmingham(?:'s)?|Hoover|Homewood|Vestavia(?: Hills)?|Mountain Brook|Trussville|Madison|Huntsville|North Alabama|Jefferson|Shelby|Pelham|Alabaster|same communities)\\b(?:(?!family[\\s-]owned\\s+since)[^.!?]){0,40}?\\bsince\\s+1958\\b", notIf: "(?<!North )\\bAlabama since 1958|Tallapoosa|Lake Martin|Alexander City|Alex City|never say|do not (say|state)|does not state|banned|NEVER write",
    reason: 'place attached to 1958 — the family began in Alexander City; the Birmingham, Alabaster and Huntsville offices are newer',
    approvedInstead: 'the Wedgworth family has been doing pest control in Alabama since 1958 / family-owned since 1958, serving <city>' },
  // Same claim as a UI badge: "Hoover · Jefferson & Shelby County · Since 1958".
  { pattern: '·\\s*Since\\s+1958\\b', notIf: 'Tallapoosa|Lake Martin|Alexander City|Alex City|Generations\\s*·|EnviroCare\\s*·\\s*Since',
    reason: 'place badge ending "· Since 1958" reads as serving that place since 1958',
    approvedInstead: '· Family-Owned Since 1958' },

  // SEVENTH SHAPE, 2026-08-18. Every 1958 rule above matches the literal DATE.
  // None match the ARITHMETIC, so the same false claim expressed as an age passed:
  //     "EnviroCare Pest Services brings 68 years of family pest control expertise"
  // 2026 - 1958 = 68, which asserts exactly what the six 1958 rules exist to forbid --
  // that the ENTITY has operated since 1958. It has not; the FAMILY has. Verified by
  // behaviour before writing this: that sentence returned clean, 0 blocking hits, and
  // it is live in approval_queue flagged compliance_clean=true. Nothing published it
  // only because that queue has no executor.
  //
  // Sixth instance of the shape this repo keeps hitting: MATCHED A LITERAL WHERE IT
  // NEEDED TO MATCH A SHAPE. The claim is not the string 1958; it is the assertion of
  // operating duration, and an age states it without ever naming the year.
  //
  // Range is 60-99, not a bare 68: 68 becomes 69 in January and a literal would expire
  // silently. CALIBRATION -- the first draft of this rule made the very mistake it
  // exists to catch. It reused the duration rule's carve-out, which matches the bare
  // WORD family anywhere on the line, so the live sentence was exempted BY ITS OWN
  // OBJECT ("68 years of FAMILY pest control expertise"). Subject is EnviroCare;
  // family describes the expertise. 2 of 3 forms fired and the real one passed.
  // The carve-out now requires family/Wedgworth to be the grammatical SUBJECT.
  // NOTE: keep pattern and notIf on ONE line -- see the comment on the WDO rule.
  { pattern: '\\bEnviroCare\\b[^.!?]{0,40}?\\b(brings?|has|have|had|with|offers?|delivers?|provides?|celebrat\\w*)\\b[^.!?]{0,40}?\\b([6-9][0-9])\\s*years\\b|\\b(sixty|seventy|eighty|ninety)[-\\s]?(one|two|three|four|five|six|seven|eight|nine)?\\s*years\\b[^.!?]{0,40}?\\bEnviroCare\\b', notIf: '(the\\s+)?(Wedgworth\\s+)?family\\s+(has|have|had|been|business|is)|Wedgworth\\s+family|family[- ]owned|never say|do not say|banned|NEVER write',
    reason: 'operating age asserted for the ENTITY (2026-1958=68) - the FAMILY has that history, EnviroCare began 1993/2005',
    approvedInstead: 'the Wedgworth family has been doing pest control in Alabama for 68 years / family-owned since 1958' },

  // RETIRED NAME (decision 2026-08-09). Warn, not block: it is still the sitewide
  // BRAND_NAME in lib/schema.tsx and appears on all 156 pages, so blocking would
  // fail every build before that NAP change is approved and made.
  // Matches THREE forms, all of which were live after the first sweep "finished":
  //   1. literal ampersand   "EnviroCare Pest & Termite Services"
  //   2. HTML entity         "EnviroCare Pest &amp; Termite Services"  <- the footer,
  //      on EVERY page, including the copyright line. A literal-string sweep walks
  //      straight past this. Exactly the same blind spot as the &apos; possessive
  //      that let a guarantee claim survive on /mountain-brook.
  //   3. truncated           "EnviroCare Pest & Termite" (no "Services") -- /pricing,
  //      /what-pest-problem and /service-areas/madison page titles.
  // "Services" is optional in the pattern for exactly that reason.
  //   4. spelled out   'EnviroCare Pest and Termite Services'  <- generated copy
  //      used this on 2026-08-09, four times per page plus the title, across five
  //      city drafts. An ampersand-only pattern misses it entirely. This is the
  //      FOURTH encoding of one name; assume a fifth exists and match loosely.
  // WIDENED 2026-08-14 (ruling, item 3). The rule required the literal "EnviroCare"
  // immediately before "Pest & Termite", so /services shipped the retired name with a
  // different word in front of it and the guard never saw it:
  //     "Alabama Pest & Termite Services | ..."
  // The retired brand is the PHRASE "Pest & Termite Services"; what precedes it is not
  // the point. Now matches with any single word before it, or none. FIFTH encoding of
  // this one name, after literal-&, &amp;, truncated, and spelled-out "and".
  // TWO ALTERNATIVES, because "Services" can only be optional when "EnviroCare"
  // anchors it. Dropping the anchor AND keeping Services optional over-matched
  // immediately: "Pre-Construction Pest and Termite Treatment in Alabama" is a
  // descriptive H1, not the retired brand, and the first attempt flagged it.
  //   1. EnviroCare-anchored -> "Services" optional (catches the truncated titles)
  //   2. any/no prefix       -> "Services" REQUIRED (catches "Alabama Pest & Termite
  //      Services" while leaving "... Pest and Termite Treatment" alone)
  { pattern: '\\bEnviroCare Pest (&|&amp;|and) Termite( Services)?\\b|\\bPest (&|&amp;|and) Termite Services\\b', severity: 'warn',
    reason: 'retired name — appears on no sign, plate or letterhead',
    approvedInstead: 'per-location: "EnviroCare" (Alexander City, Alabaster, Huntsville), "EnviroCare Pest Services" (Birmingham)' },
  // CARPENTER BEES — existing customers only (AGENTS.md §3). It was only a SOFT rule
  // (prose), so content PR #457 offered "a carpenter bee add-on" to Fultondale
  // searchers and every guard passed. Vercel Agent caught it, 2026-12-22.
  { pattern: '\\bcarpenter[\\s-]?bees?\\s+add-?ons?\\b', notIf: '\\b(existing|active|current)\\s+([a-z]+\\s+){0,3}customers?\\b',
    reason: 'carpenter bee service offered without the existing-customers-only limit', approvedInstead: 'Carpenter bee service is available to existing customers only.' },
];

/** Hard rules that need human judgment (auditor flags as WARN, not auto-block). */
export const SOFT_RULES: string[] = [
  'Mosquito: never guarantee or imply elimination ("mosquito-free", "eliminate mosquitoes").',
  'No public review counts ("289 reviews"). Star ratings OK. 4.9★ homepage only.',
  'No customer counts ("45+ Athens homes").',
  'No competitor names anywhere in public copy.',
  '$1M coverage is EnviroCareʼs own guarantee — never imply Corteva/manufacturer backing.',
  'Carpenter bees: existing customers only — never marketed to new customers.',
  'Tuscaloosa: NOT serviced — must not appear in any city list, footer, or nav.',
  'Contract/pricing: NEVER claim "no contract", "no long-term contract", "no agreement" or "cancel anytime" anywhere. Agreement practice is not uniform — some per-visit customers sign one, some do not. The $35/mo plan is a 12-month ACH billing agreement. State the two billing options only, and say terms are confirmed in writing before service starts. Initial fee: $150 is the REGULAR initial pest service price and $75 is 50% off it — not a flat price, and no other discount may stack on it (Phillip, Sep 7 2026; matches AGENTS.md §5 and /special-offers, and corrects the "flat $75" wording of Aug 24 2026). Whenever the $75 appears it must carry the anchor and a promo label, e.g. "$150 regular, currently $75 with 50% off your initial pest service." A bare "$75 initial service fee" presented as the everyday price is PROHIBITED. Complete keeps its own $229 startup. $79 and $99 are retired. Read PRICING.plans.<plan>.startup for the effective price and PRICING.initialServiceRegular for the anchor — never hardcode either in copy.',
];

/** Services EnviroCare does NOT offer — must not be marketed. */
// NOTE: rodent control IS offered (residential w/ regular pest control + commercial -
// restaurants, commercial, governmental; Phillip 2026-07-28). Only WILDLIFE is out.
export const SERVICES_NOT_OFFERED = ['bed bug', 'raccoon', 'squirrel', 'wildlife removal'];

/** Locked seasonal facts (the Lake Martin "April–October" mismatch is the bug to fix). */
export const SEASONS = {
  mosquito: { label: 'March–October', treatments: 8 },
};
