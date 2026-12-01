# SwiftDictionary U3.3 — Phase 4 three-pack content progress

Date: 2026-12-01  
Status: In progress — 3 of 6 directional draft packs complete  
Feature branch: `u3.3-phase-4-content-pipeline`  
Latest feature commit at checkpoint: `8b1290390a814f21d59e2054e7ffd3767346b7e6`

## Draft inventory created

| Learning → support | Q | T | L | B | Total | Original | Quiz reuse |
|---|---:|---:|---:|---:|---:|---:|---:|
| English→Chinese | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| Chinese→English | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| Malay→English | 30 | 30 | 30 | 30 | 120 | 96 | 24 |
| **Total** | **90** | **90** | **90** | **90** | **360** | **288** | **72** |

Pack files:
- `content/educationtile/en-zh.draft.json`
- `content/educationtile/zh-en.draft.json`
- `content/educationtile/ms-en.draft.json`

Each pack has 10 Beginner, 10 Intermediate and 10 Advanced questions for each Q/T/L/B type. Reused Quiz questions retain exact source IDs and revisions from the read-only Production approved bank. All questions remain pending review; none is marked approved.

## Content and validator improvements

- Chinese L questions remove Simplified Chinese Han characters and accept Han-character answers, rather than using pinyin as a proxy for alphabetic letters.
- During review, duplicate support-language translations were identified among otherwise distinct Q distractors. Those option translations were rewritten to preserve the distinction, and the validator now rejects Q records whose four support-language option texts are not distinct.
- The validator suite now contains six tests, including the new duplicate translated-distractor case.
- CI run [46635029016](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46635029016) passed all six tests and the inventory-report step. The report confirmed all three packs at 120 items, 30 per type, 96 original / 24 reused and 80% original share.

## Boundaries

- These are structural draft packs only. Linguistic, answer and pedagogical review is still pending.
- No content has been imported into staging. The staging EducationTile bank remains empty.
- No Production writes, migrations, `main` changes, staging previews, Cloudflare Pages deployments or release activation occurred.

## Next

Author the remaining English→Malay, Chinese→Malay and Malay→Chinese packs. Then complete cross-pack duplicate/exposure checks and question-by-question language, answer, distractor and teaching-value review. Only after all six packs meet the reviewed inventory gate should staging-import approval be requested separately.

## Recovery

Continue from `u3.3-phase-4-content-pipeline`. The docs branch has been updated in MDR Section 23 and the U3.3 plan's Phase 4 continuation section.
