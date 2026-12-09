# U3.5 Phase 5 — Chinese Flashcards and EducationTile baseline audit

Date: 2026-12-09

## Status

**Phase 4 is closed. Phase 5 has started with a read-only inventory and acceptance-gap audit.** Application branch `u3.5-phase5-flashcards-educationtile` was created from current `main` head `6ac8c9165813068fd70a1fc94af8686b19861897`. No Phase 5 application files have been changed yet.

No Staging or Production database writes were made during this audit.

## Chinese Flashcards baseline

The current authoring pack `content/flashcards/chinese-cards.draft.json` contains **1,447 records**:

- 519 single-character cards.
- 904 vocabulary cards.
- 24 phrase cards.
- Pinyin is present on all 1,447 cards.
- Current mode eligibility: Word 1,447; Definition 53; Translation 1,422; Sentence 543.
- English translation metadata is present on 1,437 cards.
- Only 71 cards advertise Chinese as an eligible same-language Translation Recall language, even though 520 cards have a non-empty Chinese cue field. Six of those cues equal the answer word; the remaining cue inventory needs distinctness/quality review before being enabled.
- Definition Recall is limited to 53 cards. The source has Chinese definition cues for 543 character/phrase cards and Chinese definitions on 119 vocabulary cards, but those fields are not currently reflected in mode eligibility.
- Sentence Recall has 543 eligible cards. The source has 662 example-bearing cards, but only 24 include example Pinyin metadata. Pinyin for sentence examples needs a deliberate coverage decision rather than an automatic blank-field fill.
- The Malay support slice contains definitions for all **1,447 Chinese cards** and machine-assisted Malay examples for **603**. Only **42** are currently marked reviewed/eligible for Malay Sentence Recall; generated examples must not silently become assessed prompts without review/approval.

### Flashcard implementation constraints

- The runtime bank `data/chinese-flashcards.js` is lazy-loaded when Chinese Flashcards opens. Keep it feature-scoped; do not move it into the initial HTML shell.
- The source JSON and generated runtime labels are draft, but the runtime currently consumes the generated arrays without checking bank/per-card draft status. Phase 5 must reconcile metadata and actual runtime publication state; do not assume a draft label hides an item from learners.
- Preserve existing modes, 60/120-second challenge timing, memory/answer windows, two-second round transition, review history, session save/resume, allowance accounting, Weak Memory, custom cards and Games-hub return behaviour.
- Retain CC BY-SA 4.0 attribution/provenance for CC-CEDICT-derived material. The Argos model-package/upstream corpus licence is still marked pending verification. Do not represent AI-assisted Malay text as native-speaker-reviewed.

## EducationTile baseline

Read-only Staging aggregate query confirms the Chinese course currently has **240 preview questions in each pair**:

| Pair | Total | Q | T | L | B | Per type/difficulty |
|---|---:|---:|---:|---:|---:|---:|
| zh→en | 240 | 60 | 60 | 60 | 60 | 20 |
| zh→ms | 240 | 60 | 60 | 60 | 60 | 20 |
| zh→zh | 240 | 60 | 60 | 60 | 60 | 20 |
| **Total** | **720** | **180** | **180** | **180** | **180** | — |

All Staging Chinese EducationTile rows are `status='preview'` and `review_status='pending'`. The three pairs have 80/20 original/reused provenance, with stable source IDs. The same-language zh→zh bank contains native Chinese prompts/options and does not copy support-language translations into learning fields.

The authoring README records the initial 120-question pack per pair. The separate Staging-only `ops/staging/educationtile-preview-seed-expansion.sql` explicitly expands each of the nine language-pair banks from 120 to 240, adding 912 original and 168 Quiz-reuse rows across all nine pairs. The Staging 240-per-pair count is therefore the expected expanded U3.3 baseline, not a duplicate import. The U3.3.2 archive confirms the existing 2,160-question bank was owner-approved and promoted to Production on 2026-12-04; Production was not queried or changed during this Phase 5 audit.

## Phase 5 focus

1. Set a measurable content target from the actual source inventory and the owner's anti-repetition preference; do not pad counts with weak paraphrases.
2. Improve Chinese Flashcard mode depth, especially Definition Recall, same-language Chinese cues and Malay sentence eligibility. Validate answer uniqueness, pinyin alignment, contextual definitions, source provenance and translation refresh.
3. Expand the three Chinese EducationTile pairs beyond the 240-question baseline while preserving Q/T/L/B balance, the owner-approved 80/20 source mix, question-level provenance, and same-language zh→zh semantics.
4. Preserve exposure rotation/no-repeat, 9-tile board lifecycle, feedback/transition timing, manual Next round, session restoration, allowance and Recent Games behaviour.
5. Add focused source/content validators, same-language and cross-language tests, browser tests and transactional authenticated backend tests where needed. Any Staging write or content promotion requires separate owner authorization; no Production write is part of Phase 5 implementation.

## Recovery point

- Application branch: `u3.5-phase5-flashcards-educationtile`.
- Base: `main` at `6ac8c9165813068fd70a1fc94af8686b19861897`.
- Documentation branch: `docs/master-development-record`.
- No Phase 5 content, runtime, migration or database change has yet been made.
