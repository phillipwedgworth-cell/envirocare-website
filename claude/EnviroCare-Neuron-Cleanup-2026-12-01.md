# EnviroCare — Neuron cleanup, 2026-12-01

This is the scheduled cleanup pass. It ran about 19:48–20:05 UTC on Dec 1. The review window starts Nov 30 at about 13:45 UTC, the end of the last ~30 hours. Drafts fixed by the Nov 30 cleanup (b632f6fe, c2824e2f; re-read Nov 30 at 18:53/18:54) were not re-reviewed.

This report lives in the repo because the Claude Project is full: `project_write` was refused with "would put the project over its maximum size", and nothing was deleted.

## Agent run status

| Agent | Run | Conclusion / duration | Result | Source |
|---|---|---|---|---|
| Neuron Narrator, score (Monday 13:00 cron, fired about 14 h late) | 46567574296, Dec 1 03:18 | success, 4 min | 282 queries checked | gh api runs; agent_runs 03:22 |
| Neuron Narrator, fill (Monday 14:00 cron, fired about 14.5 h late) | 46576158624, Dec 1 04:30 | success, 10 min | 1 imported (best mosquito control birmingham al). 3 rejected, **editor unchanged**: cricket (contract-free claim), best termite co. bham (truncated at max_tokens), cost bham (bare $75 + contract-free) | job log 142399066502 |
| Neuron Narrator (push) | 46634781102, Dec 1 11:16 | success, 8 min | 2 imported (mosquito season bham, cricket). 2 errors: diy-mistakes fetch failed; cost bham rejected | job log 142598289979 |
| Neuron Narrator (push) | 46642152168, Dec 1 12:02 | success, 10 min | 2 lifted (cricket, oldest pest control company). 2 errors: cost bham rejected; brook highland fetch failed | job log 142623803224 |
| Neuron Narrator, Tuesday fill (14:00 cron) | — | **not fired yet** at 20:02 UTC | This repo's crons land 6–15 h late. Not treated as a failure | gh api actions/runs?event=schedule |
| content-refresh (Tuesday 13:15 cron) | — | **not fired yet** at 20:02 UTC | The last three Tuesdays fired at 20:27, 21:45 and 22:59 UTC. Tomorrow's pass should confirm it ran and review its PR | gh api workflows/content-refresh.yml/runs |
| neuronwriter-optimize | — | **no runs** (retired, correct) | | gh api |
| NW-QA | agent_runs Nov 30 12:02 | `escalated` (normal) | 37 evaluations | execute_sql about 19:50 UTC |
| agent_costs | Narrator: 20 rows, claude-opus-5-5, **$4.85**, last row Dec 1 12:11:50. NW-QA: 6 rows, $0.20 | **the cost logger is working** | | execute_sql about 19:50 UTC |

## Drafts: 10 editors changed in the window, 1 fixed, 8 clean, 1 empty

The change check: three read-only workers called get-content on all 205 non-deleted editors (68 + 68 + 69, about 19:55 UTC) and listed every `created` timestamp on or after Nov 30 12:00.

| Query | Keyword | Written by | Defect | Fix | Score |
|---|---|---|---|---|---|
| 83740be61953e85e | oldest pest control company in alabama | Narrator (lift, 12:02 run) | "The current EnviroCare business began in 1993 and incorporated in 2005" (twice). This calls the **business** new, against Phillip's Aug 14 ruling that it is one continuous business. Also the unverified "If you search the state register, you will see the 2005 date" | Rewritten to "The current legal entity, EnviroCare, LLC, dates from 1993 and was incorporated in 2005" (BBB record; Phillip Aug 5: "LLC is newer"). The state-register sentence is gone. Nothing else changed | 65 → 65 (evaluate-content, then import-content). Re-read by a separate get-content: created 19:02:09 NW time; new text present; old text absent; one `<h1>`; ends cleanly |
| 86f9b90f1d09e67a | best mosquito control birmingham al | Narrator | clean. $45/mo with 8 treatments Mar–Oct, $69 Pest+Mosquito, $75 initial (50% off $150), $65 M+T, 991-2882 with 16th Ave | — | 73 (log) |
| 235c95b76bb2f776 | mosquito season birmingham al | Narrator | clean. $34 only with a pest plan, "reduce", Jefferson/St Clair NAP correct | — | 86 (log) |
| 746491ba292b77f3 | cricket control alabama | Narrator | clean. Interior "done when needed / available on request" matches Phillip's 12-01 ruling (AGENTS.md §5). The approved $1M sentence is verbatim | — | 68 (log) |
| eb323a5e72196c7d | more bugs after pest control treatment | **not a logged agent** (11:02:25 NW) | clean | — | not scored |
| d303f723d46ae5ca | first pest control visit what to expect | **not a logged agent** (11:02:26 NW) | clean ("a local person will answer" matches existing site copy in data/cities.ts) | — | not scored |
| 132585cf88f6ae31 | pill bugs in house | **not a logged agent** (03:15:17 NW) | No banned claims. **Cites 4 URLs that are not in `agents/knowledge/editorial-sources.json`** (2× extension.umd.edu, a different umn.edu page, epa.gov/pesticides/smart-pest-control-protect-your-health). I could not verify them (see NOT CHECKED), so I left them unchanged | — | not scored |
| 6a5a3fa6f894ccc3 / 2a0c0f1014df13be | best termite control co. bham / mosquito control mountain brook | the session that created them (03:13 NW) | short scoring snippets with no prices or claims; clean. Both tagged NARRATOR-SKIP | — | — |
| 7905721f274f865b | termite control vestavia hills al | — | empty editor `{}` | — | — |

The fixed draft passed `assessEditorialDraft` (agents/lib/editorial-quality.mjs): pass, 0 problems. Its only warnings are the two required "50% off" anchors.

## PRs

| PR | Opened by | Tests | Commits pushed | Open question |
|---|---|---|---|---|
| #372 feat/fleet-api-nightly-pull (draft) | a Claude session, Dec 1 14:37 UTC | `npm ci` + `npm test` on `0c149be`: **24/31**. The only failures are test:similarity and test:listings, both sandbox-only, the same as the Nov 30 baseline. CI `guards` success; both Vercel previews success. No Vercel Agent review comments. No banned terms in the diff | none (no customer-facing copy) | Merge is Phillip's call; the PR says `supabase/fleet-api.sql` must be applied first. No review comment left: nothing fixed, and the authoring session is still active |

#367, #369, #370 and #371 merged during the window. I grepped their added site copy for banned terms: clean.

## Needs Phillip

1. **The oldest-company draft:** should it mention the 1993/2005 entity dates at all? Your Aug 14 note prefers not volunteering that history. The Narrator learned the dates from the `data/compliance.ts` rule reasons. The editor is still tagged NEEDS-REWRITE, so blog-from-drafts skips it. Note that **the Narrator ignores NEEDS-PHILLIP**; only NARRATOR-SKIP stops it.
2. **Who created 4 queries on Nov 30 at 23:38 UTC** (source neuron-mcp, monthly quota), and who wrote 3 editors (132585cf, eb323a5e, d303f723) at times no agent_runs row covers? Probably the session behind #369/#370, which added NARRATOR-SKIP. Recorded so the quota use is traceable.
3. **"how much does pest control cost in birmingham al"** has been rejected three runs in a row (contract-free claim, bare $75). The guard is working, but the Narrator keeps spending calls on it. Tag it NARRATOR-SKIP or leave it?
4. **The Claude Project is full.** Remove old docs or files there so cleanup reports can land in the project again.

## NOT CHECKED

- **The 4 pill-bug citation URLs.** The fetch worker got PROVENANCE_REQUIRED (no approval possible in an unattended run). Whether they resolve is unknown.
- **content-refresh / blog-from-drafts output and the Tuesday 14:00 Narrator fill.** Neither had fired by 20:02 UTC.
- **Originality and plagiarism.** No tool is available.
- Drafts edited after about 19:55 UTC.
