# Neuron cleanup, 2026-12-18 (Fri)

The run started at 19:49 UTC. The window was the last ~30 hours, from about 13:50 UTC Dec 17. Work the 12-17 cleanup (#429) had already covered was not repeated.

This report is in the repo, on the #429 branch, because the Claude Project is full: `project_write` refused it at about 19:56 UTC.

**Result:** the Narrator imported no drafts, so no draft needed fixing. It is running and spending money, but two bugs in its own code are throwing its drafts away. Both fixes are waiting as draft PRs: #428 (Dec 17) and #431 (new today).

## Agent runs

| Agent | Run | Result | Duration | Cost (agent_costs) |
|---|---|---|---|---|
| neuronwriter-narrator fill (cron) | Actions 50131058734, 18:51 UTC Dec 17 | success. Supabase `partial`: 112 checked, 0 imported, 2 held by critic, 1 gate error (already covered by #429) | 9m31s | 8 rows, $1.67 |
| neuronwriter-narrator fill (cron) | Actions 50362958053, 18:40 UTC Dec 18 | success. Supabase `partial`: 111 checked, **0 imported**, **2 held by critic**, 3 errors (one `fetch failed`, two gate rejections) | 8m06s | 7 rows, $1.44, claude-opus-5-5. The cost logger works |
| content-refresh / blog-from-drafts / content-results | none in the window (last run Dec 16) | — | — | — |
| neuronwriter-optimize (retired) | **none** | — | — | — |

Sources: `gh api …/workflows/<wf>/runs`, both job logs, and Supabase `agent_runs` and `agent_costs`, all read at about 19:50 UTC.

### Bug 1, still live: the critic's replies are cut off (fix: #428)

Both of today's critic reviews (agent_costs 11458 and 11461) stopped at exactly 1,500 output tokens, the cap. That makes 4 of 4 reviews since the critic went live on Dec 17. Each one held its draft as "not readable JSON". **Until #428 merges, the critic is holding every draft it reviews.** No bad copy gets in, because it fails closed.

### Bug 2, found today: the prompt approves a sentence the gate rejects (fix: #431)

- **Contract line.** The writer prompt in `agents/lib/compliance.mjs` marked "No long-term contract when you pay per visit; …" as APPROVED. The gate and `brand.md` both ban every contract-free claim. I ran that sentence through the gate and it was rejected. It cost two of today's five attempts: `cricket control alabama` and `move in pest control huntsville al`.
- **"Same technician".** The prompt never said the gate rejects this phrase, even in a question. It cost three drafts on Dec 17.
- **Fix.** The prompt now bans both and gives wording that passes. A new test runs every sentence the prompt gives the writer to copy through the gate, and it fails on the old prompt. The gate is unchanged.

## Drafts

No editor was changed by an agent in the window, as far as could be checked:

| Query | Keyword | Today's attempt | Saved revision (get-content, ~19:51 UTC) |
|---|---|---|---|
| 3064085cecfc843a | apartment pest control huntsville al | held by critic | Dec 12, unchanged |
| 54567bb14c1936be | office pest control birmingham al | held by critic | `{}`, never saved |
| 746491ba292b77f3 | cricket control alabama | gate rejected | Dec 1, unchanged |
| 9d2a3d5200a6ae42 | move in pest control huntsville al | gate rejected | Dec 13, unchanged |
| a444aea9576723a8 | pest control westover al | `fetch failed` | Nov 30, unchanged |
| 7b352d7d17564de3 | office pest control huntsville al | not attempted today (gate rejected Dec 17) | `{}`, never saved |

Every other editor scored in both the Dec 17 and Dec 18 logs has the same score in each.

**Seen but not changed, because these revisions are older than the window:**
- 746491ba292b77f3 says "Our family has been doing pest control in Alabama since 1958".
- 3064085cecfc843a says "The family behind EnviroCare has been doing pest control in Alabama since 1958". It also gives the Huntsville address without "NW".

## PRs

| PR | Tests | Pushed | Open question |
|---|---|---|---|
| **#431 (new, draft)** Narrator prompt vs gate | Local 33/44 fully passed, 9 skipped or partial; only the known sandbox failures `test:similarity` and `test:listings` | 1 commit | Merge? Merging starts a Narrator run |
| **#430 (new)** Fieldster jobs to Supabase | Local 34/45 fully passed, 9 skipped or partial, same two known failures. CI green | none | Merge? It adds a weekday cron. One low-severity point: if a job's detail call fails on a later pull, the stored chemicals are overwritten with nulls. Review 6417197537 |
| #428 critic truncation | CI green | none | **Merge this first** |
| #424 Hampton Cove FAQ (auto-merge) | CI `guards` green | none | Still blocked by the failed `Vercel – envirocare-website` preview from Dec 17. Needs a Redeploy in Vercel |
| #419, #420 | CI green, no new commits since the Dec 17 review | none | Merge? #419 still has the open Vercel Agent finding at `review-responder.mjs:240` (possible duplicate draft email) |
| #417 | CI green, no new commits | none | Merge? Corrects the $1M FAQ on /bessemer and /mccalla |
| #418, #426, #429 | CI green, docs only | none | Merge or close |

## Needs Phillip

1. **Merge #428, then #431.** Until then the Narrator costs about $1.45 a run and imports little or nothing.
2. **#424:** redeploy the failed preview.
3. **The 1958 line:** pick one wording. The Narrator's prompt and this cleanup still use different ones.
4. **#430:** decide on the new cron.

## NOT CHECKED

- **Direct GPT/Codex edits to other NeuronWriter editors.** `list-queries` `updated` does not move when content is saved (the newest value is Dec 9). I compared scores between the two runs instead, which would miss an edit that left the score the same. The 163 editors the Narrator did not reach were not read.
- **The #424 build log.** The Vercel connector returns 404 for that deployment.
- **The text of the rejected and held drafts.** The Narrator does not save them.
- **NW-QA:** no run in the window. It runs Mondays.
