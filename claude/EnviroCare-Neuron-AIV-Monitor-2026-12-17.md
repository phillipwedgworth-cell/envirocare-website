# Neuron pipeline & AI visibility monitor — 2026-12-17

First run of the daily monitor (task created 2026-12-16). Window: last 24h.
All times UTC. Every claim below names the source and when it was read.

## Verdict

Pipeline is **moving normally**. AI visibility is **not unchanged**: the Dec 14
BrightLocal AIV run shows two 10+ point platform drops vs Dec 7 — Huntsville on
Google AI Overview and Birmingham on Google AI Mode. Proposed work items are at
the bottom. This PR changes a docs file only; nothing is published.

## A. Pipeline (verified 2026-12-17 ~12:50 UTC)

- **Narrator runs** (gh api, workflow neuronwriter-narrator.yml): all green.
  - Dec 16 12:14 fill (schedule, late-fired): ok — 83 checked, 3 imported, 191 deferred.
  - Dec 16 22:05 fill (schedule, ~8h late): partial — 109 checked, **2 imported**, 165 deferred, 2 unscored errors.
  - Dec 17 11:58 fill (push): partial — 112 checked, **0 imported**, 162 deferred, 3 unscored errors.
- **0-import run classified from the Actions job log** (run 50047513179, read 12:52):
  not an API/code failure. Two editors held by compliance — staffing promise
  "same technician every/at every visit" in `move in pest control huntsville al`
  and `office pest control huntsville al` — working as intended (AGENTS.md §2).
  One editor, `office pest control birmingham al`, failed with a bare
  `fetch failed` (also seen once in the Dec 16 22:05 run); isolated, worth a
  retry on the next fill, not systemic.
- **Backlog trend**: 191 → 165 → **162 deferred**, falling ~10/day
  (agent_runs output, Supabase, read 12:49). On pace with the 235 (Dec 10) →
  191 (Dec 16) trajectory.
- **Content-refresh** (gh api): Tuesday 13:15 cron fired Wed Dec 16 06:31,
  ~17h late — the known GitHub scheduled-queue delay since Dec 10, not a
  finding — and succeeded (merged as PR #415, 3 pages + 2 posts).
- **Costs** (agent_costs, Supabase, read 12:53): neuronwriter-narrator
  16 rows, **$3.66** in 26h — under the $5/day line. The run that imported
  logged cost rows, so the cost-logger is working.
- **NEEDS-PHILLIP queries** (NeuronWriter list-queries, project
  9d0bec3a70f4743c, read 12:53): **0**.
- **competitor-watcher findings** (agent_findings, Supabase, read 12:53):
  none newer than 26h.

## B. AI visibility (BrightLocal AIV, run of Dec 14 vs Dec 7, read 12:55)

Weekly cadence (Mondays 15:00); Dec 14 is the latest completed run for all
four offices. Numbers from get_aiv_run_comparison (compact deltas), not the
full run payloads.

| Office (location) | Visibility | Mention rate | Worst platform move |
|---|---|---|---|
| Alabaster (4068335) | 71.5 → **70.4** (−1.0) | 82.8% → 80.0% | AI Overview vis −16.1 (81.7 → 65.6) |
| Alex City (4068729) | 63.9 → **67.5** (+3.6) | 73.2% → 73.8% | ChatGPT vis +10.5 (improved) |
| Birmingham (4130578) | 42.2 → **40.3** (−2.0) | 48.5% → 46.9% | **AI Mode vis −13.6 (31.6 → 18.0), mention rate halved 36.4% → 18.2%** |
| Huntsville (4068730) | 29.6 → **23.0** (−6.7) | 33.3% → 26.7% | **AI Overview vis −30.2 (38.4 → 8.2), mention rate 40% → 10%** |

### Finding 1 — Huntsville, Google AI Overview (10+ point drop)

Visibility 38.4 → 8.2, mention rate 40% → 10% in one week; ChatGPT flat and
AI Mode actually up (+10.5), so this is an AI-Overview-specific loss, not a
brand-wide one. Competitors gaining in the same run: Alder Pest Control
(mention rate 26.7% → 43.3%, visibility +11.9 to 28.0) and ClearDefense Pest
Control (10% → 30%, visibility +13.2 to 19.9); A Plus Pest Control still
top-mentioned at 53.3%. Sources newly cited by the AI answers: yelp.com /
m.yelp.com / angi.com appeared; apluspc.com and safespraypest.com dropped.

### Finding 2 — Birmingham, Google AI Mode (10+ point drop)

AI Mode visibility 31.6 → 18.0 (−13.6), mention rate halved 36.4% → 18.2%,
while AI Overview (+4.3) and ChatGPT (+3.9) improved — overall score barely
moved (−2.0). Competitors gaining: Inspire Pest Control (visibility 24.8 →
33.3) and Red Mountain Pest & Termite (33.4 → 36.8, top at 56.3% mention
rate). Magic City Pest Control is also surging in the Alabaster report
(mention rate 20.7% → 56.7%).

Caveat for both: n per platform is 10–14 prompts, so single-week swings are
noisy. One more weekly run (Dec 21) confirms or clears each; flagged now
because 30- and 13.6-point moves exceed the 10-point reporting line.

### Also noted

- Alex City's Dec 14 run lists "EnviroCare Pest Services" in its own
  *competitors appeared* list — BrightLocal is counting the brand as a
  competitor of itself in at least one prompt. Cosmetic, but it slightly
  deflates Alex City share-of-voice. Fix is in the BrightLocal UI (remove
  self from the report's competitor set), not the repo.
- llms.txt (fetched live 12:48, www host): HTTP 200, four offices, all four
  phones correct (Alabaster 940-6360 main, Birmingham 991-2882, Alex City
  234-6162, Huntsville 937-7676). No edit needed.

## C. Proposed work items (prepared, not executed)

> **Correction, 2026-12-19** (from the Neuron cleanup pass reviewed on this
> PR, 2026-12-17): items 1 and 2 as first written overstated the problem.
> The "same technician" phrase was never in the saved NeuronWriter editors —
> it was in the Narrator's *unsaved candidate* drafts, which the compliance
> gate rejected before any import, so there is nothing for the cleanup agent
> to rewrite; the next fill run writes a fresh candidate. Separately, the
> critic holds on `move in pest control huntsville al` and `office pest
> control birmingham al` (Dec 17 18:51 UTC) were a code bug — reviews
> truncated at the 1500-token cap and parsed as unreadable JSON — fixed in
> PR #428, not a copy problem. Items 1–2 below are kept as written for the
> record but are superseded by that correction: the only follow-up is to
> confirm a later fill run imports Huntsville candidates once #428 lands.

1. ~~**Unblock the two Huntsville editors the critic is holding.**~~ The
   compliance gate rejected unsaved Narrator candidates containing the
   banned staffing promise ("same technician every visit" → "familiar local
   team", AGENTS.md §2); the saved editors were never changed. Nothing to
   rewrite — superseded, see correction above. Huntsville remains the
   office with the AI-Overview collapse, so its candidates are still the
   ones the Narrator should land first once the critic fix (#428) is in.
2. ~~**Retry `office pest control birmingham al`**~~ — the repeated errors
   trace to the critic token-cap bug fixed in #428, not a stuck editor.
   Superseded, see correction above.
3. **Watch, don't act yet, on the two platform drops.** If the Dec 21 AIV
   run confirms Huntsville AI Overview below ~20 visibility or Birmingham
   AI Mode below ~25, escalate to Phillip with the competitor detail above.
   No page edit is proposed from one noisy week; the off-site-authority
   constraint (AGENTS.md) still governs.
4. **BrightLocal UI, human-only**: remove "EnviroCare Pest Services" from
   the Alex City AIV report's competitor set.

No llms.txt or answer-facts edit is needed this run.
