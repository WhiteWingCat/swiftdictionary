# U3.5 Phase 6 — Automated content QA and Daily Learning completion behaviour

**Date:** 2026-12-09  
**Application branch:** `u3.5-phase6-linguistic-qa`  
**Exact application commit:** `e3a00cc69faca4b6d4819d6bc4b19d29ce7ddff9`  
**Exact-head workflow:** [#48306346835](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48306346835) — **PASSED**

## Owner clarification

The owner confirmed that human linguistic accuracy review will happen after the update is pushed to the main website. Phase 6 therefore focuses now on automated structural/content QA, duplicate detection, cross-language consistency, runtime defects and licensing/provenance. Do not treat native-speaker review as a Phase 6 pre-release gate. Keep machine-assisted content marked as pending review.

## Consolidated candidate

The Phase 5 application branch was not cumulative with all earlier U3.5 phase branches. The Phase 6 candidate therefore consolidates the relevant Phase 2 Dictionary assets/runtime, Phase 3 72-lesson and Malay practice-support assets, Phase 4 585-question zh→en and zh→ms Quiz banks/runtime/migrations, and Phase 5 1,483-card Flashcard and 180-question EducationTile assets. This consolidation is on the Phase 6 feature branch only; it does not change `main`.

## Changes and defects resolved

### Daily Learning assignment persistence

The owner asked whether Daily Topic, Daily Application and Daily Revision content itself changes at midnight, independently of allowance resets. The existing code could abandon unfinished sessions at the next local-day boundary and select different content for unstarted activities.

Implemented on the Phase 6 branch:

- Daily Topic, Daily Application and Daily Revision now show one outstanding assignment at a time. Completion unlocks the next assignment, up to the existing Free/Premium daily completion allowance.
- The selected assignment is completion-driven, not date-driven. If it remains unfinished, the same item remains available after midnight.
- Started Topic/Application/Revision sessions survive the local-day boundary and remain resumable.
- Daily allowances still reset at the existing local timezone boundary, independently of assignment completion.
- Daily Discovery remains date-bound and is intentionally unchanged.
- No schema or database migration was required.

### Chinese Quiz Malay support

- Consolidated and validated 585 zh→en and 585 zh→ms questions across the 72-lesson Chinese course.
- Added structural checks for unique question IDs, repeated prompts, aligned option IDs, matching answer keys, support-language fields and per-question Malay option duplicates.
- Found one duplicate Malay option gloss in the pronoun question: both `他` and `她` were displayed as `dia`. Disambiguated the two support glosses as `dia (lelaki)` and `dia (perempuan)`.
- Fixed the Quiz support overlay so a `chinese_translation` question, whose primary prompt is already Malay, does not display a second redundant Malay prompt beneath it.
- Kept English and Malay question banks aligned by question ID, lesson, objective, type and answer key.

### Chinese Flashcards Malay support

- Added Malaysian Malay definitions for the 36 Phase 5 phrase cards that previously lacked Malay support.
- Added machine-assisted Malay example drafts for those 36 phrases, each marked `reviewStatus: pending` and `exampleMsReviewed: false`.
- Regenerated and verified the derived Malay Flashcard runtime slice against its source.
- The 36 unreviewed examples remain excluded from Malay Sentence Recall. Runtime exposure remains 639 examples, of which 42 are reviewed/eligible; do not increase Sentence Recall eligibility until human review.
- All 1,483 Chinese Flashcards now have Malay definitions.

## Exact-head validation

Workflow [#48306346835](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48306346835) passed at the exact Phase 6 head commit. It included:

- Generated Malay runtime/source synchronization.
- Chinese Quiz English and Malay bank validators.
- Chinese lesson Malay body and practice-support validators.
- Chinese Flashcard bank/runtime validator.
- Existing and Phase 5 EducationTile pack validators.
- Consolidated Quiz linguistic/structural checks.
- Chinese Dictionary structure and Pinyin-family tests.
- 72-lesson inventory check.
- Malay lesson, Quiz, Flashcard and phrase-support regression tests.
- Daily activity persistence and completion-driven assignment tests.
- JavaScript syntax checks.
- **102 Node tests passed** across the focused suites.
- **37 Playwright Chromium browser tests passed** across Dictionary, Chinese Lessons, Malay lesson support, Chinese Quiz and Dictionary filter coverage.

No failing test was counted as passed. The workflow is tied to commit `e3a00cc69faca4b6d4819d6bc4b19d29ce7ddff9`.

## Argos model and corpus licensing review

The Malay content provenance references Argos Translate offline model packages `en-ms 1.9` and `zh-en 1.9`.

Evidence reviewed:

- The official [Argos package index](https://github.com/argosopentech/argospm-index/blob/main/index.json) lists package metadata but does not expose a per-package license field.
- Argos maintainer [issue #533](https://github.com/argosopentech/argos-translate/issues/533) contains an explicit maintainer statement that `.argosmodel` binaries are released under the same MIT/CC0 license as the Argos repositories.
- Argos [issue #507](https://github.com/argosopentech/argos-translate/issues/507) reports package-specific README licensing for `translate-en_ms-1_9.argosmodel` as CC-BY-4.0 and identifies some other packages whose README files omit a license. This is a reason not to infer one uniform package/corpus licence from the repository licence alone.
- Package README provenance mentions OPUS corpora (including OpenSubtitles, ParaCrawl and UNPC) and Stanza models. The exact training-corpus versions, component versions and their attribution obligations for both model directions have not been independently mapped.

**Disposition:** `modelLicensingStatus` remains `pending_verification`. The website does not bundle Argos model binaries or training corpora; it distributes only SwiftDictionary-authored learning content and machine-assisted text. This reduces direct model-binary redistribution exposure but does not complete the upstream corpus/attribution review. Do not mark model/corpus licensing as fully verified until the exact package notices and upstream corpus/component obligations are documented.

## Staging and Production boundary

- Read-only Staging migration-history inspection confirmed that the prior Phase 3 Chinese lesson batches and Phase 4 selected-translation migration are already present in the Staging history.
- No new Staging migration, data import, or content promotion was performed in this Phase 6 work.
- No Production database, RLS, RPC, configuration or content changes were made.
- No merge to `main`, PR, Cloudflare Pages preview or Production deployment occurred.

## Remaining gates

1. Resolve exact Argos package/corpus/embedded-component attribution and update the provenance record before treating licensing as verified.
2. Human/native linguistic accuracy review happens **after** the main website push, as explicitly requested by the owner. It remains outstanding and must not be described as completed.
3. Phase 7 cross-feature, responsive, accessibility, performance, privacy and regression verification remains ahead.
4. Phase 8 Staging review and explicit release authorization remain ahead.

**Phase 6 status:** automated structural/duplicate/content QA and focused Chromium regression passed. Licensing/provenance is still open; Phase 6 is not declared fully closed.
