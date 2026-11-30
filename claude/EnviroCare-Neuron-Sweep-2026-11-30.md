# EnviroCare — full NeuronWriter compliance sweep, 2026-11-29/30

**Scope.** Phillip asked for this on 2026-11-29 ("ok proceed"). Every editor in project 9d0bec3a70f4743c was read against the AGENTS.md canon:
- 259 editors read by 8 read-only workers, one `get-content` call each;
- 19 editors not in the sweep, because they were already reviewed the same day (see `claude/EnviroCare-Neuron-Cleanup-2026-11-29.md`).

Committed here because the Claude Project refuses writes: it is full.

## Result

| | Editors | Defects |
|---|---|---|
| Read | 259 | |
| Empty | 1 (235c95b76bb2f776 "mosquito season birmingham al") | |
| Clean | 8 | |
| With defects | 250 | 1,949 |
| …revised since Nov 20 (active pipeline) | 26 | ~110 + residuals: **all fixed, imported and re-read** |
| …older (Aug–Nov 19) | 224 | ~1,840: **tagged NEEDS-REWRITE**, not rewritten (Phillip's choice) |

Most common defect types in the old drafts:

| Defect | Count |
|---|---|
| $1M implied for every customer | 271 |
| 1958 attached to the company | 247 |
| Free WDO, or WDO priced at $75 | 240 |
| Mosquito March–November or per-visit pricing | 202 |
| Invented facts, laws or statistics | 179 |
| "No contract" | 127 |
| Retired service or area | 110 |
| NAP / office routing | 96 |
| Broken, duplicated or garbled structure | 83 |
| Same technician | 68 |

These are pre-ruling drafts. The repo guards (including the #365 rules) block these claims from reaching the site, and with PR #366 `blog-from-drafts` skips NEEDS-REWRITE editors.

## The 26 active drafts that were fixed

- **IDs:** 01a2f16b4a366639, 166eff50cf51a586, 21d41c2926735743, 2de5ca802639d50c, 2e053c27bd6131d4, 3815beaae9187897, 39d7064c83f91d87, 471d62f63fa2b288, 4f53109624247404, 508dcd3056241d2d, 56177a4614f54094, 6ba0afd5906f45e0, 746491ba292b77f3, 76cfc114e678967c, 825f8ea38b391de1, 8965c9b60e7b0b22, 8ef70fe4a69eedcc, 92c9878d57b917d0, a37e13ce5a267087, a444aea9576723a8, aa9d0b266f83e5b8, b0b9daa0701d6dbd, c15fec13fdda0990, d31fea843102cbc5, e2a5391c4be92dd3, eacff22205851646.
- **Verification:** a separate read-only worker re-read all 26 and confirmed every fix landed, with one `<h1>` each and no empty paragraphs. The residual pass on 6 of them was byte-verified.
- **Score changes:** none dropped more than 2 points, with two approved exceptions:
  - aa9d (78→74): removing mosquito and tick service from an Auburn page.
  - 825f (83→81): removing two hidden legacy copies of the page.
- **Also fixed:** a33b8b0ec561ea64 (data center service report) now has an FAQ (75→76).

## Retire or merge candidates (NOT deleted: Phillip's call; deleting a query doesn't refund quota)

| Keyword | Editors | Note |
|---|---|---|
| pre-construction pest treatment alabama | 5320344db25aae34, 5af8ede60d0a77b9, 62a1aa71638c91f8 (exact copies, created within 84 s); also a4c23ba3cb5949a2, e16e3a6e331702b6, 7caf174fef24a20c | see open question 1 |
| pest control birmingham al | be4a7ce3799f0b68, bfb52a6a119ecc26, ca1540bb90edba7c (Aug 3 near-copies); aadc119ab5b72a6b ≈ bba0feeb57dcff8f; 91101ac660291e21 ≈ 96c200a1ac6b9d72 | |
| pest control huntsville al | eaee9ea85c850fdf ≈ e087a73b4bc7f466 | |
| termite control birmingham al | 04e7614a8d069a9e ≈ 007b68fa1fca87be; 906bd89cd9a181a4 ≈ 97fb2605149953ae | |
| flea control birmingham al | 91e3d3518c594bcb ≈ 945bcc2d5eccfdc1 | |
| sentricon termite system alabama | eafad8644b1af215, fc1aca61a0abf059, fcdb11e9d9bac7d6, 863b86a9f61303de, 7faa1bbe5b281eae, cf6cd6342df5b81b | 6 editors, same keyword |
| wdo letter inspection alabama | 01bb99893145e049, 1881320297823ef2, 729bbb7820ece3fb, 80618abbba84989a, a5ab58a34341fed8, b3f3359cb00d27dc | 6 editors; most call the Alabama form "NPMA-33" |
| crawl space encapsulation alabama | 9f6094703baa7d36 | retired service |
| mosquito control auburn al | b28bfe3085f8f45b | service not offered in Auburn |
| (property-tax guide, truncated keyword) | b7902f3ecc1d77e2 | off-topic |
| termite warranty alabama | bc0c4c4b24c840f8 | keyword is a banned word |

**Rebuild rather than patch.** These are two drafts pasted together, with nested `<header>` tags and two `<h1>`s:
- 27eb3bb0a6b1e4a0
- 39c2d415eae7b830
- 3bdf58b7882de9a3
- 3749323bec018234
- 78f21dcde9b1a7e0
- c36bac1dd89e3d00
- c66289f59e05f547 (also has placeholder phone (555) 123-4567 and names an employee)
- de174df288a2f97a

## Open questions for Phillip

1. **Builder pre-construction soil pretreat.** Several pages sell a liquid pretreat to builders, who are new customers. Does the Nov 23 "new customers = Sentricon only" rule cover builders?
2. **Auburn line (334) 332-3321.** AGENTS.md lists it as routing to Alex City. Some drafts pair it with the 1785 Tallapoosa St address. Is that pairing OK?
3. **Stale tags.** 32 old editors carry "compliant-aug6" / "verified-live-aug6", which are no longer true. They now also carry NEEDS-REWRITE. Remove the stale tags?
4. **"Alabama law requires a licensed company or inspector to complete the WDO report."** This appears in 39d7064c83f91d87 and a37e13ce5a267087 and was left in place. Ala. Admin. Code r. 80-10-9-.18 likely supports it, but it is not verified here.
5. **8ef70fe4a69eedcc** keeps the shorthand "$1M EnviroCare coverage on qualifying homes" in a stat tile and a bullet. The live site uses the same shorthand. Fine, or change it?

## Not checked

- Originality and plagiarism.
- Whether the external citation URLs resolve. The Narrator's allowlist gate covers them for new drafts.
- Old editors' meta descriptions beyond what the workers noted.
