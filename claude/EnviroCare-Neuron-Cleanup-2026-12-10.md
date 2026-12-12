# Neuron cleanup — 2026-12-10 (Thu)

**Review window:** Dec 9 ~19:53 UTC (where the 12-09 pass stopped) to Dec 10 ~20:20 UTC. Agent runs are counted over the last 30 hours.

**Why this file is in the repo:** the Claude Project refused the write again because it is full (project_write, ~20:25 UTC).

**In short:** the Narrator ran and imported 3 drafts. Another 8 editors changed outside the Narrator. All 11 carried defects; the most common was a non-approved 1958 line. All 11 are fixed and re-read, and no score dropped. On PR #396 I pushed one code fix (critic word cap). No PR is merged; merging is Phillip's call.

## Agent runs

| Agent | Run | Result | Notes | Source |
|---|---|---|---|---|
| Neuron Narrator (fill) | 48475683474, Dec 10 04:56 UTC, 7 min | success | Checked 40 editors and imported 3: annual termite inspection renewal alabama (80%), ant exterminator huntsville al (71%), ant exterminator birmingham al (68%). 0 errors. 235 editors deferred | job log 148910536638; agent_runs 05:02 `ok` |
| Narrator cost logger | 6 rows, claude-opus-5-5, $1.40 | ok | Rows exist for a run that wrote drafts, so the logger did not regress | agent_costs, execute_sql ~19:50 UTC |
| content-refresh, blog-from-drafts, content-results | none in window | — | Tuesday's run (48192518225, Dec 9 00:03) was covered by the 12-09 report. The #383/#385 fixes and GPT/Gemini cost logging (72aa804) merged to main Dec 10 | gh api |
| neuronwriter-optimize | none | none (retired, as expected) | | gh api |
| NW-QA | none in window (Mondays) | — | | agent_runs |

**Also seen:** 71 new NeuronWriter queries were created Dec 9 21:11–21:15 UTC through the app (source `neuron`), so they were not created by the Narrator. 60 of them are still empty. They used monthly quota. Who created them is not recorded.

## Drafts

Read-only workers called get-content on all 353 list-queries rows between about 19:50 and 19:56 UTC, with 0 errors. 61 rows were empty `{}`. 14 rows had a revision newer than Dec 9 12:00 UTC: 3 from the Narrator and 11 from manual saves made Dec 9 22:19 to Dec 10 00:35 UTC.

Each fix was evaluated before and after with evaluate-content, imported, then re-read with get-content and compared to the fixed HTML. All 11 printed MATCH; the new revisions are dated 19:02–19:05 by NeuronWriter's clock, which runs about an hour behind.

| Query | Keyword | Defect (quote) | Fix | Score before → after |
|---|---|---|---|---|
| 56a971c0cd386ea6 | annual termite inspection renewal alabama (Narrator) | "Our family has been doing pest control in Alabama since 1958" | Approved 1958 line | 80 → 80 |
| a94d5f3d38ab2192 | ant exterminator huntsville al (Narrator) | "our family has been doing pest control in Alabama since 1958" | Approved 1958 line | 71 → 71 |
| 6fb9d1d200538a1e | ant exterminator birmingham al (Narrator) | 1958 line; "a local person answers the phone" (an unverified promise) | Approved 1958 line; "you reach a local office" | 68 → 68 |
| 638c1849a9bf26e7 | termite treatment cost birmingham al | "the Wedgworth family has worked in Alabama pest control since 1958" | Approved 1958 line | 56 → 56 |
| 80a413dd1f9a2fdc | termite treatment cost huntsville al | 1958 line; "On qualifying homes, a repair agreement includes up to $1,000,000" (reads as automatic) | Approved 1958 line; the exact approved $1M sentence | 59 → 59 |
| b56b087214efc80e | pest control cost huntsville al | 1958 line | Approved 1958 line | 57 → 57 |
| 74f99ba31f64ed75 | termite inspection cost alabama | 1958 line | Approved 1958 line | 65 → 65 |
| e2cafcb9bdf433c7 | wdo letter cost alabama | 1958 line; the 90-day rule stated as "treats it at no charge." with its conditions left out | Approved 1958 line; added ", subject to the rule's conditions" (as /wdo-letter-checklist-alabama words it) | 56 → 56 |
| 70b6c8dbf30e03ac | va loan termite inspection alabama | Same two defects | Same two fixes | 73 → 74 |
| 13e94ff02498f56e | how long is a wdo letter valid in alabama | Same two defects | Same two fixes | 60 → 60 |
| 6303bf234d8a794a | what happens if a house fails a wdo inspection alabama | Same two defects | Same two fixes | 57 → 57 |

**Clean, no change:**
- **2a835952f99dc211** (Birmingham pest control cost, re-saved Dec 9 22:19): prices match pricing.ts.
- **7905721f274f865b** (Vestavia termite, re-saved Dec 9 22:19): mirrors the live `/vestavia-hills-termite-control` page.
- **0aa0bd5d0b402eb3** (termite bond huntsville al, saved Dec 9 23:47).

**Checked and left as is:**
- **Close-but-not-exact $1M wording.** In b56b, 74f9, 638c, 6303, 70b6 and 0aa0 the sentence reads "some include up to $1,000,000 in EnviroCare damage repair coverage, subject to inspection and approval…". Each names EnviroCare, sits next to "most are retreatment-only", and does not say warranty or guarantee.
- **Facts verified against the repo:**
  - Pest + Mosquito at $69, against pricing.ts.
  - "Sentricon Certified Specialist" and "EnviroCare Pest Services", against brand.md.
  - Every external URL in the 3 Narrator drafts is in agents/knowledge/editorial-sources.json.

## PRs

| PR | Opened by | Tests | Commits pushed | Open questions |
|---|---|---|---|---|
| **#396** agent run-log / NW-QA budget | a Claude session (fix/wed-2026-12-09) | Local 29/37 guards fully passed. The only failures were test:similarity and test:listings, the sandbox-only pair. CI guards green on 94586d7c | **18e6fcd**: critic word cap now counts the same pages as the worker. test:nwqa-budget 10/10, and the new case fails on the old code | Merge? **The PR is `dirty`: a conflict in the `scripts/run-guards.mjs` GUARDS list.** Keep both sides' entries |
| #382 Content refresh Dec 9 | content-refresh workflow | Local 26/34, same two sandbox-only failures. CI guards green on c50a6361 | none | Merge? The flea follow-up question is resolved by 93190c67 |
| #384 HSV/BHM termite links | a Claude session | Local 26/35, same two failures. CI guards green on 4d55ebba | none | Merge order with #382: re-run gen-route-lastmod on whichever merges second |

Review comments: #396 6287406955 · #382 6287407180 · #384 6287407437.

**Vercel Agent finding on #396** (comment 4873201131, agents/neuronwriter-qa.mjs:224): confirmed in the code. The worker used `wordCap(results.length)`; the critic used `rubricFor(results.filter(r => !r.error).length)`. Fixed in 18e6fcd.

## Needs Phillip

1. Merge #396 (resolve the run-guards.mjs conflict), #382 and #384.
2. Who created the 71 NeuronWriter queries on Dec 9 at 21:11 UTC? They used monthly quota, and 60 are still empty.
3. **Older carry-over from 12-09:** old unchanged drafts that still carry banned claims (free WDO, "$45 per visit", "unlimited", fire ant warranty and so on). None were touched.

## NOT CHECKED

- **Source pages for three legal and VA claims.** The pages could not be fetched: WebFetch to admincode.alaleg.gov and benefits.va.gov was refused for lack of permission. The claims are:
  - r. 80-10-9-.16 on termite agreement terms (13e94ff02498f56e).
  - The June 2022 VA change letting the veteran pay for the inspection (70b6c8dbf30e03ac).
  - The VA's "entire state" listing for Alabama (70b6, 74f9, 13e9).
  
  The 90-day provision itself matches the repo's verified wording on /wdo-letter-checklist-alabama.
- **Autosave revisions.** Only manual saves were checked.
- **Originality and plagiarism.**
- **Vercel previews.**
- **CI on 18e6fcd.** It had not finished when this was written.
- **PRs #379, #381 and #386.** They were not updated in the window by an agent.
