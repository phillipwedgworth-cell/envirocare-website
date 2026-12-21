# Neuron pipeline & AI visibility monitor — 2026-12-21 (Monday)

Window: since the Friday run, covering the weekend (Dec 18 06:45 UTC → Dec 21
~12:55 UTC). All times UTC; every claim names the tool and when it was read.
Per AGENTS.md (2026-12-18), this public doc carries no competitor, credit or
ranking data — those stay in Supabase/BrightLocal, referenced not reproduced.

## Verdict

Workflows are green, but the content pipeline has **stalled on imports**:
**0 drafts imported in 9 consecutive fill runs** since Dec 16 22:05, and the
per-run backlog has been flat at 162–164 for 3+ weekdays — the
"analyses never become content" condition this monitor exists to catch.
Separately, narrator cost hit **$8.15 on Dec 21 by 02:38** (over the $5/day
line) because three overnight merges each triggered a full push fill run.
Proposed work items at the bottom. This PR changes a docs file only.

## A. Pipeline (verified 2026-12-21 ~12:50 UTC)

- **Workflow runs** (gh api, neuronwriter-narrator.yml, read 12:47): all
  conclusions `success`. Friday Dec 18's 14:00 fill cron fired 18:40 (~4.7h
  late — known GitHub queue delay, not a finding). No weekend cron exists for
  fill; weekend runs were push-triggered (merges #443, #444, #445).
- **content-refresh** (gh api, read 12:47): last fired for Tuesday Dec 15's
  cron on Dec 16 06:31 (~17h late, success). Next cron is Tuesday Dec 22.
- **Finding 1 — import stall** (agent_runs, Supabase, read 12:49–12:52):
  fill runs Dec 17 11:58 → Dec 21 02:25 (9 runs) each checked 110–112
  editors and imported **0**. Backlog N: 162 (Thu Dec 17) → 163 (Fri Dec 18)
  → 162–163 (Sat) → 163–164 (Sun/Mon overnight). Last imports: 2 on
  Dec 16 22:05. Classified from the Actions job log of run 50714193819
  (read 12:50): **not an API or code failure** — of 111 editors checked,
  ~106 already score 70%+ and are correctly kept; only ~3–5 sub-floor
  candidates remain per batch, and every one is held:
    - `cricket control alabama` (68%) — critic hold: optional term-addition
      suggestion ("pest management", "local service").
    - `how long does a wdo inspection take alabama` (67%) — critic hold:
      "Confirmed when you schedule" repeated ~6× across the draft.
    - `apartment pest control huntsville al` (66%) — candidate scored 63%,
      below the current draft; correctly not imported.
  Earlier holds in the window (same source): staffing-promise and
  contract-free-claim compliance holds — working as intended (AGENTS.md §2).
  Net: per-run behaviour is correct, but the remaining tail cannot clear the
  critic on its own, so throughput is zero until someone triages the held
  drafts.
- **Fetch-failure spate, now fixed-watch** (agent_runs + job logs): 5 of the
  9 runs were `partial` with `[fetch failed]` (Dec 16 22:05 → Dec 21 01:47).
  PR #444 ("retry reads after a network failure", merged Dec 21 ~01:45)
  addressed it; the first post-#444 run (Dec 21 02:25) came back `ok`,
  0 unscored errors. Watch, no action.
- **Finding 2 — daily cost over the line** (agent_costs, Supabase, read
  12:51): neuronwriter-narrator **$8.15 on Dec 21 by 02:38** (39 rows),
  over the $5/day flag. Prior days: Dec 18 $1.44, Dec 19 $4.44. Cause:
  merges #443/#444/#445 landed within ~70 minutes and each push to main
  triggers a **full ~111-editor fill run**. Cost-logger itself is working
  (every run logged rows).
- **NEEDS-PHILLIP queries** (NeuronWriter list-queries, project
  9d0bec3a70f4743c, tags filter, read 12:54): **0**.
- **competitor-watcher** (agent_findings, Supabase, read 12:53): 2 open rows
  from Dec 18 18:03 — a Birmingham AI-visibility status note (info) and the
  standing BBB follow-up reminder (warning; Gmail draft from the Aug 25
  thread still waiting on Phillip). Detail stays in Supabase per the
  public-repo rule.

## B. AI visibility (read-only, 12:52–12:55 UTC)

- **No new BrightLocal AIV run since Dec 14** (get_aiv_report_runs, all four
  reports): latest completed runs are Dec 14 15:00; the weekly runs fire
  today at 15:00 UTC, after this monitor. The Dec 14 vs Dec 7 comparison —
  including the two 10+ point platform drops (Huntsville / Google AI
  Overview, Birmingham / Google AI Mode) — was already reported in
  `claude/EnviroCare-Neuron-AIV-Monitor-2026-12-17.md`; today's run is the
  one that confirms or clears them. Tomorrow's monitor should read it first.

## NOT CHECKED

- **llms.txt live check**: this scheduled session's network refused the
  fetch of https://www.envirocarellc.com/llms.txt (proxy 403 on curl,
  12:48; WebFetch permission unanswered, 12:53). Not substituted with any
  other host. Note: PR #445 (merged Dec 21 02:20) touched the llms files —
  worth a manual spot-check of the four offices/phones when someone is at a
  browser.

## Proposed work items (prepare, don't publish — Phillip's call)

1. **Clear the critic-held tail** (unblocks imports). The cleanup agent or a
   hand pass should fix the two held drafts: de-duplicate "Confirmed when
   you schedule" in `how long does a wdo inspection take alabama` (keep it
   once or twice, vary the rest), and either apply or waive the optional
   term suggestion on `cricket control alabama`. If the critic's optional
   suggestions should not block imports at all, that is a one-line rule call
   for Phillip: "optional" critic notes become non-blocking.
2. **Stop full fill runs on every push** (caps cost). Three merges in one
   night = three ~$2.5 fill runs. Proposal for Phillip: in
   `.github/workflows/neuronwriter-narrator.yml`, make push-triggered runs
   guards-only (or `max_writes=0`), leaving the weekday 14:00 cron as the
   only fill. Workflow changes always wait for Phillip (AGENTS.md
   guardrails), so this PR proposes it in prose only.
3. **Tomorrow's monitor**: read today's 15:00 UTC AIV runs first and close
   out the Dec 14 Huntsville/Birmingham flags one way or the other.
