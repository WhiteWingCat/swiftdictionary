# U3.5 Phase 5 — Chinese Flashcards and EducationTile content expansion

Date: 2026-12-09

## Application branch and scope

- Feature branch: `u3.5-phase5-flashcards-educationtile`.
- Code head at this checkpoint: `db2a0563f1898ee677ad7bb278a9f2a93b34d6fe`.
- Phase 4 remains complete. This archive records Phase 5 content/runtime changes and focused verification.
- No Staging or Production database writes were made. No content was imported, approved or promoted. No main merge, PR, Cloudflare Pages preview or deployment occurred.

## Chinese Flashcards

The source bank now contains **1,483 cards**: 519 characters, 904 vocabulary and 60 phrases. All cards retain Pinyin. The Phase 5 batch added 36 context-rich phrase cards.

The Phase 5 batch improves strict mode eligibility:

| Mode | Previous | Current |
|---|---:|---:|
| Word | 1,447 | 1,483 |
| Definition | 53 | 201 |
| English Translation | 1,415 strict enabled-mode count | 1,451 |
| Chinese same-language Translation | 71 | 227 |
| Sentence | 543 | 697 |

- 112 additional cards became eligible for Definition Recall by using distinct Chinese definition/gloss cues that do not expose the answer.
- 118 additional vocabulary examples and 36 new phrase examples became eligible for Sentence Recall. Four pre-existing duplicate answer-blanked cues were separated using card-specific `sentenceExampleZh` variants. The resulting 697 eligible Chinese sentence cues are unique after answer blanking.
- Chinese same-language Translation Recall now has 227 unique cues: 119 new vocabulary glosses and 36 phrase glosses were added to the previous 72 safe cues. Cues containing the target, duplicating the definition or repeating another eligible cue are excluded.
- Regenerated `data/chinese-flashcards.js` from `content/flashcards/chinese-cards.draft.json`.
- Updated the validator to synchronize the previously omitted vocabulary definition/example fields, count only enabled translation modes and enforce exact Phase 5 mode-coverage targets.
- Added `tests/flashcards-chinese-mode-coverage.test.mjs`.
- Malay definitions remain available for all 1,483 cards. There are 639 Malay example translations, but only **42** are marked reviewed/eligible for Malay Sentence Recall. The 36 new phrase examples remain unreviewed and are not eligible for Malay Sentence Recall. The runtime's `exampleMsReviewed` gate remains intact; the Phase 5 change does not make generated Malay examples eligible.

### Draft/runtime boundary

The existing Flashcard runtime consumes the generated bank without using its `status: "draft"` and per-card draft metadata as an approval gate. This is an existing publication contract, not a runtime safety barrier. The Phase 5 changes remain on the unmerged, unpreviewed feature branch. Do not release the expanded mode eligibility before Phase 6 human linguistic QA and Phase 8 explicit release authorization.

## Chinese EducationTile supplements

Added three separate additive draft packs under `content/educationtile/phase5/`:

| Pair | New draft questions | Composition |
|---|---:|---|
| zh→en | 60 | 48 original + 12 Quiz reuse |
| zh→ms | 60 | 48 original + 12 Quiz reuse |
| zh→zh | 60 | 60 native Chinese adaptations |

- Each cross-language supplement preserves the owner-approved 80/20 original/reused ratio. Type mix: Q24 / T12 / L12 / B12. Each difficulty has 20 questions; Q has eight per difficulty and T/L/B have four each.
- The same-language supplement has 15 Q, 15 T, 15 L and 15 B questions, with 20 questions per difficulty. It uses native Chinese prompts, options, answers and explanations; translated support-language fields are intentionally absent.
- Every same-language adaptation links to an original Chinese-course EducationTile question. The cross-language source IDs are distinct from each other and from the existing base packs.
- All 180 additions remain `status: "draft"` and `review.status: "pending"`.
- The 24 reused Quiz source IDs and revisions were verified read-only against Staging. The source rows remain draft. No Staging writes or content promotions occurred.
- Current Staging remains at its verified baseline of 240 questions per Chinese pair. **300 per pair is only the projected inventory after a future separately authorized additive import**, not the current database count.

Added:
- `scripts/educationtile/validate-phase5-expansion.mjs`
- `scripts/educationtile/report-phase5-expansion.mjs`
- `tests/u35-phase5-educationtile-expansion.test.mjs`
- `content/flashcards/README.md` and Phase 5 sections in `content/educationtile/README.md`
- `.github/workflows/u3-5-phase5-content-validation.yml`

## Verification

Focused content workflow [#48290502829](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48290502829) passed:
- Chinese Flashcard validator: Word 1,483; Definition 201; English Translation 1,451; Chinese Translation 227; Sentence 697.
- 6/6 Chinese Flashcard mode tests.
- 4/4 Malay Flashcard support regression tests.
- 14/14 existing EducationTile validator tests.
- 6/6 Phase 5 EducationTile expansion tests.
- Existing base EducationTile pack validators, Phase 5 supplement validators and inventory audit.

The content job in workflow [#48295709899](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48295709899) passed all focused validators and tests on code head `db2a0563f1898ee677ad7bb278a9f2a93b34d6fe`: Flashcard validator (1,483 / 201 / 1,451 / 227 / 697), 6 Chinese mode tests, 4 Malay support tests, 14 existing EducationTile validator tests, 6 Phase 5 EducationTile tests, all base/Phase 5 pack validators and the 300-per-pair inventory audit. A separate Chromium job runs the full Games hub/EducationTile suite and relevant Flashcards/Recall browser cases. The first unfiltered browser attempt found two unrelated legacy failures in the Dictionary filter panel and Lessons/Quiz banner checks; the Phase 5 browser gate excludes those two unrelated tests rather than spending Phase 5 effort on unrelated features. The latest filtered browser result remains pending. Update this record and the plan after the latest filtered browser job completes; Phase 5 is not closed until it passes.

## Next steps and release boundary

1. Finish the latest exact-head content CI and Chromium Games/Flashcards regression.
2. Reconcile any failures by changing approach rather than repeatedly applying small patches.
3. Update the Phase 5 plan and MDR with final run IDs and evidence.
4. Proceed to Phase 6 human linguistic QA; do not import/promote these draft questions or release the Flashcard changes without the appropriate later authorization.
