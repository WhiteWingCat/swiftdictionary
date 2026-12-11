# SwiftDictionary Quiz content authoring

## Current authoring batch

- File: `questions.en-zh.draft.json`
- Learning course: English
- Translation: Simplified Chinese
- Current status: draft only
- Current draft bank: 214 questions — 129 knowledge questions, 15 word-definition questions and 70 Chinese-translation questions, including 15 Phase 6 additions aligned to existing permanent lessons.
- The word-definition set contains five questions at each difficulty. Chinese-translation supply is 21 Beginner, 21 Intermediate and 28 Advanced, including one-word vocabulary items. The permanent English lessons have been expanded to teach all vocabulary, phrases, idioms, grammar structures and translation targets assessed by the draft bank.
- In the English-learning / Simplified-Chinese translation Quiz, the planned daily mix is a stable pseudorandom 1–7 Chinese questions per session, selected per learner, local reset date and difficulty. The count changes after the learner's local daily reset and remains consistent if that difficulty is restarted on the same day. These replace questions within the fixed 10/15/20-question session lengths.
- Each Mock User session deliberately includes one lesson-aligned word-definition question. The Chinese-translation count is randomized from 1–7 for each learner, local reset date and difficulty. The authenticated Quiz question-type migration now supports knowledge, word-definition and Chinese-translation records. The default exporter includes all 214 questions as drafts. The previously owner-approved 199-question release subset is explicitly marked with `release_approved: true`; the 15 Phase 6 additions are `release_approved: false` and are excluded from approved release exports until separately reviewed and authorized.

These questions are original SwiftDictionary learning content. Do not copy third-party dictionary entries, textbook exercises, commercial question banks or online quiz sets. Keep prompts, distractors, translations and explanations independently authored. The Chinese-translation assessment questions use Chinese answer choices as the assessment target; their English glosses are supporting metadata, not the answer text.

## Workflow

1. Add or revise question records in the JSON draft pack. Use stable unique question IDs, the exact source lesson ID and a valid `learning_objective_id` from `curriculum-map.en.json`. Every assessed word, phrase, grammar structure and Chinese translation target must be taught in that permanent lesson before it enters the Quiz bank.
2. Run `node scripts/quiz/validate-question-bank.mjs`. This checks required bilingual fields, four unique options, one matching answer key, unique IDs/prompts, source lesson/topic/difficulty mappings and a valid learning-objective link for every question.
3. Run `node scripts/quiz/validate-question-bank.mjs --emit-sql` to generate a draft-only SQL import containing all 214 questions. The exporter never approves content by default.
4. For a release explicitly authorized by the owner, run `node scripts/quiz/validate-question-bank.mjs --emit-sql --approve-for-release`. This exports only the 199 records explicitly marked `release_approved: true` with `approved_at`; the 15 Phase 6 additions remain draft and are excluded. It must only be used for the already owner-authorized 199-question release migration. The source JSON remains draft. Never use this flag as part of routine content editing.
5. Human bilingual review is deferred for the current 2.4.0 live-testing release. Friends' and owner's feedback will inform later corrections. Structural validation is not a substitute for checking factual accuracy, natural English/Chinese, one unambiguous answer, plausible distractors, difficulty and explanations.
6. Run the database eligibility checks and the full Quiz RPC test suite before making a difficulty available.

## Availability gates

The backend counts only approved questions whose source lesson is active in `private.learning_content_catalog`, whose lesson ID and topic match, and whose language pair matches the learner's selected translation language.

| Difficulty | Minimum before availability | Preferred three-session target |
|---|---:|---:|
| Beginner | 20 Beginner | 30 Beginner |
| Intermediate | 24 Intermediate + 16 Beginner | 36 Intermediate + 24 Beginner |
| Advanced | 32 Advanced + 8 Intermediate + 8 Beginner | 48 Advanced + 12 Intermediate + 12 Beginner |

Each session also requires at least three topics and caps any one topic at 40%. Fresh questions must remain available for the requested session. Same-day question reuse is blocked across sessions and difficulty levels.

The minimum and target checks are per selected difficulty. Because question IDs cannot repeat on the same local day across difficulties, a learner who mixes difficulties may consume overlapping source-difficulty inventory faster than the per-difficulty target alone suggests.

## Safety and release boundaries

- Draft packs and generated SQL do not change production by themselves.
- Do not import Quiz content into production until the Quiz schema/RPC migrations are approved and applied.
- The current 2.4.0 production content release is explicitly owner-authorized with human review deferred. Do not infer that structural validation certifies educational accuracy; record and correct issues found during live testing.
- No learner personal data is part of this content pack.
- This batch introduces original authored educational text; maintain a provenance note for future additions.


## Chinese-learning Quiz — U3.5 Phase 4 expansion

- File: `questions.zh-en.draft.json`
- Learning course: Simplified Chinese; supporting translation language: English.
- Complete draft bank: **585 questions** — **348 knowledge** and **237 English-to-Chinese translation** questions.
- Difficulty distribution:
  - Beginner: 112 knowledge + 75 translation.
  - Intermediate: 112 knowledge + 81 translation.
  - Advanced: 124 knowledge + 81 translation.
- Curriculum map: **72 permanent Chinese lessons** (24 Beginner / 24 Intermediate / 24 Advanced). The original 145 questions remain unchanged. U3.5 adds **440 new questions** across the 55 Phase 3 lessons: four Chinese-prompt Pinyin-recognition questions, two English-to-Chinese vocabulary questions and two English-to-Chinese sentence questions per lesson.
- Pinyin-recognition options contain tone-marked Pinyin; prompts stay Chinese-only and omit the target Pinyin to avoid revealing the answer. Vocabulary and sentence translation items use English prompts with four Simplified Chinese answer choices, Pinyin and Chinese explanations. Correct-answer positions are varied.
- Chinese–Chinese remains useful through the Chinese-only Pinyin and existing knowledge questions. English-to-Chinese translation items are eligible only when English is selected as the support language. Chinese–Malay uses the separate selected-support-language runtime path. The legacy zh→ms inventory is reconciled: **60 direct fill-blank records (20 per difficulty) plus three separately added Beginner sentence-typing records** (u31-zh-sentence-ms-001 to 003) account for the **63 approved legacy rows** found in Staging.
- The 440 U3.5 additions carry `contentStatus: "approved"`, `reviewBasis: "ai_assisted_owner_approved_for_live_review"` and original-content provenance, following the owner's U3.5 live-community-review decision. This does **not** claim independent human/native-speaker review.
- The JSON pack remains status draft for database import. The exporter emits status='draft'. The 585-question zh→en bank was imported to Staging as draft content; it was not promoted to approved status. Production was not changed.
- `build.sh` removes `content/quiz` from both Cloudflare Pages preview and Production artifacts. Correct-answer keys remain available to authoring/CI only and are not published as static assets.

### Chinese bank workflow

1. Edit `questions.zh-en.draft.json` and `curriculum-map.zh.json`. Keep every question linked to one of the 72 permanent lessons and a valid learning objective.
2. Run `node scripts/quiz/validate-chinese-question-bank.mjs`. It checks all 72 lesson mappings, 24/24/24 distribution, four Pinyin-recognition, two vocabulary-translation and two sentence-translation questions for each new lesson, answer keys, unique prompts/options, pinyin, translation prompt conventions and publication-review provenance.
3. Run `node scripts/quiz/validate-chinese-question-bank.mjs --emit-sql` only to produce a draft-only import. The exporter writes `status='draft'` and never approves content.
4. The owner has approved AI-assisted U3.5 Chinese content for live community review. Friends' and owner's feedback will inform corrections; automated structure checks do not certify linguistic accuracy.
5. Do not apply the Chinese Quiz import or change database availability until the separate release gate is explicitly authorised. Preserve secure server-only answer keys and the existing authenticated Quiz lifecycle.


### Chinese-learning Quiz — Malaysian Malay support supplement (U3.5 Phase 4)

- Separate support-language pack: `questions.zh-ms.draft.json`. Learning language is Simplified Chinese and selected support/translation language is Malaysian Standard Malay. This is **not** the Malay-learning course's Chinese-support pack.
- Complete draft inventory: **585 questions across all 72 permanent Chinese lessons** — **348 knowledge** and **237 Malay-to-Chinese translation** questions. Distribution: Beginner 112 knowledge + 75 translation (187); Intermediate 112 + 81 (193); Advanced 124 + 81 (205). The original 145 baseline records are retained and 440 new Malay support records are generated for the expanded curriculum.
- Each record keeps Chinese as the assessed answer language and supplies Malay prompt/gloss/explanation fields for the selected support language. The runtime fallback must preserve the Malay explanation in answer review as well as translated prompts and option glosses.
- Chinese Lesson body support is present for **all 72 lessons**: each has Malaysian Malay `topic`, `title`, `summary` and `explanation` fields. The dedicated validator checks all 72 records against the Phase 3 lesson source.
- The separate Lesson practice support covers **all 72 Chinese lessons**, with **442 Malay prompts** and **1,768 translated answer options**. This includes the 112 existing practice prompts and 330 new prompts across the 55 expanded lessons (1,320 new option translations).
- Run `node scripts/content/validate-chinese-malay-lesson-body.mjs`, `node scripts/content/validate-malay-dictionary-translations.cjs`, `python scripts/content/generate-chinese-quiz-malay.py`, `python scripts/content/generate-chinese-lesson-practice-malay.py`, `node scripts/generate-content-chunks.mjs`, `node scripts/content/validate-chinese-malay-practice-support.mjs`, and `node scripts/quiz/validate-chinese-malay-question-bank.mjs`. The focused workflow also runs selected-translation, Dictionary and Lesson Node tests plus Chromium Quiz and Chinese-Lesson Malay rendering checks.
- Commit the canonical Malay support source, the Chinese–Malay draft pack and all three generated support runtime slices (`malay-learning-support-lessons.js`, `malay-learning-support-quiz.js`, `malay-learning-support-flashcards.js`). The chunk builder also maintains the two dictionary runtime slices (`malay-dictionary-translations-en.js` and `malay-dictionary-translations-zh.js`). Regeneration should be idempotent on committed outputs.
- The base Chinese Dictionary Malay validator confirms **725 headwords and 825 senses**. Separately, the U3.5 Dictionary expansion records **1,377 Chinese characters**, plus **322 structured detail records** containing **644 Common Contexts** and **966 Related Words**; all **1,610** detail translation rows include Malaysian Malay. These are separate inventory layers, not additive duplicates.
- The changed Malay Lesson and support assets use refreshed cache revisions: lesson-body translations `3.0.0-ms2`; Lesson/Quiz/Flashcard support slices `3.2.0-p2`.
- The focused workflow runs the offline Malay generators only when their source content or generator scripts change. It always rebuilds runtime chunks, validates the committed draft pack and Malay Dictionary/Lesson/Quiz support, runs focused Node and Chromium browser checks, and stages all generated artifacts. Docs/cache/override/test-only changes therefore avoid unnecessary Argos model installs while still revalidating the committed outputs.
- All new Quiz and Lesson translations are AI-assisted drafts owner-approved for live community review, not independently human/native-speaker certified. Structural checks confirm completeness and runtime alignment, not linguistic naturalness or factual accuracy.
- The JSON pack and generated SQL remain draft-only. The 585-question zh→ms bank was imported to Staging as draft content; it was not promoted to approved status. The additive selected-translation migration is applied to Staging only. Production was not changed.

## Malay-learning Quiz — Update 3.0 draft batches

- Learning course: Malaysian Standard Malay (`ms`).
- Support-language packs: Malay→English and Malay→Simplified Chinese.
- Current inventory after batch 04: **120 questions per support-language pack** (240 draft records total): 36 Beginner, 36 Intermediate and 48 Advanced per pack.
- Batch 01 added 12 questions (4 per difficulty). Each subsequent batch contains **36 new questions per support-language pack**: 10 Beginner, 10 Intermediate and 16 Advanced. Batches 03 and 04 add 72 questions per support-language pack in total.
- Every question is independently authored, linked to an active Malay permanent lesson and a curriculum objective, and has four unique Malay answer choices plus distinct support-language text.
- The source JSON packs remain editorially draft, but all 240 questions are explicitly marked `release_approved: true` for the owner-authorized **staging-only** release after automated accuracy/structure checks. Independent human linguistic review is deferred for staging feedback; this is not production approval.
- `node scripts/quiz/validate-malay-question-bank.mjs` validates both support-language packs and the curriculum map. `--emit-sql` exports draft-only inserts; `--emit-sql --approve-for-release` exports the owner-authorized 240-question staging release with `status='approved'` and `approved_at`. Never apply the staging release SQL to production.
- The secure Malay runtime is implemented in `20261127130000_swiftdictionary_update_3_0_malay_quiz_runtime.sql`. It reuses private Quiz session/question snapshots, answer redaction, server-side scoring, the existing start-based allowance trigger, active-session guard and local-day no-repeat ledger. It supports English and Simplified Chinese support snapshots. Selecting Malay as its own translation displays Malay-only text while the runtime uses an English support snapshot internally.
- The local Supabase integration suite tests Beginner (10), Intermediate (15) and Advanced (20) sessions for both support languages, same-language Malay display, answer-key privacy, server-side evaluation, completed review, cross-account isolation, allowance charging and no-repeat behavior.
- Availability requires approved questions meeting at least 30 Beginner; 24 Intermediate + 16 Beginner; 32 Advanced + 8 Intermediate + 8 Beginner, with at least three topics per required level and enough unseen questions for a complete session. The current draft inventory reaches the preferred capacity targets: 36 Beginner, 36 Intermediate and 48 Advanced.
- The isolated U3.0 staging build enables `capabilities.quiz: true` after the secure runtime migration and automated content checks. The source pack remains editorially draft; this is a staging-only owner-authorized release. Production remains disabled pending separate approval.

### Staging activation and authenticated verification — 2026-12-09

- Applied the additive selected-translation-language migration to **SwiftDictionary Indie Staging only**. Chinese Quiz availability and session-start RPCs now use the learner's selected support language (en, ms or zh) while retaining Chinese as the learning/answer language.
- Applied the two additive Phase 3 Chinese permanent-Lesson catalogue batches. Staging now has **72/72 active Chinese permanent Lessons**.
- Imported both complete Phase 4 banks to Staging: **585 zh→en** and **585 zh→ms** question records. Both imports remain draft-only (status='draft', approved_at IS NULL); import did not publish or approve the content.
- Added supabase/tests/u3_5_chinese_quiz_authenticated_staging.sql, a transaction-scoped Staging integration test. It temporarily activates draft rows inside the test transaction and rolls everything back.
- Authenticated integration passed for both zh→en and zh→ms at Beginner (10), Intermediate (15) and Advanced (20): availability, session creation, selected support-language metadata, translation-question inclusion, answer-key redaction, session resume, answer saving, submission and completed answer review. All six test sessions completed with correct answers. The transaction rolled back; test accounts, sessions and temporary approvals were not retained.
- Updated supabase/tests/quiz_translation_language_eligibility_fix.sql to assert selected-language filtering, explicit Malay support and authenticated-only RPC permissions. The test passed against Staging.
- Focused GitHub Actions workflow #48284814865 passed on the migration-enabled branch head before the final test/documentation additions. A fresh exact-head run is required for the latest commit.
- This is Staging verification, not a Production release. The 585-question banks remain drafts; the existing 63 legacy zh→ms rows remain separately approved. AI-assisted content is still owner-approved for live community review, not independently native-speaker certified.



## U3.6 Phase 5 — English-learning Quiz expansion (draft only)

- Curriculum source: `curriculum-map.en.json`, covering all **72 permanent English lessons** (24 Beginner / 24 Intermediate / 24 Advanced), with mapped topic IDs and learning objectives.
- English→English U3.6 additive draft pack: `questions.en-en.u3-6.draft.json`, **69 draft records total**, including **57 new questions in batch 02** — 36 knowledge and 33 word-definition questions across the full pack. Combined with the 63-question approved fill-blank Production baseline, this pair reaches 132 candidate questions before release review.
- English→Malaysian Standard Malay U3.6 additive draft pack: `questions.en-ms.u3-6.draft.json`, **75 draft records total**, including **57 new questions in batch 02** — 40 knowledge, 29 word-definition and 6 Malay translation-answer questions across the full pack. The pack contains 69 supported English-answer questions (40 knowledge and 29 word-definition) plus 6 Malay-answer draft-only questions. Combined with the 63-question approved fill-blank Production baseline, the currently supported candidate inventory is 132; the 6 Malay-answer records are additional and excluded until runtime support is implemented.
- The 6 `malay_translation` records are authoring-only. Current Quiz database/runtime support does not yet include Malay as the answer language. Do not export/import these 6 records until the dedicated additive migration and authenticated RPC/session snapshot, answer redaction, server-side scoring/review and UI work is complete and tested. The remaining English-answer MCQs use the currently supported question types.
- All additions remain `status: draft`; none have `release_approved: true`. Counts above are authoring inventory, not approved/released inventory. Existing en→zh bank is preserved unchanged.
- New questions use original wording and are aligned to a mapped source lesson and learning objective. All options are four-way MCQ with one keyed answer; answer positions are varied. Run `node scripts/quiz/validate-english-u3-6-expansion.mjs` and `node --test tests/quiz/english-u3-6-expansion.test.mjs`.
- Structural validation does not replace educational review. Before release, inspect factual correctness, ambiguity, distractor plausibility, difficulty calibration, topic caps, same-day no-repeat inventory and Malaysian Standard Malay naturalness.
- Production and connected Staging remain unchanged. No generated SQL from these draft packs should be applied before the release gate.


### U3.6 Phase 5 — English Quiz expansion batch 03

- Added **24 new English→English** and **24 new English→Malaysian Standard Malay** questions (48 new records total): 12 knowledge and 12 word-definition per pair, evenly split across Beginner, Intermediate and Advanced.
- Updated pack totals: **93 English→English** records (48 knowledge, 45 word-definition) and **99 English→Malay** records (52 knowledge, 41 word-definition, 6 Malay-answer records). The 6 Malay-answer records remain blocked from runtime import. Supported candidate inventory, including the 63 approved legacy fill-blank baseline, is now **156 per pair** (English→Malay excludes the 6 blocked records).
- Questions cover additional permanent lesson objectives including greetings/politeness, directions, sentence structure, present simple, pronouns, there is/are, collocations, phrasal verbs, conditionals, word families, passive voice, reported speech, idioms, academic hedging and precise vocabulary. Every new record is an original four-option MCQ with a single answer key and lesson/objective mapping.
- All 48 additions remain draft and are not release-approved. The English→Malay pack uses Malaysian Standard Malay prompts, options and explanations; it does not add Malay-answer question types.
- Run node scripts/quiz/validate-english-u3-6-expansion.mjs and node --test tests/quiz/english-u3-6-expansion.test.mjs. Production and Staging remain unchanged; no SQL import or deployment is authorised by this content batch.


### U3.6 Phase 5 — English Quiz expansion batch 03 (corrected totals)

- Added **25 new English→English** and **25 new English→Malaysian Standard Malay** questions (50 new records total): 13 knowledge and 12 word-definition per pair, distributed across Beginner, Intermediate and Advanced.
- Updated pack totals: **94 English→English** records (49 knowledge, 45 word-definition) and **100 English→Malay** records (53 knowledge, 41 word-definition, 6 Malay-answer records). Supported candidate inventory including the 63-question legacy fill-blank baseline is **157 English→English** and **157 English→Malay**; the six Malay-answer records remain excluded until runtime support exists.
- All new questions are original four-option MCQs with a single answer key and valid permanent-lesson objective mapping. English→Malay additions include Malaysian Standard Malay prompts, options and explanations and do not add unsupported Malay-answer question types.
- All additions remain draft and are not release-approved. Production and Staging remain unchanged; no SQL import or deployment is authorised by this content batch.


### U3.6 Phase 5 — English Quiz final expansion batch 04

- Added **34 new English→English** and **34 new English→Malaysian Standard Malay** questions (**68 new records**): 19 knowledge and 15 word-definition per pair, across Beginner, Intermediate and Advanced.
- Final authoring pack totals after the compatibility pass: **128 English→English** (68 knowledge, 60 word-definition) and **134 English→Malay** (78 knowledge, 56 word-definition). All 134 English→Malay records now use supported English-answer types; six translation-focused records were rewritten as English-answer knowledge questions with Malaysian Standard Malay support text rather than introducing an unimplemented answer-language type.
- Supported candidate inventory including the 63 approved legacy fill-blank baseline: **191 English→English** and **197 English→Malay**. All U3.6 pack records are structurally eligible for the existing Quiz runtime; none are release-approved.
- Final batch questions extend coverage to verb combinations, articles, countability, question forms, modals, imperatives, connectors, comparatives, prepositions, future forms, relative clauses, gerunds/infinitives, perfect tenses, question tags, modal deduction, subjunctive, clefting, parallelism, concession, participle clauses, ellipsis, nominalisation, academic stance and signposting. All items map to the permanent 72-lesson curriculum and have four options with one answer key.
- English→Malay prompts, choices and explanations are written in Malaysian Standard Malay. All U3.6 records remain draft pending educational and language review; no SQL import or Staging/Production database modification is authorised by this batch.


### U3.6 Phase 5 Quiz compatibility completion

- The six provisional `malay_translation` items were rewritten as supported `knowledge` questions with English answer keys and Malaysian Standard Malay prompt/option/explanation support. This avoids shipping an answer language that the authenticated Quiz schema, snapshots, scoring and review RPCs do not support.
- Final en→ms pack: **134 records** (78 knowledge, 56 word-definition); all use supported answer types. Together with the 63 approved legacy fill-blank records, the candidate inventory is **197**. The en→en pack remains **128** (68 knowledge, 60 word-definition), or **191** including its 63-row legacy baseline.
- Both pairs now exceed the 120-question Phase 5 target and include at least three meaningful question types when combined with the existing fill-blank baseline. The 72-lesson curriculum map, difficulty mapping and objective linkage remain unchanged.
- This is a compatibility resolution, not a new Malay-answer feature. A future true Malay-answer type requires a separate approved schema/RPC/UI feature and dedicated privacy/scoring tests.
- All U3.6 records remain draft and not release-approved. No SQL import, connected Staging/Production database write, PR, merge or deployment is performed by this completion pass.
