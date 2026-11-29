# EnviroCare — Neuron cleanup, 2026-11-29 (first run)

Scheduled cleanup pass behind the NeuronWriter agents. Run from about 16:20 to 17:30 UTC, Nov 29.
(Committed here because the Claude Project refused the write: the project is at its maximum size.)

**Reading taken:** this is the first run, so the window is everything since 2026-11-29 12:00 UTC. There were **three** Narrator runs, not the two the prompt named; the third (46268194458, 13:34 UTC) wrote 4 more drafts. All 12 written drafts were reviewed; none were sampled.
NeuronWriter's `created` field reads about 1 hour behind real UTC. Run 46264105212 ran 12:47–12:53 UTC, and its drafts show 11:49–11:51.

## Agent run status

| Agent | Run | Conclusion | Duration | Result | Source |
|---|---|---|---|---|---|
| Neuron Narrator | 46264105212 (push 12:47 UTC) | success | 6m20s | 3 imported, 2 rejected by its own gate (bare $75) | gh api runs + job 141350084642 log |
| Neuron Narrator | 46265624988 (push 13:05 UTC) | success | 5m25s | 5 imported | job 141354819352 log |
| Neuron Narrator | 46268194458 (push 13:34 UTC) | success | 5m47s | 4 imported, 1 rejected (entity + 1958) | job 141362852611 log |
| content-refresh | — | no runs (not Tuesday) | | | gh api workflows/content-refresh.yml/runs |
| neuronwriter-optimize | — | **no runs** (retired, correct) | | | gh api workflows/neuronwriter-optimize.yml/runs |
| Supabase agent_runs | 3 rows (partial / ok / partial) | matches the 3 runs | | | execute_sql about 16:25 UTC |
| Supabase agent_costs | 15 rows, claude-opus-5-5, **$3.52** | cost logger working | | | execute_sql about 16:25 UTC |

## Drafts: 12 reviewed, 9 fixed, 3 clean

All fixes were applied as exact string replacements, then:
1. scored with evaluate-content, before and after;
2. imported with import-content (title kept, description empty as it was);
3. re-read with get-content. Each re-read was byte-identical to the fixed HTML, at 15:29–15:34 NW time.

A final regex scan of all 9 re-reads found 0 remaining hits.

| Query | Keyword | Defect | Fix | Score |
|---|---|---|---|---|
| d7f3561c4bca777b | data center pest control construction handover | "confirmed after a free WDO inspection" | → free termite inspection | 78→78 |
| 39a2710bc0fbe010 | carpenter ants vs termites alabama | "Qualifying Sentricon customers receive up to $1,000,000"; "free WDO inspection" ×2 | approved repair-agreement sentence; → free termite inspection | 76→76 |
| a33b8b0ec561ea64 | data center pest control service report | **truncated mid-sentence** ("…IPM in Buildings</a>") | closed the sentence; short walkthrough CTA (canonical NAP only) | 74→75 |
| 3ef64857c67b2507 | how often pest control alabama | "Qualifying termite agreements include up to $1,000,000"; "now run by the fourth generation" | approved sentence; "family business now spans four generations" | 83→83 |
| d303f723d46ae5ca | first pest control visit what to expect | "now run by the fourth generation"; first visit "treats … the problem areas inside" | four-generations wording; exterior-only lede; "Interior treatment is not part of the standard bi-monthly plan. If your plan includes it…" | 72→72 |
| eb323a5e72196c7d | more bugs after pest control treatment | "now run by the fourth generation"; "coverage includes up to $1,000,000"; "treat interiors when the situation calls for it" | same three fixes | 85→85 |
| 2e74c97624871c97 | termite treatment cost alabama | "protection from EnviroCare includes up to $1,000,000" + FAQ; bait-vs-liquid "Which one fits…" (liquid offered to new customers); invented office chronology | approved sentence ×2; "For new termite customers, EnviroCare installs Sentricon; liquid service continues only for existing liquid customers."; "That history began in Alexander City." | 79→78 |
| c2824e2f5de9a87c | green caps in yard sentricon | "Eligible Sentricon agreements include up to $1,000,000"; "starting as Wedgworth Pest Control" | approved sentence; name removed | 65→65 |
| 452d860ec7423ea6 | do bug bombs work | unsourced "one of the most common calls we get" | clause removed | 83→83 |
| ac950d1dbd568f36 | argentine ants alabama | clean | — | 85 |
| c51da774c40c345d | mice vs rats alabama | clean | — | 79 |
| 96b342763ec15c7f | mosquito control lake house | clean | — | 77 |

- **Skipped as instructed:** 2a835952f99dc211, 4240bbab5be67954 and d17323c8531ce161. I re-read 2a835952f99dc211 because of its 12:29 NW-time stamp; it is the clean hand-reviewed version.
- **No saved revision:** cc3dc6610f0ef774 (fleas, rejected by the Narrator's own gate).
- **1958 reading:** family-subject duration wording ("Our family has been doing pest control in Alabama since 1958") is approved by brand.md and the compliance.ts carve-out, so it was not treated as a defect.
- **NEEDS-PHILLIP tags:** none. Every defect could be fixed without inventing facts.

## PRs

- **Agent or GPT PRs in the window: 0.** Open PRs #358 and #354 predate the window.
- **New: PR #365** (draft, this branch). It closes the gaps that let 9 of 12 drafts through:
  - The Narrator now throws on `stop_reason: max_tokens`.
  - A truncation and unclosed-`<p>` gate.
  - New compliance rules: "free WDO" at any frequency, and $1M receive/include/come-with without a repair-agreement qualifier.
  - Live copy fix at `data/page-refresh.ts:513` (/liberty-park).
  - Writer prompt fixes: "now run by the FOURTH generation", the pre-Nov-27 $1M sentence, "one tech", an ambiguous WDO fee line, and a missing interior rule.
  - Knowledge files: brand.md's $1M line; competitors.md's "same technician promise".
  - npm test: 24/31, identical to main (test:similarity and test:listings fail in the sandbox on both).
- After merge, the Narrator auto-runs, because it triggers on pushes to its own files.

## Needs Phillip

1. **Merge #365.**
2. **"Qualifying homes carry up to $1 million in EnviroCare damage coverage"** appears in 17 live places, and test:repair-coverage passes it. Does it meet the 8% ruling?
3. **Original family business name:** the writer prompt says "Wedgworth Pest Control"; AGENTS.md says "Lex Wedgworth Pest Control Inc."
4. **Flagged, not changed:** /services/interior-pest-control advertises a $98/quarter interior plan that isn't in data/pricing.ts.
5. **The Claude Project is full.** This file could not be written there.

## NOT CHECKED

- **Direct GPT/Codex edits to the other ~190 editors.** Only the 12 Narrator-written and 3 previously reviewed editors were read; a full sweep needs one get-content call per editor (278).
- **Vercel Agent review comments:** there were no agent PRs in the window.
- **Originality and plagiarism of the drafts:** no tool available.
- **The drafts' external citation URLs:** they pass the editorial-sources.json allowlist; I did not open them.
