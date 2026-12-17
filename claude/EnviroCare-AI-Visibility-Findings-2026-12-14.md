# AI visibility: advice for Claude sessions (Dec 14 2026)

For the weekly website manager, the Sunday audit, and any Claude Code session touching SEO or AI visibility. Written from a cloud chat session on Dec 14 2026. Nothing was changed anywhere; this is findings and instructions only.

## 1. What was found today

**Sources, all read Dec 14 2026:** BrightLocal `get_aiv_report_runs`, `get_aiv_runs_comparison`, `get_aiv_report`, `get_aiv_report_run` (Huntsville Oct 3, Dec 7, Dec 14; other three offices Dec 14 only); Local Falcon `getLocalFalconCampaignReport` and `listLocalFalconCampaignReports`; live Google search in a signed-in Chrome at about 3:00 PM CT.

### BrightLocal visibility score

| Office (report) | First run | Nov 9 | Dec 7 | Dec 14 |
|---|---:|---:|---:|---:|
| Birmingham (`01a0e887`, loc 4130578) | 18.11 (Oct 12) | 29.00 | 42.24 | 40.25 |
| Alabaster (`01a1026d`, loc 4068335) | 68.10 (Oct 3) | 46.63 | 71.45 | 70.43 |
| Huntsville (`01a10267`, loc 4068730) | 29.23 (Oct 3) | 20.57 | 29.63 | 22.97 |
| Alexander City (`01a1026f`, loc 4068729) | 80.47 (Oct 3) | 51.02 | 63.93 | 67.50 |

Alexander City ran 30 checks on Oct 3 and 41 to 42 from Nov 9 on. Compare it from Nov 9 only.

### The Huntsville "drop" is largely a name-matching miss

- Dec 14 scored Google AI Overview at 1 of 10 answers naming EnviroCare (4 of 10 on Dec 7).
- BrightLocal's own insight notes for that run say AI Overview described EnviroCare in the repair-coverage answer and listed it in the Hampton Cove answer. Both cells are flagged `is_mentioned: false`.
- Live Google, Dec 14: both questions return an AI Overview with EnviroCare named **first**.
  - "Which pest control companies serve Hampton Cove, Alabama?" names it as **"EnviroCare"**, with the Huntsville profile (5.0, 44 reviews), citing envirocarellc.com.
  - "Who provides termite protection with repair coverage in Huntsville, Alabama?" names it as **"EnviroCare, LLC"**, citing the page titled "Termite Control in Huntsville, AL - EnviroCare, LLC".
- BrightLocal tracks the business as "EnviroCare Pest Services". Likely cause: answers that say "EnviroCare" or "EnviroCare, LLC" are not being counted. This is an inference from two cases, not confirmed with BrightLocal.

### Wrong office attached in Google's AI Overview

The Huntsville repair-coverage answer showed the **Alabaster** profile card (4.8, 294 reviews, "Alabaster, AL, 16.7 mi") under "EnviroCare, LLC". The browser's saved home is Vestavia Hills, so the card may be location-biased. Re-check from a clean, signed-out session before treating it as a defect.

### Where "EnviroCare, LLC" comes from (corrected the evening of Dec 14)

The first version of this note said site titles contain "EnviroCare, LLC". **That was wrong.** Checked in the repo at `28741e3`: the page's own title is "Termite Control in Huntsville, AL | EnviroCare", and the root title template is `%s`. Google rewrote the title link and appended the legal name. Site-name signals at that commit: `WEBSITE_SCHEMA.name` and `og:site_name` were the short form "EnviroCare"; `app/layout.tsx` `authors` / `creator` / `publisher` and the footer copyright say "EnviroCare, LLC".

**Draft PR #405** (`seo/site-name-published-brand-2026-12-14`) sets `WEBSITE_SCHEMA.name` and the default `og:site_name` to "EnviroCare Pest Services" (short form kept as `alternateName`) and corrects the stale "Canonical brand name: EnviroCare, LLC" line in `AGENTS.md`. It does not touch `app/layout.tsx`, because open PR #401 edits the adjacent lines. Guards: 30/39 pass; `test:similarity` and `test:listings` fail the same way on unmodified main (no build, no BrightLocal key). `next build` could not run in the cloud sandbox (Google Fonts blocked), so the Vercel preview is the first real build.

### BrightLocal's score broke when the location was renamed

Read from every Huntsville and Alabaster run (`get_aiv_report_run`, Dec 14):

| Office | Last run tracked as "EnviroCare" | First run tracked as "EnviroCare Pest Services" |
|---|---|---|
| Alabaster | Oct 19: score 65.44, 0 miscounts | Oct 26: score 33.57, 5 miscounts |
| Huntsville | Oct 5: score 23.76, 0 miscounts | Oct 12: score 16.62, 5 miscounts (Oct 19: 6.92, 5) |

"Miscount" = an insight of type `strength` about EnviroCare on a prompt and platform flagged `is_mentioned: false`. It is a lower bound.

Full series, visibility score (miscounts):

- Alabaster: Oct 3 68.10 (0), Oct 5 60.10 (0), Oct 12 49.55 (0), Oct 19 65.44 (0), Oct 26 33.57 (5), Nov 2 43.43 (5), Nov 9 46.63 (4), Nov 16 60.86 (1), Nov 23 60.27 (0), Nov 30 56.69 (4), Dec 7 71.45 (0), Dec 14 70.43 (0)
- Huntsville: Oct 3 29.23 (0), Oct 5 23.76 (0), Oct 12 16.62 (5), Oct 19 6.92 (5), Oct 26 12.18 (1), Nov 2 15.11 (0), Nov 9 20.57 (3), Nov 16 13.86 (1), Nov 23 25.00 (0), Nov 30 24.00 (0), Dec 7 29.63 (0), Dec 14 22.97 (2)

Consequences:

- Scores before and after the rename are not comparable. The late-October "collapse" in both offices is at least partly a counting artifact.
- Alexander City is still tracked as "Envirocare" (`find_locations`, Dec 14), so it is scored on the looser short-name match. Its Dec 14 run also lists "EnviroCare Pest Services, 1785 Tallapoosa St" as a competitor.
- BrightLocal's AI Visibility Settings page has only schedule and prompts (10 of 20 used on Huntsville). There is no name-variant or competitor field (seen in the UI, Dec 14). A fix has to come from BrightLocal support; the ticket text is in `BrightLocal-Support-Ticket-AI-Visibility-Name-Matching-2026-12-14.md`.
- **Do not rename any BrightLocal location to fix the score.** Location names feed listings, and `docs/decisions/name.md` says per-location Google profile names keep their door-sign names (Huntsville's Google profile shows "EnviroCare").

### City "recommend" prompts at zero (Dec 14, all three platforms)

- Huntsville report: recommend in Huntsville, Decatur, Madison; ants and cockroaches in Huntsville
- Birmingham report: recommend in Hoover, Vestavia Hills; serve Trussville
- Alabaster report: recommend in Pelham
- Alexander City report: recommend in Auburn, Opelika

"Recommend in Huntsville" and "recommend in Decatur" were also zero on Oct 3 and Dec 7.

### Other observations

- All four BrightLocal reports have `competitors: []`.
- Huntsville: envirocarellc.com was cited 13 times across all three platforms on Oct 3, and 3 times (ChatGPT only) on Dec 14. BrightLocal now attributes AI Overview citations to google.com.
- Local Falcon campaign `8b7a79da2bc5e0c` returned campaign-level SAIV of 66.44 (Aug 16), 68.12 (Sep 10), 49.16 (Oct 10), 64.84 (Nov 10), 55.90 (Dec 10). These do not match the project docs for the same runs (35.61 for Sep 10; 22 to 41 by platform for Nov 10). Unreconciled.

## 2. Instructions for Claude sessions

1. **Never report a single weekly BrightLocal run as a trend.** Each run is 30 to 42 answers. Report a 4-week average per office and flag any week whose check count differs from the week before.
2. **Cross-check the flags every week.** For each run, list insights with `type: "strength"` and subject EnviroCare whose prompt and platform cell is `is_mentioned: false`. Each one is a probable miscount. Report the count next to the score. The jq used today:
   ```
   (.result.prompt_breakdown | map({key:.prompt, value:(.platforms|map_values(.is_mentioned))}) | from_entries) as $flags
   | .result.insights[] | select(.type=="strength" and (.subject|test("EnviroCare")))
   | . as $i | $i.prompts[] as $p | $i.platforms[] as $pl
   | select(($flags[$p][$pl] // false) == false)
   ```
   `get_aiv_report_run` output is about 160 KB and saves to a file; query it with jq, do not read it whole.
3. **Do not add prompts to the four existing BrightLocal reports.** It breaks the series, as happened with Alexander City. New cities go in a separate city tier.
4. **Do not use the Local Falcon campaign-level SAIV as a trend** until the mismatch above is explained. Per-scan values come from `listLocalFalconScanReports`; `getLocalFalconCampaignReport` returns an empty `scans` array.
5. **Repo follow-up (Claude Code):** draft PR #405 is open. After PR #401 merges, change `authors`, `creator`, `publisher` in `app/layout.tsx` from "EnviroCare, LLC" to "EnviroCare Pest Services" and `openGraph.siteName` to "EnviroCare Pest Services". Leave the footer copyright and schema `legalName` alone: the legal name belongs there. Do not sweep page titles; they do not contain the legal name.
6. **Zero-score cities are the work queue:** Huntsville, Decatur, Madison, Hoover, Vestavia Hills, Trussville, Pelham, Auburn, Opelika. For each, check that the city page exists, names the serving office and its phone, and is linked from that office's page. Auburn and Opelika are served from Alexander City: never imply an office there, and no mosquito service there.
7. **Content rules are unchanged:** no "guarantee", "warranty", "pet-safe", "same-day", "24/7", "mosquito-free"; the exact $1M sentence; prices only from `data/pricing.ts`; never change pricing in Fieldster.
8. **Do not run Local Falcon scans or campaigns, change any listing, or touch Local Services Ads** without Phillip's go-ahead.

## 3. Open decisions for Phillip

- City tier: widen the site's own monthly ChatGPT and Gemini probe, or a new Local Falcon AI campaign (costs credits; 10,176 usable on Dec 14)?
- Go live on the weekly website manager digest (shadow mode ends Dec 22)?

## 4. Not checked

- Raw AI answer text inside BrightLocal (not exposed by the tool).
- Whether BrightLocal's matching really keys on the exact business name; two cases only.
- Live Google from a signed-out, non-Alabama-biased session. Today's check ran in a signed-in Chrome.
- The Huntsville Google Business Profile's own name field.
- Which signal made Google append "EnviroCare, LLC" to the title link; the repo was searched, the cause is inferred.
- Rendered HTML for PR #405; no build ran in the cloud session.
- Birmingham and Alexander City runs other than Dec 14, so their rename dates and miscount history are not known.
- Google AI Mode and ChatGPT live; only AI Overview was looked at.
- Gemini, Perplexity and Copilot: not covered by BrightLocal.
