# Neuron pipeline & AI visibility monitor — 2026-12-25

Window: since the Dec 24 monitor run (~Dec 24 06:00 UTC → Dec 25 12:47 UTC).
Every claim below names the tool and the time it was read (all times UTC, Dec 25
unless stated). Prepared by the daily monitor; nothing here was published or
merged by it.

## Headline — imports resumed

**8 drafts imported on Dec 24** (two fill runs, 4 each) — the first imports
since Dec 16, ending six consecutive 0-import runs. The change that unblocked
them is PR #469, merged Dec 24 11:31 ("optional critic notes no longer hold a
draft; a first draft that fails the gate gets one fix"): its merge both
triggered the morning fill run (push path, by design) and relaxed the hold
behavior that had been keeping finished drafts out.

Evidence: Supabase `agent_runs` (read 12:50) —
- Dec 24 11:31 (push, run 51575987154): 18 checked, 4 imported, 1 critic hold,
  1 below floor, 0 unscored errors, 255 deferred (60 never tried).
- Dec 24 19:49 (schedule, run 51655965798): 19 checked, 4 imported, 1 critic
  hold, 0 below floor, 0 unscored errors, 254 deferred (55 never tried).

Both runs green (gh api, read 12:47). The 19:49 scheduled run fired 5.8 h after
its 14:00 cron — the known GitHub queue delay since Dec 10, not a finding.
Today's (Dec 25) fill cron, 14:00 UTC, was not yet due at read time.
Content-refresh: last ran Tue Dec 22 19:53 (success, 6.6 h late); next Dec 29.

## Backlog trend

Editor pool: **273** unique keyword editors (down 1 from 274; 353 query rows).
Rotation "never tried": 97 (Dec 22) → 60 (Dec 24 am) → **55** (Dec 24 pm) —
falling fast now that imports move. Per the Dec 23 monitor's correction, the
"deferred N" figure (254) is pool-minus-batch, not a queue being drained;
"never tried" is the rotation figure that matters.

## Cost flag — $7.66 on Dec 24 (threshold $5/day)

Supabase `agent_costs` (read 12:50): Dec 23 $4.37 (21 rows), **Dec 24 $7.66
(36 rows)**. Cause: two full fill batches in one day — the scheduled run plus
the push-triggered run from PR #469's merge. Push-on-narrator-code → fill is
intentional (workflow header, Oct 18 cadence), and per-run cost is normal
(~$3.8); there is no cost-logger regression (imports did log rows). No change
proposed — any workflow change is Phillip's call. Expect the flag to trip on
any day a narrator-code or draft PR merges.

## Work items for the Narrator / daily cleanup (prepared, not done)

From the two Dec 24 fill logs (jobs 159405991219 and 159673289031, read 12:49):

| Editor (keyword) | State | Exact fix |
|---|---|---|
| termite inspection harvest al | empty, critic hold | Narrow the Mississippi State "Signs of termite infestation" citation — it overreaches; limit it to indoor emergences and a few outdoor-origin Formosan swarmers, as the critic notes. |
| termite inspection homewood al | empty, critic hold | "Liquid soil treatments are another…" presents liquid treatment as an EnviroCare offering. Reword per the standing rule: Sentricon for new customers; liquid service continues only for existing liquid-program customers. |
| termite inspection hampton cove al | 62% (below floor) | Draft to improve on the next rotation pass. |

## AI visibility — unchanged; no new run in window

- BrightLocal: all four AIV reports last updated **Dec 21 15:00**
  (find_aiv_reports, read 12:48); they run weekly Mondays, so the next run is
  Mon Dec 28. The Dec 21 vs Dec 14 comparison is in the Dec 22 monitor doc.
- competitor-watcher: **no new open findings** since Dec 24 12:00 (Supabase
  `agent_findings`, read 12:51).
- NeuronWriter queries tagged NEEDS-PHILLIP: **0** (list-queries, read 12:52).

## llms.txt — verified live

https://www.envirocarellc.com/llms.txt returns **HTTP 200** (Manifold
seo_get_page, free, read 12:48). It names exactly four offices with the correct
phones: Alabaster (205) 940-6360 (company main line), Birmingham
(205) 991-2882, Alexander City (256) 234-6162, Huntsville (256) 937-7676.
"Last reviewed: December 22, 2026."

## NOT CHECKED

- The content of the 8 imported drafts (the daily Neuron cleanup reviews
  imports; this monitor only counts them).
- No Local Falcon read was needed this window (no scan has run since the last
  comparison and this monitor never starts one).
