# SwiftDictionary U3.5 — Phase 0 Read-only Baseline and Feasibility Audit

**Audit date:** 2026-12-08  
**Status:** PHASE 0 COMPLETE — READ-ONLY  
**Application baseline:** `main` at `2e4d9c399d11ff6104ab365fd9fc813f7b8b370b` (U3.4 release)  
**Documentation branch:** `docs/master-development-record`  
**Implementation:** NOT STARTED

## 1. Executive findings

The current Chinese foundation is substantial and U3.5 can build on it without assuming a new database architecture for every feature. The most important findings are:

1. The Chinese Dictionary contains **725 unique single-character entries** (206 base + 519 expansion). Every entry has pinyin, a related-word string and at least one Chinese example. The current Dictionary detail renderer shows related words as Chinese + pinyin only; there is no per-related-word translation.
2. The Dictionary has **no dedicated structured Common Contexts translation model**. Current examples are Chinese-only, and related words are stored as a delimiter-separated string. U3.5 should introduce structured, reviewable context and related-word records rather than patching translations into those strings.
3. A preliminary pinyin scan found **299 tone-neutral syllable groups**, of which **188 contain multiple characters**. The user's `ma` example exposes a real inventory gap: `妈 mā`, `麻 má`, `马 mǎ`, `吗 ma` and the polyphonic `么 me / ma / yāo` are present, but `骂 mà` is absent from the current 725-entry Dictionary.
4. Chinese Lessons and Daily Learning have a good foundation: **17 permanent lessons / 112 practice questions**, plus **6 Daily Topics, 7 Applications and 93 Discovery records**. The Chinese Daily Learning records have no Malay translation fields, and the content loader does not register a Malay Daily Learning translation asset.
5. Production has an approved Chinese EducationTile bank of **720 questions** across English, Malay and Chinese display translations. Staging has the same Chinese inventory in preview/pending status.
6. Production Quiz has **208 approved Chinese-course English-snapshot records** (128 knowledge, 17 Chinese-translation and 63 fill-blank) and **63 approved Chinese-course Malay fill-blank records**. The Quiz client intentionally requests an English server snapshot for Malay selection and overlays local Malay support. Same-language Chinese display uses the learning-language text already in the session; it does not require duplicate zh-to-zh Quiz rows.
7. Chinese Flashcards have **1,447 source records** (519 characters, 904 vocabulary, 24 phrases). All source records are labelled draft, but the runtime consumes the arrays without checking those draft labels. Only 71 records advertise Chinese as a translation-mode language; this needs a deliberate same-language mode decision. A Malay support overlay exists for 1,447 Chinese records, but it is machine-assisted and awaiting human review.
8. Existing Malay support for the Dictionary (725 entries / 825 sense translations), Lessons (17), Quiz (208) and Flashcards (1,447) is machine-assisted. Human review is pending; the learning-support files also mark the translation model licensing as pending verification. These translations are not release-ready merely because they are present.
9. The 519 new Dictionary characters have source IDs. The original 206 base entries do not, and the current source notice explicitly says their original provenance has not been audited. This is a content-licensing gap to resolve before treating the whole catalogue as fully documented.
10. The architecture already loads selected language/feature data on demand. U3.5 should preserve this and avoid adding more Chinese feature code or data to the initial HTML shell.

No application files, Staging data, Production data, Supabase schema, migrations, Git branches or deployments were changed during this audit.

## 2. Repository and environment baseline

- Current `main` release commit: `2e4d9c399d11ff6104ab365fd9fc813f7b8b370b`.
- Current release is U3.4. The main README identifies U3.4 as the latest release.
- No open pull requests were returned by the repository search.
- No U3.5 implementation branch exists.
- U3.5 planning and audit records remain on `docs/master-development-record`; no application feature branch was created.
- Supabase projects were read-only inspected:
  - Production project `SwiftDictionary`: active/healthy, `ap-northeast-1`.
  - Staging project `SwiftDictionary Indie Staging`: active/healthy, `ap-southeast-1`.
- The Production migration ledger returned 129 records; Staging returned 139. The ledgers include different release/staging-specific entries. The core private Quiz and EducationTile tables exist in both projects and have RLS enabled. A full schema diff was not run; any future migration must compare the actual schemas and migration histories before approval.
- Database queries were aggregate-only. No user profiles, saved words, session answers, individual account activity or other personal rows were read.
- The U3.4 release archive still records post-merge Cloudflare Pages Production deployment confirmation as pending. The intended Production URL remains `https://swiftdictionary.pages.dev`. The GitHub Pages publishing configuration is a separate U3.4 closeout item and must not be treated as the Production host.

## 3. Chinese Dictionary inventory and gaps

### 3.1 Current data

| Source | Records | Notes |
|---|---:|---|
| `data/languages/chinese-dictionary.js` | 206 | Original U2.9.1 base records |
| `data/chinese-characters.js` | 519 | U2.7 expansion; all have source IDs |
| Combined catalogue | **725 unique** | No duplicate headwords detected in the combined source |

All 725 records have a pinyin field, a related-word string and at least one Chinese example. The 519 expansion records retain source IDs, HSK candidate level and categories. Across the combined catalogue, 87 records have explicit sense arrays. There are 97 records whose pinyin field contains slash-separated reading alternatives; 87 of those have explicit reading-specific senses, leaving 10 that need closer review before pinyin-family generation.

### 3.2 Current detail UI

- The Dictionary detail renderer reads `item.related`, splits it on Chinese/ASCII semicolons, extracts a word and supplied pinyin, then renders the Chinese word and pinyin.
- The existing related-word string does not carry an individual translation or structured sense identifier.
- Existing examples are Chinese text rendered with pinyin. They do not have a dedicated translation field for the active translation language.
- Definitions and selected sense definitions have English and Chinese text. A Malay Dictionary overlay supplies machine-assisted headword and sense translations, but it does not make the existing related-word strings into translated vocabulary records.
- Therefore, Common Contexts and Related Words require a structured content model and matching renderer/translation-refresh behaviour. They are not satisfied by the existing `examples` and `related` fields.

### 3.3 Pinyin-family feasibility

A preliminary normalization scan over the 725 current records produced:

- 299 distinct tone-neutral syllable keys.
- 188 keys with more than one character.
- Largest current group: `shi`, with 17 characters.
- 97 entries with slash-separated alternative readings.

For `ma`, the current catalogue contains `妈 mā`, `麻 má`, `马 mǎ`, `吗 ma` and `么 me / ma / yāo`. It does not contain `骂 mà`. The polyphonic `么` must appear in each verified reading family, not be forced into a single family.

These counts are a feasibility scan of current source fields, not a linguistically approved pinyin index. Phase 1 must define a canonical parser/normalizer that handles tone marks, neutral tone, `ü`, orthographic spelling, slash-separated readings and polyphonic characters. The resulting family list should be built/indexed once per Chinese package rather than rescanning the catalogue on every detail-panel open.

**Recommended scope boundary for Phase 1:** make Pinyin Family list characters that exist in the SwiftDictionary Chinese Dictionary, and add common missing family members to that Dictionary so every result is searchable and selectable. A separate catalogue of arbitrary Unicode Han characters would create non-searchable/non-clickable results and a much larger licensing/review scope.

## 4. Lessons and Daily Learning

| Area | Current Chinese content |
|---|---:|
| Permanent Lessons | 17 |
| Permanent Lesson practice questions | 112 |
| Daily Topics | 6 |
| Daily Applications | 7 |
| Daily Discovery | 93 |
| Total Daily Learning records | 106 |

The Production and Staging `private.learning_content_catalog` both report these Chinese records as active: 17 permanent lessons, 6 topics, 7 applications and 93 discovery records.

Chinese Lessons carry Chinese text, pinyin and English support. A Malay support map contains 17 Chinese lesson records, but it is machine-assisted and awaiting human review/licence verification.

The Chinese Daily Learning package contains no Malay translation fields across its 106 records. The content loader registers Chinese Daily Learning data but has no dedicated Chinese-to-Malay Daily Learning translation asset. Phase 1 should include this gap in the language-pair matrix and decide the complete translation coverage expected for Daily Topics, Applications and Discovery.

## 5. Quiz and EducationTile database inventory

All database results below are aggregate counts from the named private tables. No answer-level or user-linked rows were retrieved.

### 5.1 Chinese Quiz

The Production and Staging private Quiz banks have matching active approved Chinese-course coverage:

| Selected/server translation pair | Content | Approved records |
|---|---|---:|
| Chinese → English snapshot | Knowledge | 128 (44 Beginner, 36 Intermediate, 48 Advanced) |
| Chinese → English snapshot | Chinese translation | 17 (7 Beginner, 5 Intermediate, 5 Advanced) |
| Chinese → English snapshot | Fill blank / typing | 63 (23 Beginner, 20 Intermediate, 20 Advanced) |
| Chinese → Malay | Fill blank / typing | 63 (23 Beginner, 20 Intermediate, 20 Advanced) |

The current authoring source `content/quiz/questions.zh-en.draft.json` contains 145 records: 128 knowledge and 17 Chinese-translation questions. The additional 63 fill-blank records are part of the later typing runtime/content path.

The Quiz client maps a selected Malay translation to an English server snapshot and then applies the local Malay support map. The Chinese Malay support map has 208 question IDs, matching the 208 active approved Chinese-to-English snapshot records. This support is machine-assisted and awaits human review/licensing verification.

For Chinese–Chinese, the client explicitly displays the learning-language text already included in the session when the selected translation language equals the learning language. The database therefore does not need a duplicate zh-to-zh translation row for this display path. Keep this behaviour and add a focused same-language browser regression in U3.5.

The database also contains 63 approved zh-to-ms fill-blank rows, while the current client requests an English snapshot for the Malay overlay path. Phase 1 should confirm whether those direct zh-to-ms rows are still used by any supported runtime path or are legacy/unused records before adding more content to that path.

The Quiz draft pack and its curriculum map are structured and include source lesson/objective mappings. Existing QA documentation records answer-key, distractor, pinyin-leak and prompt-alignment review. Keep answer keys server-only and preserve authenticated RPC/session snapshots.

### 5.2 EducationTile

Production and Staging each contain 2,160 total EducationTile bank rows. For the Chinese learning course, both contain 720 rows:

- Three translation targets: English, Malay and Simplified Chinese.
- Four question types: Q, T, L and B.
- Three difficulty levels.
- 20 questions for each type/difficulty/translation combination.

Production Chinese EducationTile rows are `status=approved` and `review_status=approved`. Staging Chinese rows are `status=preview` and `review_status=pending`. The private bank has RLS enabled and the client uses authenticated RPCs; correct answers remain server-side.

This is a useful existing model for same-language Chinese–Chinese support. U3.5 should expand content without changing the EducationTile backend or answer-privacy contract unless Phase 1 proves a specific requirement cannot be met by the current schema.

## 6. Flashcards inventory and status discrepancy

The Chinese Flashcard source bank contains **1,447 records**:

| Type | Count | English translation metadata | Chinese translation metadata |
|---|---:|---:|---:|
| Characters | 519 | 518 | 47 |
| Vocabulary | 904 | 895 | 0 |
| Phrases | 24 | 24 | 24 |
| **Total** | **1,447** | **1,437** | **71** |

All 1,447 source records have `contentStatus=draft`, and the bank itself has `status=draft`. However:

- `content-loader.js` loads `data/chinese-flashcards.js` on demand when the Flashcards feature is opened for Chinese.
- The Flashcards runtime consumes the bank arrays and filters by mode/available translation; it does not check the bank-level `status` or per-card `contentStatus` fields.
- Consequently, the draft labels do not themselves prevent runtime use. Phase 1 must reconcile the editorial status with the actual live/approved content state rather than assuming the cards are unpublished.
- Chinese same-language Translation mode is advertised by only 71 records through the `translationLanguages` metadata. Other recall modes have broader coverage. Decide whether same-language Translation mode should remain limited/hidden or be redefined as a Chinese definition/context mode.
- A Malay support map contains 1,447 Chinese card records, but it is machine-assisted and awaiting human review/licence verification. Runtime excludes cards without the required selected-language support.

The U2.8.0 QA report records that 519 character cards were compared with the Dictionary, 904 CC-CEDICT-derived vocabulary entries were checked for numeric-tone/accented-pinyin consistency, and 24 authored phrases were manually reviewed. It explicitly does not claim independent native-speaker retranslation of all 904 English glosses.

The authoring JSON under `content/flashcards/` is draft/source material and is removed from the production Pages artifact by the build. The generated `data/chinese-flashcards.js` is a runtime asset loaded on demand and must be treated as production content unless its runtime use is removed.

## 7. Translation coverage and quality

| Chinese content area | Current Malay support inventory | Status |
|---|---:|---|
| Dictionary | 725 headword records; 825 sense translations | Machine-assisted draft |
| Permanent Lessons | 17 lesson records | Machine-assisted draft |
| Quiz | 208 Chinese question IDs | Machine-assisted draft |
| Flashcards | 1,447 Chinese card records | Machine-assisted draft |
| Daily Learning | No Malay fields/asset found | Coverage gap |
| EducationTile | Production database has approved zh/ms display translations | Approved in Production; Staging remains preview/pending |

The learning-support translation files identify Argos Translate offline models (en-ms and zh-en) as the generation route. They set `humanReviewStatus=pending`, `reviewerId=null` and `modelLicensingStatus=pending_verification`. Dictionary translations are likewise marked `machine_assisted_draft` with no reviewer. These are not evidence of reviewed Malaysian Standard Malay.

Chinese–English and Chinese–Chinese definitions are present in Dictionary records. Related-word and example/context translations are not complete structured fields. Same-language display should show learning-language content without duplicate translations, but translation-dependent features still need their own mode/content coverage tests.

## 8. Content provenance, licensing and legal/privacy risk

### 8.1 Dictionary sources

The current data-source notice records:

- CC-CEDICT snapshot: CC BY-SA 4.0. Preserve attribution and share-alike obligations for derived dictionary content; do not place this dictionary behind a subscription.
- Unicode Unihan 18.0.0: Unicode License v3; preserve the required copyright/permission notice. The referenced pinyin-data extraction repository is MIT.
- HSK 3.0 candidate list: MIT source; the source warns that its OCR-derived list was not extensively proofread. Treat HSK level as candidate metadata and independently validate entries.
- Hanzi Writer stroke-order runtime: MIT. Any change to stroke-order data or distribution requires a separate provenance/licence review.

The 519 expansion records carry source IDs. The 206 original base entries do not. The existing source notice expressly says the notice for the new expansion does not establish provenance for those 206 older records. Audit their provenance before claiming the full Dictionary catalogue is completely documented.

### 8.2 Lessons, Quiz, Flashcards and translations

- Chinese Lessons are independently authored SwiftDictionary learning content; keep their explanations and examples separate from copied CC-CEDICT gloss text.
- Chinese Quiz authoring guidance requires original questions and forbids copying third-party dictionary entries, textbook exercises or commercial question banks.
- Flashcard records include CC-CEDICT-derived vocabulary/glosses and SwiftDictionary-authored phrases. Maintain attribution/share-alike obligations and retain the existing QA caveat for un-retranslated English glosses.
- Verify exact Argos model-package and upstream corpus licences before publicly redistributing generated Malay translations. Complete human Malaysian Standard Malay review for educational accuracy and naturalness.
- Do not assume that the existence of a translation file means its model licence, attribution or editorial review is complete.

### 8.3 Privacy and legal risk

The planned Dictionary additions do not require new personal data. Prefer local/static content and derived pinyin indexes; do not add per-character click tracking or raw learning-answer logging merely to support these features. Preserve existing account isolation, Google sign-in, RLS, server-only Quiz answers, age-16+ safeguards and data deletion semantics. Revisit Malaysia PDPA applicability, international user/child obligations and cross-border processing if U3.5 changes personal-data handling. This is a risk review, not legal advice or a compliance certification.

## 9. Performance and architecture feasibility

### 9.1 Existing loading architecture

- The initial shell loads language registries, content contracts, translation registry, adapters, dictionary search index, content package registry and content loader.
- Chinese Dictionary base and expansion files are loaded only when the Chinese Dictionary package is requested.
- Chinese Lessons and Daily Learning are separate on-demand content features.
- Chinese Flashcards are loaded when the Flashcards feature is opened.
- Quiz questions and EducationTile questions are served through authenticated server-side RPCs/private tables; answer keys are not part of the initial HTML.
- Malay translation assets are loaded only for the relevant selected feature/translation language, except that no Chinese Daily Learning Malay asset is currently registered.
- `build.sh` removes development/test tooling, docs, scripts, Supabase migrations and draft `content/` sources from the production Pages artifact. Runtime `data/` assets remain available for on-demand loading.

### 9.2 Raw source sizes

These are repository source byte counts, not compressed transfer measurements:

| Asset | Approximate bytes |
|---|---:|
| Chinese Dictionary base + expansion | 374,126 |
| Chinese Lessons | 163,835 |
| Chinese Daily Learning | 35,360 |
| Chinese Flashcards runtime bank | 890,983 |
| Chinese Quiz draft JSON (not a runtime Pages asset) | 220,961 |
| Chinese Flashcard authoring JSON (not a runtime Pages asset) | 893,284 |

The Chinese Flashcard runtime bank is the largest static Chinese feature asset and is already lazy-loaded. Keep it feature-scoped and avoid moving it into `index.html`. Consider splitting it into selected-mode/content shards only if measured cold/warm feature-navigation or memory results justify the added complexity.

The Dictionary shell file `index.html` is approximately 405,517 source bytes and currently contains inline detail-rendering code. U3.5 should avoid appending a large Chinese-only UI implementation to this shell. Phase 1 should choose a small on-demand Chinese Dictionary detail module or similarly isolated implementation that preserves current shared helpers and classic-script compatibility.

### 9.3 Existing U3.4 performance baseline

The latest archived U3.4 actual Pages comparison used three cold and three warm trials with matching local hosting, Chromium and constrained profiles. It reported:

- LCP medians: mobile 784/764 ms candidate vs 572/488 ms Production baseline; desktop 404/260 ms candidate vs 252/236 ms Production baseline.
- Candidate CLS: approximately 0.0004 mobile cold/warm and 0.0081/0.0106 desktop.
- Candidate initial transfer: +7.5 KB (~2.4%), +2 requests and +173 DOM nodes versus the U3.4 Phase 0 Production source baseline.
- Dashboard scripts/assets remained absent from the initial Dictionary route; custom language option buttons were not created until selectors were opened.

This is the archived U3.4 synthetic browser comparison, not fresh U3.5 testing or real-user telemetry. Phase 7 must measure the exact U3.5 candidate against a like-for-like current baseline on desktop/mobile and constrained profiles.

## 10. Existing validation and regression coverage

Existing reusable coverage includes:

- `tests/update-2-7-0/check-chinese-dictionary.mjs`: combined dictionary structure, uniqueness, single-character entries, pinyin, categories, source IDs, HSK candidate levels, examples and selected polyphonic sense requirements.
- `tests/update-2-7-0/check-chinese-lessons.mjs`: 17 lesson / 112 practice-question structural and bilingual-pinyin checks.
- `tests/browser/update-2-7-0-chinese-filters.spec.js`: Chinese Dictionary filter/search and character-grid browser checks.
- `tests/browser/u3-4-dictionary.spec.js` and `u3-4-lessons.spec.js`: current U3.4 visual, selector and responsive coverage.
- `scripts/quiz/validate-chinese-question-bank.mjs` and the U2.8 Quiz QA report: question structure, answer/distractor and pinyin-leak checks.
- `scripts/flashcards/validate-chinese-card-bank.mjs` and the U2.8 Flashcard QA report: card structure, mode eligibility, pinyin, uniqueness and cue checks.
- U3.4 release evidence records 13/13 EducationTile/Games checks and 5/5 Flashcards checks.

These historical checks were inspected, not rerun as part of this read-only audit. They do not yet validate the new context translations, translated related-word records, canonical pinyin-family membership, the missing `骂 mà` example, Daily Learning Malay coverage or Flashcard editorial-status consistency. U3.5 must add focused tests for those contracts.

## 11. Recommended Phase 1 decisions

1. Define structured Dictionary records for:
   - Common Contexts: Chinese phrase/word, pinyin, sense/context identifier, context-specific English/Chinese/Malay translation, provenance, editorial/review status.
   - Related Words: Chinese word, pinyin, contextual meaning and active-translation-language translation, linked to relevant character/sense where useful.
   - Pinyin readings/families: explicit verified reading records with tone, tone-neutral syllable key and polyphonic-character references.
2. Make Pinyin Family results selectable and limit them to the Dictionary catalogue; add common missing family characters (starting with the `ma` family gap) to the Dictionary dataset.
3. Define a canonical Pinyin normalization contract covering tone marks/numbers, neutral tone, `ü`, orthographic conventions, multiple readings and deduplication.
4. Establish explicit translation coverage targets for en/zh/ms and same-language display. Include the currently missing Chinese Daily Learning Malay support.
5. Resolve the Flashcard draft-status mismatch and decide the Chinese same-language Translation-mode behaviour (currently 71 eligible source records).
6. Confirm whether the 63 zh/ms Quiz fill-blank rows are still part of an active runtime path or are superseded by the English-snapshot + Malay-overlay path.
7. Audit provenance of the 206 original Dictionary base entries; verify Argos model licences and schedule human Malaysian Standard Malay review.
8. Set measurable content-volume targets from the audited baseline rather than guessing a new arbitrary total.
9. Keep feature assets lazy-loaded; avoid enlarging the initial HTML shell. Prefer a build-time/indexed pinyin family map and a separate on-demand Chinese detail module.

## 12. Phase 0 exit gate and authorization boundary

**Phase 0 exit gate: PASSED.** The baseline inventory, database content-state comparison, architecture map, translation gaps, licensing/privacy risks and performance baseline references are recorded above.

**Outstanding before Phase 1 design approval:**

- Owner confirmation of the recommended Pinyin Family boundary: only characters in the SwiftDictionary Dictionary catalogue, with missing common characters added to that catalogue.
- Owner authorization to begin Phase 1 requirements/data-contract work.

**No implementation or data operation was authorized or performed:** no feature branch, application edit, content import, Staging/Production write, migration, schema/RLS/RPC change, merge, Cloudflare deployment or GitHub Pages deployment. The next step is Phase 1 requirements and content architecture after the owner confirms the boundary and authorizes that phase.
