# 2026-12-12 — U3.6 English word-family audit and expansion batch 03

## Owner direction

The owner asked to continue expanding valid English word families and to keep auditing existing searchable dictionary entries for relationships that are missing from Word Family. Counts are progress indicators, not a cap on future dictionary or family expansion.

## Application branch and scope

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Exact application head: `bc4fd56e2c25d1d8c6d288b4a5a0984ed1741e9a`.
- Searchable English dictionary remains **2,414 unique headwords**.
- Word Family catalogue now contains **187 curated families / 533 distinct member words**, up from 162 / 480.
- This batch adds **25 new families and 53 member links**; it does not add dictionary headwords or family-only definition records.

## Audit and implementation

- Continued the morphological audit across the canonical English dictionary, legacy expansion and all 17 U3.6 dictionary tranches.
- Added families for archive/archival, exact/exactly, operational/operationalize, real/realise/realize, conclude/conclusion, distribute/distribution, interpret/interpretation, observe/observation, sensitive/sensitivity, specific/specificity, state/statement, substitute/substitution, survive/survival/survivor, compare/comparable, announce/announcement, invite/invitation, remind/reminder, cooperate/cooperation, negotiate/negotiation, examine/examination, search/research/researcher, prior/priority, expert/expertise, turn/return and view/review.
- British/American spellings `realise` and `realize` are grouped as spelling variants of the same derived verb, not as unrelated forms.
- Candidate filtering rejected false or unhelpful segmentations (for example, `able/ablation`, `pond/ponder`, `app/apply`, `universe/university`, `fine/finance`, and `core/coral`).
- Two initially proposed groups (`present/presentation` and `represent/representation`) were removed after the exact dictionary-headword check showed that the proposed roots were not searchable headwords. They were replaced with verified `prior/priority` and `expert/expertise` families.
- A missing separator in the first generated catalogue insertion was caught by the JavaScript syntax workflow and corrected. A subsequent focused-test failure exposed the unsearchable roots above; the corrected exact-head run now passes the focused tests.
- Updated Dictionary detail cache to `wf21`.
- Strengthened `tests/english-dictionary-detail.test.mjs` to require at least 187 families and 533 distinct member words and assert the new family relationships. Catalogue checks confirm unique family IDs, unique member words and that every member resolves to a searchable headword or a complete family detail record.

## Validation

- Manual catalogue integrity check on exact head: **187 families / 533 distinct members**, no duplicate IDs or member words, and no member missing both a searchable dictionary headword and a complete family detail record.
- JavaScript syntax checks for the family catalogue and Dictionary detail runtime: **passed**.
- U3.6 Games content validation [#48944807193](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48944807193), exact head `bc4fd56e2c25d1d8c6d288b4a5a0984ed1741e9a`: syntax checks, Flashcards/Quiz/EducationTile content validators and focused U3.6 content tests **passed**; Flashcards/Dictionary Chromium regression was still running at archive creation.
- Earlier failed attempts [#48944616530](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48944616530) and [#48944703720](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48944703720) were superseded: the first caught the missing catalogue separator; the second caught test assertions for two non-searchable roots. Do not treat those runs as the final result.
- The Dictionary/Lessons/Daily Learning workflow on the corrected syntax head [#48944703657](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48944703657) passed. The final Games workflow is the current exact-head validation for the updated test assertions and browser regression.

## Release and data boundaries

- No Supabase Staging or Production database writes or migrations.
- No PR, main merge, Production deployment or new Pages deployment.
- No dictionary headword count change.
- Keep this feature branch available for continued English vocabulary and word-family expansion.
