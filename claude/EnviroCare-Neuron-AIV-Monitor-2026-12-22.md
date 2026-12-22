# Neuron pipeline & AI visibility monitor — 2026-12-22

Daily monitor run. Window: since the Dec 21 monitor run (~24h); backlog trend
read over the past week. All times UTC; every claim names the tool and read time.

**This repo is public (AGENTS.md, AI-team rules, 2026-12-18): competitor, credit
and ranking data stays out of this doc.** The full AI-visibility detail
(per-office scores, platform deltas, competitor movements) was written to the
private Claude Project doc of the same name and summarized in today's push
notification to Phillip. The Dec 17 monitor report predates that rule and
carries such data; this one follows the rule.

## Verdict

Pipeline workflows are green and under budget, but **content output has
stalled: 0 imports in all 9 fill runs since Dec 16 22:05**, and the deferred
backlog has stopped falling (162 → 163 → 163 → 195 across Dec 17/18/19/21).
Read from the Dec 21 job log, this is **not an API or code failure**: the
pipeline has largely converged (74 of 79 editors checked were already ≥65%
score-ready) and every import candidate in the batch was held for compliance.
The unblocking work is the 5 editor items below. AI visibility moved 10+
points on one platform at three offices (detail in the private doc).

## A. Pipeline (verified 2026-12-22 12:47–12:55 UTC)

- **Narrator runs** (gh api, neuronwriter-narrator.yml, read 12:47): all green.
  Dec 21 21:20 score run — ok, 353 queries checked, best 99%. Dec 21 21:57
  fill run — workflow success, agent status "partial" (see below). No run
  missing 30+ hours; the known late-fire queue delay continues and is not a
  finding.
- **content-refresh.yml** (gh api, read 12:47): last run Dec 16 06:31,
  success (the known ~17h-late Tuesday fire). Today's Tuesday 13:15 cron was
  not yet due at read time — nothing to flag.
- **Fill run detail** (agent_runs, Supabase, read 12:49): Dec 21 21:57 —
  79 editors checked, **0 imported**, 4 held by critic, 1 below floor,
  1 unscored error, 195 deferred.
- **0-import classification** (Actions job log, run 50908826092, read 12:52):
  not an API/code failure. 74 of 79 checked editors were kept because they are
  already ≥65% score-ready. The run's 5 candidate attempts (5/5 cap) all ended
  in compliance holds or a compliance error — working as intended per the
  guards. Rotation: 163 never tried, 98 backing off, 13 hand drafts first.
- **Backlog trend** (agent_runs, read 12:49): 231 (Dec 15) → 162 (Dec 17) →
  163 (Dec 18) → 163 (Dec 19) → 195 (Dec 21). **Not falling for 3+ weekdays**,
  and **imports have been 0 in every fill run since Dec 16 22:05** (last
  imports: 2 that run; 3 + 2 earlier that day). The Dec 21 jump 163 → 195 is
  an artifact of that run checking 79 editors instead of ~110, not new work
  arriving. The real signal is zero imports: the remaining tail of
  non-score-ready editors is compliance-blocked (work items below).
- **Secondary**: a bare `fetch failed` appears in 4 fill runs Dec 18–21
  (agent_runs outputs). The Dec 17 monitor called one instance isolated; it
  is now recurring. If imports stay at 0 after the compliance holds clear,
  this is the next thing to dig into from the job logs.
- **Costs** (agent_costs, Supabase, read 12:49): neuronwriter-narrator 18 rows,
  **$3.76** in 26h — under the $5/day line. neuronwriter-qa $0.10.
- **NEEDS-PHILLIP queries** (NeuronWriter list-queries, project
  9d0bec3a70f4743c, read 12:53): **0**.

## B. AI visibility (read-only)

- **BrightLocal AIV** (get_aiv_runs_comparison, Dec 21 run vs Dec 14, read
  12:54): all four offices completed the weekly Monday run. Three offices
  each show a **10+ point visibility drop on exactly one platform**
  (Huntsville on Google AI Mode — to zero mentions there; Birmingham on
  Google AI Overview; Alexander City on ChatGPT). Alabaster: no 10+ move.
  Both of last week's flagged drops (Huntsville AI Overview, Birmingham
  AI Mode) partially recovered this week, so single-platform swings on
  10–14 checks are noisy; the consistent cross-office trend and the
  competitor names are in the private project doc and the notification.
- **competitor-watcher** (agent_findings, Supabase, read 12:53): no rows in
  the window.
- **llms.txt**: **NOT CHECKED.** The web fetch was stopped by an unanswered
  permission prompt (scheduled run, nobody present to approve, 12:50), and a
  direct fetch from this session was refused by the session's network
  allowlist (HTTP 403 at the proxy, 12:55). No vercel.app host was
  substituted. The repo sources (llms.txt route, `public/llms-full.txt`)
  were last touched by merged PR #445; a live 200/content check needs a run
  with network access to www.envirocarellc.com.

## C. Work items (prepare, don't publish)

For the Daily Neuron cleanup task / Narrator priority — these five editors are
what stands between the pipeline and its next imports. Exact hold reasons from
the Dec 21 job log (run 50908826092):

1. **`oldest pest control company in alabama`** — blocked: draft says
   "founded 1958". Fix: use an approved 1958 form, e.g. "The Wedgworth
   family's Alabama pest-control history began in Alexander City in 1958"
   (never "founded in 1958"; the company itself began 1993). AGENTS.md §2.
2. **`office pest control huntsville al`** (empty) — critic: knowledge base
   never confirms commercial mosquito service. Fix: cut the commercial
   mosquito scope description or limit it to pointing property owners to the
   residential service.
3. **`pest control cost huntsville al`** (57%, also the one below-floor
   editor) — critic: add "pest control services", "technicians", "bait
   stations" (Sentricon section) and "year-round pest" naturally; never add
   "bed bugs" or a best-pest-company claim.
4. **`quarterly pest control birmingham al`** (empty) — critic: "Visits are
   spaced every other month" repeats the preceding sentence — delete it;
   "re-service at no extra charge" appears twice — dedupe.
5. **`quarterly pest control huntsville al`** (empty) — critic: "Over that
   time, we settled on an every-other-month schedule" is unsupported company
   history; state the bi-monthly cadence as a plain fact.

Follow-up if imports are still 0 after these clear: read the next fill-run job
log for the recurring bare `fetch failed` (seen Dec 18, 19, 21 ×2).

Nothing here is published; this PR changes a docs file only.
