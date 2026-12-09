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
| Chinese same-language Translation | 191 |
| Sentence | 661 |

Definition Recall is enabled only when the Chinese clue does not expose the answer and is unique across the eligible set. Sentence Recall is enabled only when the sentence contains the target and the answer-blanked cue is unique. One sentence candidate (非常) remains excluded because its blanked cue duplicates the already eligible 挺 sentence.

Chinese same-language Translation Recall now has 191 distinct Chinese gloss/cues. The Phase 5 batch adds 119 vocabulary glosses; each cue avoids the answer, differs from the card's definition and is unique across the eligible set. This is intentionally conservative: source glosses that repeat the headword remain ineligible.

The Malay support overlay currently contains definitions for all 1,447 existing cards. Its 603 machine-assisted example translations are not automatically eligible for Malay Sentence Recall: the runtime continues to require `exampleMsReviewed` and a non-empty `exampleMs`. Only 42 existing examples currently satisfy that review gate. No Phase 5 change bypasses it.

## Provenance and release

- CC-CEDICT-derived source material retains CC BY-SA 4.0 provenance.
- AI-assisted content is not represented as native-speaker reviewed.
- All source records retain `contentStatus: "draft"`; the generated runtime slice also retains `status: "draft"`. These flags are authoring metadata, not a runtime approval gate: the existing Flashcards runtime consumes the generated slice. Do not assume the draft label hides cards from learners.
- The generated file is regenerated from `chinese-cards.draft.json`; do not hand-edit the runtime output.
- The Flashcard runtime slice is intentionally served to the feature; private authoring packs and Quiz/EducationTile answer-key material must not be exposed in public artifacts. Human review, model-package licence verification and release approval remain separate gates.
