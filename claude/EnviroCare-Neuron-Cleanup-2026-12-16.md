# Neuron cleanup, 2026-12-16 (Wed)

Run started 19:49 UTC. Window: the last ~30 hours. Work already covered by the 12-15 cleanup (about 19:50 UTC Dec 15) was not repeated.
This report is in the repo because the Claude Project is full: `project_write` refused it with "over its maximum size".

**Readings I took:**
- The 1958 line was held to the cleanup task's exact wording, as the 12-10, 12-11 and 12-15 cleanups did. The conflict with the repo guard is still open; see "Needs Phillip" 1.
- The Huntsville address was written as "7027 Old Madison Pike NW, Ste 108", following the task and the AGENTS.md table. `data/offices.ts` has no "NW"; see "Needs Phillip" 3.
- There were no open PRs. Phillip had already merged every agent PR in the window. So I reviewed the merged content-refresh diff (#415, now live), and the one defect I found came from live copy outside the window. It is fixed on a new branch (#417).

## Agent runs

| Agent | Run | Result | Duration | Cost (agent_costs) |
|---|---|---|---|---|
| content-refresh / blog-from-drafts / content-results (Tue 13:15 cron) | Actions 49735631887, **fired Wed 06:31 UTC** (~17h late) | success. Supabase: content-refresh `ok` (3 changed), blog-from-drafts `ok` (2 shipped), content-results `ok`. Opened **#415**, which **Phillip merged at 13:28 UTC**. Live | 9m55s | content-refresh $0.41 (4 Opus + 2 GPT rows); blog-from-drafts $0.91 (11 Opus + 6 GPT) |
| neuronwriter-narrator fill (Tue 14:00 cron) | 49738995400, **fired Wed 06:54 UTC** (~17h late) | success. Supabase `ok`: 79 checked, **2 imported** | 6m53s | — |
| neuronwriter-narrator fill (push, #404 merge) | 49794014795, 12:14 UTC | success. Supabase `ok`: 83 checked, **3 imported** | 7m13s | — |
| both Narrator runs | — | — | — | 10 rows, claude-opus-5-5, **$2.29**. Cost logger OK |
| neuronwriter-optimize (retired) | **none** | — | — | — |
| Narrator, Wed 14:00 cron | had not fired by 19:50 UTC | — | — | — |

Sources: `gh api …/workflows/<wf>/runs`, the job logs 153222894132, 153408633509 and 153211902443, and Supabase `agent_runs` and `agent_costs`, queried at about 19:55 UTC. Main CI (`guards`) is green on 65282aeb, and Vercel has deployed it.

- **The schedule delay is still about 17 hours.** Tuesday's 13:15 and 14:00 UTC crons ran Wednesday morning. GitHub's schedule queue causes this, not the code.

## Drafts (all 5 the Narrator auto-wrote in the window, every one reviewed)

| Query | Keyword | Defect (quote) | Fix | Score before → after |
|---|---|---|---|---|
| b0c909b539aafbc7 | fire ant treatment huntsville al (06:54 run, **rewrote the 12-15 fix**) | "The Wedgworth family has been doing pest control in Alabama since 1958" | Approved 1958 line | 72 → 72 |
| " | " | "office at 7027 Old Madison Pike serves" (no suite) | "7027 Old Madison Pike NW, Ste 108" | " |
| a6a43cdfbb9458ee | flea control huntsville al (06:54 run, **rewrote the 12-15 fix**) | the same unapproved 1958 line | Approved line | 72 → 72 |
| " | " | "7027 Old Madison Pike, Suite 108" (no NW) | "NW, Ste 108" | " |
| 066586401785ef02 | how long does a wdo inspection take alabama (12:14 run) | "The Wedgworth family has been doing pest control in Alabama since 1958" | Approved line | 80 → 80 |
| c6a9c02c364abf41 | german roach exterminator huntsville al (12:14 run) | "The family behind EnviroCare has been doing pest control…since 1958" | Approved line | 76 → 76 |
| " | " | "office at 7027 Old Madison Pike serves" | "NW, Ste 108" | " |
| 61f5f917a40aca9f | commercial termite inspection alabama (12:14 run) | "Terms for a commercial property are discussed after the building has been inspected." This follows the homes-only $1M sentence and implies commercial repair coverage | Sentence removed. The approved $1M sentence stays | 70 → 70 |
| " | " | "The family has been doing pest control in Alabama since 1958" | Approved line | " |

"Before" scores come from the Narrator run tables. "After" scores are what import-content returned at about 19:52 UTC; I did not make separate evaluate-content calls because each change was a single sentence. A get-content re-read shows every fix, at revisions created 18:52:48–18:54:33 on NeuronWriter's clock, which runs one hour behind UTC.

Also checked and clean in all five: the exact $1M sentence (WDO and commercial), the paid WDO report vs the free termite inspection, Sentricon-only for new termite customers, prices ($35/mo on 12-month ACH, $75 = 50% off $150, $70/visit, fire ant "as low as $150", flea, roach and commercial quoted), "interior treatment when needed", NAP pairs for all four offices, citations (all 14 URLs are in `editorial-sources.json`), and internal links (all routes and blog slugs exist).

## PRs

| PR | By | Tests | Pushed | Open question |
|---|---|---|---|---|
| #415 content refresh Dec 16 (**merged, live**) | content-refresh workflow | Main CI `guards` success | none | Diff reviewed: VA-loan post, Huntsville flea post, /alabaster, /calera, /mt-laurel. No blocking defect. It uses the guard-approved 1958 form ("Our family has been doing pest control in Alabama since 1958"), so it is affected by Needs Phillip 1. The VA claims ("Alabama is statewide for VA WDI"; "2022 VA policy update" lets the veteran pay) were **not independently verified** |
| #382, #404, #405, #406, #412, #416 | various | merged by Phillip 12:07–12:58 UTC | none | Main is green after these merges |
| **#417 (new, draft)** | Claude | Local `npm test` 31/42 (the only failures are sandbox-only similarity and listings); test:compliance 146/146; test:source PASS | 2 commits | **Merge?** Fixes live /bessemer and /mccalla FAQ: "Homes on the plan carry up to $1,000,000" (reads as every plan home, live since Nov 28). Also fixes the contradictory mosquito line on /mccalla and /sylacauga, "it does not reduce mosquitoes". Closes two guard gaps, with tests: the rule needed a quantifier, and scan-source applied carve-outs to whole 6,000-character city-record lines. The old copy now fails test:source |

## Needs Phillip

1. **Decide the 1958 line. It is now causing daily churn.** The Narrator wrote the guard-approved form ("the family has been doing pest control in Alabama since 1958") again in all 5 drafts. On fire ant and flea it **overwrote yesterday's cleanup fix**. #415 put the same form live on two new posts. Either:
   - approve that form (the guard and `agents/knowledge/brand.md` already treat it as fine), and the cleanup stops "fixing" it; or
   - keep only "The Wedgworth family's Alabama pest-control history began in Alexander City in 1958", and the guard (`scripts/test-compliance-guarantee.mjs:172`) and the Narrator's knowledge need changing.
2. **Merge #417?**
3. **Huntsville address format.** `data/offices.ts` has "7027 Old Madison Pike, Ste 108" with no NW. AGENTS.md and the cleanup task say "NW". The site and the drafts should match one form.
4. Still open from 12-15: the fire-ant "one-year warranty" in live city copy.

## NOT CHECKED

- **Direct GPT/Codex edits to other NeuronWriter editors.** `list-queries` `updated` does not move on content saves, so they cannot be listed. Reviewed instead: every editor named in both Narrator logs.
- The VA-loan factual claims in #415, as above. No web check was run.
- NW-QA: no run in the window. The Vercel orchestrator runs it on Mondays.
- CI on #417 was still running when this was written.
