# Neuron cleanup, 2026-12-11 (Fri)

Run started 19:49 UTC. Window: the last ~30 hours, from about 2026-12-10 13:50 UTC.
**Reading I took:** AGENTS.md is binding where it is newer than the task prompt. In particular, the Dec 1 ruling ("interior treatment when needed" on the bi-monthly plan) replaces the prompt's older "interior is NOT included" rule.
Filed as a docs PR because the Claude Project is full (project_write was refused for size).

## Agent runs

| Agent | Run | Result | Duration | Cost |
|---|---|---|---|---|
| neuronwriter-narrator (fill) | Actions 48732696685, schedule, 06:59 UTC | success. Supabase: `partial`, 42 checked, **1 imported**, 1 unscored error | 7m36s | 7 `agent_costs` rows, claude-opus-5-5, **$1.58** (the cost logger is working) |
| content-refresh / blog-from-drafts / content-results | none (Tuesday only) | — | — | — |
| neuronwriter-optimize (retired) | **none** | — | — | — |

Sources: `gh api …/workflows/<wf>/runs` and the job log 149805615002. Supabase `agent_runs` and `agent_costs`, both queried at about 19:50 UTC.

- The one error row was the compliance gate doing its job, not a bug. `apartment pest control huntsville al` was blocked for "No long-term contract", and its editor is unchanged.
- **Observation:** scheduled "14:00 UTC" fill runs are firing 15–17 hours late (Dec 10 05:02, Dec 11 06:59). There was no code fault. It looks like delay in GitHub's scheduled-run queue. It has not been fixed.

## Drafts

| Query | Keyword | Defect (quote) | Fix | Score before → after |
|---|---|---|---|---|
| edee85e0a19eb10d | apartment pest control birmingham al (Narrator auto-written) | 1958 line was not the approved one: "has been doing pest control in Alabama since 1958" | Replaced with the approved line plus "EnviroCare is now in its fourth generation" | 73 → 73 |
| " | " | Office address incomplete: "2120 16th Ave S in Southside" | Added "Ste 302" | " |

Fixed with import-content. A get-content re-read shows both fixes (revision `created` 2026-12-11T18:51:54, NeuronWriter clock). Everything else was checked against the canon and is clean: pricing ($35, $75 = 50% off $150, $70/visit, mosquito $45/$34 with eight treatments Mar–Oct), interior "when needed", the paid WDO report, the wasp-nest add-on, every internal link (each exists in the repo), and the EPA link.

## PRs

| PR | Tests | Commits pushed | Open question |
|---|---|---|---|
| **#398** content/neuron-gpt-batch3 (Claude, opened 16:56 today) | `npm test` 27/35 pass, 6 partial, 2 fail (similarity and listings, both sandbox-only). CI guards green; no Vercel Agent findings | **0d5caecd**: in the Huntsville hand draft, added NW, Ste 108 to the address; removed the unsupported "every service visit ends with notes on what was treated"; changed "technicians seal entry points" to "point out" | **The scores in the PR body did not reproduce.** green caps: 79 claimed, **27** re-scored (editor 66). termite treatment huntsville al: 76 claimed, **34** re-scored (editor 46). The Narrator keeps the higher editor, so merging changes neither editor. The 11 `$1M` sentence swaps are correct. Review comment posted (pullrequestreview-6305473857) |
| #396 | not re-run | none | The 12-10 22:15 merge only brought in main (#395, seasonal). No new agent content |
| #379, #381 | not re-run | none | The only updates in the window were Phillip's merges of main and regenerated lastmod files |
| #382, #384, #386, #397 | — | none | Last commit was before the window; re-checked by the 12-10 cleanup |

## NOT CHECKED

- **Direct GPT/Codex edits to NeuronWriter editors outside the Narrator.** `list-queries` `updated` does not move when content is saved: edee85e0 still shows Dec 9 after today's import. The only way to find edited drafts is get-content on all 353 queries, which was not feasible in one run. Reviewed instead: every editor the Narrator log says it wrote, plus the drafts in PR #398.
- NW-QA did not run (it runs on Mondays).
