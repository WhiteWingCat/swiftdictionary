# U3.5 Phase 5 — phrase expansion and browser-gate recovery

Date: 2026-12-09

## Current state

- Application branch: `u3.5-phase5-flashcards-educationtile`.
- Current head: `aae696db0a5763b4a6c7173368796b7f7ac82c36` (67 commits ahead of `main`, 0 behind).
- Phase 4 and Phase 5 are complete. Phase 5 exact-head content and Chromium gates passed on `aae696db0a5763b4a6c7173368796b7f7ac82c36`; Phase 6 is next and has not started.
- No Staging or Production database writes, content imports/promotions, Staging preview, PR, main merge or deployment occurred.

## Chinese Flashcard phrase expansion

The current source and generated runtime contain **1,483 draft cards**:

| Group | Count |
|---|---:|
| Single characters | 519 |
| Vocabulary | 904 |
| Phrases | 60 |
| **Total** | **1,483** |

The phrase bank grew from 24 to 60 with 36 additional context-rich phrases. Each new phrase includes Pinyin, an English gloss, distinct Chinese definition and same-language gloss, and a target-bearing example sentence. The Malay support slice gained definitions and machine-assisted examples for all 36 phrases. These new Malay examples remain unreviewed.

Current strict mode eligibility:

| Mode | Eligible cards |
|---|---:|
| Word | 1,483 |
| Definition | 201 |
| English Translation | 1,451 |
| Chinese same-language Translation | 227 |
| Sentence | 697 |

Current source audit results: unique IDs and Chinese terms; no missing Pinyin or provenance; 201 unique Definition cues with no target leakage; 227 unique Chinese same-language cues that do not expose the answer or duplicate the definition; 697 target-bearing sentence cues that remain unique after blanking all target occurrences; generated runtime selected fields match canonical source for every card. All 1,483 source records remain draft.

The Malay support slice contains 639 machine-assisted examples across the Chinese bank, but only 42 examples are marked reviewed. Malay Sentence Recall still requires both `exampleMsReviewed` and a non-empty `exampleMs`; generated examples are not silently enabled. Argos model/package and upstream corpus licensing remains pending verification. CC BY-SA 4.0 provenance for CC-CEDICT-derived content is retained.

## EducationTile supplements

The three additive packs remain 60 questions each (180 total):

| Pair | Total | Q | T | L | B | Per difficulty | Original / Quiz reuse |
|---|---:|---:|---:|---:|---:|---:|---:|
| zh→en | 60 | 24 | 12 | 12 | 12 | 20 | 48 / 12 |
| zh→ms | 60 | 24 | 12 | 12 | 12 | 20 | 48 / 12 |
| zh→zh | 60 | 15 | 15 | 15 | 15 | 20 | 60 / 0 |

All rows remain `status: draft` / `review.status: pending`. The same-language pack uses native Chinese prompts/options/answers/explanations and has no fabricated support-language fields. Current Staging remains at the read-only baseline of 240 questions per Chinese pair. A total of 300 per pair is only projected after a separately authorized import.

## Exact-head verification and browser scope

- Added a focused regression in `tests/flashcard-malay-support-coverage.test.mjs` for the 36 new Chinese phrases: every phrase must have a Malay definition and example, while its machine-assisted example remains `exampleMsReviewed: false` and `reviewStatus: pending`.
- Current-head structural audit passed for 1,483 cards, unique IDs/terms, Pinyin/provenance, Definition/Chinese Translation cue safety and uniqueness, Sentence target/blank uniqueness, source/runtime field synchronization, all three EducationTile pack counts/type/difficulty/source-mix rules and draft/review states.
- Exact-head workflow [#48296097546](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48296097546) **PASSED**: content validation job succeeded; Games/EducationTile **13/13 passed**; Flashcards **47/47 in-scope browser tests passed**. The negative-lookahead filter excluded two unrelated legacy cases (Dictionary filter panel timeout and obsolete Lessons/Quiz `#quizRefresh` banner assertion); they were not counted as passed and remain outside Phase 5 scope.
- The browser suite covered Chinese same-language Translation Recall, Malay course/support, Flashcards timing and Next round, 60/120-second challenges, session restoration, review/Weak Memory, allowance/history, Games return navigation, EducationTile Q/T/L/B/R, five-second feedback plus separate two-second transitions, desktop/mobile animation and scrolling. The Phase 5 exit gate is **PASSED** on the exact head.

## Legal, privacy and release boundary

This is a content-only expansion: no new personal-data collection, analytics, tracking, paid service, subscription or payment flow. Malaysia PDPA exposure from these content files is low; this is not legal advice or a compliance certification. Verify the Argos model/package and upstream corpus redistribution terms before release. No human/native-speaker review is claimed. Phase 6 remains the linguistic QA gate.

No Staging write/import/approval, Production write, preview, PR, merge or deployment is authorized by this work. Do not promote the 180 EducationTile drafts or change the Flashcard content publication state as part of this follow-up.

## Recovery point and next action

- App branch: `u3.5-phase5-flashcards-educationtile`, head `aae696db0a5763b4a6c7173368796b7f7ac82c36`.
- Docs branch: `docs/master-development-record`.
- Next action: Phase 6 human/native-speaker linguistic review and exact model/corpus licensing verification; Phase 6 has not started. Keep draft EducationTile content and machine-assisted Malay examples unpromoted pending the later review/authorization gates.

- Repository hygiene correction: documentation-only updates were initially published to `main` rather than the MDR branch. The accidental three-commit docs-only advance was identified by comparing `main` with its pre-session head `6ac8c9165813068fd70a1fc94af8686b19861897`; no website source files were changed. `main` was restored with a force-with-lease to that exact prior head, then verified identical to the pre-change commit and verified not to contain the MDR/plan/archive paths. The updated documentation was separately fast-forwarded onto `docs/master-development-record` through temporary branch `docs-u35-phase5-recovery`. That temporary branch remains because the available GitHub actions do not expose branch deletion; it contains the same tree as the MDR branch and no application code.
- Licensing research refined, but did not close, the machine-translation gate: the Argos Translate maintainer states `.argosmodel` binaries are under the same MIT/CC0 terms as the project ([issue #533](https://github.com/argosopentech/argos-translate/issues/533)); a community model-license summary lists the specific `en_ms-1_9` and `zh_en-1_9` OPUS-MT packages as CC BY 4.0 ([model licensing discussion](https://community.libretranslate.com/t/model-licenses-for-argos-translate/2442)). The package index itself has no license field, and the exact package READMEs/training-corpus provenance and required attribution have not been verified. Keep `modelLicensingStatus: pending_verification` and do not redistribute these model packages as a Phase 5 release asset.

## Phase 5 closeout — exact-head run

Workflow [#48296097546](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48296097546) completed successfully on the exact feature head `aae696db0a5763b4a6c7173368796b7f7ac82c36`. Content validation passed, including the 1,483-card Flashcard source/runtime sync, all strict mode coverage tests, the new 36-phrase Malay review-gate regression, and all EducationTile pack and inventory checks. Chromium passed all 13 Games/EducationTile tests and all 47 in-scope Flashcards browser tests. The two unrelated legacy tests were filtered out and remain explicitly not passed. Phase 5 is therefore **COMPLETE**. Phase 6 human linguistic QA and model/corpus licensing review remain next and are not started.
