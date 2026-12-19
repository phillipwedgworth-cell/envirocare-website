<!-- BEGIN:nextjs-agent-rules -->
# SINGLE REPO — READ FIRST

**The only live repo is `phillipwedgworth-cell/envirocare-website`.**

**Live site: https://www.envirocarellc.com** — always use this host in agents,
scrapers, audits and tests.

Do NOT use `https://envirocare-web.vercel.app` or any `*.vercel.app` deployment
URL. The alias 308-redirects to www (verified Jul 26 2026) and preview URLs sit
behind Vercel Authentication, so anything that fetches them measures a redirect
or a login screen. This file previously named that host as "live", which is how
three scheduled agents (site-reviewer, neuronwriter-qa, neuronwriter-optimize)
ended up auditing the wrong site for months and reporting a page-speed "crisis"
that no independent check could reproduce. Fixed 2026-07-25.

The Vercel project serving the live domain is `envirocare-web-only-testing`
(the name is misleading — it IS production, and it holds the Upstash KV chatbot
store). Do not move the domain off it. See `claude/WHICH-VERCEL-PROJECT-IS-LIVE.md`.
The old repo `envirocare-web` is archived at `phillipwedgworth-cell/zz-ARCHIVED-envirocare-web-OLD` — never push there.
Local primary clone: `C:\Users\pwedg\Desktop\Envirocare Stuf\envirocare-website-deploy\`

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# AGENTS.md — EnviroCare, LLC

Context for any AI agent working on this repo or this account.
Vercel agent, Claude Code, and Cursor all read it.

**Last verified: Jul 26, 2026.** Re-verify anything older than 30 days.
The "AI team" and "Manifold" sections were added and checked 2026-12-18; other sections keep their own dates.

---

## Rule zero: verify before you conclude

This project has repeatedly lost time to agents reasoning from stale documents
instead of live data. On Jul 25 alone, five confident conclusions were wrong:

| Claim | Reality |
|---|---|
| "Gemini and Grok were never scanned" | They had been scanned that same morning |
| "City pages are too thin to rank" | The 0% pages are the *deepest* pages |
| "Huntsville's problem is review volume" | Competitors with 15–37 reviews outrank it |
| "`/huntsville` has never been crawled" | It is indexed — the export was stale |
| "Legacy `/where-we-service/*` return 200" | They resolve to the new pages |

**Therefore:**

1. **Check the live source before stating a conclusion.** GSC Coverage exports
   lag by weeks — always confirm a specific URL with live URL Inspection.
2. **Correct the existing doc. Do not write a new one.** This project has 200+
   docs with contradictory conclusions coexisting.
3. **State what you verified and when.** "Checked live Jul 25" beats a
   confident assertion.
4. **Report actual status codes and raw values**, not browser impressions.

---

## Business facts

- **EnviroCare, LLC** — family-owned Alabama pest control, founded 1958, fourth
  generation (Wedgworth family). Formerly "Lex Wedgworth Pest Control Inc."
- Published brand name: **EnviroCare Pest Services** (short form "EnviroCare"). **EnviroCare, LLC** is the legal entity only: schema `legalName` and legal notices. Not "Envirocare", not "Enviro Care". Per-location Google Business Profile titles keep their door-sign names. Source: `docs/decisions/name.md` and `agents/knowledge/brand.md`. (Corrected 2026-12-14; this line used to call the legal name the canonical brand.)

### Four locations (all four now GBP-verified — the first three Jul 25 2026, Birmingham Sep 5 2026)

| Office | Address | Phone | Store code |
|---|---|---|---|
| Alabaster (Birmingham metro) | 2025 Butler Rd, Alabaster, AL 35007 | (205) 940-6360 | 62134 |
| Alexander City | 1785 Tallapoosa St, Alexander City, AL 35010 | (256) 234-6162 | 62135 |
| Huntsville | 7027 Old Madison Pike, Ste 108, Huntsville, AL 35806 | (256) 937-7676 | 63766 |
| **Birmingham** (added 2026-08-05) | **2120 16th Ave S, Ste 302, Birmingham, AL 35205** | **(205) 991-2882** | 62136 — GBP verified 2026-09-05 |

✅ **The Birmingham office IS now GBP-verified** (was not, until Sep 2026).
Confirmed live via the Places API 2026-09-05: `EnviroCare` · 2120 16th Ave S Ste
302, Birmingham, AL 35205 · (205) 991-2882 · OPERATIONAL · 5.0 from 10 reviews ·
place_id `ChIJjXGa0ZsbiYgR1mB0oEKnqUo`. Local Falcon campaign
`e9348fff16b95fa` tracks this office separately from Alabaster; its first run was
scheduled for 2026-09-09.

✅ **BrightLocal Birmingham location `4130578` is confirmed against it** — checked
live through the BrightLocal Management API 2026-09-13: `EnviroCare` · 2120 16th
Ave S · Ste 302 · Birmingham 35205 · (205) 991-2882 · store code 62136 · place_id
`ChIJjXGa0ZsbiYgR1mB0oEKnqUo` · cid `5380015134472429782` · website
`/birmingham` · GMB Active Sync ON. This line used to read "still needs its NAP
confirmed against it"; it does not.

⚠️ **Naming trap in `data/offices.ts`:** the OfficeId `'birmingham'` is the
**Alabaster** office (named for the metro it serves). The city office is
`'birmingham-downtown'`. ZIP routing in `data/zip-to-office.ts` keys off the
former — do not rename it.

✅ **RULED 2026-08-12 (Phillip) — this is CLOSED. Do not "fix" it.**
**(205) 940-6360 is the PRIMARY company number.** (205) 991-2882 is the Birmingham
office direct line. This also closes nap-master.md open question #1 — yes,
940-6360 on all three LSA profiles is deliberate: it is the primary intake line.

> ⚠️ One clause of this ruling has since been overtaken. It used to read "the
> ~191 Birmingham-metro occurrences of 940-6360 are CORRECT and intentional;
> leave them." As of 2026-09-05 the Jefferson County city pages carry 991-2882
> instead — see the 09-05 note below. Everything else in this ruling stands.

Usage rules:
- **Primary / company-wide contexts** (site header, LSA profiles, general citations
  with no specific office, service pages not tied to one office): **(205) 940-6360**.
- **A NAP block's phone must match its address.** `2025 Butler Rd` pairs with
  **(205) 940-6360**; `2120 16th Ave S, Ste 302` pairs with **(205) 991-2882**.
  Both pairings are published again as of 2026-09-05 — see the update below.
  Never cross them. (Re-audited 2026-09-05 with a per-record proximity scan
  across 229 tracked `.ts`/`.tsx`/`.txt` files: zero crossed pairs. Note a
  file-level grep is useless here — find-office, offices.ts, layout.tsx and
  ContactUs all legitimately list every office, so co-occurrence is normal and
  only same-block adjacency is a defect. A line-window grep is useless too:
  `data/cities.ts` holds one whole city record per line, so neighbouring
  records land inside any window. Scan per record.)
- Office direct lines: Alabaster (205) 940-6360 · Alex City (256) 234-6162
  · Huntsville (256) 937-7676 · Birmingham (205) 991-2882 · Auburn
  (334) 332-3321.

⚠️ **SUPERSEDED IN PART, 2026-08-24 (Phillip: "940 is the main line").** The
2026-08-12 ruling above still holds for 940-6360 being primary. What changed:
the whole Birmingham metro now displays 940-6360 / Butler Rd, so 991-2882 and
2120 16th Ave S no longer appear on any customer-facing page, in schema, or in
llms.txt. Butler Rd is the office with an actual Google Business Profile.

✅ **SUPERSEDED IN TURN, 2026-09-05 (Phillip: "Hoover goes to Birmingham as
Over the Mountain").** Read the 08-24 note above as history, not as current
practice. Its stated reason — "Butler Rd is the office with an actual Google
Business Profile" — expired when the 16th Ave GBP was verified (confirmed live
via the Places API 2026-09-05, see above). 940-6360 remains the primary
company-wide number; what changed is which office the metro *city pages* point
at, now split by county:

- **Jefferson / St Clair → Birmingham, 2120 16th Ave S, (205) 991-2882:**
  birmingham, hoover, homewood, mountain-brook, vestavia-hills, trussville,
  irondale, leeds, moody, fultondale, crestline, english-village,
  cherokee-bend, cahaba-heights, mountain-brook-village, liberty-park.
- **Shelby → Alabaster, 2025 Butler Rd, (205) 940-6360:** alabaster, pelham,
  helena, calera, chelsea, greystone, mt-laurel, inverness, brook-highland,
  meadow-brook, eagle-point, highland-lakes, chelsea-park.

`data/city-offices.ts` holds the split; ZIP 35244 (Hoover/Riverchase) stays
Birmingham per the ruling, while 35043 and 35242 moved to Alabaster. Shipped in
the Sep 5 compliance+B pack. Local Falcon intentionally keeps separate campaigns
for both profiles: `e9348fff16b95fa` for Birmingham and `4ee47a23fc4793e` for
Alabaster. ✅ **Reflected downstream:** BrightLocal location 4130578 carries the
16th Ave NAP — verified live 2026-09-13, see the Birmingham note above. (This
read "Not yet reflected downstream … needs its NAP re-pointed" until then.)

⚠️ **(205) 649-5278 is DEAD.** It still appears on the Thryv directory network
(YellowPages / YP / DexKnows / Superpages). Never reintroduce it.

`nap-master.md` and `ENVIROCARE-CANONICAL-FACTS.md` are the source of truth.

---

## Infrastructure

- **Vercel project:** `envirocare-web-only-testing`
  (`prj_bD63HstQIuOMn5cEGDK4RAW7yM2F`), team `team_e56vlWMynAPn6B3dI83AzgAD`.
  **Despite the name, this is production.** Serves `www.envirocarellc.com`,
  `envirocarellc.com`, `envirocare-web.vercel.app`.
- Next.js. Node 24.x.
- Canonical host: **`https://www.envirocarellc.com`** (www, https). robots.txt
  declares the www sitemap.
- GSC property: `sc-domain:envirocarellc.com` (domain property, covers both).

---

## Verified healthy — do not "fix" these

Checked live Jul 25 2026 (redirect + canonical items re-checked Jul 26):

- ✅ **No manual actions. No security issues.**
- ✅ All 3 GBP locations verified, correct category (Pest control service)
- ✅ `robots.txt` correct — GPTBot / ClaudeBot / PerplexityBot allowed; only
  `/api/`, `/approve`, `/command-center`, `/pay` disallowed
- ✅ Sitemap valid, read successfully, 131 pages
- ✅ llms.txt and schema in place
- ✅ City page content is strong (`/huntsville` ~3,000 words, 19 neighborhoods)
- ✅ Homepage links to every city page; `/find-office` exists and works
- ✅ **All legacy `/where-we-service/*` URLs are one-hop server-side permanent
  redirects (HTTP 308, from `next.config.ts` `redirects()`) — NOT client-side.**
  Verified with raw HTTP HEAD Jul 26 2026. Google treats 308 like 301; the GSC
  "Crawled – currently not indexed" classification predates these redirects.
- ✅ `/commercial-pest-control` → `/services/commercial` (one hop)
- ✅ Homepage self-referencing canonical shipped (`app/page.tsx`,
  `alternates: { canonical: '/' }`) with `metadataBase` set site-wide in
  `app/layout.tsx` — `?tid=` variants emit the correct canonical (verified
  live Jul 26 2026 against `/?tid=TESTPARAM123`).
- ✅ `envirocare-web.vercel.app` → 308 permanent redirect to www (Jul 26 2026)
- ✅ 4 noindex pages all intentional (`/coupons/print/`, `/privacy-policy/`,
  `/request-appointment/`, `/site-search/`)

**The 114 "Page with redirect" entries in GSC are correct behaviour, not a bug.**
Real external backlinks point at those old Scorpion URLs. Never remove them.

### Appended-domain URLs (investigated Jul 26 2026 — not a codebase bug)

The two malformed URLs (`/blog/2026/january/...-proble/www.envirocarellc.com`,
`sitemap.xml/envirocarellc.com`) came from the legacy Scorpion site's own
protocol-less links, not from this repo. Grepped every href/URL construction:
no concatenation bug exists; `app/sitemap.ts` builds all URLs from a single
`BASE_URL` constant. Live behaviour: the blog variant 301s to
`/blog/diy-pest-control-mistakes` via middleware; the sitemap variant 404s
(correct). Remaining cleanup is **manual**: delete the junk
`sitemap.xml/envirocarellc.com` submission in GSC (human-only, see guardrails).

---

## The actual constraint

Every independent line of analysis in July 2026 converged on the same thing:

**Off-site authority.** 178 backlinks, 51 referring domains, **zero editorial
links**, anchor text 100% directory boilerplate ("visit website"), 94% of links
pointing at the homepage.

> **Re-measured 2026-10-17 (Ahrefs UI, project 9884174):** Domain Rating **0.8**;
> 1,064 referring domains, but every backlink comes from a page with UR < 10 and
> ~20 of the top 50 domains by DR are Ahrefs-flagged `.shop`/`.store` link-farm
> spam. The constraint stands: no editorial authority. Detail and keyword map:
> `agents/knowledge/ahrefs-baseline.md`. Disavow is Phillip's call only.

Consequences that look like separate problems but are not:
- Alexander City wins Gemini (79.59% SAIV) because it is a 9-competitor market
- Birmingham scores 0% despite being indexed — 15 competitors, no corroboration
- Several city pages sit in "Discovered – not indexed" (crawl priority)

**Do not propose more content as the fix.** Tested and disproven Jul 25.

---

## Known open issues

1. ~~Client-side vs 301 redirects on legacy `/where-we-service/*`~~ —
   **disproven Jul 26 2026**: all are one-hop server-side 308 permanents.
2. ~~Homepage missing self-referencing canonical~~ — **resolved**; verified
   live Jul 26 2026.
3. ~~Appended-domain link bug~~ — **investigated Jul 26 2026, not a codebase
   bug** (see above). Open remainder: delete the junk sitemap entry in GSC.
4. Thryv directory record still publishing the dead phone number
5. Pending unreviewed Google update on the Huntsville GBP
6. `thepestadvice.com` lists the pre-rebrand name at the Alex City address
7. **BrightLocal listing copy carries 8 banned phrases, live on Google/Bing**
   (found 2026-09-13, re-verified the same day against the Management API):
   `(March through November)` in seven description fields — Alex City 4068729
   (gmb+bing), Huntsville 4068730 (gmb+bing), Alabaster 4068335 (gmb+bing),
   Birmingham 4130578 (gmb) — and `EnviroCare's own damage repair guarantee` in
   Birmingham 4130578 (gmb). Every one sits on a channel with Active Sync **ON**.
   Season was ruled March–October on 2026-08-26 (§5); "guarantee" is banned (§1).
   **Not fixable from the repo** — the BrightLocal MCP connector is read-only, so
   this needs the BrightLocal UI or `agents/brightlocal.mjs` with the API key.
   PR #171 adds the guard that catches it and stays red until this is cleared,
   by design. Exact before/after: `Desktop\Envirocare Stuf\BRIGHTLOCAL-FIX-Sep13.md`.

---

## Guardrails

**Never do without explicit human approval:**
- Change a GBP address, name, or category (risks re-verification)
- Accept or reject a Google-suggested profile update
- Remove existing redirects (incl. the legacy capitalized `/Service Areas`,
  `/Blog`, `/Pest`, `/Services` → lowercase, added 2026-10-17)
- Submit or delete sitemaps in GSC
- Publish or deploy to production

**Standing exception (Phillip, 2026-12-17):** a pull request that changes only
Narrator hand drafts (`agents/neuronwriter-content/*.html` and its
`manifest.json`) merges itself through `.github/workflows/narrator-automerge.yml`
once guards, every other check and both Vercel previews are green. Those files
are NeuronWriter drafts, not site pages. Everything else still waits for him.
Stop it with repo variable `NARRATOR_AUTOMERGE=off` or a `hold` label.

Second standing exception (Phillip, 2026-12-17): the website manager's daily site fix —
head branch `manager/…` plus label `site-autofix` — merges itself through the same workflow when
every check is green and `decideSite()` in `scripts/narrator-automerge.mjs` passes: at most 4 content
files (`app/**/page.tsx`, `data/cities.ts`, `data/blog-posts.ts`, the llms.txt route, `public/llms-full.txt`)
plus `data/route-lastmod.json`, at most 200 changed lines, and no added, removed or edited sentence with a dollar amount, $1M/warranty/coverage
wording, liquid termite, a banned claim, the 1958 line or a non-office phone. Homepage, pricing,
quote, contact, legal and warranty-FAQ pages, components, data, code and rules always wait for Phillip.
Stop it with repo variable `SITE_AUTOFIX=off` or a `hold` label.

**Tooling reality:** Ahrefs and Semrush are connected but have no API access
(insufficient plan / no units). Backlink and keyword data comes from Google
Search Console. Ahrefs **UI** works through Phillip's Chrome (Site Explorer
overview, organic keywords, referring domains, Site Audit); broken-backlinks
and history are plan-gated. Local Falcon and BrightLocal are live and have credits.

**Manifold (added 2026-12-18):** Manifold is connected to Claude (MCP) and to ChatGPT. Through it Claude reads
Google Search Console and GA4 for free (GA4 property `properties/313205131` is the live one; the two other
properties had 1 and 0 sessions Nov 18 – Dec 17 2026), plus paid AI-answer, SERP, keyword-gap, backlink, Maps,
Reddit and ads data. Bing Webmaster is connected (2026-12-18) but lists no site yet (`console_list_properties`, 23:24 UTC); envirocarellc.com still has to be added in Bing. **Plan, checked 2026-12-18:** workspace
`acc_25dc0146fc994f0da3e7f1cef689c3b6` is on **Pro** (AI-visibility monitors, 5 monitors, no keyword cap, 1 seat).
At 22:43 UTC that day it still answered with Free limits; after Phillip reconnected it at ~22:55 UTC it allowed Pro
features. Every connection signed in to the workspace, Claude and ChatGPT alike, shares one credit balance. Monitors
cost no credits. **The 5 monitors (created 2026-12-18 by Claude):** AI visibility, 25 questions × 5 engines, weekly
(`trk_ae844f450abc4e8cb835060997db4006`, this is the AI benchmark) · Google rankings, 40 keywords, weekly
(`trk_cc1722b8b8eb48c0a6216b6eefaf2867`) · Google reviews, 4 offices, daily (`trk_df1cf170202c45f493f2fa7e747e4ea9`)
· competitor ads, weekly (`trk_0db1f483dabd4ccd925ef34d4e8af35c`) · local Reddit, daily
(`trk_408ad515df514d59bbb56cdfe0f76df2`). Read them with `monitoring_get_changes` (free) before paying for a pull.

## AI team: who does what (Phillip, 2026-12-18)

Two AI agents work this account and check each other. Neither one merges its own work outside the two standing
exceptions above. **ChatGPT's GitHub app is read-only** (checked 2026-12-18 against OpenAI's help page: it reads repos;
editing and pushing need Codex), and it can't run the guards. ChatGPT hands its reports and edit packs to Phillip as files;
he gives them to Claude, which opens the PR with label `gpt-drafted`, runs the guards and reviews. **This repo is public**
(`gh api`, 2026-12-18): reports with competitor, credit or ranking data never go into GitHub issues, PRs or `claude/` docs.

| | Claude (cloud + Claude Code) | ChatGPT |
|---|---|---|
| Owns | Manifold AI-answer benchmark, Manifold monitors and what they find (review-reply drafts, wrong AI answers), GSC/GA4 reads, Local Falcon and BrightLocal reads, compliance review of every PR, landing patches, including ChatGPT's edit packs | Content drafts, NeuronWriter, SpyFu, OneUp drafts, edit packs (exact current/new text per file), independent re-checks of Claude's findings |
| Manifold tools | `aeo_*`, `monitoring_*`, `console_*`, `analytics_*`, `maps_*`, `seo_run_technical_crawl`, `seo_get_page` | `seo_get_serp`, `seo_get_keyword_gap`, `seo_get_ranked_keywords`, `seo_get_referring_domains`, `reddit_*` |
| Never | Merge a ChatGPT-drafted PR without Phillip's OK | Claim a PR or issue exists; run the AI benchmark or create monitors |

Rules for both:

1. **Credits.** Pass `max_credits` on every paid Manifold call. Run `dry_run` first when the cost isn't obvious.
   Never buy credits or upgrade a plan; that's Phillip's call. Write each paid call (tool, credits, date, why)
   into the PR body or report, and into `tool_credit_usage` once `supabase/manifold-intel.sql` is applied.
2. **Don't pull the same thing twice.** Read the other agent's last result, the monitor changes and the cache
   (most Manifold data is cached 7 days) before paying for a new pull.
3. **Evidence.** Every factual claim names the tool and the date. An improvement is reported only when the same
   prompts, engines, location and method were measured before and after. The weekly AI-visibility monitor is the benchmark;
   `agents/knowledge/aeo-benchmark.json` keeps the 2026-12-18 paid baseline. Change either only with a note, because a
   changed set breaks the trend.
4. **Off-site first.** The constraint is still off-site authority (see "The actual constraint"). On 2026-12-18
   ChatGPT built its "best pest control" answers from HomeAdvisor, BBB, ThreeBestRated, Angi, Expertise.com,
   Birdeye and Best Pros in Town (`aeo_run_ai_answers`). Listings and reviews there come before new content.
5. **Nobody posts as the business.** Reddit, review replies, outreach emails and directory submissions are
   drafted for Phillip; he or the office sends them.

<!-- BEGIN:vercel-agent-code-review -->
# Code Review guidelines — EnviroCare compliance canon

Vercel Agent Code Review reads this file automatically. Everything below exists
because it has actually shipped to production and cost money to unwind. Treat a
match on any rule here as a **blocking** finding, same severity as a bug.

These are business-correctness rules a linter cannot catch. Bugs, security and
performance still come first — this is additional context, not a replacement.

## 1. The $1,000,000 termite coverage is EnviroCare's, never Sentricon's

This is the single most repeated error in this codebase. On 2026-08-24 a sweep
found **123 occurrences across 55 files**, including page `<title>` tags that
were live in Google results, and one comparison-table row reading
`sentricon: "$1,000,000 (Corteva)"`.

Sentricon® and Corteva make the bait system. **EnviroCare** backs the damage
repair coverage. Flag any diff where the dollar figure sits next to Sentricon or
Corteva without EnviroCare named as the provider in the same sentence.

- ✅ `up to $1,000,000 in termite damage repair coverage provided by EnviroCare, subject to the terms of the agreement`
- ✅ `Sentricon® baiting, $1M EnviroCare coverage`
- ❌ `Sentricon® $1M coverage`
- ❌ `$1,000,000 (Corteva)`
- ❌ any possessive: `Sentricon's guarantee`, `the Sentricon warranty`

Say **damage repair coverage** or **damage coverage**. Never **warranty** or
**guarantee** attached to the figure. Where the figure appears, `subject to the
terms of the agreement` should appear too.

## 2. Banned language — flag on sight

- **Safety claims.** No `safe`, `pet-safe`, `child-safe`, `eco-safe`,
  `non-toxic`, `EPA-approved`. The EPA **registers** pesticides, it does not
  approve them — "EPA-approved" is both banned and factually false.
- **Absolute claims.** No `unlimited` in marketing copy. No promise to
  *eliminate* mosquitoes — only *reduce* or *knock down*.
- **Availability claims.** No `same-day`, `available now`, `there today`,
  `24/7 service`. Routes are scheduled; the company cannot promise arrival.
- **`same technician` every visit.** Use `familiar local team`.
- **Public review counts.** Star ratings are fine. Counts are not — they drift
  and go stale (one page said 247 while another said 228 for the same office).
- **Competitor names.** Never in customer-facing copy.
- **Generation.** EnviroCare is **fourth generation**. Never third.
- **1958 line (Phillip, 2026-12-19): two approved forms.** "The Wedgworth family's Alabama
  pest-control history began in Alexander City in 1958" and "the family has been doing pest
  control in Alabama since 1958" are both fine. Do not rewrite one into the other. Never
  "founded in 1958" or "EnviroCare since 1958" (the company itself began in 1993).

## 3. Retired services and areas — a diff reintroducing these is a regression

- **Tuscaloosa** is not a service area.
- **Crawlspace service** is retired. `/services/crawlspace` 301s to
  `/services/termite-control`. Do not add crawlspace as a sellable service —
  describing a crawlspace as a place termites enter is fine.
- **Bed bug** and **wildlife** are not offered.
- **Carpenter bee** is existing customers only.
- **No mosquito service in Auburn or Opelika** (Phillip, 2026-11-28; reaffirmed 2026-12-19). Pest and termite only there; `/auburn` and the Opelika record (`hidePrograms`) already reflect this. It may be added soon, so **don't chase AI answers that say EnviroCare offers it there**: no correction work, the office handles it on the phone. Don't advertise it on the site either.
- **Liquid termite treatment is existing customers only** (Phillip, 2026-11-23): renewals and retreatments for customers already on a liquid program. New termite customers are offered Sentricon only. Never market liquid treatment to new customers; comparing Sentricon with liquid treatment is fine. If an AI answer says EnviroCare offers liquid barrier treatment, it is half right — correct it to "Sentricon for new customers; liquid service continues for existing liquid customers".

## 4. NAP — phone numbers and addresses

| Market | Phone | Address |
|---|---|---|
| Birmingham / Jefferson / St. Clair | `(205) 991-2882` | 2120 16th Ave S, Ste 302, Birmingham |
| Alabaster / Shelby County (company main line) | `(205) 940-6360` | 2025 Butler Rd, Alabaster |
| Alex City / Lake Martin | `(256) 234-6162` | 1785 Tallapoosa St, Alexander City |
| Huntsville / North AL | `(256) 937-7676` | 7027 Old Madison Pike Ste 108 |

- ☠️ **`(205) 649-5278` is a dead tracking number.** Any diff adding it is a
  blocking error.
- ✅ **`(205) 991-2882` and `2120 16th Ave S, Ste 302` are PUBLISHED again**, per
  the 2026-09-05 ruling recorded at the top of this file. The 2026-08-24
  retirement of that pairing rested on one stated premise — "that office has no
  Google Business Profile" — and the premise expired when the 16th Ave GBP was
  verified live via the Places API on 2026-09-05 (place_id
  `ChIJjXGa0ZsbiYgR1mB0oEKnqUo`, OPERATIONAL, 5.0 from 10 reviews). Jefferson and
  St Clair County pages carry this pairing; Shelby County stays on Butler Rd /
  (205) 940-6360. `data/city-offices.ts` holds the split.
  Do NOT flag a diff that publishes this office — flag one that removes it.
  (This bullet said the opposite until 2026-09-06. Two sections of this one file
  disagreed for a day: the ruling at the top was current, this rule was not.
  A guard that reads only this section would have blocked the correct change.)
- **Four offices means four.** `data/offices.ts` is the source of truth for every
  office name, street address, phone and `tel:` href. `components/pages/ContactUs.tsx`
  and `components/shared/Footer.tsx` render FROM it — flag any diff that
  reintroduces a hard-coded office list to either, and any copy asserting
  "three staffed offices".
- **Ross Bridge (Hoover, ZIP 35226) is Birmingham territory** — ruled by Phillip
  2026-12-16 ("ross bridge can stay at 991"): the page, directory listing and
  mapping all carry 991-2882 / 2120 16th Ave S. Until then `/ross-bridge` showed
  the Alabaster line only because no office was configured.
- **Huntsville address form (Phillip, 2026-12-19):** `7027 Old Madison Pike, Ste 108`, with
  no "NW", the form in `data/offices.ts` and the site schema. Do not add "NW". Bing already
  shows this form; Yelp still shows neither "NW" nor the suite.
- A Birmingham-region page must never show the Huntsville number, or the
  reverse. Seven city pages had this wrong in their **meta descriptions**.

## 5. Pricing — `data/pricing.ts` is the only source of truth

Flag any hardcoded price in a component, page, blog post, chatbot prompt, or
JSON-LD block that contradicts it.

- Pest from **$35/mo** on ACH · **$75 initial service on Pest and on
  Pest + Mosquito**. **Complete is $229** — Phillip ruled on this directly on
  2026-08-24 when a pack tried to collapse it to $75. Read
  `plans.<plan>.startup`, never the bare `initialServiceFee`
- The $75 initial is **50% off a $150 regular price** — it is not a flat price
  that another discount can stack onto
- Mosquito **$45/month** for an average-size yard — eight treatments
  **March–October**, firm price after a free inspection, ACH spreads it evenly
  across the year. Mosquito + Tick is **$65/month**. Ruled 2026-08-26 (Phillip,
  with `service_canon.mosquito`); this REPLACES the old "$45/visit, nine rounds
  March–November" line. Flag any diff that reintroduces a per-visit or
  per-treatment mosquito price, a ninth treatment, or a derived second monthly
  figure such as "$30/month" or "$43.33/month" — $45 and $65 ARE the monthly
  prices now, so a second one contradicts them
- **Tick and flea are quoted, never priced on-page** (`listOnPricingPage: false`)
- **Fire ant treatment carries a one-year warranty** (Phillip, 2026-12-19: a real offer). Do not
  remove it or flag it. "Warranty" stays banned next to the $1M termite figure (section 1).
- **Interior on the bi-monthly pest plan (Phillip, 2026-12-01):** "for bimonthly yes if
  needed or need a respray." Visits are exterior-first; interior treatment is done when
  needed, and re-service between visits is at no extra charge. Correct wording: "interior
  treatment when needed" / "interior service available on request". Do not promise interior
  at every visit. This REPLACES the earlier agent rule "interior is NOT included in pest
  plans", which PR #369 briefly enforced on the site the same day.
- **Termite is never a flat number.** Always "priced at inspection" or
  "subject to inspection"

Evergreen metadata should use the standing price (`$35/mo`), not the promo, so
it does not go stale when a promo ends.

## 6. Schema and metadata count as live copy

JSON-LD, `openGraph`, `twitter`, and meta descriptions are what Google prints.
Every rule above applies to them exactly as it applies to visible text. The
worst violations found in the 2026-08-24 sweep were in `<title>` tags and Offer
schema, not body copy.

## 7. AI imagery

Photorealistic AI depictions of EnviroCare trucks, technicians, or job sites are
banned. Illustrations, diagrams, and infographics are fine.
<!-- END:vercel-agent-code-review -->
