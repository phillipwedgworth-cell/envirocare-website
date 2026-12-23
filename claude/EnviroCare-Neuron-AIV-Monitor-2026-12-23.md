# Neuron pipeline & AI visibility monitor — 2026-12-23

Window: since the 2026-12-22 monitor report (Dec 22 ~12:57 UTC). All times UTC.
Evidence: every claim below names the tool and the time it was read.
Per the AI-team rules (AGENTS.md, 2026-12-18) competitor and ranking detail
stays out of this public doc; it is in the private project copy of the same name.

## Pipeline: moved, and published

- **neuronwriter-narrator.yml**: 1 scheduled run in window — 51159129221,
  Dec 22 20:15, success (gh api, read 12:47).
- **content-refresh.yml**: ran Tuesday Dec 22 19:53, success (gh api, 12:49).
  Cron is 13:15, so ~6.6 h late — the known GitHub scheduled-queue delay, and
  much better than last week's 17 h. Not a finding.
- **It published**: PR #457 merged — 2 pages refreshed, 2 new blog posts
  (`move-in-pest-control-in-huntsville-al` among them). Supabase agent_runs
  (read 12:50): content-refresh ok (changed 2), blog-from-drafts ok (shipped 2),
  content-results ok (published /alabaster, /greystone, /calera, /mt-laurel,
  new posts, llms routes).
- **Costs** (agent_costs, 12:51): narrator $3.54 (17 rows — cost logging
  works), content-refresh $0.71, blog-from-drafts $0.49. Content agents total
  $4.74, under the $5 line.
- **NEEDS-PHILLIP**: 0 queries carry the tag (NeuroNarrator list-queries, 12:51).
- Yesterday's recurring bare `fetch failed` did **not** appear in the Dec 22
  fill log (job 157999446203, read 13:00).

## Finding 1 — the "deferred" backlog number is batch arithmetic, not a backlog

The trend this monitor was tracking (235 → 191 → 162 → 163 → 163 → 195 → 230)
has stopped falling for 3+ weekdays, which is the trigger for the
"analyses never become content" problem. Root cause, from the Dec 22 job log
(read 13:00): **"deferred" = total unique editors − editors checked that run.**

- The log states: "353 query rows -> 274 unique keyword editors" and
  "Candidate attempts: 5/5; 230 unique editors not visited after the batch limit."
- Dec 21 run checked 79 editors → 195 deferred (79 + 195 = 274).
- Dec 22 run checked 44 editors → 230 deferred (44 + 230 = 274).

The total editor pool is constant at 274; the number moves with batch size.
**Stop reading "deferred N" as a queue being drained.** The meaningful rotation
figure is "never tried", now 97 (same log line: "97 never tried, 0 due again,
164 backing off, 13 hand drafts first"). Earlier monitor docs' backlog-trend
lines should be read with this correction; this doc is the correction (rule
zero: correct the record, don't fork it).

## Finding 2 — imports still 0, and why that is not a stall

Sixth consecutive fill run with 0 imports since Dec 16 (Dec 22: 44 checked,
0 imported). The log shows why (job 157999446203, 13:00):

- 39 of 44 checked editors are already score-ready ≥65% and were **kept** —
  nothing to import.
- 4 held by the critic with concrete reasons (work items below).
- 1 import blocked by the compliance guard — working as intended.

Meanwhile content ships through the hand-drafts-first path (13 hand drafts
prioritized in rotation; 2 posts + 2 page refreshes published Dec 22). The
pipeline is not stalled; the NeuronWriter *import* lane is idle because its
candidates are either done or held.

## Work items for the Narrator / daily cleanup (prepared, not done)

From the Dec 22 fill log's critic-hold table:

| Editor (keyword) | State | Exact fix |
|---|---|---|
| restaurant pest control birmingham al | empty | Soften the FAQ promise that a call reaches "our local Birmingham office" (calls may route through an AI phone service) — use "a familiar local team" wording. |
| rodent control birmingham al | empty | Limit the re-service "at no extra charge" claim so it doesn't sit inside rodent treatment; rodent scope and pricing are confirmed after inspection. |
| termite control vestavia hills al | 60% (below floor) | Rephrase "Most termite work around the Birmingham metro involves native subterranean termites" — unsourced generalization; state "Native subterranean termites…" instead. |
| termite inspection athens al | empty | "Other signs include:" is followed by sentence fragments; rewrite as full sentences. |
| restaurant pest control huntsville al | blocked | Remove the "same day" availability claim (banned, AGENTS.md §2); import is compliance-blocked until it's gone. |

## AI visibility — no new run; unchanged since the Dec 22 report

All four BrightLocal AIV reports run weekly on Mondays 15:00; the newest
completed run is Dec 21 15:00 (find_aiv_reports + get_aiv_report_runs, read
12:53). Yesterday's monitor already compared Dec 21 vs Dec 14. Next run:
Monday Dec 28. competitor-watcher wrote new rows Dec 22 19:54 restating the
known picture (detail in the private project copy — public repo carries no
competitor data).

## llms.txt — verified live (was NOT CHECKED yesterday)

https://www.envirocarellc.com/llms.txt returns **HTTP 200** (Manifold
seo_get_page, free, read 12:55 Dec 23). It names exactly four offices with the
correct phones: Alabaster (205) 940-6360 (company main line), Birmingham
(205) 991-2882, Alexander City (256) 234-6162, Huntsville (256) 937-7676.
"Last reviewed: December 22, 2026."

## NOT CHECKED

- Narrator score run output beyond the fill log (no score run fired in window).
- The two pages content-refresh skipped/errored (covered by the Dec 22 cleanup
  doc and PR #458, which fixes the provider failures).
