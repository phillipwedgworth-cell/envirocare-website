# Neuron cleanup, 2026-12-17 (Thu)

The run started at 19:49 UTC. The window was the last ~30 hours, from about 13:50 UTC Dec 16. Work the 12-16 cleanup (#418, about 19:50 UTC Dec 16) had already covered was not repeated.
This report is in the repo because the Claude Project is full: `project_write` refused it with "over its maximum size".

**Readings I took:**
- I held the 1958 line to the cleanup task's exact wording, as the 12-10 through 12-16 cleanups did. It is still open; see Needs Phillip 1.
- I treated #419 and #420 as agent/Codex PRs (patch-pack and "Summary / Validation" format), even though the commits are authored under Phillip's account.

## Agent runs

| Agent | Run | Result | Duration | Narrator cost (agent_costs) |
|---|---|---|---|---|
| neuronwriter-narrator fill (cron) | Actions 49916490017, 22:05 UTC Dec 16 | success. Supabase `partial`: 109 checked, **2 imported**, 2 errors (one `fetch failed`, one compliance gate "No long-term contract") | 8m33s | — |
| neuronwriter-narrator fill (push, #425 merge) | 50047513179, 11:58 UTC Dec 17 | success. Supabase `partial`: 112 checked, **0 imported**, 3 errors (gate: "same technician" ×2, and `fetch failed`) | 7m48s | — |
| neuronwriter-narrator fill (cron) | 50131058734, 18:51 UTC Dec 17 | success. Supabase `partial`: 112 checked, 0 imported, **2 held by critic**, 1 gate error | 9m27s | — |
| all Narrator runs since 12:14 Dec 16 | — | — | — | 24 rows, claude-opus-5-5, **$5.32**. The cost logger works |
| content-refresh / blog-from-drafts / content-results | none in the window (the Dec 16 run was covered by #418) | — | — | — |
| neuronwriter-optimize (retired) | **none** | — | — | — |

Sources: `gh api …/workflows/<wf>/runs`, job logs 153843466124, 154285258340 and 154578183271, and Supabase `agent_runs` and `agent_costs`, queried at about 19:52 UTC.

**Code bug found: the new critic (#425) held both of its first reviews because its reply was cut off.** Both critic rows (agent_costs 11448 and 11450) show `output_tokens` = 1500, which is exactly the critic's `max_tokens`. The JSON was truncated and parsed as "not readable JSON", so both drafts were held with no usable reason, at about $0.16 a review. The code fails closed, so no bad copy got in. But the critic has not yet produced one real verdict. **Fix: #428 (draft).** It raises the cap to 4000, asks for at most 8 short problems, and reads `stop_reason`. A truncated "revise" keeps the complete problem strings and goes through the rewrite, which still needs a full second review. Anything else truncated is held, with a reason that says "truncated". Tests are added. The cap assertion fails on the old code. Local `npm test` is 33/44, with only the sandbox-only failures.

## Drafts (both of the window's auto-written imports were reviewed)

| Query | Keyword | Defect (quote) | Fix | Score before → after |
|---|---|---|---|---|
| 0d9adbcd3b6f2c07 | move in pest control birmingham al (22:05 run) | "The family behind EnviroCare has been doing pest control in Alabama since 1958" | Approved 1958 line | 76 → 76 |
| " | " | "Our Birmingham office at 2120 16th Ave S serves" (no suite) | "2120 16th Ave S, Ste 302" | " |
| 13e94ff02498f56e | how long is a wdo letter valid in alabama (22:05 run) | "The Wedgworth family has been doing pest control in Alabama since 1958" | Approved 1958 line | 74 → 74 |

"Before" scores come from the run-49916490017 table. "After" scores are what `import-content` returned. A `get-content` re-read shows both fixes at revisions created 18:52:07 and 18:52:32 on NeuronWriter's clock, which runs one hour behind UTC.

Also checked, and clean in both drafts:
- the exact $1M sentence;
- a paid WDO report vs a free termite inspection, and "EnviroCare confirms the current WDO fee";
- prices: $35/mo on 12-month ACH, $75 = 50% off $150, $70 per visit, mosquito $45/mo or $34 with a pest plan, eight treatments Mar–Oct, "reduce";
- interior treatment "when needed", flea and tick quoted;
- NAP for all four offices;
- the EPA source, which is in `editorial-sources.json`;
- every internal link (all routes and blog slugs exist).

**Confirmed untouched:**
- `move in pest control huntsville al` (9d2a3d5200a6ae42): Dec 13 revision.
- `office pest control birmingham al` (54567bb14c1936be): `{}`, never saved.
- `office pest control huntsville al` (7b352d7d17564de3): `{}`.

## PRs

| PR | By | Tests (local) | Pushed | Open question |
|---|---|---|---|---|
| **#428 (new, draft)** | Claude, this pass | 33/44 (sandbox-only failures) | d308dba | Merge? Critic truncation fix (above) |
| #419 December maintenance and SEO patches | Codex-style patch pack | CI `guards` had failed `test:lastmod` only. After the push, 36/45 locally, with sandbox-only failures | **b4125206** (merges main) + **49296b0f** (regenerates `route-lastmod.json`). No copy change | Merge? Vercel Agent finding at `review-responder.mjs:240` **verified, still open**: a thrown `fetch` after Resend accepts is treated as "not sent", so a retry can email a duplicate draft to Phillip. Low severity, not fixed. New titles say "Family-Owned Since 1958" (Needs Phillip 1). Review 6399127198 |
| #424 Hampton Cove "how often" FAQ (`site-autofix`) | website manager | 33/44 (sandbox-only) | none | Copy is clean. **Auto-merge is blocked** by `Vercel – envirocare-website` failing on 78c2db6. The build log is a 404 through the connector, and main's previews pass. Needs a Redeploy or a real commit. Review 6399127396 |
| #420 morning-brief upsert + backup cron | Codex-style | 31/42 (sandbox-only); CI green | none | Merge? No copy. Review 6399127595 |
| #426 Neuron/AIV monitor report (docs) | Claude monitor | CI green | none | Work item C.1 rests on a wrong premise: "same technician" was only in rejected candidates, not in the editors. Corrected in review 6399127766 |
| #417, #418 | Claude, 12-16 cleanup | CI green; no new commits | none | Still waiting on Phillip |

## Needs Phillip

1. **The 1958 line, still the top churn item.** Both of today's auto drafts used the guard-approved form again. #419 adds "Family-Owned Since 1958" to three page titles, which `brand.md` approves. Pick one wording so the Narrator, the guard and this cleanup agree.
2. **Merge #428**, or the critic keeps holding drafts for no reason. Each fill run costs about $0.16 per review.
3. **#424 is stuck behind a failed preview** on the secondary Vercel project.
4. Still open from 12-16: Huntsville "NW" in `data/offices.ts`, and the fire-ant "one-year warranty" in live city copy.

## NOT CHECKED

- **Direct GPT/Codex edits to other NeuronWriter editors.** `list-queries` `updated` does not move when content is saved; the newest `updated` value is Dec 9. Reviewed instead: every editor named in the three Narrator logs.
- The Vercel build log for #424's failed preview: the connector returns 404 for both team id and slug.
- CI on #428 and on the #419 push was still running when this was written.
- NW-QA: no run in the window. It runs Mondays from the Vercel orchestrator.
