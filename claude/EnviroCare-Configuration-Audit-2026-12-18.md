# EnviroCare — Configuration & Capability Audit
**Date:** 2026-12-18 · **By:** cloud Claude · **Scope:** response to ChatGPT's "complete AI marketing system" plan, §9 master instructions
**Method:** read-only checks through the connections this session has. Nothing was changed, purchased or exposed.
Every finding names the tool used; all were run 2026-12-18 unless marked otherwise.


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

## 1. Bottom line

ChatGPT's plan is sound in direction, but **about half of it already exists**, and three of its recommendations would break things you set up on purpose. Build on what's there:

- **AGENTS.md already exists** (430 lines). It needs updating, not creating.
- **37 GitHub workflows already run your monitoring.** They cover guards on every PR, a daily watchdog, a weekly Local Falcon snapshot, AEO watch, an AI-citation probe, a GA4 stream check, IndexNow and more.
- **Supabase already holds most of the proposed intelligence tables**, under different names. Extend it; don't rebuild.
- **Agents already auto-merge in two narrow lanes, because you approved it on Dec 17.** ChatGPT's "no agent may merge its own PR" would reverse that, and "require 1 approval" would block every merge. Details in §2.

The real gaps are smaller and more specific. They're in §4.

---

## 2. Where ChatGPT's plan conflicts with how things actually work

| ChatGPT recommends | What's actually there (evidence) | My recommendation |
|---|---|---|
| Create a shared AGENTS.md | `AGENTS.md` exists in the repo root: 430 lines of rules, NAP, banned language, retired services, pricing source of truth. `CLAUDE.md` points to it. **Its own header says "Last verified Jul 26, 2026" and "re-verify anything older than 30 days."** (repo @ `d019d38`) | Update it: add the Claude/ChatGPT ownership split, Manifold credit rules and the auto-merge lanes. Re-verify the facts. |
| AI agents merging their own PRs: prohibited | PR **#422** (Narrator draft-only PRs auto-merge once every check is green) and **#423** (website manager may publish one small fix a day from `manager/` branches with the `site-autofix` label) were merged on your OK, Dec 17. Kill switches: repo variable `SITE_AUTOFIX=off` or the `hold` label. (Vercel `list_deployments`; `.github/workflows/narrator-automerge.yml`) | **Your decision.** Keep the two narrow lanes, but write them into AGENTS.md as the only exceptions. Everything else, including all ChatGPT PRs, stays human-merged. |
| Required approvals: at least one | Every deployment shows creator `phillipwedgworth-3435`. Agents commit and open PRs **as you**, and GitHub doesn't let a PR's author approve their own PR. Requiring 1 approval would block every merge, including the auto-merge lanes and your own. (Vercel `list_deployments`) | Don't turn this on until agents have their own identity (a GitHub App or bot account). Until then, "guards must pass" plus your merge click is the gate. |
| Build Supabase tables `seo_keyword_history`, `ai_visibility_history`, `local_rankings`, `content_inventory`, `website_change_log`, `lead_performance`… | Already exist: `gsc_queries` (143,070 rows), `gsc_pages` (21,039), `gsc_daily`, `ga4_weekly`, `aiv_runs` (BrightLocal AI visibility), `lf_visibility` (Local Falcon, 665), `seo_metrics`, `spyfu_keywords`, `content_refresh_ledger` (228), `site_fixes` (before/after per fix), `leads` (68) + `lead_events`, `agent_costs` (10,432). (Supabase `list_tables`) | Add only what's missing: **`manifold_aeo_runs`** (prompt, engine, brands named, position), **`ai_citation_sources`**, **`competitor_snapshots`**, **`directory_listings`** (status per directory per office) and **`tool_credit_usage`** (`agent_costs` tracks LLM spend, not Manifold/Local Falcon/BrightLocal credits). |
| A weekly agent schedule (daily health, Mon organic, Tue competitors…) | Already scheduled in `.github/workflows/`: `watchdog` (daily 9am CT), `guards` (every PR + push to main), `seo-monitor` (weekly Local Falcon), `aeo-watch`, `ai-citation-probe`, `ingest-seo`, `seo-snapshot`, `morning-brief`, `neuronwriter-*`, `spyfu-api-pull`, `indexnow`, `vercel-agent-ingest`. | Map ChatGPT's schedule onto these jobs before adding anything; most slots are filled. |
| Vercel should watch phone and pricing consistency | The repo guards already fail any PR that breaks NAP or pricing (`npm test`, citynap and compliance tests; AGENTS.md §4–5). | Keep it in the guards; no duplicate needed on Vercel. What Vercel *lacks* is real-user speed data (see §3). |
| "GSC Wizard: daily" | Not a tool I can see in your stack. GSC flows through your own `ingest-seo` workflow into Supabase and through Manifold. | Ask ChatGPT what it means before adding it. |
| Separate Manifold keys for Claude and ChatGPT | Claude's Manifold is a signed-in connector (workspace `acc_25dc0146…`), not a key in a file. ChatGPT's is a separate connection. | Fine as-is. If both are signed in to the **same** workspace they share one credit pool, so the rule "Claude-only Manifold spend" (work order §0) is what prevents double-spending. |

---

## 3. Platform-by-platform status

✅ = configured and verified today · ⚠️ = works but needs attention · ❌ = missing or broken · ❓ = couldn't verify from here

| Platform | Status | What I found (tool) | Action |
|---|---|---|---|
| **Manifold** | ⚠️ | GSC connected, siteOwner, 3 properties, one of them a junk entry `https://envirocarellc.com/sitemap.xml/` (`console_list_properties`). GA4 connected, 3 properties (`analytics_list_properties`). **Bing not connected** (at audit time; connected later that day with no site, see the update at top). **Not used by any repo agent** (repo grep: zero references), so its findings only live in chats. ~53 credits used today. | Connect Bing (free). Have Claude write Manifold results to Supabase (new `manifold_aeo_runs` table). Fix a monthly prompt set so runs are comparable. |
| **GitHub** | ⚠️ | AGENTS.md ✅ (stale). Guards on every PR ✅. Auto-merge lanes ✅ (approved). **No `dependabot.yml`, no `CODEOWNERS`** (`.github/` holds only `actions/` and `workflows/`). Branch protection: the `protect-main` ruleset from Sep 16 is in project memory; ❓ not re-verified today because the GitHub API is blocked from this session. Secret scanning ❓. | Add `dependabot.yml` (PR). Update AGENTS.md. You check Settings → Rules and Settings → Code security on GitHub. |
| **Vercel** | ⚠️ | Production READY on `d019d38`; last 30 deployments have no errors (1 canceled) (`list_deployments`). Preview deployments behind Vercel login ✅ (`get_project`). **Web Analytics not enabled** (`webAnalytics.enabledAt: null`), so the LCP/INP/CLS thresholds ChatGPT lists can't be monitored yet. **Firewall config unreadable**: the MCP was denied (`get_firewall_config` 404) and needs a reconnect. Runtime errors, last 7 days (`get_runtime_errors`): (1) **`review-responder` failing on a missing `NOTION_TOKEN`**, seen since Nov 23; (2) `/api/fleet/positions` 60-second timeout; (3) lead-text HTTP 500 on Dec 17, fixed by #427 the same day; (4) a NeuronWriter fetch failure for `/homewood`. | Turn on Web Analytics + Speed Insights (check plan cost first). Reconnect the Vercel connector. Add `NOTION_TOKEN` or switch off review-responder. |
| **Supabase** | ⚠️ | 63 public tables, RLS on for all (`list_tables`). Security advisor: "RLS enabled, no policy" on 63 tables (INFO; that's safe if only the service key reads them) and **leaked-password protection off** (WARN; only matters if you use Supabase logins) (`get_advisors`). A second `envirocare` schema duplicates table names (`gsc_queries`, `leads`, `seo_metrics`…). Old backup tables still around: `agent_findings_backup_20260821` (7,872 rows), `_20260816`, `phase2_cleanup_backup_20260824`. 10 empty tables. | Confirm which schema is live before adding tables. Backup cleanup is your call (deletion). Draft the migration for the 5 new tables as a PR; don't apply it to production without your OK. |
| **Google Search Console** | ⚠️ | Verified owner ✅. **5 sitemaps submitted; 3 are obsolete**: two `http://` (last read 2024–25), the non-www one, and a malformed `…/sitemap.xml/envirocarellc.com` with 1 error (`console_get_sitemaps`). The live www sitemap shows 200 submitted / 31 indexed (this counter is approximate; the Page Indexing report is the real check). | Remove the 3 stale sitemaps and the junk property in GSC. Check Page Indexing for the real indexed count. |
| **Google Analytics 4** | ⚠️ | **Only `Envirocare - GA4` (properties/313205131) is live**: 1,157 sessions and 266 key events, Nov 18 – Dec 17. `Envirocare Lawn & Pest Services - GA4` had 1 session; `Pest` had 0 and is set to the Los Angeles time zone (`analytics_get_report`). The site sends tag `G-CELEB90NKX` (repo grep). | Archive the two dead properties in GA admin so no agent reads the wrong one. |
| **Ahrefs** | ❓ | Connector present, but this session only exposes bot-analytics, management and feedback tools; plan and usage aren't readable. | You confirm the plan; ChatGPT keeps owning Ahrefs pulls. |
| **SpyFu** | ⚠️ | Runs in ChatGPT and in `spyfu-api-pull` / `spyfu-api-check` workflows. `spyfu_keywords` has only **11 rows** (`list_tables`), so the API pull is thin or not landing. | ChatGPT checks why the pull stores so little. |
| **Local Falcon** | ⚠️ | **Two connectors point at the same account**: both show 11,823 of 15,150 credits left, 10,122 usable (`viewLocalFalconAccountInformation` ×2). Google account connected with 4 locations. | Remove the duplicate connector in Claude settings, so tools can't double-run scans. |
| **BrightLocal** | ❌ for the directory push | 4 locations active. **Alex City is still named "Envirocare"**, which breaks AI-visibility counting since the rename (`find_locations`). **Citation Builder credits: 0** (`get_cb_credits`), so the directory push can't go through BrightLocal until credits are bought. Local Search Grid: 5 one-off credits. | Rename Alex City to "EnviroCare Pest Services". Buying Citation Builder credits is your call; the alternative is the office claiming directories by hand. |
| **NeuronWriter** | ❓ | 2 projects: `envirocarellc.com` (9d0bec3a70f4743c) and **`envirocarepestservices.com`**, a domain I can't see anywhere else (`list-projects`). | Tell me what that second domain is, or archive the project. |
| **OneUp** | ⚠️ | 6 accounts, none expired (`list-social-accounts-tool`). **Birmingham GBP is still not in the "GBP - Local Posts" group**: only Alex City, Alabaster and Huntsville are (`list-category-accounts-tool`), open since September. **X is your personal account `@Phillipwedgwor2`**, whose last post failed with "not permitted" (`get-failed-posts-tool`). | Add Birmingham to the group (OneUp UI only). Disconnect X or connect a business account. |
| **Canva** | ✅ | 1 brand kit (`list-brand-kits`). | None. |

---

## 4. Checklist by who can act

### A. Can start now. These are drafts and PRs only, each still reviewed before going live.
- [ ] Update **AGENTS.md**: Claude/ChatGPT ownership, Manifold credit rule, the two auto-merge lanes as the only exceptions, re-verify facts dated Jul 26. *(Claude drafts → PR)*
- [ ] Add **`.github/dependabot.yml`** for npm and GitHub Actions. *(PR)*
- [ ] Draft the **Supabase migration** for `manifold_aeo_runs`, `ai_citation_sources`, `competitor_snapshots`, `directory_listings`, `tool_credit_usage`. *(SQL in a PR; not applied)*
- [ ] Fix a **monthly AEO benchmark**: the same prompts, engines and competitor sets every month, stored in the repo so before-and-after numbers compare. Use ChatGPT's market competitor groups as the starting brand lists.
- [ ] Map ChatGPT's weekly schedule onto the existing 37 workflows; list only the true gaps.
- [ ] Run the GPT Work Order (WO-1 to WO-5) as already issued.

### B. Needs your OK or your login
- [ ] **Auto-merge policy:** keep the #422/#423 lanes (my recommendation) or turn them off (`SITE_AUTOFIX=off`).
- [ ] **Agent identity:** create a GitHub App or bot account before turning on "required approvals".
- [ ] Confirm the GitHub ruleset and secret scanning (Settings → Rules / Code security).
- [ ] **Vercel:** turn on Web Analytics + Speed Insights (check whether your plan charges for them); reconnect the Vercel connector so firewall settings can be read.
- [ ] **Notion:** add `NOTION_TOKEN` to Vercel, or switch off the `review-responder` agent. It has failed daily since Nov 23.
- [x] **Manifold:** connect Bing Webmaster (done 2026-12-18). - [ ] **Bing:** add envirocarellc.com (import from Search Console).
- [ ] **GSC:** remove the 3 stale sitemaps and the junk `sitemap.xml/` property.
- [ ] **GA4:** archive the two dead properties.
- [ ] **BrightLocal:** rename the Alex City location; decide on Citation Builder credits (it's a purchase).
- [ ] **OneUp:** add Birmingham to "GBP - Local Posts"; disconnect or replace the personal X account.
- [ ] **Local Falcon:** remove the duplicate connector.
- [ ] **NeuronWriter:** explain or archive `envirocarepestservices.com`.
- [ ] **Supabase:** apply the new-table migration; decide on deleting the Aug backup tables.

### C. Don't do
- Buy new tools. I agree with ChatGPT here: the stack is enough.
- Put any key in a repo file, AGENTS.md or a doc.
- Change pricing, service areas, phone numbers or production settings without your sign-off.

---

## 5. What I did NOT check, and why
- **GitHub branch protection, rulesets, secret scanning, Dependabot alerts:** the GitHub API is blocked from this session. The `protect-main` ruleset is known from memory (Sep 16), not re-verified.
- **ChatGPT's own Manifold connection and key scope:** only ChatGPT can see it.
- **Ahrefs and SpyFu plans and usage:** not exposed to this session.
- **Vercel firewall and billing plan:** connector denied (firewall); billing not queried.
- **GA4 conversion setup** (which events count as key events): only totals were pulled.
- **Supabase `envirocare` schema contents:** only the `public` schema was listed.
- **Google Business Profile settings per location:** not part of this pass. OneUp and Local Falcon confirm all 4 are connected.
- **Exact Manifold credit balance:** the AEO run didn't report one. It was ~227 before today's 36-credit run.
