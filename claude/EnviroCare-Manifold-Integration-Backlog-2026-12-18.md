# EnviroCare × Manifold — Integration Plan & Prioritized Backlog
**Date:** 2026-12-18 · **Owner of this doc:** cloud Claude · **Status:** v1, evidence-grounded

Objective: lift organic rankings, local-pack visibility, AI recommendations, and qualified
leads across **Birmingham, Huntsville, Alabaster, and Alexander City / Lake Martin** — adding
Manifold to the existing stack (Ahrefs, SpyFu, NeuronWriter, BrightLocal, Local Falcon, GSC)
without duplicating it, and coordinating with ChatGPT so the two agents never edit the same
thing at once.


> **Update, same day 5:05pm CT (supersedes the lines below where they differ):** the Manifold workspace
> `acc_25dc0146fc994f0da3e7f1cef689c3b6` is on **Pro**; it answered with Free limits until Phillip reconnected it
> (~4:55pm CT). Claude created the 5 free monitors: AI visibility `trk_ae844f450abc4e8cb835060997db4006`, rankings
> `trk_cc1722b8b8eb48c0a6216b6eefaf2867`, reviews `trk_df1cf170202c45f493f2fa7e747e4ea9`, competitor ads
> `trk_0db1f483dabd4ccd925ef34d4e8af35c`, local Reddit `trk_408ad515df514d59bbb56cdfe0f76df2`. The weekly AI-visibility
> monitor replaces the paid monthly AI run as the benchmark. **Bing Webmaster is now connected but lists no sites**:
> envirocarellc.com still has to be added in Bing. AGENTS.md AI-team rules, the benchmark file, Dependabot and the draft
> Supabase tables are in PR #432. ChatGPT's orders: `claude/EnviroCare-GPT-Manifold-Orders-2026-12-18.md` (v2) and
> `claude/EnviroCare-GPT-Work-Order-Manifold-2026-12-18.md`.

---

## 1. What the evidence actually says (read this first)

**A. The site is AI-ready; that is not the problem.**
`aeo_get_site_readiness` (2026-12-18) returns **12/12 green**: robots.txt allows every AI
crawler, no edge/WAF blocking, 1,593 words render without JavaScript, LocalBusiness +
Organization + WebSite schema present, llms.txt served, content 2 days fresh. The "12 AI
readiness checks passed" you were shown is real — but it measures **crawlability, not whether
engines recommend you.** Treat the green as table-stakes already met, not as the goal.
*(This is the guard-that-reports-clean: it's telling the truth about the wrong question.)*

**B. Who AI recommends — and where you're missing.** `aeo_run_ai_answers`, ChatGPT/Gemini/AI-Overview, Alabama, 2026-12-18:
| Prompt | EnviroCare named? | Who ChatGPT named instead |
|---|---|---|
| best pest control Birmingham | ✅ yes | Ninefold, Red Mountain, Dolphin, Waynes |
| best pest control near Lake Martin | ✅ yes (your site cited 3×) | Top Gun, Red Flag, Lewis |
| best pest control Huntsville | ❌ no | SafeSpray, Prime, A Plus, Cothren's, Scout |
| best termite company Birmingham | ❌ no | Red Mountain, Alabama Professional Services, Alabama Termite & Pest |

Mention rate across all 18 answers: EnviroCare **0.39** (ChatGPT 0.50, Gemini 0.50, **Google AI
Overview only 0.17**), avg position 1.3 when named. This is **up from the Dec 14 "zero recommend"
reading** — recent work moved the needle — but Google's AI Overview (the highest-volume surface)
still barely includes you, and **termite + Huntsville are blanks.**

**C. The sources that feed those answers (your real citation targets).** Domains ChatGPT pulled
from for the "best pest control" prompts, 2026-12-18: **HomeAdvisor ×7, BBB ×5, ThreeBestRated ×3,
Angi ×3, Expertise.com ×2, Birdeye ×2, Best Pros in Town.** You get named in Lake Martin because
your own site is strong there; competitors get named in Huntsville/termite because **they're on
these lists with reviews and you aren't.** That is the lever.

**D. On-page: your money pages are buried behind your own blog.** Live GSC, 90 days to 2026-12-15:
- `/services/pest-control` — pos **31.5**, 10,795 impressions, 12 clicks
- `/services/termite-control` — pos **32.1**, 4,040 impressions, 4 clicks
- vs `/blog/is-sentricon-worth-it` pos **6.7** (95 clicks), `/blog/green-caps-in-yard-sentricon` pos **5.3**, `/blog/termite-bond-alabama-explained` pos **8.7**, `/blog/spider-control-alabama` pos **7.8**
**Correction after the repo audit:** the strongest termite posts already link to
/services/termite-control. The bigger problem is **cannibalization**. "birmingham termite control"
(516 impressions) is split across /services/termite-control (pos 31), /birmingham (56), / (57) and
/best-pest-control-birmingham (78), while the dedicated /birmingham-termite-control page doesn't show
for it. Only one page on the site links to it. Its canonical is fine (seo_get_page). Fix = one page
per intent plus links into the city termite pages (GPT Work Order WO-1). Separately, 13 ranking posts
lack any link to their topic's money page (WO-2).

**E. Striking distance (page 2 → page 1), live GSC 2026-12-15:** `/alexander-city` pos **10.97**
(2,837 imp), `/alabaster` pos 16.7 (4,226), `/birmingham` pos 21.7 (12,225), `/pricing` pos 20.5,
`/lake-martin` 19.9, `/leeds` 18.1, `/pelham` 22.7. Biggest buried demand: `/decatur` pos **46.6 on
18,684 impressions**, `/huntsville` pos 26.9 on 9,725 (review-gated — SoLV 0.20%), `/madison` 40.8.

---

## 2. Prioritized backlog

Impact = expected lift · Effort = L/M/H · Tier = GREEN(infra, deploy w/ notice) /
YELLOW(content, Phillip reviews) / RED(pricing·legal·phone·service-area·spend, explicit sign-off).
Owners: **GPT**=ChatGPT (drafts/NeuronWriter/repo PRs/SpyFu/OneUp) · **Claude**=cloud Claude
(research, compliance review, Manifold/GSC analysis, live listing fixes w/ undo) · **CC**=Claude
Code desktop (lands repo patches — cloud can't push) · **Office**=Todd/Emily/Kevin · **PGW**=Phillip.

| # | Item | Impact | Evidence (tool · date) | Effort | Owner | Tier |
|---|------|--------|------------------------|--------|-------|------|
| M1 | Claim + build reviews on the directories AI cites: HomeAdvisor, Angi, ThreeBestRated, Expertise.com, BBB, Birdeye, Best Pros in Town | **High** — this is what gets you named in AI + maps | aeo_run_ai_answers · 2026-12-18 (homeadvisor ×7, bbb ×5, threebestrated ×3, angi ×3, expertise ×2, birdeye ×2) | M | Office/PGW claim + logins; Claude drafts listing copy | off-site |
| M2 | Close the **Huntsville** and **Birmingham-termite** AI gaps specifically (listings + review velocity in those two) | **High** | aeo_run_ai_answers · 2026-12-18 (EnviroCare absent both) | M | Office (reviews) + Claude (listings) | off-site |
| M3 | **(Corrected 2026-12-18 after repo audit.)** The top termite posts already link to /services/termite-control, so this isn't a general link shortage. Two real fixes: (a) **Birmingham cannibalization**: "birmingham termite control" (516 imp) is split across 4 pages and the dedicated `/birmingham-termite-control` is linked from only one page; (b) 13 ranking posts with no link to their topic's money page. See GPT Work Order WO-1 and WO-2. | **High**, fast | live GSC query×page · 2026-12-15; repo audit @ d019d38 | L–M | GPT draft → Claude review → CC deploy | YELLOW |
| M4 | Push page-2 commercial pages to page 1: /alexander-city (10.97), /alabaster (16.7), /birmingham (21.7), /pricing (20.5), /lake-martin, /leeds, /pelham | **High** — nearest conversions | live GSC · 2026-12-15 | M | GPT/Claude content → CC deploy | YELLOW |
| M5 | Reframe the AI KPI from "readiness 12/12" to **mention + citation rate**, tracked monthly with aeo_run_ai_answers across the 4 markets (fills the gap left when BrightLocal AI Visibility broke on the Oct rename) | Med (focus + real measurement) | aeo_get_site_readiness green vs AI-Overview mention 0.17 · 2026-12-18 | L | Claude (monthly) | GREEN |
| M6 | Big buried-demand pages w/ review + paid bridge: /decatur (pos 46.6 / 18.7k imp), /huntsville (reviews-gated), /madison | High, slower | live GSC · 2026-12-15; SoLV Huntsville 0.20% (Local Falcon) | H | GPT content + Office reviews + PGW (Ads) | YELLOW / RED (Ads spend) |
| M7 | **(Corrected; mostly closed.)** Tuscaloosa and /bed-bug-control are already 301'd in next.config.ts. Auburn (routes to Alex City) and Decatur (Huntsville territory) **are** service areas, so my first draft was wrong to flag them. Remaining: none, unless Phillip wants /athens reviewed. | Low | repo next.config.ts @ d019d38; business-brand memory | — | — | — |
| M8 | Digital PR / local authority within ~10 mi of each office: chambers (Shelby, Birmingham, Huntsville–Madison, Lake Martin/Alex City) + the **home-inspector / property-manager / realtor referral network** (WDO-letter pipe) | High (compounds M1) | maps_search_businesses Birmingham partners · 2026-12-18 | M–H | PGW/Office outreach; Claude drafts | off-site |
| M9 | Expand content on **verified, undermarketed strengths only**: WDO/real-estate letters (already pos 3–10), Sentricon (blog wins), Lake Martin seasonal, commercial/data-center IPM (/blog/data-center-* already pos 8–11). No new net on weak/false ground. | Med–High | live GSC · 2026-12-15; service-rulings memory | M | GPT draft → Claude compliance review → CC | YELLOW |
| M10 | Exploit unused Manifold tools (see §4) | Med (capability) | tool catalog review · 2026-12-18 | L | Claude | GREEN |

---

## 3. ChatGPT ↔ Claude coordination (no conflicting website changes)

Locks in the split already in use (envirocare-automation memory), extended for Manifold:

- **GPT owns:** net-new copy, NeuronWriter scoring, SpyFu, OneUp drafts, and **repo pull requests** (GPT is connected to GitHub). GPT works on a **branch**, drafts only — never merges content live.
- **Claude owns:** all **Manifold research + analysis** (AEO, GSC via console_*, maps, keyword gap), compliance gating, Local Falcon / BrightLocal reads, and live GBP/listing fixes **with backup + undo**. Claude **reviews and compliance-gates every PR before merge** and does not push (git proxy 403) — patches go to Claude Code as ZIPs.
- **Claude Code owns:** landing patches to `phillipwedgworth-cell/envirocare-website`, branch + PR, never direct to main.
- **Office / PGW own:** directory account creation + logins (M1), review velocity (M2/M6), RED-tier sign-off (service-area, pricing, phone, spend).
- **Conflict rules:** one PR owner per file; **internal-linking changes (M3) batched into a single PR** to avoid collisions; city/service page edits = GPT drafts → Claude reviews; both agents read the shared Google Sheet (content calendar) as source of truth; **Manifold credit-spend is Claude-only** so the two agents don't both burn credits on the same pull.
- **Division of the Manifold surface so work doesn't overlap:** Claude runs `aeo_*`, `console_*`, `maps_*`, `seo_get_keyword_gap`, `monitoring_*`. GPT keeps SpyFu + NeuronWriter + Ahrefs as today. Neither re-pulls the other's data.

---

## 4. Manifold capabilities not yet exploited (priority 10)

- **`aeo_*` (AI answer testing)** — the one thing nothing else in the stack does; replaces the broken BrightLocal AI Visibility tracking. Run monthly (M5).
- **`monitoring_*`** — standing watch on brand mentions / AI answers over time.
- **`reddit_*` + voice-of-customer** — AI answers cite Reddit/listicles (thepestkillers appeared 3×); find and answer the threads that feed them.
- **`seo_get_keyword_gap`** — EnviroCare vs Cook's / Waynes, in one call.
- **`leads_*`** — contact data for the referral-partner outreach (M8).
- **`console_*` + `analytics_*`** — your own GSC/GA4, **free**, and proven reachable today (used for all live-position evidence above). Underused vs the stale May CSV exports in the project.

---

## 5. What was NOT checked (and why)

- **Huntsville & Lake Martin referral partners** — only Birmingham/Shelby inspectors + PMs were pulled (maps_search_businesses 2026-12-18). Huntsville-Madison and Alex City pulls still outstanding (cheap, ~16 credits).
- **Query-level striking distance was read from live GSC by *page*, not every query** — the 294-keyword striking-distance set came from the **May 2026** CSV export (stale; site has since migrated to short city URLs). A live `console_get_search_analytics` by-query sweep is the clean next step (free).
- **Gemini & Google-AI-Overview brand/source detail** — `named_brands` + `search_results` are captured for **ChatGPT only**; Gemini/AI-Overview mention rates are known but not which brands/sources. Reading those answers is a follow-up.
- **Separate `aeo_get_cited_sources` index** — skipped to save ~78 credits; the live per-prompt `search_results` already gave the citation targets.
- **No competitor backlink re-pull** — the Ahrefs/SpyFu CSVs already in the project cover it; not duplicated per the brief.
- **Keyword difficulty figures in the brief** (Huntsville pest KD 5, etc.) were **not independently re-verified** — taken as given from the Dec 18 Manifold findings you supplied.
- **No website changes were made** — this is analysis only. Every M-item routes through the tiered review + PR process above.

## 6. Data-quality flags (per "suspect the guard")

- Project GSC CSVs (`Queries.csv`/`Pages.csv`) are dated **2026-05-20** — 7 months stale; superseded here by live GSC. Recommend removing/relabeling them so agents don't train on them.
- Manifold "645 ranking keywords" vs Ahrefs "83 keywords" (Oct 17) — different providers/methods; don't treat either as ground truth without GSC confirmation (the standing rule: confirm ranking pages in GSC, not a third-party index).
- Dec 18 AEO mention rate 0.39 vs Dec 14 "zero recommend" are **not strictly comparable** (different prompt sets + detection method). Lock to one monthly method (M5) before claiming a trend.

## 7. Evidence / change log (append as work ships)
| Date | Action | Tool/PR | Before → after | Owner |
|---|---|---|---|---|
| 2026-12-18 | Baseline: AEO visibility, site readiness, live GSC pages, Birmingham partners | aeo_run_ai_answers / aeo_get_site_readiness / console_get_search_analytics / maps_search_businesses | — | Claude |

*Manifold credits used establishing this baseline: ~53 (AEO run 36, maps 17). Readiness + GSC pulls were free.*
