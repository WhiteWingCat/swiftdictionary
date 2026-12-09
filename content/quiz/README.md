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
- Chinese–Chinese remains useful through the Chinese-only Pinyin and existing knowledge questions. English-to-Chinese translation items are eligible only when English is selected as the support language. Chinese–Malay has a separate existing typed-question content path; the 3.1 source migration contains **60 direct zh-to-ms fill-blank rows (20 per difficulty)** and explicitly marks those rows approved. The earlier Phase 1 inventory note said 63, so the three-row discrepancy remains unresolved. Whether the migration has been applied to the live database and whether all 72 source lessons are active was not queried in this content-only phase. No runtime path or existing Malay rows are changed here.
- The 440 U3.5 additions carry `contentStatus: "approved"`, `reviewBasis: "ai_assisted_owner_approved_for_live_review"` and original-content provenance, following the owner's U3.5 live-community-review decision. This does **not** claim independent human/native-speaker review.
- The JSON pack remains `status: "draft"` for database import. The exporter emits `status='draft'`; no SQL import, Staging write or Production write is authorised by this content task.
- `build.sh` removes `content/quiz` from both Cloudflare Pages preview and Production artifacts. Correct-answer keys remain available to authoring/CI only and are not published as static assets.

### Chinese bank workflow

1. Edit `questions.zh-en.draft.json` and `curriculum-map.zh.json`. Keep every question linked to one of the 72 permanent lessons and a valid learning objective.
2. Run `node scripts/quiz/validate-chinese-question-bank.mjs`. It checks all 72 lesson mappings, 24/24/24 distribution, four Pinyin-recognition, two vocabulary-translation and two sentence-translation questions for each new lesson, answer keys, unique prompts/options, pinyin, translation prompt conventions and publication-review provenance.
3. Run `node scripts/quiz/validate-chinese-question-bank.mjs --emit-sql` only to produce a draft-only import. The exporter writes `status='draft'` and never approves content.
4. The owner has approved AI-assisted U3.5 Chinese content for live community review. Friends' and owner's feedback will inform corrections; automated structure checks do not certify linguistic accuracy.
5. Do not apply the Chinese Quiz import or change database availability until the separate release gate is explicitly authorised. Preserve secure server-only answer keys and the existing authenticated Quiz lifecycle.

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
