# ChatGPT Work Order — EnviroCare SEO / AI-Visibility Sprint
**Issued:** 2026-12-18 by cloud Claude · **For:** ChatGPT (GitHub read-only + NeuronWriter + SpyFu connected)
**Repo:** `phillipwedgworth-cell/envirocare-website` · main at `d019d38` (2026-12-17) when this was written
**Companion doc:** `EnviroCare-Manifold-Integration-Backlog-2026-12-18.md`

You own drafting in this sprint. Claude owns research, Manifold spend, landing your edit packs as PRs, and the
compliance review that every PR passes before merge. Read sections 0–2 before you draft anything.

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

## 0. Rules of engagement (non-negotiable)

1. **Edit pack only** (see the box above). One edit pack per work order; the branch names below are for Claude when it opens the PR.
2. **Read fresh first.** Read the current `main` through the GitHub app before drafting; this site has had 400+ PRs, and anything below may already be partly done. If it's done, say so in the edit pack and skip it.
3. **Manifold: only your lane.** Use only the Manifold tools and credit caps in `EnviroCare-GPT-Manifold-Orders-2026-12-18.md` (also written into AGENTS.md, PR #432). The AI-answer benchmark and monitors are Claude's.
4. **Do not touch RED-tier files or facts:** `data/pricing.ts`, phone numbers, office addresses, `data/city-offices.ts`, `data/service-areas.ts`, `data/zip-to-office.ts`, redirects that remove a service area, or anything about spend. Pricing is changed only by Phillip and his staff.
5. **No new claims.** Every factual statement in new copy must trace to the live site, the compliance file (`data/compliance.ts`), or a ruling in §6. If you can't source it, leave it out.
6. **No artificial freshness.** Do not bump `updatedAt`, `route-lastmod.json` or "Updated" dates unless the page content materially changed.
7. **Guards are Claude's.** You can't run them; Claude runs `node scripts/run-guards.mjs` when it lands the edit pack. Check your own text against AGENTS.md §1–7 before handing it over.
8. **One owner per file.** If two work orders need the same file, finish and hand off one PR before starting the next. Internal-link edits (WO-2) go in **one** PR.

---

## 1. What the data says (why this sprint exists)

All evidence below was pulled 2026-12-18 by Claude. Tool named for each.

**AI recommendations** (Manifold `aeo_run_ai_answers`, ChatGPT/Gemini/Google AI Overview, Alabama):
- EnviroCare **is named** for "best pest control Birmingham" and "best pest control near Lake Martin".
- EnviroCare **is not named** for "best pest control Huntsville" (ChatGPT named SafeSpray, Prime, A Plus, Cothren's, Scout) or "best termite company Birmingham" (Red Mountain, Alabama Professional Services, Alabama Termite & Pest).
- Mention rate across 18 answers: 0.39 overall, **Google AI Overview only 0.17**.
- ChatGPT built those answers from **HomeAdvisor, BBB, ThreeBestRated, Angi, Expertise.com, Birdeye, Best Pros in Town**. These are third-party sites, so off-site presence and reviews are the main lever. The site itself passes all 12 AI-readiness checks (`aeo_get_site_readiness`), so don't spend effort on robots, llms.txt or schema "for AI".

**Rankings** (live Google Search Console via Manifold `console_get_search_analytics`, 2026-09-19 → 2026-12-15):
- `/services/pest-control` avg position 31.5 (10,795 impressions); `/services/termite-control` 32.1 (4,040).
- Termite blog posts rank page 1: `/blog/is-sentricon-worth-it` 6.7, `/blog/green-caps-in-yard-sentricon` 5.3, `/blog/termite-bond-alabama-explained` 8.7.
- **Cannibalization:** "birmingham termite control" (516 impressions) is split across `/services/termite-control` (pos 31), `/birmingham` (56), `/` (57) and `/best-pest-control-birmingham` (78). The dedicated `/birmingham-termite-control` page does not appear for it.
- "birmingham home pest control services" (355 imp) is split across `/birmingham` (38), `/best-pest-control-birmingham` (62), `/services/pest-control` (41).

**Repo audit** (Claude, `d019d38`):
- **Only one page links to `/birmingham-termite-control`** (`/birmingham`). `/services/termite-control` and `/best-pest-control-birmingham` don't link to it. Its live canonical is correct (Manifold `seo_get_page`), so the problem is links and intent, not a tag.
- 13 ranking blog posts have **no link** to the money page that matches their topic (list in WO-2).
- Already handled, don't redo: Tuscaloosa and `/bed-bug-control` are 301'd in `next.config.ts`. Bed-bug FAQ answers ("No, EnviroCare does not offer bed bug treatment") are correct; leave them.

**Keyword data Phillip supplied (Manifold, 2026-12-18):** Huntsville pest control ~1,000/mo, KD 5 · Birmingham pest control 880, KD 13 · **Huntsville termite control 140, KD 1** · **Alexander City pest control 110, KD 0** · Birmingham termite control 50, KD 15. Low-KD terms are winnable with on-page work. Huntsville organic results are also held back by low review volume (Local Falcon share of local voice 0.20%), so content alone won't fix Huntsville.

---

## 2. Work orders

### WO-1 — Birmingham cannibalization: one page per intent
**Branch:** `seo/birmingham-intent-split-2026-12` · **Tier:** YELLOW · **Effort:** M · **Impact:** High

Target ownership (one query family → one page):
| Query family | Owner page | Must not compete |
|---|---|---|
| birmingham termite control / termite company birmingham | `/birmingham-termite-control` | `/services/termite-control`, `/birmingham`, `/best-pest-control-birmingham` |
| pest control birmingham / exterminator / near me | `/birmingham` | `/best-pest-control-birmingham`, `/services/pest-control` |
| how to choose / best pest control birmingham (research intent) | `/best-pest-control-birmingham` | `/birmingham` |
| termite control alabama / Sentricon (statewide) | `/services/termite-control` | city termite pages |

Steps:
1. `/services/termite-control`: add an "Termite control by office" block linking `/birmingham-termite-control`, `/huntsville-termite-control`, `/madison-termite-control`, `/decatur-termite-control` (confirm each route exists). Anchor text = the city + "termite control". Keep the title statewide (it already is: "Termite Control in Alabama & Sentricon®").
2. `/birmingham`: keep the existing link to `/birmingham-termite-control`; make it a prominent in-body link in the termite section, not only a footer/nav link. Trim any section that tries to rank `/birmingham` itself for "termite control"; summarize and link out instead.
3. `/best-pest-control-birmingham`: it's titled "How to Choose a Pest Control Company in Birmingham, AL". Keep that research intent. Remove or shorten passages that duplicate `/birmingham`'s service pitch; link to `/birmingham` for service and `/birmingham-termite-control` for termite. **Do not delete or redirect it.** If you think it should be consolidated into `/birmingham`, write that up as a recommendation in the PR body for Phillip.
4. `/birmingham-termite-control`: check title/H1/first 100 words target "termite control Birmingham". Add links back to `/services/sentricon` and `/services/wdo-letters`. One image is missing alt text (`seo_get_page`): add descriptive alt.
5. Repeat steps 1 and 4 for **Huntsville** (`/huntsville-termite-control`; KD 1 term) in the same PR.

Acceptance: PR shows before/after internal-link counts for each city termite page; NeuronWriter score (by rendered HTML, not URL import) before/after for `/birmingham-termite-control` and `/huntsville-termite-control`, target band 70–80; guards green.

### WO-2 — Internal links from ranking blog posts to money pages
**Branch:** `seo/blog-to-service-links-2026-12` · **Tier:** YELLOW · **Effort:** L · **Impact:** Med–High
File: `data/blog-posts.ts` (all posts live here). Add **1–2 contextual in-body links** per post, in a sentence that already discusses the topic. No link stuffing, no new paragraphs written just to hold a link.

| Post (live GSC pos / 90-day impressions) | Currently links to | Add link to |
|---|---|---|
| `spider-control-alabama` (7.8 / 6,977) | /quote only | `/services/pest-control` |
| `bug-bombs-foggers-do-they-work` (13.5 / 3,866) | /pricing | `/services/pest-control` |
| `pest-control-cost-alabama` (18.3 / 4,010) | /quote only | `/pricing`, `/services/pest-control` (prices must match live /pricing) |
| `emergency-pest-control-alabama` (7.8 / 2,058, 0 clicks) | one blog link | `/services/pest-control`, `/find-office` (**see compliance note**) |
| `how-long-does-sentricon-take-to-work` (7.4) | /quote | `/services/sentricon`, `/services/termite-control` |
| `termite-questions-alabama-homeowners` (12.6) | city hubs | `/services/termite-control`, `/birmingham-termite-control`, `/huntsville-termite-control` |
| `how-to-identify-termites-alabama` (9.2) | city hubs | `/services/termite-control` |
| `termite-bond-alabama-explained` (8.7) | `/birmingham`, `/huntsville` | change the termite-context city links to `/birmingham-termite-control` and `/huntsville-termite-control` |
| `sentricon-vs-liquid-termite-treatment` (27.9) | termite-control | `/services/sentricon` (**see compliance note**) |
| `real-estate-wdo-letter-explained` | /quote only | `/services/wdo-letters`, `/wdo-inspection-letters-alabama`, `/realtor` |
| `tick-control-alabama` (10.9) | /quote only | `/services/tick-control` |
| `pest-control-cost-huntsville` (5.4) | /quote only | `/huntsville`, `/pricing` |
| `huntsville-pest-control-guide` (7.9) | /huntsville | `/services/pest-control` |
| `data-center-rodent-entry-points` (8.6) | /data-center-pest-control | `/services/commercial` |

Compliance notes for WO-2:
- `emergency-pest-control-alabama`: while you're in it, check the existing text for any same-day, availability or callback-time promise and flag it (don't silently rewrite; list it in the PR).
- `sentricon-vs-liquid-termite-treatment`: **new termite customers are offered Sentricon only; liquid is for existing customers' renewals/retreatments.** If the post reads as if liquid is offered to new customers, flag it in the PR for Claude.

Acceptance: a table in the PR body listing each post, the exact sentence edited, and the link added; no post gets more than 2 new links; guards green.

### WO-3 — Page-2 → page-1 commercial pages
**Branch:** `seo/page2-push-2026-12` · **Tier:** YELLOW · **Effort:** M · **Impact:** High
Pages, live GSC weighted position on pest-control queries: `/alexander-city` (6.6; KD-0 market) · `/alabaster` (9.3) · `/helena` (12.8) · `/bessemer` (17.0) · `/pricing` (19.3) · `/lake-martin` (19.9) · `/leeds` (18.1).

For each page:
1. Score in NeuronWriter by rendered HTML (`evaluate-content`, no revision burn). Record the before score.
2. Add genuinely local, verifiable content only: office that serves it (from `data/city-offices.ts`, don't edit that file), the pests that page already discusses, real service details from §6. No invented local stats, no customer counts, no review counts.
3. Make sure the city-specific FAQPage JSON-LD exists (deep-page rule) and matches visible FAQ text.
4. Add 1 link in from a relevant ranking blog post (coordinate with WO-2 so it's the same PR, or wait until WO-2 merges).
5. `/pricing`: **do not change any price or price wording.** Only internal links, headings and FAQ clarity.

Acceptance: before/after NeuronWriter score per page (target 70–80, never chase 100); diff summary; guards green.

### WO-4 — Directory listing copy pack (drafts only)
**Deliverable:** `claude/handoffs/directory-listing-pack-2026-12.md` in a PR (docs only, no site change) · **Tier:** off-site · **Impact:** High
For **HomeAdvisor, Angi, BBB, Birdeye, Best Pros in Town** (profile listings) and **ThreeBestRated, Expertise.com** (editorial lists that take nominations and judge on reviews/credentials), write per-office copy for all four offices:
- Business name **EnviroCare Pest Services**; "family-owned since 1958" (the Wedgworth family began Alabama pest control in Alexander City in 1958); fourth generation. **Never say the company was founded or established in 1958** (EnviroCare LLC began 1993, incorporated 2005; `data/compliance.ts` blocks it). *(Corrected 2026-12-18 after Vercel Agent review on PR #432.)*
- NAP exactly as §5. Correct service list per §6 (no bed bugs, no wildlife, no lawn care, no one-time pest jobs, no crawlspace encapsulation).
- Short (≤250 char) and long (≤750 char) description, category picks, services list, service-area towns that office actually covers.
- For ThreeBestRated/Expertise: a nomination note listing verifiable credentials only (e.g., Sentricon authorization, Alabama licensing if Phillip confirms the license numbers; do not invent them).

You do **not** create accounts, submit forms or claim profiles; the office does that with their own logins. BBB: an unclaimed profile already exists with wrong categories and a misspelled family name; the office is to call Birmingham BBB at (205) 558-2222. Include a one-paragraph script for that call.

### WO-5 — Content on verified strengths (Huntsville termite first)
> AGENTS.md: "Do not propose more content as the fix" (tested Jul 25). WO-5 strengthens existing pages and only adds a page where NeuronWriter shows a real gap. Off-site work (WO-4) comes first.
**Branch:** `content/verified-strengths-2026-12` · **Tier:** YELLOW · **Effort:** M–H
Priority order:
1. **Huntsville termite / Sentricon** (KD 1). Strengthen `/huntsville-termite-control` (WO-1) before writing anything new. Only propose a new post if NeuronWriter shows a real content gap.
2. **WDO / real-estate cluster.** `/services/wdo-letters` and `/wdo-inspection-letters-alabama` both exist (consumer vs closing-desk intent). Write a short PR note on whether they compete; **don't merge or redirect them**. The fee on WDO letters is not stated as free anywhere; keep it that way ("contact the office to confirm the fee"). The **free termite inspection** for treatment quotes is live site copy and stays as written; don't conflate the two.
3. **Commercial / data-center IPM.** Positioned on low-aerosol IPM (exclusion, monitoring, mechanical controls, gel/pheromone). Existing posts rank 8–11; extend, don't duplicate.

Each new or rewritten piece: NeuronWriter 70–80 by rendered HTML; author byline as the existing posts use; no fabricated case studies or quotes.

---

## 3. What NOT to do this sprint
- No changes to prices, phone numbers, addresses, service areas, office routing.
- No new city pages, no new service pages.
- No deleting or redirecting pages (recommend in the PR body instead).
- No title/meta rewrites on pages outside your work order.
- No "freshness" date bumps without a real content change.
- No re-pulls of data Claude already has (check the monitors and your last results first). Ahrefs has no API on this plan; Ahrefs data comes only from the UI through Phillip's Chrome.
- No social or OneUp work in these branches (OneUp drafts keep their own flow; Phillip approves in OneUp).

---

## 4. What to send back to Claude (per PR)
```
PR: <link>  Branch: <name>  Work order: WO-#
Files changed: <list>
Before → after: internal links in/out per target page; NeuronWriter scores (rendered HTML)
New factual claims: <each claim + its source: live URL / compliance.ts line / ruling date>
Flags for Claude: <compliance questions, anything already done, recommendations for Phillip>
Guards: <npm test output summary>
```
Claude reviews against §6 and the compliance file, then Claude Code lands the merge after Phillip's OK on YELLOW items.

---

## 5. NAP (copy exactly; don't edit source files)
| Office | Address | Phone | Covers |
|---|---|---|---|
| Alabaster (main line) | 2025 Butler Rd, Alabaster, AL | (205) 940-6360 | Shelby County. **Never label 940-6360 "Birmingham".** |
| Birmingham | 2120 16th Ave S Ste 302, Birmingham, AL | (205) 991-2882 | Jefferson + St Clair; Over the Mountain (Vestavia Hills, Mountain Brook, Homewood, Hoover) and Ross Bridge use this number |
| Alex City / Lake Martin | 1785 Tallapoosa St, Alexander City, AL | (256) 234-6162 | Lake Martin area; Auburn/Opelika route here ((334) 332-3321) |
| Huntsville | 7027 Old Madison Pike NW Ste 108, Huntsville, AL | (256) 937-7676 | Huntsville, Madison, Decatur area. Office is staffed; no appointment needed |
Banned number: (205) 649-5278. Not service areas: Tuscaloosa, Pell City.

---

## 6. Compliance locks (apply to every word you write)
- Brand: "EnviroCare Pest Services". Never "EnviroCare Pest & Termite Services" in new copy. Never name Phillip G. Wedgworth.
- "Family-owned since 1958" is fine; **"serving <city> since 1958" is not** (Birmingham opened 2002). Always "fourth generation".
- No "safe / pet-safe / kid-safe / eco-friendly / non-toxic". No "EPA-approved" (EPA registers, it doesn't approve).
- Mosquito: reduction/control only, never "eliminate". No one-time event mosquito sprays. No mosquito service in Auburn/Opelika.
- Termite: new customers = Sentricon only; liquid = existing customers' renewals/retreatments only. Agreements are a "bond", not a "termite warranty". "Up to $1M in coverage", always EnviroCare's own (not Sentricon's/Corteva's), and **never described as included with every plan** (~8% of agreements carry repair coverage). Sentricon renewal wording: "as low as $30/mo".
- Pest plan (Phillip, 2026-12-01): visits are exterior-first; say "interior treatment when needed" or "interior service available on request", never interior at every visit. Re-service between visits at no extra charge. *(Corrected 2026-12-18: the first version of this order wrongly said interior isn't included.)* Rodent entry points sealed on visits. Active wasp/hornet nests are a paid add-on. Carpenter bees: existing customers only.
- No contract-free language ("no contract", "cancel anytime", "no commitment"). No "bundle & save" or discount framing.
- No same-day availability or callback-time promises. No public review counts (star ratings OK). No competitor names on our pages.
- Every price must match live `/pricing`; never quote a Google snippet.
- No photorealistic AI images of trucks, techs or job sites.

---

## 7. Sprint order and dependencies
1. **WO-2** (fast, low risk; one PR) and **WO-4** (docs-only) can start today in parallel.
2. **WO-1** after WO-2 is open (both touch link structure; avoid same-file conflicts in `data/blog-posts.ts`).
3. **WO-3** after WO-1 merges.
4. **WO-5** last.
Claude will re-run the AI-answer and GSC baseline about 30 days after the first merges and report before → after.
