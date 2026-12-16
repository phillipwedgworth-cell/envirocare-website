# EnviroCare: Neuron cleanup, 2026-12-14

This was the scheduled cleanup pass, run about 19:50–20:40 UTC on Dec 14. The review window is roughly 30 hours (from Dec 13 ~13:50 UTC).

**Scope:** I could find no cleanup report or PR review dated Dec 12 or Dec 13. So I also checked two things from just before the window, which may not have been reviewed:
- the 3 drafts written by the Dec 12 Narrator run;
- GPT's PR #400 (opened Dec 12).

**Timestamps:** NeuronWriter's revision `created` times run about 1 hour behind UTC. My own import at ~20:05 UTC re-read as 19:06.

**Why this is in the repo:** the Claude Project refused the write because it is at its maximum size.

## Agent run status

| Agent | Run | Result | Source |
|---|---|---|---|
| Neuron Narrator | **none in the window.** Last run: 48944393241, created Dec 12 06:58 UTC (the Friday 14:00 cron, ~17 h late). success, 8 min | 58 editors checked, **3 imported**, 0 errors. agent_costs: 7 rows, $1.63, claude-opus-5-5, so the cost logger is fine. Today's 14:00 UTC cron had **not fired by 20:40 UTC** | gh api; job log 150536678360; execute_sql ~19:52 |
| content-refresh | none (Tuesday job). The last one, Dec 9, failed; that is PR #382 | | gh api |
| neuronwriter-optimize | **no new runs** (retired). The Aug 11 run 31500881067 shows `updated_at` Dec 13. That is a metadata touch, still attempt 1 and cancelled | | gh api |
| neuronwriter-qa | Dec 14 11:27 UTC, ok, $0.105 Sonnet | | agent_runs / agent_costs |

## Drafts

I called get-content on **all 353** queries: 0 errors, 54 empty. Revisions dated on or after Dec 11:

| Query | Keyword | Revision (NW time) | Verdict |
|---|---|---|---|
| 9d2a3d5200a6ae42 | move in pest control huntsville al | Dec 13 14:57 | Clean |
| 0d9adbcd3b6f2c07 | move in pest control birmingham al | Dec 13 14:51 | Clean |
| 61f5f917a40aca9f | commercial termite inspection alabama | Dec 12 06:06 (Narrator) | **Fixed** |
| 6fb9d1d200538a1e | ant exterminator birmingham al | Dec 12 06:04 (Narrator) | Clean |
| 3064085cecfc843a | apartment pest control huntsville al | Dec 12 06:05 (Narrator) | Clean |
| edee85e0a19eb10d | apartment pest control birmingham al | Dec 11 18:51 | Covered by the Dec 11 pass |

**Fix: 61f5f917a40aca9f.** The draft said "Your technician will explain which approach fits the findings at your property" right after comparing liquid treatment with bait. That implies liquid could be offered to a new customer. I replaced it with: "New termite customers are offered Sentricon; liquid service continues only for existing liquid customers."
- evaluate-content gave 69 → 69.
- import-content returned ok.
- The re-read confirms the change, and the draft is not truncated.

**Not counted as defects:**
- "EnviroCare Pest Services" (your open naming ruling).
- The "doing pest control in Alabama since 1958" wording, which matches the live homepage.
- Empty meta descriptions.

## PRs

| PR | By | Tests | Pushed | Open questions |
|---|---|---|---|---|
| #400 WDO homeowner copy | GPT | CI guards had failed on `test:lastmod`, a real failure. After the fix: run 49378959349 = success. Local 32/39; the only failures are sandbox ones | 3ec09f01 (merged main, regenerated route-lastmod). No copy change | Merge? The FAQ dropped the $1M figure (compliant). Was replacing the /builders link intended? Review 6338645979 |
| #401 site-audit triage | Claude session | Was in conflict with main (lastmod files only). After the fix: run 49379263271 = success | 56b92b18 | Merge? The carpenter-bee guide link is on the pest-control page. Review 6338646192 |

## NOT CHECKED

- **External citations:** web fetch was blocked (permission unanswered) for the 11 aces.edu, msstate.edu, epa.gov and ucanr.edu links in the Dec 12 drafts.
- Originality and plagiarism.
- Autosave-only revisions.
- Today's Narrator run, which had not fired by 20:40 UTC.
- Vercel previews.
