# NeuronWriter content batch — December 14, 2026

This package fills four identified draft gaps and records two changes made directly in NeuronWriter. It does not change customer-facing website pages or activate an automated import.

## Completed directly in NeuronWriter

| Analysis | Before | Last observed | Save evidence |
|---|---:|---:|---|
| [Madison WDO](https://app.neuronwriter.com/analysis/view/57e1df17fa2ccad0) | Empty editor, CS 0 | CS 77; 870 words | Explicit Save; content and score still present after reload |
| [Huntsville termite inspection](https://app.neuronwriter.com/analysis/view/39d7064c83f91d87) | CS 74 | CS 74 at body save; 1,236 words | Body Save observed; metadata follow-up saved before connection loss; final reload remains pending |

Madison WDO was generated with Neuron's AI assistant, then manually reviewed. Its five comparison sources were selected for inspection relevance; the original selection was one Yelp page. It now distinguishes a free termite evaluation from the paid closing report, addresses visible accessible scope and wood-destroying organisms, uses the North Alabama phone, and includes service links and metadata. CS 77 is specific to that comparison set.

The Huntsville draft had concrete business and accuracy problems: a human-answer claim, near-universal closing-report requirement, an unverified inspection duration, free/paid service confusion, local staffing assertions and derived mosquito pricing. Those were corrected. Relevant service links and clearer metadata were added. The underlying saved revision is available through the editor's revision control; no newer draft was intentionally replaced.

## Four completed candidates awaiting import

| File | Existing analysis | Words |
|---|---|---:|
| [termite-inspection-madison-al.html](termite-inspection-madison-al.html) | [termite inspection madison al](https://app.neuronwriter.com/analysis/view/03acfd8c9b4ea11c) | 723 |
| [spider-exterminator-huntsville-al.html](spider-exterminator-huntsville-al.html) | [spider exterminator huntsville al](https://app.neuronwriter.com/analysis/view/59ccb3c1abc1c655) | 707 |
| [spider-exterminator-birmingham-al.html](spider-exterminator-birmingham-al.html) | [spider exterminator birmingham al](https://app.neuronwriter.com/analysis/view/ae4a21a0423be886) | 704 |
| [termite-inspection-home-additions-alabama.html](termite-inspection-home-additions-alabama.html) | [termite inspection for home additions alabama](https://app.neuronwriter.com/analysis/view/782d3ab622384bfa) | 792 |

The files are complete HTML fragments. Titles, descriptions and exact analysis IDs are in `import-plan.json`. None has a verified Neuron score or save receipt yet. Preserve the existing website routes and reconcile the selected sections with their current content; do not publish four new URLs by default.

## Import checks

1. Read the latest content and revision in each exact analysis. The browser disconnected during the Madison inspection writing action; generation or insertion there is uncertain.
2. Compare the latest revision with the candidate. Preserve useful newer work and the prior revision. Stop if the editor cannot be read.
3. Check business details against current `data/compliance.ts`, `data/pricing.ts`, office data and agreement wording.
4. Evaluate the actual candidate. Record real scores and avoid adding irrelevant terms to raise them.
5. Save as a draft in the existing analysis. Reread the saved body, metadata and score to verify persistence. Do not mark done or publish automatically.

The active `agents/neuronwriter-content/manifest.json` is untouched, so merging this review package alone does not queue the drafts for the Narrator.

## Other review decisions

- Birmingham termite inspection (`dcc8724112919bb6`, CS 72) was read and preserved because it already has a useful checklist and clear service distinctions.
- Birmingham quarterly pest (`7bd56234206851bc`) was inspected but not generated. Its search sample was largely directory and social results; that is a weak basis for a service-page score.
- The existing /builders page advertises new pre-slab liquid treatment and blanket lender-acceptance/timing claims, while current AGENTS.md limits new-customer termite offerings to Sentricon. Do not copy those claims into new drafts. Resolve that existing source conflict separately.

## Credits and limits

The signed-in account showed 0/75 content-writer analyses used, 0/45,000 monthly AI credits used, no additional purchased credits, and a reset of January 10, 2027 at 20:54 UTC before this work. The ending balance is unverified. One AI-assisted draft completed; another AI action has uncertain status. No new analyses or extra credit purchases were made.

The browser and local execution environment became unavailable during the session. Repository tests and live import checks for these four files could not run here. Basic copy checks verified one H1 per fragment, contact/service links, region-appropriate phone numbers, and no listed banned positive marketing phrases. This is not a substitute for the repository's full content gate.

## References

- [Current repository business rules](https://github.com/phillipwedgworth-cell/envirocare-website/blob/28741e3dd9521d53fb3c2e062d64d6328b301e90/AGENTS.md)
- [Alabama official WDO report rule](https://admincode.legislature.state.al.us/administrative-code/80-10-9-.18)
- [NPIC spider guidance](https://npic.orst.edu/pest/spiders.html)
- [UC IPM spider guidance](https://ipm.ucanr.edu/home-and-landscape/spiders/)

Content scores measure the editor's term coverage and other content signals. They do not establish a ranking or lead increase.
