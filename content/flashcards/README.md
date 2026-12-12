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


## U3.6 English Flashcards — additive phrase draft

- Integrated runtime source on the U3.6 Games test branch: 2,270 unique English dictionary headwords plus 25 curated multiword expressions (2,295 raw Flashcard cards). Flashcards derive from the shared English Dictionary catalogue; the 954 U3.6 tranche records are not copied into a separate word bank.
- Added a separate draft pack, `english-phrases-u3-6.draft.json`, with **36 original multiword expressions**. The phrases were checked against all 1,316 current-main headwords and the 954 U3.6 Phase 2 candidate headwords; no exact headword duplicates were found.
- Each draft phrase has English, Simplified Chinese and Malaysian Standard Malay definitions and example sentences. A content QA correction replaced the initial Chinese text mistakenly stored in the Malay fields with Malaysian Standard Malay. The validator now rejects CJK characters in Malay fields and requires Chinese example text in the Chinese field. The pack remains AI-assisted and pending review; it is not loaded by the public runtime and is not approved for import or release.
- Malay example translations are explicitly pending human review. They are **not** added to the reviewed-example allowlist and are **not eligible for Malay Sentence Recall**. The existing reviewed-example gate remains unchanged.
- Runtime integration changes are limited to exposing all 15 U3.6 English Dictionary tranches through the existing `englishWords` handle. No review history, allowance, session, account data or database schema was changed.


### English Recall eligibility audit and runtime correction — U3.6

The English Flashcards runtime now filters both the displayed prompt cue and the correct answer value for normalized uniqueness before a card can enter a round. This closes a real ambiguity gap: the previous pool builder deduplicated answer options but could still select two cards with the same definition/translation cue or the same sentence after blanking. The four-distinct-choice requirement and existing session/allowance behaviour are preserved.

Read-only, source-backed eligibility after the new filter (current main baseline: 1,316 English dictionary headwords + 25 curated phrases = 1,341 raw cards):

| Translation pair | Word Recall | Definition Recall | Sentence Recall |
|---|---:|---:|---:|
| en→en | 1,339 | 1,339 | 1,333 |
| en→zh | 1,329 | 1,339 | 1,333 |
| en→ms | 1,339 | 1,339 | 43 |

Counts are after unique-cue, unique-answer and four-choice filtering. The 43 English→Malay Sentence Recall cards remain exactly the reviewed-example pool; no pending Malay example was promoted. The separate Phase 2 English Dictionary branch adds 954 unique headwords (2,270 total); these counts will be remeasured after the dictionary branch is integrated with this Games branch.


### Full-catalogue integration and Recall audit — U3.6

The Games feature branch now integrates the U3.6 Phase 2 English Dictionary branch. The application shell's legacy `englishWords` handle previously included only the 1,316-word base dictionary and 506-word legacy expansion. It now includes all 15 U3.6 dictionary tranches, giving Flashcards the complete 2,270-headword catalogue after the English content package loads.

Source-backed eligible pools after normalized unique-cue / unique-answer filtering and the four-choice minimum:

| Translation pair | Word Recall | Definition Recall | Sentence Recall |
|---|---:|---:|---:|
| en→en | 2,285 | 2,285 | 1,751 |
| en→zh | 2,234 | 2,285 | 1,751 |
| en→ms | At least 2,200 | At least 2,200 | 43 |

The Malay definition overlay is complete across all 2,270 headwords and 2,885 senses when loaded after the base Malay translation catalogue. Malay Sentence Recall remains limited to the 43 records with reviewed Malay examples; the 954 new dictionary examples and 36 phrase drafts have not been promoted into the reviewed allowlist. The CI fixture now loads the base Malay translations before the English U3.6 overlay, matching the application loader's order.
