# Neuron cleanup — 2026-12-09 (Wed)

**Review window:** Dec 8 ~13:45 UTC to Dec 9 ~19:57 UTC (about 30 hours). GitHub's cron fired about 10 to 11 hours late again, so Tuesday's runs landed early on Dec 9 UTC.

**Why this file is in the repo:** the Claude Project refused the write because it is full. Removing old docs there would make room again.

**In short:** the Narrator imported **0** drafts, and **0 editors changed** in the window. Content refresh ran but went **red**. I traced that to a bug in the workflow, fixed it in **draft PR #385**, and pushed one copy fix to **PR #382**. Four PRs are waiting for Phillip to decide whether to merge: #382, #383, #384 and #385.

## Agent runs

| Agent | Run | Result | Notes | Source |
|---|---|---|---|---|
| Neuron Narrator (fill) | 48197212852, Dec 9 00:34 UTC, 13 min | success | Checked 179 editors and **imported 0**. 2 errors, both stopped by its own guard: `how much does pest control cost in birmingham al` and `termite control vestavia hills al`, each for "no long-term contract". 25 editors were deferred | job log 147940012360; agent_runs 00:47 (`partial`) |
| content-refresh + blog-from-drafts + content-results | 48192518225, Dec 9 00:03 UTC, 15 min | **failure** | Opened #382 as `[GUARDS FAILING]`. The only failing guard was test:lastmod. 3 pages were refreshed, all by gpt-5.6-luna. **4 pages failed with "Unexpected end of JSON input"** (fixed by #383). 2 posts were upgraded to 90 and 3 drafts were parked | job log 147923749427; agent_runs 00:10 and 00:17 |
| neuronwriter-optimize | none | none (retired, as expected) | | gh api |
| agent_costs | Narrator: 7 rows, $1.75. content-refresh: 7 rows, $0.69. blog-from-drafts: 7 rows, $1.16. All claude-opus-5-5 | The Narrator cost logger works | **GPT spend is still not logged.** All 3 refreshes were GPT, and no GPT rows exist | execute_sql about 19:50 UTC |

## Drafts

**0 changed in the window.** Six read-only workers called get-content on all 282 list-queries rows (about 19:50 to 19:53 UTC). 281 returned content. 7905721f was empty `{}`, as before.

The newest revision anywhere is 83740be6 at Dec 8 02:33 UTC, which is before the window. **No draft fixes were needed.**

The workers did see many **old, unchanged** drafts (August to November) that still carry banned or outdated claims:
- free or $75 WDO
- "$45 per visit" mosquito, and a March–November season
- "unlimited", "same technician" and "safe" FAQs
- fire ant "one-year warranty" and "$150 covers most yards"
- crawlspace and bed bug offered as services
- Auburn/Opelika mosquito
- a placeholder "(555) 123-4567" in c66289f5
- Phillip named in 9db123fe
- many two-H1 merges

None of these was touched.

## PRs

| PR | Opened by | Tests | Commits pushed | Open questions |
|---|---|---|---|---|
| **#382** Content refresh Dec 9 | content-refresh workflow | Local 24/31 (sandbox-only set). CI guards **success** on 042a9965 | ba638103 (1958 line ×2), 042a9965 (map) | Merge? Is the fleas post's "follow-up visit two to three weeks out" real crew practice? `author: Kevin Wedgworth` predates this PR |
| **#385** (new, draft) | this pass | Local 24/31, test:lastmod PASS, CI guards **success** | 7c67d996 | Merge? Fixes the always-red refresh run |
| #383 | a Claude session | Local 24/31; test-nw-completer ✓; CI success | none | Merge? |
| #384 | a Claude session | Local 24/32; CI success; tsc 15 errors, the same count as main | none | Merge order with #382: both regenerate route-lastmod.json |

**#382 copy fix.** "Our family has been doing pest control in Alabama since 1958" became "The Wedgworth family's Alabama pest-control history began in Alexander City in 1958", in bug-bombs-foggers-do-they-work and fleas-in-house-no-pets.

The rest of both posts checks out:
- NAP is correct for all 4 offices.
- Interior is "when needed".
- Flea work is quoted after inspection.
- Sources are real.
- Internal links resolve.

**#385 code bug.** The guard step ran `npm test` on uncommitted refreshed copy. test:lastmod check B fails whenever the regenerated map differs from the file on disk, and the map was only regenerated after the commit. I reproduced it on main eb77d51f plus #382's data files: exit 1. Regenerating first gives exit 0.

The #382 audit comment's STATIC_LASTMOD explanation contradicts the CI log. I added a guard, `scripts/test-workflow-lastmod-order.mjs`, which fails on main's workflow.

Review comments: #382 6268105488 · #383 6268105789 · #384 6268106005.

## Needs Phillip

1. Merge #385, #382, #383 and #384. Re-run `node scripts/gen-route-lastmod.mjs` on whichever of #382/#384 merges second.
2. **GPT/Gemini spend in content-refresh is not in agent_costs.** This is the second week in a row.
3. `how much does pest control cost in birmingham al` has been rejected for the 6th run in a row. Tag it NARRATOR-SKIP?
4. Do you want a pass over the old, unchanged drafts listed above?
5. The Claude Project is full. Remove old docs there so these reports can go back to it.

## NOT CHECKED

- **Autosave revisions.** Only manual saves were checked.
- **Originality and plagiarism** beyond the agents' overlap figures.
- **Vercel previews.**
- **Live runs of #383 and #385.** The next Tuesday run will show them.
- **PRs #379 and #381**, which were updated before the window.
- **Editors changed after about 19:53 UTC.**
