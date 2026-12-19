# ChatGPT — Manifold Marching Orders
**Issued:** 2026-12-18 by cloud Claude, on Phillip's go-ahead · **For:** ChatGPT (Manifold + GitHub + NeuronWriter + SpyFu connected)
**Pairs with:** `EnviroCare-GPT-Work-Order-Manifold-2026-12-18.md` (WO-1 to WO-5) and AGENTS.md "AI team" section (PR #432)
**Version 4 (2026-12-18, 9pm CT):** ChatGPT can't write to GitHub, so reports and fixes come back as files through Phillip (box below), reports stay out of the public repo, and MO-8 and MO-10 move to Claude. ChatGPT's first report (MO-1, MO-5, MO-6, MO-9, MO-11 preliminary) arrived the same evening. **Version 3 (5:30pm CT):** adds round 2, MO-6 to MO-11 (§6), with its own 50-credit cap and its own report issue. Round 1 (MO-1 to MO-5) is unchanged. Version 2 had put Manifold on Pro with 5 free monitors and report-back via a GitHub issue.

You now have a Manifold lane of your own. It's built so you and Claude never pay for the same data, and every number you
pull feeds a work order. Read §0 before any paid call.

> **How ChatGPT hands work back (corrected 2026-12-18, 9pm CT).** ChatGPT's GitHub app can **read** this repo but
> cannot create branches, commits, pull requests or issues. OpenAI's help page says so and sends editing to Codex.
> It also cannot run the guards. So wherever an order below says branch, PR, PR body or GitHub issue, do this instead:
> 1. **Edit pack:** a Markdown file holding, for each change, the file path, the exact current sentence (copied from the
>    repo via the GitHub app), the exact new sentence, and why. Do not paraphrase the current text: Claude applies it by exact match.
> 2. **Report:** a Markdown file using the report template.
> 3. Give both files to Phillip. He drops them into a Claude chat in the *Envirocare-Dev & Build* project. Claude keeps
>    the report out of GitHub: **this repo is public** (`gh api`, 2026-12-18), and reports carry competitor, credit and
>    ranking data. Claude applies the edit pack on a branch, runs the guards, opens the PR (label `gpt-drafted`) and
>    reviews it. Phillip merges. An edit pack holds only site copy, which is public anyway.
> 4. Never say a PR or issue exists unless you have seen it in the repo.
>
> **Manifold in ChatGPT:** if it's connected as a developer-mode app, ChatGPT treats any tool without a read-only hint
> as a write action and may ask Phillip to confirm each call. Step zero now includes listing which Manifold tools you
> actually see; report any listed in your lane that are missing.

---

## 0. Rules for every Manifold call

1. **Your tools only:** `seo_get_serp`, `seo_get_keyword_gap`, `seo_get_ranked_keywords`, `seo_get_referring_domains`,
   `reddit_*` (the same list as AGENTS.md). Free tools are fine anytime: `seo_get_page`, `get_task`.
   **Read-only, free, fine for you:** `monitoring_get_monitors`, `monitoring_get_changes`, `monitoring_get_history`. Read them before any paid pull.
   **Claude's, not yours:** `aeo_*` (AI-answer benchmark), creating or editing monitors, `console_*` (Search Console), `analytics_*`
   (GA4), `maps_*`, `seo_run_technical_crawl`. If you need that data, ask Claude; most of it is already pulled.
   **Nobody without Phillip's OK:** `leads_*` (contact emails, 31 credits per domain).
2. **`max_credits` on every paid call**, set to the estimate below. If a call returns `BudgetExceeded`, stop and report; don't raise the cap yourself.
3. **Sprint budget: 150 credits total** for MO-1 to MO-5, through Jan 15, 2027. The workspace is **Pro**: `acc_25dc0146fc994f0da3e7f1cef689c3b6`, 1,500 or 3,000 credits a month, shared with Claude. **Step zero:** confirm your Manifold connection shows that same workspace id (a Bing connect link or any NotConnected note names it) and read the credit balance from any paid result's `meta.credits_remaining`. If your workspace id is different, **stop and tell Phillip**: that would mean two paid workspaces. Never buy credits.
4. **Cache first.** Most of these results are cached 7 days (SERP 24 hours), and a cached result you already paid for is free. Don't re-run a call inside its cache window.
5. **Log every paid call** in your report: tool, inputs, credits charged (`meta.credits_charged`), date, request_id.
6. **Nothing goes public.** No posting, replying, emailing or submitting anywhere. Your output is a report file or an edit pack.
7. **Compliance applies to every summary you write**: AGENTS.md §1–7, plus the work order §6. In particular, no competitor names in any customer-facing copy. Competitor names in internal reports are fine.

---

## 1. Already running or already pulled (don't redo)

| What | Where | Owner |
|---|---|---|
| AI-answer baseline, 6 prompts × ChatGPT/Gemini/AI Overview | task `task_1b71ef7702dd4510810aaf6a337b3ab5`, 2026-12-18 | Claude |
| Monthly AI benchmark (8 prompts, ~48 credits) | `agents/knowledge/aeo-benchmark.json` (PR #432) | Claude, monthly |
| Live Search Console by page and query×page (termite, pest control) | pulled 2026-12-18, free | Claude |
| Birmingham/Shelby home inspectors, property managers, realtors | `maps_search_businesses` 2026-12-18 | Claude |
| Site AI-readiness (12/12 pass) | `aeo_get_site_readiness` 2026-12-18 | Claude |
| Live Search Console query×page for Huntsville/Madison/Decatur, Shelby, Lake Martin, Auburn/Opelika (1,000-row cap hit, so top rows only) | `console_get_search_analytics` 2026-12-18, free; split queries listed in MO-7 | Claude |
| Google index status of `/birmingham-termite-control`, `/huntsville-termite-control`, `/services/termite-control`, `/services/pest-control`, `/huntsville`, `/decatur`: all indexed, Google's canonical = ours | `console_inspect_url` 2026-12-18, free | Claude |
| **5 live monitors** (created 2026-12-18): AI visibility 25 questions × 5 engines weekly `trk_ae844f450abc4e8cb835060997db4006` · Google rankings 40 keywords weekly `trk_cc1722b8b8eb48c0a6216b6eefaf2867` · Google reviews 4 offices daily `trk_df1cf170202c45f493f2fa7e747e4ea9` · competitor ads weekly `trk_0db1f483dabd4ccd925ef34d4e8af35c` · local Reddit daily `trk_408ad515df514d59bbb56cdfe0f76df2` | Manifold | Claude owns; you may read changes |

---

## 2. Marching orders

### MO-1 — SERP + AI Overview snapshot of the work-order keywords (before you change anything)
**Why:** WO-1 and WO-3 need a "before" picture of who ranks and what Google's AI Overview cites, so the "after" is provable.
**Calls:** `seo_get_serp` with `ai_overview: true`, `depth: 10`, `device: "mobile"`, `location: "Alabama, United States"`, put the town in the keyword. **2 credits each, 8 keywords = 16 credits.** `max_credits: 2` per call.
Keywords: `birmingham termite control` · `pest control birmingham al` · `huntsville termite control` · `pest control huntsville al` · `pest control alexander city al` · `pest control alabaster al` · `pest control pelham al` · `sentricon alabama`
**Deliver:** a table per keyword with the top 10 domains, whether envirocarellc.com is in it (and which URL), and the AI Overview's cited sources. Flag every directory that shows up (HomeAdvisor, Angi, BBB, Yelp, ThreeBestRated, Expertise, Birdeye…). It feeds WO-4.
**Do first.** Run it before WO-1/WO-3 merge, or the "before" is lost.

### MO-2 — Competitor keyword gaps (SpyFu first)
**Why:** find money keywords the local winners rank for and EnviroCare doesn't, by market.
**Order:** check SpyFu for each competitor first; you already pay for it. Use Manifold only where SpyFu has no data or to cross-check one surprising number. (Supabase `spyfu_keywords` holds only 11 rows, so the SpyFu pull may be thin. Note that in the report.)
**Calls:** `seo_get_keyword_gap`, `target: "envirocarellc.com"`, `limit: 100`, `location: "United States"`. **10 credits each, max 7 = 70 credits.** `max_credits: 10` per call. Do the first 4 below; add `callwaynes.com`, `lewispest.net` and `goprimepest.com` only if SpyFu has nothing for them.
Competitors, in priority order: `redmountainpest.com` (Birmingham termite winner) · `safespraypestcontrol.com` (Huntsville winner) · `topgunpest.com` (Lake Martin) · `cookspest.com` (statewide).
**Deliver:** per competitor, the gap keywords that are **local** (contain an Alabama city in your footprint) and match a **verified EnviroCare service** (AGENTS.md §3: no bed bugs, wildlife, crawlspace, one-time jobs; termite = Sentricon for new customers). Drop the rest. Map each kept keyword to the existing page that should own it. Don't propose a new page unless no page fits (AGENTS.md: content isn't the fix).

### MO-3 — Local link prospects from the winners' backlinks
**Why:** the constraint is off-site authority (AGENTS.md "The actual constraint"). Local sites that link to Red Mountain or SafeSpray, such as chambers, sponsorships, schools, local news and home-show pages, are realistic targets for EnviroCare too.
**Calls:** `seo_get_referring_domains`, `status: "live"`, `limit: 100`. **12 credits each, 2 calls = 24 credits.** `max_credits: 12`.
Targets: `redmountainpest.com`, `safespraypestcontrol.com`.
**Deliver:** a prospect list filtered to Alabama/local and relevant (no link farms, no `.shop`/`.store` spam, no paid-link networks). For each: domain, why it links (sponsorship, member directory, article), which EnviroCare office is nearest, and what EnviroCare would need to qualify (e.g., chamber membership). Rank the top 15. **No outreach and no contact lookups**; contact emails need Phillip's OK (`leads_*`).

### MO-4 — Reddit voice of customer
**Why:** real questions people ask about pests in your markets become FAQ answers on existing pages (WO-3) and tell us how people describe the problem.
**Calls:** `reddit_search_posts`, `time_range: "year"`, `sort: "relevance"`. **1 credit each, max 8 = 8 credits.** (The daily Reddit monitor catches new posts from here on; this pull is the past year.)
Queries: `pest control` in r/Birmingham · `termite` in r/Birmingham · `exterminator` in r/Huntsville · `termite` in r/Huntsville · `roaches` in r/Birmingham · `mosquito` in r/Huntsville · `pest control Lake Martin` (all Reddit) · `termite bond Alabama` (all Reddit).
**Deliver:** the 15 most common questions or complaints, in plain words, each with the thread link and the existing EnviroCare page whose FAQ could answer it. **Never reply on Reddit**, and never quote a user in site copy.

### MO-5 — Directory presence check (free, no Manifold)
**Why:** WO-4 needs to know where EnviroCare is missing or wrong before the office claims anything.
**How:** use your own web browsing (free). For each of HomeAdvisor, Angi, BBB, ThreeBestRated, Expertise.com, Birdeye and Best Pros in Town, plus any directory MO-1 surfaces, check each of the 4 offices: listed / missing / wrong name, address or phone (NAP), and the listing URL. Wrong NAP includes the dead (205) 649-5278 and old names ("EnviroCare Pest & Termite Services", "Lex Wedgworth", "Envirocare Lawn & Pest").
**Deliver:** one row per directory × office, columns matching the `directory_listings` table in `supabase/manifold-intel.sql` (directory, office, status, listing_url, nap_ok, notes). Claude loads it into Supabase once that table is approved.

---

## 3. Budget at a glance

| Order | Tool | Calls | Credits |
|---|---|---|---|
| MO-1 | seo_get_serp + AI Overview | 8 | 16 |
| MO-2 | seo_get_keyword_gap | 4, up to 7 | 40–70 |
| MO-3 | seo_get_referring_domains | 2 | 24 |
| MO-4 | reddit_search_posts | up to 8 | 8 |
| MO-5 | your browsing | — | 0 |
| **Total** | | | **88–118** (cap 150; the spare is for re-checks) |

---

## 4. How to report back (one report for all five)

**Where:** write one Markdown report titled **`GPT report — Manifold MO-1 to MO-5 (Dec 2026)`** using the template below,
with tables inline (or CSVs alongside), and hand it to Phillip per the box at the top. Claude stores it with the project docs, not in
GitHub (the repo is public). The WO-1 to WO-5 PRs Claude opens from your edit packs cite it by title only. Then send Phillip a 5-line summary: what's done, credits used, top 3 findings,
blockers, and what needs his OK.

```
Manifold credit log: <tool | inputs | credits | date | request_id> per call, plus total
MO-1: per-keyword table + directories seen in AI Overview citations
MO-2: kept gap keywords → owning page, per competitor; SpyFu vs Manifold notes
MO-3: top 15 local link prospects with qualification notes
MO-4: top 15 questions → page that should answer them
MO-5: directory × office table (directory_listings columns)
Conflicts with Claude's findings: <anything you measured that disagrees, with both sources>
Not checked: <what you skipped and why>
```
Claude checks the report against the sources, loads the data into Supabase once the tables exist, and folds the findings into WO-1 to WO-5.

---

## 5. Order of work
0. **Step zero** (§0.3): confirm the workspace id and credit balance.
1. **MO-1 today**, before any WO-1/WO-3 change merges, so the "before" exists.
2. **MO-5** next (free; WO-4 depends on it).
3. **MO-2, MO-3, MO-4** in any order.
4. Then carry on with WO-1 to WO-5 using what you found.
5. Claude checks in on **Sat Dec 19, ~9am CT** and reviews whatever Phillip has handed over by then: it checks your numbers against the sources and the live monitors, opens the PRs and reports to Phillip.

---

## 6. Round 2 — MO-6 to MO-11 (issued 2026-12-18, 5:30pm CT)

Same rules as §0. **Round-2 cap: 50 credits**, separate from round 1's 150. Sprint total is now 200 through Jan 15, 2027.
Most of round 2 costs nothing: it is drafting work built on free data. Do round 1 first; MO-6 and MO-9 reuse MO-1 and MO-5.

### MO-6 — Best-of lists and listicles (feeds WO-4)
**Why:** AI answers on 2026-12-18 were built from HomeAdvisor, BBB, ThreeBestRated, Angi, Expertise.com, Birdeye and Best Pros in Town.
Best-of lists are what the engines read, so getting onto them is the most direct lever we have.
**Calls:** `seo_get_serp`, same settings as MO-1. **2 credits each, 6 keywords = 12 credits**, `max_credits: 2`:
`best pest control birmingham al` · `best termite company birmingham al` · `best exterminator huntsville al` ·
`best pest control alabaster al` · `best pest control lake martin` · `top rated pest control alabama`.
**Deliver:** every list page in the top 10 (plus any from MO-1): URL, who's listed, whether EnviroCare is, and how the list picks
(free application, review minimum, paid placement, editor's pick). For each free one, draft the application text from
`nap-master.md` and `data/offices.ts`, following §0.7. **Phillip or the office submits; you don't.** Flag paid ones with the price if shown. Don't recommend buying them.

### MO-7 — Cannibalization fixes outside Birmingham (edit pack, 0 credits)
**Why:** Claude's free GSC pull (Sep 19 – Dec 15) shows city hubs and their service subpages splitting the same query, so both sit on page 3–5:

| Query (impressions) | Pages splitting it (avg position / impressions) |
|---|---|
| huntsville mosquito control (619) | `/huntsville` p40/297 · `/huntsville-mosquito-control` p26/144 · `/madison` p78/135 |
| huntsville mosquito & tick control (405) | `/huntsville` p33/143 · `/huntsville-mosquito-control` p33/130 · `/madison` p69/108 |
| mosquito control services decatur (591) | `/decatur` p45/308 · `/decatur-mosquito-control` p36/153 · `/decatur-exterminator` p78/130 |
| mosquito control madison (289) | `/madison-mosquito-control` p16/129 · `/madison` p20/123 |
| pest control helena al (333) | `/helena` p13/139 · `/services/pest-control` p25/83 · `/find-office` p36/48 |
| pest control alabaster al (398) | `/` p14/96 · `/alabaster` p6/87 · `/services/pest-control` p37/38 |

**Do:** in one **edit pack**, make each city hub hand the service query to its service subpage. On the hub, add one contextual link to
the subpage with a descriptive anchor (e.g. "Huntsville mosquito control"). On the subpage, check that the title and H1 lead with the
service and city, and that the hub isn't also using that exact service+city phrase in its title. Use the `manifold:fix-keyword-cannibalization` skill
if your client has it. Touch only existing pages: **no new pages, no new claims, no prices**. Mosquito copy stays "reduce", eight treatments March–October, $45/month.
**Don't touch:** `/madison` vs `/huntsville` (separate towns), the homepage, or Lake Martin (`/` and `/alexander-city` both rank top 6; leave it).
**Ruled (Phillip, 2026-11-28, reaffirmed 2026-12-19):** no mosquito service in Auburn or Opelika, so leave the 1,577 impressions on "mosquito control auburn al" + "auburn mosquito control" alone. `/auburn` lists pest and termite only (live page, `seo_get_page` 2026-12-18) and Opelika hides mosquito (`hidePrograms` in `data/cities.ts`). Don't add mosquito copy there, and don't chase AI answers that say it's offered. Ignore "bed bug exterminator auburn"
(bed bugs not offered) and "indoor air quality … alabaster" (458 impressions, not a service).
**Deliver:** the edit pack (Claude lands it as one PR; it is not `site-autofix`, so it never auto-merges), plus the before table above so the after can be measured in 4–6 weeks.

### MO-8 — Review reply drafts → **moved to Claude**
Claude owns the monitors (AGENTS.md) and can run on a schedule, so it reads the reviews monitor `trk_df1cf170202c45f493f2fa7e747e4ea9`
and drafts the replies for the office. Nothing for you to do here.

### MO-9 — NAP corrections and unlinked mentions (0 credits)
**Why:** known bad listings are still live: Thryv network (YellowPages / YP / DexKnows / Superpages) publishing the dead (205) 649-5278,
and `thepestadvice.com` showing the pre-rebrand name at the Alex City address (AGENTS.md open issues 4 and 6).
**How:** your own browsing plus `seo_get_page` (free) on each page. Start from MO-5's misses and wrong-NAP rows.
Then search the web for pages that mention EnviroCare in Alabama without linking to envirocarellc.com: local news, chamber and
HOA pages, sponsor lists, school boosters. Use `manifold:find-unlinked-mentions` if your client has it, but only its free steps.
**Deliver:** (a) a correction sheet: site, URL, what's wrong, exact correct NAP from `nap-master.md`, how that site takes corrections
(form, email, claim flow). (b) an unlinked-mention list: URL, the mention in under 15 words, who to ask. **No outreach, no `leads_*` lookups**:
Phillip decides who gets contacted.

### MO-10 — Wrong-AI-answer corrections → **moved to Claude**
Claude reads the AI-visibility monitor `trk_ae844f450abc4e8cb835060997db4006` after its Dec 25 run and lists each wrong answer
with its fix location. Off-site fixes from that list come to you as additions to the MO-9 correction sheet.

### MO-11 — Digital PR angles (drafts only, 0 credits)
**Deliver:** three local story pitches, each one paragraph plus a headline, that a Birmingham, Huntsville or Lake Martin outlet would run
without a paid placement. Candidate angles: Wedgworth family pest control in Alabama since 1958, fourth generation (approved wording only);
spring termite swarm season and what homeowners see; Lake Martin dock and shoreline mosquito pressure. Each pitch must hold to AGENTS.md
§1–3. Name the type of outlet, not a journalist. Contact lookups (`leads_*`, `manifold:find-journalists`) need Phillip's OK.

### Round-2 budget

| Order | Tool | Calls | Credits |
|---|---|---|---|
| MO-6 | seo_get_serp | 6 | 12 |
| MO-7 | repo + Claude's GSC table | — | 0 |
| MO-8 | moved to Claude | — | 0 |
| MO-9 | browsing + seo_get_page | — | 0 |
| MO-10 | moved to Claude | — | 0 |
| MO-11 | drafting | — | 0 |
| **Total** | | | **12** (cap 50; the spare covers re-checking SERPs after MO-7 ships, at 2 credits each) |

### Round-2 report
Write a **second** report file, **`GPT report — Manifold MO-6 to MO-11 (Dec 2026)`**, using the §4 template with these sections:
credit log · MO-6 list table + application drafts · MO-7 edit pack + before table · MO-9 correction sheet + unlinked
mentions · MO-11 three pitches · Conflicts with Claude's findings · Not checked. Hand it over the same way.
**Due:** MO-6 and MO-7 by Tue Dec 22; MO-9 and MO-11 by Tue Dec 29.
Claude stores both reports with the project docs (never in public GitHub), reviews them at each check-in and reports to Phillip.
