# Chinese Flashcard draft content

This directory contains the private authoring source for the Chinese Flashcard bank. The source and generated runtime slice remain **draft content** pending human linguistic review and explicit release approval.

## Current bank

- 519 single-character cards
- 904 vocabulary cards
- 60 phrase cards
- 1,483 total cards

## Phase 5 mode coverage

| Recall mode | Eligible cards |
|---|---:|
| Word | 1,483 |
| Definition | 201 |
| English Translation | 1,451 |
| Chinese same-language Translation | 227 |
| Sentence | 697 |

Definition Recall is enabled only when the Chinese clue does not expose the answer and is unique across the eligible set. Sentence Recall is enabled only when the sentence contains the target and the answer-blanked cue is unique. One sentence candidate (非常) remains excluded because its blanked cue duplicates the already eligible 挺 sentence.

Chinese same-language Translation Recall now has 227 distinct Chinese glosses/cues. The Phase 5 batch adds 119 vocabulary glosses and 36 phrase glosses; each cue avoids the answer, differs from the card's definition and is unique across the eligible set. This is intentionally conservative: source glosses that repeat the headword remain ineligible.

The Malay support overlay currently contains definitions for all 1,483 cards. Its 639 machine-assisted example translations are not automatically eligible for Malay Sentence Recall: the runtime continues to require `exampleMsReviewed` and a non-empty `exampleMs`. Only 42 existing examples currently satisfy that review gate. No Phase 5 change bypasses it.

## Provenance and release

- CC-CEDICT-derived source material retains CC BY-SA 4.0 provenance.
- AI-assisted content is not represented as native-speaker reviewed.
- All source records retain `contentStatus: "draft"`; the generated runtime slice also retains `status: "draft"`. These flags are authoring metadata, not a runtime approval gate: the existing Flashcards runtime consumes the generated slice. Do not assume the draft label hides cards from learners.
- The generated file is regenerated from `chinese-cards.draft.json`; do not hand-edit the runtime output.
- The Flashcard runtime slice is intentionally served to the feature; private authoring packs and Quiz/EducationTile answer-key material must not be exposed in public artifacts. Human review, model-package licence verification and release approval remain separate gates.


### U3.5 Phase 5 phrase batch

- Expanded Chinese phrases from 24 to **60** with 36 additional context-rich phrases, each carrying Pinyin, English translation, distinct Chinese definition and same-language gloss, and a target-bearing example sentence.
- Added Malaysian definitions and example translations for all 36 phrases. These new Malay examples remain unreviewed (`exampleMsReviewed: false`) and are not eligible for Malay Sentence Recall until reviewed.
- Existing reviewed Malay phrase examples remain 24; total reviewed Malay Sentence Recall coverage remains 42 across the full Chinese bank.
- Four pre-existing duplicate Chinese sentence cues were separated using card-specific `sentenceExampleZh`/Pinyin variants without invalidating the separately reviewed Malay examples.

## U3.6 English Flashcard integration audit (2026-12-11)

- The English dictionary source now contains **2,270** headwords. The Flashcards runtime also includes **25** curated English expressions, giving 2,295 raw English card candidates before mode-specific eligibility and four-choice checks.
- All 2,270 dictionary headwords and all 25 curated expressions have Malaysian Standard Malay definition support.
- Only **43** English examples currently qualify for Malay Sentence Recall: 18 reviewed dictionary examples and 25 reviewed curated-phrase examples. The 954 U3.6 dictionary entries retain machine-assisted Malay examples as unreviewed drafts; they must not enter Malay Sentence Recall until reviewed.
- U3.6 runtime diagnostics now measure eligible English Word, Definition, Sentence and Mixed Recall pools separately for English, Chinese and Malay support-language selections. Counts are based on actual four-distinct-choice viability, not raw dictionary size. Exact counts are recorded after the validation run.
- The Flashcard coverage test loads every U3.6 dictionary tranche and matching Malay translation overlay, then executes the same pool-builder logic used by the runtime. This prevents the previous 1,316-word test fixture from silently omitting the new English expansion.
- No content is marked native-speaker reviewed by virtue of generated translation. No database writes or content imports are part of this audit.
