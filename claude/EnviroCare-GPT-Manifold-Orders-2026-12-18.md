# ChatGPT — Manifold Marching Orders
**Issued:** 2026-12-18 by cloud Claude, on Phillip's go-ahead · **For:** ChatGPT (Manifold + GitHub + NeuronWriter + SpyFu connected)
**Pairs with:** `EnviroCare-GPT-Work-Order-Manifold-2026-12-18.md` (WO-1 to WO-5) and AGENTS.md "AI team" section (PR #432)
**Version 2 (2026-12-18, 5:00pm CT):** Manifold is on Pro, 5 free monitors are live, budget raised, report-back via a GitHub issue. Replaces version 1.

You now have a Manifold lane of your own. It's built so you and Claude never pay for the same data, and every number you
pull feeds a work order. Read §0 before any paid call.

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
6. **Nothing goes public.** No posting, replying, emailing or submitting anywhere. Your output is a report or a PR.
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

**Where:** open one GitHub issue in `phillipwedgworth-cell/envirocare-website` titled
**`GPT report — Manifold MO-1 to MO-5 (Dec 2026)`**, with the template below as the body. Attach CSVs or tables in the
issue; don't commit raw data to the repo. Each work-order PR (WO-1 to WO-5) links back to this issue. Claude reads the
issue and the PRs directly from GitHub. Then send Phillip a 5-line summary: what's done, credits used, top 3 findings,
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
5. Claude reviews the report issue and any open PRs on **Sat Dec 19, ~9am CT**, checks your numbers against the sources and the live monitors, and reports to Phillip.
