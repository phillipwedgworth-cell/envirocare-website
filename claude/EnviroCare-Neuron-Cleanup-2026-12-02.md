# EnviroCare — Neuron cleanup, 2026-12-02

This is the scheduled cleanup pass. It ran about 19:48–20:06 UTC on Dec 2. The review window starts Dec 1 at 12:00 UTC, which overlaps the end of yesterday's pass (it checked editors up to about 19:55 UTC on Dec 1).

## Agent run status

| Agent | Run | Conclusion / duration | Result | Source |
|---|---|---|---|---|
| Neuron Narrator (schedule) | 46879707796, Dec 2 12:18 | success, 9 min | 98 editors checked. **0 imported**; 5 candidates tried, none kept. 2 errors: `carpenter ants vs termites alabama` fetch failed; `how much does pest control cost in birmingham al` blocked by its own guard (bare $75), editor unchanged. That keyword has now been rejected in **5 consecutive runs** | job log 143455180989; agent_runs 12:27 |
| Neuron Narrator (push) | 46642152168, Dec 1 12:02 | success, 10 min | Covered by yesterday's pass | gh api runs |
| content-refresh + blog-from-drafts + content-results | 46874463302, Dec 2 11:46 (the Tuesday cron, which fired Wednesday) | success, 9 min | Opened **PR #374**. 3 pages refreshed (/services/commercial, /opelika by GPT, /services/tick-control). **/services/flea errored: "Unexpected end of JSON input"**. 2 posts upgraded; 2 drafts parked | job log 143436889479 |
| neuronwriter-optimize | — | **no runs** (retired, correct) | | gh api workflows/neuronwriter-optimize.yml/runs |
| agent_costs | Narrator Dec 2 12:00: 6 rows, $1.45 (Dec 1 12:00: 7 rows, $1.71). content-refresh: 3 rows, $0.29. blog-from-drafts: 4 rows, $0.68. All claude-opus-5-5 | **the cost logger is working** (the Narrator logged spend with 0 imports, as it should) | | execute_sql about 19:52 UTC |

The GPT refresh of /opelika logged **no agent_costs row**. Only claude-opus-5-5 rows exist for content-refresh in the window, so GPT and Gemini spend through content-refresh is not logged. This needs checking. It is not a Narrator regression.

## Drafts: 0 changed by agents in the window

Four read-only workers called get-content on all 282 queries that list-queries returns (71 + 71 + 71 + 69, about 19:53 UTC). **The only revision dated after Dec 1 12:00 UTC is 83740be6 at 19:02:09**, which is yesterday's own cleanup fix. The latest revision on any other editor is 132585cf at Dec 1 03:15. No editor was written by the Narrator, GPT/Codex or anyone else in the window. 7905721f is still an empty `{}`.

I spot-read b632f6fe (`pests after rain alabama`, created Nov 30 18:53), because blog-from-drafts parked it for "no long-term contract". The saved editor does **not** contain that phrase; the model's rewrite introduced it. The draft is clean, so I made no change.

## PRs

| PR | Opened by | Tests | Commits pushed | Open questions |
|---|---|---|---|---|
| **#374** Content refresh Dec 2 | content-refresh workflow (github-actions[bot]) | Local `npm test`: 24/31. The 2 failures (similarity, listings) and 3 partials (breadcrumbs, og, tracking) are sandbox-only; page-refresh is partial because there is no build. CI `guards`: failed on the `next/font` Google-font flake, re-ran once via REST, then **success** (run 46957768300, attempt 2). Before my push, CI had **not run at all** on this bot PR (`action_required`). | **023f261** (copy) and **a706a07** (guards and writer) | See below |
| #372 fleet API pull (draft) | a Claude session; new commit fd8a8909 on Dec 2 16:27 | Local `npm test` on fd8a8909: 24/31, the same sandbox-only set. CI guards success. No Vercel Agent comments. No customer-facing copy | none | Merge is Phillip's call (apply `supabase/fleet-api.sql` first) |
| #373 | yesterday's cleanup report | — | — | — |

### #374: defects found and fixed (re-read on the branch with `git show FETCH_HEAD`, about 20:05 UTC)

| Where | Defect (quote) | Fix |
|---|---|---|
| /opelika (gpt-5.6-luna) | "call … mosquito control, rodent control … (256) 234-6162" | Mosquito and tick removed; now "Mosquito and tick service is not offered in Opelika or Auburn." Your 11-28 ruling; cities.ts `hidePrograms` |
| /opelika | "mosquitoes, fleas, and ticks require separate outdoor control services" | Now "Flea work is quoted separately after an inspection." |
| /opelika ×2 | (256) 234-6162; the page and header advertise (334) 332-3321 | Changed to (334) 332-3321 |
| /services/commercial | "The same Alabama family has handled residential and commercial work since 1958" | Changed to the approved 1958 line |
| data-center handover post; prepare-home post | A second `updatedAt: "2026-10-29"` overrode the new date (TS1117; Vercel Agent finding) | Removed |
| both posts | A body `<h1>` after the lede: two H1s on the page | Removed |

NeuronWriter scores were not re-run for these edits: they are repo copy, not editors. The edits remove 6 words and change 3.

### Guards that reported clean on the defects above, now fixed (a706a07)

- `agents/lib/editorial-quality.mjs`: any `<h1>` after the lede, or a second one in an editor draft, now fails. Before, only the start of the body was checked.
- `scripts/test-blog-post-compliance.mjs`: a repeated record field or a body `<h1>` now fails. `next build` skips type checks, so TS1117 never surfaced.
- `scripts/test-page-refresh.mjs`: a refresh on a city may not offer a program in that city's `hidePrograms`. On a service city (Auburn/Opelika) it may only dial that city's own number. Both are read from the data files, with a self-test.
- `agents/blog-from-drafts.mjs` `replacePost`: the code bug behind the duplicate. It matched only single-quoted `updatedAt`. It now replaces either quote style and refuses a body H1.

I added tests for each, and checked that they fail on the PR's original content and on the old writer.

## Needs Phillip

1. **Merge #374?** Its guards are green after the fixes. My review is on the PR as a comment (review 6158020551).
2. **Service-page phone:** /services/tick-control and /services/commercial say "Birmingham … Jefferson County, call (205) 940-6360". Company-wide service pages may use the main line, but Jefferson County city pages carry 991-2882. Leave it, or switch it?
3. **`how much does pest control cost in birmingham al`:** rejected 5 runs in a row. Tag it NARRATOR-SKIP? (Raised yesterday too.)
4. **GPT/Gemini spend in content-refresh** is not in agent_costs.
5. **/services/flea refresh** failed with "Unexpected end of JSON input", probably a truncated or empty model reply. It will retry next week; this report does not fix it.
6. `prepare-home-for-pest-control` shows `author: 'Kevin Wedgworth'`. This predates this PR, and I made no change. It is noted only because the canon says never to name an employee in drafts.

## NOT CHECKED

- **Originality and plagiarism** beyond the agent's own 8-word overlap figures. No tool is available.
- **Vercel previews** of #374, and NeuronWriter re-scores of the edited repo copy.
- Editors changed after about 19:53 UTC.
- Whether the Dec 1 12:02 Narrator run's drafts changed since yesterday. The worker sweep shows they did not.
