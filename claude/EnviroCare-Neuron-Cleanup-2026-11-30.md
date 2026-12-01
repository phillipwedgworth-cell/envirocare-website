# EnviroCare — Neuron cleanup, 2026-11-30

This is the scheduled cleanup pass behind the NeuronWriter agents. It ran from about 19:45 to 19:56 UTC on Nov 30.

## How I read the window

The prompt calls this the first run, so the window should start at 2026-11-29 12:00 UTC. But a cleanup pass already ran on Nov 29 (16:20–17:30 UTC; `claude/EnviroCare-Neuron-Cleanup-2026-11-29.md`). It reviewed all 12 drafts that the first three Narrator runs wrote, including the 8 this prompt lists. A full sweep of every editor followed that night (`claude/EnviroCare-Neuron-Sweep-2026-11-30.md`, merged in #366).

So I did not re-review those 12 drafts. I reviewed:
- the 7 drafts written by the two Narrator runs that came **after** the Nov 29 cleanup;
- every PR opened or updated by an agent in the window;
- a timestamp check of all 54 active editors (the ones not tagged NEEDS-REWRITE), to catch direct GPT/Codex edits.

## Agent run status

| Agent | Run | Conclusion | Duration | Result | Source |
|---|---|---|---|---|---|
| Neuron Narrator | 46264105212, 46265624988, 46268194458 (push, Nov 29 12:47–13:40) | success ×3 | 5–6 min each | 12 drafts; reviewed Nov 29 | gh api runs; Nov 29 doc |
| Neuron Narrator | 46291070635 (push, Nov 29 17:42) | success | 7m10s | 5 imported, 0 errors | job 141434576660 log |
| Neuron Narrator | 46291694154 (push, Nov 29 17:49) | success | 8m28s | 2 imported, 2 unscored: one "fetch failed"; one "draft truncated at max_tokens", **rejected, editor unchanged**, so the #365 guard worked | job 141436512173 log |
| Neuron Narrator, scheduled score 13:00 / fill 14:00 Mon | — | **not fired yet** at 19:55 UTC | | This repo's cron runs land 6–10 h late. Last Monday's score run started 2026-11-24 00:27 UTC, and Morning Brief (13:30 cron) has been starting at about 21:xx. Not treated as a failure; the next pass should confirm it ran. | gh api workflows/…/runs?event=schedule |
| content-refresh | — | no runs (not Tuesday) | | | gh api |
| neuronwriter-optimize | — | **no runs** (retired, correct) | | | gh api |
| NW-QA | Supabase agent_runs, Nov 30 12:02 UTC | status `escalated` (its normal finding output) | | 37 page evaluations | execute_sql about 19:50 UTC |
| Supabase agent_runs (Narrator) | 5 rows: partial / ok / partial / ok / partial | match the 5 runs | | | execute_sql about 19:50 UTC |
| Supabase agent_costs | Narrator 26 calls, claude-opus-5-5, **$6.19** (last row 17:57:22 UTC). NW-QA 6 calls, claude-sonnet-5-5, $0.20 | the cost logger is working | | | execute_sql about 19:50 UTC |

## Drafts: 7 reviewed, 2 fixed, 5 clean

Each fix was made in three steps: score the fixed HTML with evaluate-content, import it with import-content (title kept; description empty, as before), then re-read it with get-content in a separate read-only worker call. The re-read timestamps are in NeuronWriter time, which runs about 1 hour behind UTC.

| Query | Keyword | Defect | Fix | Score | Re-read |
|---|---|---|---|---|---|
| b632f6feee187598 | pests after rain alabama | unsourced first-person claim: "These are the ones we hear about most" | → "These are the most common:" (same call as the Nov 29 fix to 452d) | 88→88 | created 18:53:57; new text present, old text absent, one `<h1>`, ends cleanly |
| c2824e2f5de9a87c | green caps in yard sentricon (the Narrator rewrote it at 17:49 UTC, after the Nov 29 fix) | garbled phrase: "wood docks connections" | → "wood dock connections"; the approved $1M sentence is confirmed intact | 66→66 | created 18:54:58; fix present, one `<h1>` |
| d17323c8531ce161 | mosquito control huntsville al (rewritten 17:57 UTC; prompt said skip unless changed, and it changed) | clean | — | 73 | get-content about 19:47 |
| cc3dc6610f0ef774 | fleas in house no pets | clean | — | 81 | |
| 723d62c1f5ee1968 | yard mosquito spray vs professional treatment | clean. "$69/month total" = `pestMosquito.fromMonthly` in data/pricing.ts. "EnviroCare Pest Services" = the Birmingham door-sign name in compliance.mjs | — | 80 | |
| 07d67278f83e9f37 | prepare home for pest control | clean (interior work "scoped and priced after a free on-site inspection") | — | 77 | |
| 746491ba292b77f3 | cricket control alabama (fixed by the overnight sweep) | clean | — | 65 | |

I also verified the internal links in these drafts against `app/` and `data/blog-posts.ts`. I checked the external source domains against `editorial-sources.json`, and all are allowlisted.

**Direct-edit check (GPT/Codex).** Two read-only workers called get-content on the other 47 active editors. The latest saved revision anywhere is 01:09 NW time, Nov 30, which is the overnight Claude sweep. No revisions came after the sweep, and no GPT/Codex edits were found. Every editor has one `<h1>` and none is truncated.

Two notes from the workers:
- 235c95b76bb2f776 (mosquito season birmingham al) returned empty `{}`. The sweep recorded the same thing.
- 8ef70fe4a69eedcc (pest control huntsville al) holds a full-page HTML dump: header, SVG, inline styles and a form. It is the largest editor, and blog-from-drafts would carry that markup into a post. **Flagged, not changed.**

NEEDS-PHILLIP tags added: none.

## PRs

| PR | Opened by | Tests | Commits pushed | Open question |
|---|---|---|---|---|
| #367 fix/meta-repair-coverage-2026-11-30 (draft) | a Claude session, Nov 30 14:44 UTC | `npm test` on `ce6a47c4`: 24/31 pass. Only test:similarity and test:listings fail, both sandbox-only. CI `guards` success on head. No Vercel Agent comments | none (the diff is compliant) | **Merge is Phillip's call.** Also: its 9 schema strings, like 165 of 406 `$1M` mentions site-wide, lack "subject to the terms of the agreement". Add it everywhere? COMMENT review 6119484547, 19:55 UTC |

No other agent, GPT/Codex or content-refresh PRs were opened or updated in the window; #361–#366 are merged.

## Needs Phillip

1. **Merge #367**, or not.
2. **"Subject to the terms of the agreement" next to every $1M mention.** Yes or no? If yes, it needs a site-wide PR and a per-sentence guard.
3. **8ef70fe4a69eedcc** (Huntsville): rebuild it as article HTML before it can be used as a draft.

## NOT CHECKED

- **The 224 NEEDS-REWRITE editors**, for direct edits since the sweep. The sweep read them about 18 hours earlier, and blog-from-drafts skips them. Reading them needs one get-content call each.
- **Today's scheduled Narrator score/fill runs.** They had not fired by 19:55 UTC. **Update, Dec 1 03:16 UTC: they never fired.** GitHub's scheduler dropped most of Monday's cron runs. Morning Brief, Agent Watchdog and both Narrator crons have no Nov 30 run; only Ingest SEO and Collections suppression ran, at about 00:10 UTC Dec 1 (gh api actions/runs?event=schedule). This is not a code bug: the workflow is `active`. Monday produced no Narrator drafts and no weekly score email. Re-running is a manual `workflow_dispatch` (fill or score), which is Phillip's call.
- **Originality and plagiarism:** no tool is available for this.
- **Whether external citation URLs resolve:** I checked domains against the allowlist only.
