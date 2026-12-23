import { readFileSync } from "node:fs";
const src = readFileSync("data/compliance.ts", "utf8");
const body = src.slice(src.indexOf("BANNED_PATTERNS"), src.indexOf("SOFT_RULES"));

const rules = [];
for (const line of body.split("\n")) {
  if (!line.includes("pattern:")) continue;
  const dq = line.match(/pattern:\s*"((?:\\.|[^"\\])*)"/);
  const sq = line.match(/pattern:\s*'((?:\\.|[^'\\])*)'/);
  if (!dq && !sq) continue;
  // TS string literal -> real string. The single-quote path MUST unescape
  // backslashes too, or every \\b-anchored rule compiles to a literal backslash
  // and silently never matches.
  const lit = dq ? dq[1] : sq[1].replace(/\\'/g, "'").replace(/"/g, '\\"');
  const raw = JSON.parse(`"${lit}"`);
  const nm = line.match(/notIf:\s*'((?:\\.|[^'\\])*)'/);
  // `requires` belongs to file-scoped rules (granularity: 'file'), where the
  // obligation is satisfied once per page rather than once per line. These cases
  // assert what a string means STANDING ALONE, so a string that already carries
  // the required text is not a violation — same effect as notIf here.
  const rq = line.match(/requires:\s*'((?:\\.|[^'\\])*)'/);
  // notIf and requires MUST go through the same TS-literal unescape as `pattern`
  // above. They did not, and the omission is the same defect the comment at the
  // top of this block warns about — just one variable over.
  //
  // Consequence, found 2026-09-14: any carve-out containing a backslash escape
  // compiled to a regex expecting a LITERAL backslash, so it never matched and
  // the rule behaved here as if it had no carve-out at all. It stayed invisible
  // only because every notIf in this file happened to be backslash-free; the
  // first one to use `\\s` (the 1958 subject carve-out) failed this suite while
  // behaving correctly in scan-source-compliance.mjs, which does unescape.
  // A guard-on-the-guard that silently ignores carve-outs reports the wrong
  // answer with authority — the same failure mode as the drifted hand-copy that
  // scripts/lib/compliance-rules.mjs was created to end.
  const unescape = (s) => JSON.parse(`"${s.replace(/\\'/g, "'").replace(/"/g, '\\"')}"`);
  const exempt = [nm && nm[1], rq && rq[1]].filter(Boolean).map(unescape).join("|");
  rules.push({ re: new RegExp(raw, "i"), notIf: exempt ? new RegExp(exempt, "i") : null, raw });
}
console.log(`${rules.length} rules compiled OK\n`);

const flag = (t) => rules.some((r) => r.re.test(t) && !(r.notIf && r.notIf.test(t)));

// [text, shouldFlag, why]
const cases = [
  // --- turnaround: must FLAG (real promises found live) ---
  ["Most letters delivered within 48 hours of inspection.", true, "WDO turnaround"],
  ["lender-ready, 48-hour turnaround", true, "turnaround phrase"],
  ["most visits are within 48 hours", true, "visit turnaround"],
  ["inspections are typically available within 48 hours.", true, "inspection turnaround"],
  ["NPMA-33 letter emailed within 48 hours. Most under 24.", true, "letter turnaround"],
  // --- turnaround: must NOT flag (legitimate, currently live) ---
  ["If heavy rain falls within 24 hours of your treatment, call us and we'll re-treat at no charge.", false, "rain condition, not a promise"],
  ["Sentricon stations are checked on a regular schedule through the year.", false, "no clock at all"],
  ["The rule fixes a ninety (90) day retreatment period.", false, "statutory period"],
  // --- 24/7 availability (2026-11-18, sweep C6): must FLAG ---
  ["24/7 emergency pest service across Birmingham", true, "24/7 service claim"],
  ["Call us 24/7 for termite help", true, "24/7 call claim"],
  ["Our team is available 24/7", true, "availability, reverse order"],
  ["24 / 7 response for commercial accounts", true, "spaced 24 / 7"],
  // --- 24/7 availability: must NOT flag ---
  ["Always-active 24/7 protection", false, "describes the bait system, left for Phillip's ruling"],
  ["We do not claim 24/7 service; routes are scheduled.", false, "negated, the canon's own wording"],
  ["Sentricon stations work around the clock between visits.", false, "no 24/7 token"],
  // --- contract ---
  ["Pay per visit with no long-term agreement, or equal monthly ACH", true, "contract-free claim"],
  ["there are no contracts to worry about", true, "contract-free claim"],
  ["you can cancel anytime", true, "cancel-anytime"],
  ["Pay per visit billed as serviced, or equal monthly ACH payments under a 12-month billing agreement", false, "the approved positive framing"],
  ["Commonly annual service agreements", false, "describing competitors"],
  // --- WDO form ---
  ["lender-ready NPMA-33 form", true, "wrong form"],
  ["the official WDIIR-100 letter", true, "nonexistent designation"],
  ["Alabama uses its OWN report — it is not the NPMA-33 industry form", false, "the carve-out comment"],
  ["The Official Alabama Wood Infestation Inspection Report, lender-ready.", false, "the correct name"],
  // --- mosquito/tick pricing canon ---
  ["Mosquito service is $45 per treatment for eight treatments.", true, "retired per-treatment mosquito price"],
  ["Mosquito + Tick is $65 per visit.", true, "retired per-visit combo price"],
  ["Mosquito is $45/month, charged at each service.", true, "retired per-service billing shape"],
  ["Mosquito is monthly only when bundled with pest.", true, "retired bundle-only monthly claim"],
  ["The mosquito program has a nine-visit season.", true, "retired nine-treatment season"],
  ["Add tick for $20/month.", true, "derived standalone tick price"],
  ["Mosquito service is $45/month for an average-size yard, with eight treatments March through October and equal monthly ACH payments across the year.", false, "current mosquito price and billing"],
  ["The $34/month mosquito price applies only when paired with a pest plan.", false, "current reduced rate qualifier"],
  ["Mosquito + Tick is $65/month; standalone tick work is quoted for the property.", false, "current combo and standalone tick wording"],
  ["Pest service is $70 per visit.", false, "legitimate per-visit pest price"],
  // --- guarantee (existing rule, must still behave) ---
  ["we never guarantee elimination", false, "negated hedge"],
  ["backed by EnviroCare's own guarantee", true, "guarantee claim"],
  // the three gaps found 2026-08-09 against pages the guard should have caught
  ["EnviroCare&apos;s guarantee of up to $1,000,000 in property coverage", true, "HTML-entity possessive"],
  ["EnviroCare&#39;s guarantee", true, "numeric-entity possessive"],
  ["includes a 30-day guarantee with follow-up", true, "bare duration"],
  ["licensed technician, and our satisfaction guarantee", true, "intervening word"],
  ["our own damage repair guarantee", true, "still catches the original shape"],
  // the fourth gap, found 2026-08-24 and still live 2026-08-31 on
  // /blog/pest-control-cost-huntsville. Verbatim, then the shapes around it.
  ['That "we will make it right" guarantee is a big part of the price', true, "demonstrative + quoted promise — the live blog sentence"],
  ["That guarantee is a big part of the price", true, "demonstrative, no quotes"],
  ["This guarantee covers the structure", true, "demonstrative 'this'"],
  ["the satisfaction guarantee we stand behind", true, "definite article + intervening word"],
  // and the shape it must NOT swallow — see note (d) in data/compliance.ts
  ["shall carry a guarantee that if an infestation is found", false, "statutory 'a guarantee' must still pass"],
  ["No honest company can guarantee that pests never return", false, "negated, 'guarantee' as verb"],
  // must NOT flag - these are the legitimate uses
  ["we can't guarantee zero ticks, because wildlife reintroduces them", false, "negated hedge, contraction"],
  ["We don't guarantee elimination, but treatments reduce activity", false, "negated hedge"],
  ["shall carry a guarantee that if an infestation is found within ninety (90) days", false, "statutory quotation"],
  ["up to $1,000,000 in damage repair coverage, subject to the terms of the agreement", false, "the approved phrasing"],
  // the sitewide header band that shipped the bare figure to all 156 URLs
  ["Sentricon® termite protection · Up to $1M repair coverage · No drilling", true, "$1M with no qualifier — the header band"],
  ["Up to $1M damage warranty.", true, "$1M abbreviated, no qualifier"],
  ["Up to $1 million in damage repair coverage", true, "$1 million spelled out, no qualifier"],
  ["Up to $1M repair coverage, subject to the terms of the agreement", false, "qualified on the same line must pass"],
  // Sentricon credited with the coverage. Each must-flag string was live at e5b79f1
  // while every guard passed; the qualifier is kept on so only the attribution
  // rule can be what fires.
  ['<strong style={{ color: "#fff" }}>$1M</strong> Sentricon® coverage', true, "Sentricon stat tile (NeighborhoodPage, mountain-brook)"],
  ['<Stat num="$1M" lbl="Sentricon® Coverage" />', true, "Sentricon stat component (components/CityPage.tsx)"],
  ["Sentricon® damage repair coverage is up to $1,000,000 on qualifying homes, subject to the terms of the agreement.", true, "Sentricon damage repair coverage, qualified"],
  ["Sentricon repair coverage up to $1M, subject to the terms of the agreement", true, "Sentricon repair coverage, no ®"],
  // The possessive, which the first draft of the widened rule let through. notIf
  // suppresses a whole rule, so the "EnviroCare's sentricon" carve-out also
  // switched off the guarantee/warranty branch and these two passed every guard.
  // AGENTS.md section 1 bans the possessive whoever is named as possessor.
  ["EnviroCare's Sentricon warranty protects your home", true, "possessive warranty must stay banned"],
  ["EnviroCare's Sentricon warranties cover repairs", true, "possessive plural must stay banned"],
  ["EnviroCare's Sentricon® guarantee covers repairs", true, "possessive guarantee must stay banned"],
  // ...and the forms that must survive the widening
  ["EnviroCare's Sentricon coverage is priced after a free termite inspection", false, "EnviroCare named as possessor"],
  ["we can also transfer Sentricon® coverage from a prior owner", false, "plan shorthand, no money claim"],
  ["Sentricon® baiting, $1M EnviroCare coverage, subject to the terms of the agreement", false, "approved form from AGENTS.md §1"],
  ['<strong>$1M</strong> EnviroCare coverage · subject to the terms of the agreement', false, "corrected stat tile wording"],
  ["Termite damage repair coverage of up to $1,000,000 is provided by EnviroCare on qualifying Sentricon® homes, subject to the terms of the agreement.", false, "corrected disclosure wording"],
  // --- name ---
  // Built from parts on purpose: a literal here would be rewritten by any future
  // sitewide rename sweep, silently turning this assertion into a tautology.
  ["EnviroCare Pest" + " & Termite " + "Services", true, "retired name, literal ampersand"],
  ["EnviroCare Pest" + " &amp; Termite " + "Services", true, "retired name, HTML entity (the footer form)"],
  ["EnviroCare Pest" + " & Termite", true, "retired name, truncated (no 'Services')"],
  ["EnviroCare Pest" + " and Termite " + "Services", true, "retired name, 'and' spelled out"],
  ["© 2026 EnviroCare Pest" + " &amp; Termite " + "Services LLC", true, "the copyright line, on every page"],
  // "founded 1958" -- five live pages, and no rule in this file caught it
  ["the Wedgworth family — founded 1958 in Alexander City", true, "founded 1958, no 'in'"],
  ["Fourth-generation Wedgworth family business, founded 1958", true, "founded 1958 bare"],
  ["founded in 1958", true, "founded IN 1958"],
  ["Established 1958", true, "established 1958"],
  // the queued Facebook draft marked "ready" on 2026-08-10
  ["Lex Wedgworth started this company in 1958", true, "STARTED this company in 1958"],
  ["Kevin's grandfather began the business in 1958", true, "began the business in 1958"],
  // 2026-08-12: a PLACE between the verb and the year defeated the rule entirely.
  // Seven live locations said this and the guard reported clean on all of them.
  ["EnviroCare was founded in Alabama in 1958", true, "founded in <place> in 1958"],
  ["Founded in Alexander City, Alabama in 1958", true, "founded in <city>, <state> in 1958"],
  ["The company was founded in Birmingham in 1958", true, "company founded in <place> in 1958"],
  ["**Founded:** 1958", true, "founded as a bare metadata field"],
  // ...and the legitimate forms that must survive the widening
  ["the Wedgworth family opened the Alexander City office in 1958", false, "the OFFICE did open in 1958"],
  ["Started the family pest control business in 1958 in Alexander City", false, "founder bio — the FAMILY business did start then"],
  // SIXTH shape, 2026-08-12 (found by the Cowork session, verified here). The rule
  // above knows only ORIGIN verbs, so a DURATION verb attaching the ENTITY to 1958
  // slipped it — and all six NW drafts carried it.
  ["EnviroCare has handled pest control and termite control in Alabama since 1958", true, "entity + duration verb + since 1958"],
  ["EnviroCare has worked Alabama since 1958", true, "entity + worked since 1958"],
  ["EnviroCare has protected homes since 1958", true, "entity + protected since 1958"],
  ["EnviroCare has been doing this for Alabama families since 1958", true, "entity + has been + since 1958"],
  // ...and the brand shorthand that must survive it. Requiring a duration VERB is
  // what separates these; without it the rule flagged 93 places, ~60 of them titles.
  ["EnviroCare — Alabama Pest Control Since 1958", false, "page title, no verb — approved shorthand"],
  ["EnviroCare · Since 1958", false, "the live header tagline — approved shorthand"],
  ["The Wedgworth family behind EnviroCare has been doing pest control in Alabama since 1958", false, "family subject must pass"],
  ["the family started doing pest control in Alabama in 1958", false, "FAMILY form must pass"],
  ["the family has been doing pest control in Alabama since 1958", false, "APPROVED phrasing must pass"],
  ["Family-owned since 1958", false, "approved short form must pass"],
  ["EnviroCare", false, "the approved generic name must NOT flag"],
  ["EnviroCare Pest Services", false, "the approved Birmingham name must NOT flag"],
  // 2026-11-10 (patch 0022, sweep C3): the bare $75 initial in every word order that was
  // actually live, plus the template form. The old literal '$75 initial' caught none of these.
  ["Startup fees are $75 for pest, $75 for pest + mosquito. Termite is priced at your free WDO inspection.", true, "$75 for pest, on a line that also says WDO"],
  ["The one-time initial service fee is $75.", true, "initial ... $75 (reverse order)"],
  ['{ plan: "Pest + Mosquito", startup: "$75", monthly: "From $69/mo" }', true, "startup: \"$75\" table cell"],
  ["$75 on Pest and on Pest + Mosquito. Complete is $229.", true, "$75 on Pest"],
  ["There is a $75 setup fee on every pest plan.", true, "$75 setup (word from the real 0022 patch)"],
  ["Pest plans carry a $75 service fee up front.", true, "$75 service fee"],
  ["Is there a setup fee? Yes, $75.", true, "setup ... $75 (reverse order)"],
  ["sub: `$${PRICING.plans.pest.startup} startup · one-time treatments`", true, "template startup with no anchor"],
  // ...and the anchored forms that must pass
  // (live copy also says "50% off"; that phrase is the separate decision-gated discount
  // rule's business, so these cases leave it out to test the $75 rules alone)
  ["$75 initial service (regular price $150)", false, "anchored $75 must pass"],
  // 2026-11-23: "same tech" slipped past the "same technician" rule on three live pages
  // (/over-the-mountain, /faq/termite-warranty, /faq/mosquito). Must flag the abbreviation too.
  ["You get the same tech on every visit, a direct phone number.", true, "same tech ... every visit (/faq/mosquito)"],
  ["EnviroCare assigns the same tech to your property so they know your home's history.", true, "same tech to your property (/faq/termite-warranty)"],
  ["the same tech, the same four-pillar program (pest, termite, mosquito, tick) on every visit", true, "same tech ... every visit (/over-the-mountain)"],
  ["real people, same technician on your route", false, "bare same technician stays allowed (rule comment)"],
  ["sub: `$${PRICING.plans.pest.startup} initial service (reg. $${PRICING.initialServiceRegular})`", false, "anchored template must pass"],
  // The $75 rule must not reach a WDO fee (S6a). The case that used to prove this was
  // "the inspection is free for existing customers once a year and $75 otherwise" -- the
  // exact claim Phillip retired Nov 17 2026, so it now lives in the must-FLAG block below.
  ["a WDO letter is $75 when the old fee schedule applied", false, "$75 rule does not reach a WDO fee (S6a)"],
  // --- free yearly WDO letter (2026-11-25, sweep 11-23 C1): must FLAG. First three were live at 9bb061f ---
  ["One free per year on active accounts; $125 standalone fee otherwise.", true, "/faq (FaqPage.tsx:120)"],
  ["'1 free per year for active customers',", true, "data/services.ts:484 WDO feature bullet"],
  ["EnviroCare writes WDO letters across all four markets; the inspection is free for existing customers once a year and $75 otherwise.", true, "blog-posts.ts:1584 selling-house checklist"],
  ["Annual WDO letter free for plan members", true, "reverse order, letter word"],
  ["Your yearly termite letter is complimentary", true, "complimentary + yearly + letter"],
  // --- free yearly WDO letter: must NOT flag ---
  ["The termite inspection that prices your Sentricon system is free. A real-estate WDO letter is a separate, paid service, as low as $125.", false, "the approved wording (services.ts:196), two sentences"],
  ["bullets={[\"Free full-home inspection\", \"Annual inspection included\", \"Crawlspace + pier coverage\"]}", false, "CityPage termite plan bullets: no WDO or customer word"],
  ["Active customers do not get a free yearly WDO letter.", false, "the ruling itself, negated"],
  ["The free termite inspection is not a WDO letter.", false, "llms-full.txt:70, no yearly word"],
  ["Sentricon stations are checked every year at no extra visit fee", false, "no free-word, no letter"],
  // --- free WDO, any frequency (2026-11-29 Neuron cleanup): must FLAG. First two were auto-written into NeuronWriter drafts on Nov 29; third was live in data/page-refresh.ts:513 ---
  ["Termite pricing is confirmed after a free WDO inspection, because every structure is different.", true, "Narrator draft 39a2710bc0fbe010"],
  ["Termite protection is quoted on its own after a free WDO inspection.", true, "Narrator draft 39a2710bc0fbe010 FAQ"],
  ["For termite protection, the process begins with a free WDO inspection before any Sentricon station installation.", true, "page-refresh.ts:513 (/liberty-park)"],
  ["Your WDO report is free with every termite agreement.", true, "WDO report is free"],
  // --- free WDO, any frequency: must NOT flag ---
  ["The termite inspection is free; a WDO report for a real-estate sale is a separate paid service.", false, "approved split wording"],
  ["Is a free termite inspection the same as a WDO letter for a Huntsville closing?", false, "huntsville-termite-control FAQ question"],
  ["The letter confirms the home is free of termites and other wood-destroying insects.", false, "free of = absence, not price"],
  // --- $1M implied for every customer (Phillip, Nov 27 2026: ~8% of agreements carry it): must FLAG ---
  ["Qualifying Sentricon customers receive up to $1,000,000 in damage repair coverage, subject to the terms of the agreement.", true, "Narrator draft 39a2710bc0fbe010"],
  ["Sentricon termite protection from EnviroCare includes up to $1,000,000 in damage repair coverage, subject to the terms of the agreement.", true, "Narrator draft 2e74c97624871c97"],
  ["EnviroCare is a Sentricon Certified Specialist, and coverage includes up to $1,000,000 in damage repair coverage, subject to the terms of the agreement.", true, "Narrator draft eb323a5e72196c7d"],
  ["Eligible Sentricon agreements include up to $1,000,000 in damage repair coverage, subject to the terms of the agreement.", true, "Narrator draft c2824e2f5de9a87c"],
  ["Qualifying homes carry up to $1 million in EnviroCare damage coverage, subject to the terms of the agreement, and the inspection is free.", true, "'carry' (17 live spots until 2026-11-30, e.g. data/cities.ts birmingham FAQ)"],
  ["The inspection is free, and qualifying homes carry up to $1,000,000 in EnviroCare damage coverage, subject to the terms of the agreement.", true, "'carry' after a clause (data/cities.ts hoover)"],
  ["Homes on the plan carry up to $1,000,000 in damage repair coverage, subject to the terms of the agreement.", true, "'homes on the plan carry' (data/cities.ts bessemer + mccalla FAQs until 2026-12-16)"],
  ["Customers on a Sentricon plan get up to $1M in repair coverage.", true, "'customers on a plan get'"],
  ["Homes on the plan get scheduled station checks; repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.", false, "approved sentence after a plan clause must pass"],
  // --- $1M: must NOT flag ---
  ["Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.", false, "Phillip's approved wording"],
  // --- carpenter bees, existing customers only: ---
  ["The Birmingham office can help identify whether mosquito service, routine pest control, a carpenter bee add-on, or another program fits the property.", true, "PR #457 /fultondale#mosquito"],
  ["Carpenter bee service is available to existing customers only.", false, "limit stated"],
  // --- templated city-page copy (2026-12-01): must FLAG ---
  ["It uses Sentricon baiting with no drilling, with EnviroCare damage repair coverage up to $1,000,000 subject to the terms of the agreement.", true, "repair coverage with no qualifying-home limit"],
  ["EnviroCare's damage repair coverage runs up to $1,000,000, subject to the terms of the agreement.", true, "'coverage runs up to' with no limit"],
  ["priced after a free on-site WDO inspection", true, "free inspection named as WDO"],
  // --- templated city-page copy: must NOT flag ---
  ["Repair coverage of up to $1,000,000 is available on qualifying homes under an EnviroCare repair agreement, subject to inspection and approval and subject to the terms of the agreement.", false, "approved sentence"],
  ["On qualifying homes, an EnviroCare repair agreement adds up to $1,000,000 in EnviroCare damage repair coverage, subject to inspection and approval and subject to the terms of the agreement.", false, "qualified (live /birmingham-termite-control wording)"],
  ["Exterior treatment every other month; interior treatment when needed", false, "interior when needed is allowed (Phillip 2026-12-01)"],
  ["Interior service available on request under your agreement.", false, "interior on request is allowed (Phillip 2026-12-01)"],
  ["WDO letters are a separately quoted, paid service after an on-site WDO inspection, as low as $125.", false, "paid WDO described as paid"],
];

let pass = 0;
for (const [t, want, why] of cases) {
  const got = flag(t);
  const ok = got === want;
  pass += ok ? 1 : 0;
  console.log(`${ok ? "  ok  " : "  FAIL"} got=${String(got).padEnd(5)} want=${String(want).padEnd(5)} ${why}`);
  if (!ok) console.log(`         ${JSON.stringify(t)}`);
}
console.log(`\n${pass}/${cases.length} correct`);
process.exit(pass === cases.length ? 0 : 1);
