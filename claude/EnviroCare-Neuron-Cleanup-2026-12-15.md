# Neuron cleanup, 2026-12-15 (Tue)

Run started 19:49 UTC. Window: the last ~30 hours, from about 2026-12-14 13:50 UTC. Work already covered by the 12-14 cleanup (#403, about 20:00 UTC Dec 14) was not repeated.
**Readings I took:**
- AGENTS.md is binding where it is newer than the task prompt (the Dec 1 ruling: "interior treatment when needed" on the bi-monthly plan).
- The 1958 line was held to the prompt's exact wording, as the 12-10 and 12-11 cleanups did. This conflicts with the repo guard; see "Needs Phillip".

## Agent runs

| Agent | Run | Result | Duration | Cost |
|---|---|---|---|---|
| neuronwriter-narrator (push, after the #398 merge) | Actions 49459294877, 03:58 UTC | success. Supabase `ok`: 43 checked, **3 imported** (2 hand drafts from #398, 1 auto-lifted) | 5m39s | — |
| neuronwriter-narrator (score; Monday 13:00 cron) | 49517982071, **fired Tue 10:23 UTC** | success. Supabase `ok`: 353 queries, best 99% | 5m49s | — |
| neuronwriter-narrator (fill; Monday 14:00 cron) | 49526958439, **fired Tue 11:13 UTC** | success. Supabase `partial`: 79 checked, **2 imported**, 1 error | 8m36s | — |
| all three Narrator runs | — | — | — | 11 `agent_costs` rows, claude-opus-5-5, **$2.53** (the cost logger is working) |
| content-refresh / blog-from-drafts / content-results | **none yet.** The Tue 13:15 cron had not fired by 19:50 UTC | — | — | 0 rows |
| neuronwriter-optimize (retired) | **none** | — | — | — |

Sources: `gh api …/workflows/<wf>/runs` and the job logs 152252079483, 152449605843 and 152480911757. Supabase `agent_runs` and `agent_costs` were queried at about 19:52 UTC.

- **Scheduling delay is getting worse.** Monday's 13:00 and 14:00 UTC crons fired about 21 hours late, on Tuesday morning. On Dec 10 and 11 they were 15–17 hours late. There was no Narrator fill run on Monday Dec 14 itself. Today's content-refresh had not started 6.5 hours after its cron time. There is no code fault. This is GitHub's scheduled-run queue. The last content-refresh (Dec 9, run 48192518225) **failed**, and its PR #382 is still `[GUARDS FAILING]`.
- The one error row was the compliance gate doing its job. `apartment pest control huntsville al` was blocked for "No long-term contract", and its editor is unchanged.

## Drafts

| Query | Keyword (source) | Defect (quote) | Fix | Score before → after |
|---|---|---|---|---|
| 6fb9d1d200538a1e | ant exterminator birmingham al (Narrator auto-lifted) | "The family has been doing pest control in Alabama since 1958" | Approved 1958 line + "now in its fourth generation" | 70 → 70 |
| " | " | "2120 16th Ave S, just off the Southside" (no suite) | Added "Ste 302" | " |
| a6a43cdfbb9458ee | flea control huntsville al (Narrator auto-written) | Same unapproved 1958 line | Approved line | 68 → 68 |
| " | " | "7027 Old Madison Pike, Suite 108" (no NW) | "7027 Old Madison Pike NW, Ste 108" | " |
| b0c909b539aafbc7 | fire ant treatment huntsville al (Narrator auto-written) | "The family behind EnviroCare has been doing pest control…since 1958" | Approved line | 65 → 65 |
| " | " | "office at 7027 Old Madison Pike serves" | Added "NW, Ste 108" | " |
| 39d7064c83f91d87 | termite inspection huntsville al (**GPT direct edit**, #404) | "Mosquito control and rodent control are available as separate services" | Rodents are part of the pest program; mosquito stays the add-on | 74 (GPT's figure, not re-measured) → 71 |

"Before" scores come from the Narrator run tables. "After" scores are what import-content returned. A get-content re-read shows every fix, at revision `created` 18:52–18:54 on NeuronWriter's clock.

**Clean, no change:**
- c2824e2f5de9a87c (green caps, #398 hand draft)
- 4240bbab5be67954 (termite treatment huntsville al, #398 hand draft)
- 57e1df17fa2ccad0 (wdo inspection madison al, GPT direct edit)

Checked in those drafts: the exact approved $1M sentence, "most agreements are retreatment-only", the paid WDO report, Sentricon-only for new termite customers, pricing ($35, $75 = 50% off $150, $70/visit, mosquito $45/$34 with eight treatments Mar–Oct, fire ant as low as $150 / $150 minimum), interior "when needed", and the citations (all in `editorial-sources.json`) and internal links (all exist in the repo).

## PRs

| PR | By | Tests | Pushed | Open question |
|---|---|---|---|---|
| **#404** four GPT priority drafts | GPT | Guards had failed `test:lastmod`, a real failure. After the fix: local 33/40; the only failures are similarity and listings (sandbox-only) | **656bc37c** (merged main, regenerated route-lastmod). No copy change | Merge? The repo drafts are clean. Review 6359097525 |
| **#412** GPT SpyFu + Neuron revision packet | GPT | Guards failed in `next/font` (flake). **Re-run once, attempt 2 = success** | none | Docs-only packet. Drafts A–E have no blocking defects, but each replaces high-traffic live copy and needs a retained-copy check before anyone implements it. Review 6359097756 |
| #405 site name "EnviroCare Pest Services" | Claude | Local 32/39 (sandbox-only failures); CI green | none | Merge? Also edits the AGENTS.md brand line |
| #406 Madison "only pest company" claim | Claude | Local 32/39; CI green | none | Merge? The PR itself asks whether the three named Madison testimonials are real |
| #410 SpyFu weekly pull | Claude | Local 32/40; CI green | none | The Vercel Agent finding (billed rows lost after a later-page failure) was verified fixed at `agents/spyfu-api-pull.mjs:236`, with a test |
| #401, #384 | Phillip | not re-run | none | The only in-window commits were Phillip's merges of main and lastmod files |

## Needs Phillip

1. **The 1958 line: the guard and this task disagree.** `scripts/test-compliance-guarantee.mjs:172` marks "the family has been doing pest control in Alabama since 1958" as APPROVED phrasing, and `data/cities.ts` and the chatbot prompt use it. This cleanup task allows only "The Wedgworth family's Alabama pest-control history began in Alexander City in 1958." The Narrator wrote the guard-approved form in all three of today's auto drafts, and in drafts on Dec 10 and Dec 11. Pick one. If the guard's wording is fine, this cleanup should stop "fixing" it. If not, the guard and `agents/knowledge/brand.md` need changing. I did not touch the guard.
2. **"one-year warranty" on fire ant treatment is live on site pages.** There are 30 occurrences in `data/cities.ts` and elsewhere, which arrived with content refresh #335 (Nov 24). "Warranty" is banned language in the cleanup rules, but `data/pricing.ts` says nothing about it. Is a one-year fire-ant warranty a real offer? Not changed: it is outside the window and it is live-site copy.
3. "EnviroCare Pest Services" appears in Narrator drafts. #405 proposes it as the published site name. Left as-is pending that merge.

## NOT CHECKED

- **Other direct GPT/Codex edits to NeuronWriter editors.** `list-queries` `updated` does not move on content saves. Reviewed instead: every editor in the Narrator logs, plus the two that #404 names.
- Content-refresh output. Nothing ran in the window.
- NW-QA. No run in the window; the Vercel orchestrator runs it on Mondays.
