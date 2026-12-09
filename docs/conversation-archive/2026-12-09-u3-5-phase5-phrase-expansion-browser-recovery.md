# U3.5 Phase 5 — phrase expansion and browser-gate recovery

Date: 2026-12-09

## Current state

- Application branch: `u3.5-phase5-flashcards-educationtile`.
- Current head: `aae696db0a5763b4a6c7173368796b7f7ac82c36` (67 commits ahead of `main`, 0 behind).
- Phase 4 is complete. Phase 5 remains in progress because the exact-head browser gate has not passed.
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

## Verification and browser failures

- Added a focused regression in `tests/flashcard-malay-support-coverage.test.mjs` for the 36 new Chinese phrases: every phrase must have a Malay definition and example, while its machine-assisted example remains `exampleMsReviewed: false` and `reviewStatus: pending`. A direct read-only data check confirmed all 36 rows satisfy this gate. No exact-head GitHub Actions run is visible after this test/workflow update.

- Current-head read-only structural audit: **Passed** for card counts, unique IDs/terms, Pinyin/provenance, Definition/Chinese Translation cue safety and uniqueness, Sentence target/blank uniqueness, source/runtime selected-field synchronization, all three EducationTile pack counts/type/difficulty/source-mix rules and draft/review states. This is not automated CI or human linguistic review.
- Workflow [#48292806025](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48292806025) content job: **Passed** on the earlier 1,447-card state (519 characters, 904 vocabulary, 24 phrases; mode coverage 1,447 / 165 / 1,415 / 191 / 661). It predates the 36-phrase expansion and is not exact-head content CI.
- Same workflow browser job: Games/EducationTile **13/13 Passed**. Flashcards browser suite **47 Passed, 2 Failed**. Failures: (1) Dictionary filter panel test timed out; (2) Lessons/Quiz banner test expected obsolete `#quizRefresh`. These are unrelated legacy checks, not Phase 5 Games/Flashcards defects. The previous `--grep-invert` command did not filter them out.
- Corrected the workflow to use a negative-lookahead title filter in commit `aae696db0a5763b4a6c7173368796b7f7ac82c36`. No workflow run after this correction is currently visible. Exact-head browser verification is therefore **Pending**, not passed. The exact-head content workflow is also pending because the 1,483-card phrase batch was added after the previous green run.

## Legal, privacy and release boundary

This is a content-only expansion: no new personal-data collection, analytics, tracking, paid service, subscription or payment flow. Malaysia PDPA exposure from these content files is low; this is not legal advice or a compliance certification. Verify the Argos model/package and upstream corpus redistribution terms before release. No human/native-speaker review is claimed. Phase 6 remains the linguistic QA gate.

No Staging write/import/approval, Production write, preview, PR, merge or deployment is authorized by this work. Do not promote the 180 EducationTile drafts or change the Flashcard content publication state as part of this follow-up.

## Recovery point and next action

- App branch: `u3.5-phase5-flashcards-educationtile`, head `aae696db0a5763b4a6c7173368796b7f7ac82c36`.
- Docs branch: `docs/master-development-record`.
- Next action: obtain exact-head focused content and Chromium Games/Flashcards passes using the corrected workflow; then close Phase 5 only if all Phase 5 acceptance checks pass.

- Repository hygiene correction: documentation-only updates were initially published to `main` rather than the MDR branch. The accidental three-commit docs-only advance was identified by comparing `main` with its pre-session head `6ac8c9165813068fd70a1fc94af8686b19861897`; no website source files were changed. `main` was restored with a force-with-lease to that exact prior head, then verified identical to the pre-change commit and verified not to contain the MDR/plan/archive paths. The updated documentation was separately fast-forwarded onto `docs/master-development-record` through temporary branch `docs-u35-phase5-recovery`. That temporary branch remains because the available GitHub actions do not expose branch deletion; it contains the same tree as the MDR branch and no application code.
- Licensing research refined, but did not close, the machine-translation gate: the Argos Translate maintainer states `.argosmodel` binaries are under the same MIT/CC0 terms as the project ([issue #533](https://github.com/argosopentech/argos-translate/issues/533)); a community model-license summary lists the specific `en_ms-1_9` and `zh_en-1_9` OPUS-MT packages as CC BY 4.0 ([model licensing discussion](https://community.libretranslate.com/t/model-licenses-for-argos-translate/2442)). The package index itself has no license field, and the exact package READMEs/training-corpus provenance and required attribution have not been verified. Keep `modelLicensingStatus: pending_verification` and do not redistribute these model packages as a Phase 5 release asset.