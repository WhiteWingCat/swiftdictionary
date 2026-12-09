# Chinese Flashcard draft content

This directory contains the private authoring source for the Chinese Flashcard bank. The source and generated runtime slice remain **draft content** pending human linguistic review and explicit release approval.

## Current bank

- 519 single-character cards
- 904 vocabulary cards
- 24 phrase cards
- 1,447 total cards

## Phase 5 mode coverage

| Recall mode | Eligible cards |
|---|---:|
| Word | 1,447 |
| Definition | 165 |
| English Translation | 1,415 |
| Chinese same-language Translation | 72 |
| Sentence | 661 |

Definition Recall is enabled only when the Chinese clue does not expose the answer and is unique across the eligible set. Sentence Recall is enabled only when the sentence contains the target and the answer-blanked cue is unique. One sentence candidate (非常) remains excluded because its blanked cue duplicates the already eligible 挺 sentence.

Chinese same-language Translation Recall uses a distinct Chinese gloss/cue that does not contain the answer and does not duplicate the card's definition cue. This is intentionally conservative: many source glosses repeat the headword and are not safe recall clues.

The Malay support overlay currently contains definitions for all 1,447 existing cards. Its 603 machine-assisted example translations are not automatically eligible for Malay Sentence Recall: the runtime continues to require `exampleMsReviewed` and a non-empty `exampleMs`. Only 42 existing examples currently satisfy that review gate. No Phase 5 change bypasses it.

## Provenance and release

- CC-CEDICT-derived source material retains CC BY-SA 4.0 provenance.
- AI-assisted content is not represented as native-speaker reviewed.
- All source records retain `contentStatus: "draft"`; the generated runtime slice also retains `status: "draft"`.
- The generated file is regenerated from `chinese-cards.draft.json`; do not hand-edit the runtime output.
- Draft answer keys and source packs must not be exposed in public artifacts. Human review, model-package licence verification and release approval remain separate gates.
