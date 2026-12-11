# U3.6 Phase 4 completion and Phase 5 Quiz expansion start

**Date:** 2026-12-11  
**Phase 4 application branch:** `u3.6-phase2-english-dictionary`  
**Phase 4 exact verified head:** `059f8f9e778ef6bc7e30f6cb215c5fac115f5d3e`  
**Phase 5 application branch:** `u3.6-phase5-quiz-expansion`  
**Phase 5 base:** current `main` at `cdd7111a0ab52dadef4ca6ff2cfc75e135e8b2e4`

## Phase 4 Daily Learning / Lessons closure

- Confirmed content floors: 72 permanent English Lessons (24 Beginner / 24 Intermediate / 24 Advanced), 56 Daily Topics, 50 Daily Applications and 186 Daily Discovery records. Daily Revision remains adaptive.
- Added rendered UI regression for Daily Topic/Application cards and permanent lesson titles/summaries across English → Simplified Chinese → Malaysian Standard Malay → English.
- CI runs #263 and #264 exposed fixture and expectation errors. The first fixture did not mock signed-out Supabase state; after correcting the fixture, logs showed the application cards should be checked through their translated titles rather than a translation paragraph that is not rendered for every card. The permanent Lessons test also needed to explicitly select English before taking its baseline because the default preference was Chinese.
- Exact-head CI [#265](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48749697159) passed: Node/content validation passed and the complete English expansion Chromium browser suite passed **10/10**. The new rendered language-switch tests are included.
- No Supabase operation/migration, staging preview, PR, main merge, Production deployment or hosting change.

## Phase 5 Quiz expansion started

- Created `u3.6-phase5-quiz-expansion` from current `main` in accordance with the standing rule requiring one focused feature branch per active task. This is not an owner-approved cumulative release-branch exception.
- Expanded `content/quiz/curriculum-map.en.json` to all **72** U3.6 permanent English lesson IDs with stable topic and objective mappings.
- Read-only Production Quiz bank audit (no data writes): en→en has 63 approved fill-blank questions; en→ms has 63 approved fill-blank questions; en→zh has 262 approved questions across four types. All pairs cover the three difficulty levels. The first two pairs each require at least 57 additional unique questions to reach the 120-question Phase 5 floor. Preserve en→zh's 262 existing questions unless a specific defect is proven.
- Added initial draft content:
  - `content/quiz/questions.en-en.u3-6.draft.json`: 12 new records (6 knowledge, 6 word-definition), covering all three difficulties. Combined with the existing 63 fill-blank records, the pair begins a three-type inventory; 45 further additions are needed to reach 120.
  - `content/quiz/questions.en-ms.u3-6.draft.json`: 18 new records (6 knowledge, 6 word-definition, 6 Malay translation-answer), covering all three difficulties. Combined with the existing 63 fill-blank records, the pair begins a four-type inventory; 39 further additions are needed to reach 120.
- Introduced draft validator `scripts/quiz/validate-english-u3-6-expansion.mjs`, focused Node tests `tests/quiz/english-u3-6-expansion.test.mjs`, and a dedicated validation workflow.
- First draft validation CI #1 found a duplicate relative-clause distractor in the en→en draft. Replaced the duplicate with a distinct subject-verb-agreement distractor. Exact-head draft CI [#2](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48750424619) passed: both packs, all 72 curriculum mappings, difficulty coverage and question-type coverage.
- Updated `content/quiz/README.md` with current inventory, authoring rules and remaining work.
- Production schema currently does not permit `malay_translation`. A dedicated additive migration and end-to-end support in authenticated session selection/snapshots, answer redaction/scoring/review, and Quiz UI are required before import. The active editing container had no Supabase CLI and no network, so a one-time GitHub Actions workflow installed Supabase CLI v2.81.3, inspected `supabase migration --help` and `supabase migration new --help`, and created the timestamped migration file `supabase/migrations/20261211090906_u36_add_malay_translation_question_type.sql`. The delete-trigger event caused a second empty scaffold to be generated; it was removed. Exactly one empty CLI-generated scaffold remains. No SQL has yet been added, applied, or tested. No connected Staging or Production project was changed.
- Exact-head full Quiz database foundation workflow [#5353](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48750560899) **passed** on head `61539d2efb93b5ade8a870e594e27d24736e7fcc`. Both jobs passed: the 15-step quiz-db-foundation job and the isolated local Supabase Auth/RPC job. All prerequisite migrations applied in disposable local Supabase; authenticated Quiz RPC integration, authenticated Chromium Quiz runtime, signed-out Flashcards/Preferences, permanent Lessons allowance, Chinese Dictionary course/pinyin, and Supabase security advisor checks passed. Local Supabase services were stopped. Earlier runs #5351/#5352 were cancelled during startup by later pushes; #5353 is the final exact-head success. No connected Staging or Production project was changed.

## Remaining Phase 5 work

1. Complete the existing Quiz database foundation CI and inspect all logs.
2. Implement the new Malay translation answer type end-to-end using an additive migration created through the proper Supabase CLI migration workflow. Preserve server-only answer keys, snapshots, scoring, same-day no-repeat, resume, allowance and local-date semantics.
3. Add the remaining 45 en→en and 39 en→ms original questions (57 additional per pair total), balanced across three difficulties and at least three meaningful types per pair; check topic caps, source lesson/objective alignment, plausibility, unique prompts/options, and Malaysian Standard Malay naturalness.
4. Run local Supabase authenticated RPC tests, browser tests, schema/security checks and exact-head CI. Keep new content draft until release approval. Align eventual content migration with the 72-lesson catalog migration.
5. No Staging preview, Production migration/write, PR, main merge or deployment until the applicable later release gates and explicit owner authorization.

## Recovery point

- Phase 4 verified at `059f8f9e778ef6bc7e30f6cb215c5fac115f5d3e`.
- Phase 5 current application branch head at final archive update: `9282cd8412c488a3eb6c1175e1939fcbdf1de0ac`.
- Continue Phase 5 on `u3.6-phase5-quiz-expansion`; documentation only remains on `docs/master-development-record`.


## Phase 5 — English Quiz expansion batch 02 (2026-12-11)

- Continued on `u3.6-phase5-quiz-expansion`; latest exact application head at this archive update: `16cf4d9c9da5221281de15bbf7cdf5f891dfd71e`.
- Added **57 new English→English questions** to the existing 12-question U3.6 draft pack, giving 69 new U3.6 records total: 36 knowledge and 33 word-definition. Combined with the 63 approved legacy fill-blank baseline, the candidate inventory is 132.
- Added **57 new English→Malaysian Standard Malay questions** to the existing 18-question U3.6 draft pack, giving 75 new U3.6 records total: 40 knowledge, 29 word-definition and 6 Malay translation-answer records. Combined with the 63 approved legacy fill-blank baseline, the candidate inventory is 120.
- All records map to the 72 permanent English lesson curriculum and valid lesson objective; all three difficulty levels are represented. MCQ answer positions are rotated. All new content remains draft and not release-approved. Existing English→Chinese bank was not modified.
- The 6 `malay_translation` records remain non-importable until the additive schema/RPC/session snapshot/answer-redaction/server scoring/review/UI support is implemented and fully tested. The 51 other new English→Malay MCQs use currently supported English-answer question types with Malaysian Malay supporting prompt/option/explanation text.
- First validation caught a stale fixed-count test after expansion. Updated tests to reflect the new bank size. A later validation found one duplicate relative-clause distractor and two repeated generic prompts; corrected those exact records rather than suppressing validation.
- Exact-head full Quiz database foundation workflow [#54779](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48753054779) **passed** on `16cf4d9c9da5221281de15bbf7cdf5f891dfd71e`. The quiz-db-foundation job passed all 15 steps. The local Supabase Auth/RPC integration job passed all 41 steps, including prerequisite and Quiz migrations in disposable local Supabase, authenticated Quiz RPC and Chromium Quiz lifecycle tests, signed-out Flashcards/Preferences, permanent Lessons allowance, Chinese Dictionary pinyin/category/course switching, Supabase security advisors, and service shutdown. No connected Staging or Production project was changed.
- Updated `content/quiz/README.md` with the U3.6 bank totals, import boundary and release-review requirements.
- No Supabase project was changed. No content SQL was generated or imported. No Staging preview, Production migration/write, PR, main merge or deployment.


### Final inventory-note cleanup and exact-head verification

- Clarified the pack metadata and README so totals are not confused with the 57 newly authored questions in batch 02: English→English has 69 U3.6 draft records total (57 added in batch 02); English→Malay has 75 total (57 added in batch 02). The 6 Malay-answer records are part of the existing 18-question English→Malay draft pack and remain blocked from import.
- Latest application branch head after metadata-only cleanup: `a96e1358e5236c4a98e752718755baf1ef0f1075`. No question content, answer key, application code or database migration changed after the fully passing integration head `16cf4d9c9da5221281de15bbf7cdf5f891dfd71e`.
- Latest exact-head draft validation [#50163](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48753650163) passed. Latest exact-head quiz-db-foundation job [#50211](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48753650211) passed all 15 steps. Its local Supabase Auth/RPC integration job was still running after completing setup; the preceding exact application-content head passed all 41 steps in #54779.


### Final supported-inventory correction

- Corrected the English→Malay supported candidate count to include the original 18-question U3.6 pack: it contains 69 currently supported English-answer records (40 knowledge + 29 word-definition) and 6 additional Malay-answer draft-only records. Combined with the 63 approved legacy fill-blank baseline, the supported candidate inventory is **132**, with 6 blocked records additional. This is a documentation clarification only; no question records or runtime code changed.
- Latest application branch head after this README-only clarification: `98abdc76d4e5583e6a927a40bc657d8c8e80233c`. Exact-head draft validation [#53890563](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48753890563) passed. Exact-head Quiz database foundation run [#53890586](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48753890586) was queued/running; full Auth/RPC integration already passed 41/41 on the content-identical application head `16cf4d9c9da5221281de15bbf7cdf5f891dfd71e`.


### English Quiz expansion batch 03 — 2026-12-11

- Added 25 original English→English and 25 original English→Malaysian Standard Malay questions. Each pair gained 13 knowledge and 12 word-definition questions across all three difficulty levels.
- Pack totals are 94 en→en (49 knowledge, 45 word-definition) and 100 en→ms (53 knowledge, 41 word-definition, six blocked Malay-answer records). Supported candidate inventory including the 63-question legacy fill-blank baseline is 157 per pair.
- Added lesson-aligned questions for everyday politeness, directions, sentence order, present simple, possessives, there is/are, collocations, phrasal verbs, conditionals, word families, passive voice, reported questions, idioms, inversion and academic vocabulary.
- The initial exact-head validator detected two repeated en→ms prompts. Both were revised to include distinct grammar/home contexts; latest application commit is `89bf9cbbc4d14df48e8884b76d7736c1cb321f80`. Await the corrected-head CI result before marking validation complete.
- No SQL import, Staging/Production database change, PR, main merge or deployment.


### Batch 03 validation follow-up

- The corrected question packs passed the dedicated structural validator on application head `89bf9cbbc4d14df48e8884b76d7736c1cb321f80`, including lesson/objective mapping, four-option structure, unique IDs and unique prompts. The same run then exposed stale hard-coded inventory expectations in `tests/quiz/english-u3-6-expansion.test.mjs` (the test still expected the pre-batch 69/75 totals). Updated the test expectations to 94/100 and their new type distributions.
- Latest application head after the test update: `06e265e5989935ce19afbfa36ab4498a5750c8c3`. A fresh exact-head CI run is required to verify the full suite.


### Exact-head draft validation passed

- Exact-head English Quiz draft workflow [#48756661050](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48756661050) passed on `06e265e5989935ce19afbfa36ab4498a5750c8c3`: the U3.6 draft validator and all four focused Node tests passed. This verifies the 94-record English→English and 100-record English→Malay draft packs, including their current type counts and mapped lesson objectives.
- Exact-head quiz-db-foundation run [#48756661263](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48756661263) was still running at the time of this note; do not infer its completion from the dedicated content workflow.


### Final English Quiz expansion batch 04 — 2026-12-11

- Added 34 questions per supported pair (68 total): 19 knowledge and 15 word-definition each. Pack totals are 128 en→en and 134 en→ms; supported candidate inventory with the 63 legacy fill-blank baseline is 191 per pair. Six Malay-answer records remain blocked from import.
- The final bank broadens mapped lesson coverage from beginner grammar and everyday usage through intermediate clause/tense structures and advanced academic/formal writing.
- Corrected duplicate prompts and a punctuation-only duplicate distractor after exact-head validation feedback. Application head: `5dfd583f879e625c9720bdd135652315fc0a8b6f`. Corrected-head CI pending at time of writing.
- Draft-only; no Staging/Production write, SQL import, merge or deployment.


### Final batch corrected-head verification

- Exact-head draft validation workflow **#48757857965** passed on application commit `675b6e5a1e4d822c87383e9628e1a4cff71f221f`. This includes `node --check`, the full U3.6 draft validator, and all four focused Node tests. The corrected content has unique question IDs and prompts, four distinct options per item, valid answer keys, supported question types, and curriculum-aligned difficulty/objectives.
- Verified final authoring totals: 128 en→en (68 knowledge, 60 word-definition) and 134 en→ms (72 knowledge, 56 word-definition, six blocked Malay-answer records). Supported candidate inventory with the 63-question legacy baseline is 191 per pair.
- Latest database-foundation workflow **#48757857981** was still queued/pending at this check. The prior batch's exact-head DB foundation workflow completed successfully, but this latest run's Auth/RPC integration has not yet been verified. Content remains draft-only and no database writes were made.


### Final batch database-foundation CI follow-up

- Exact-head Quiz database foundation workflow **#48757857981** completed the `quiz-db-foundation` job successfully: **15/15 steps passed**, including application JS/frontend validation, Chinese Quiz/Flashcard draft validation, disposable local schema setup, Quiz question-bank and authenticated RPC migrations, and PostgreSQL question-bank/RPC/allowance validation.
- The companion `Local Supabase Auth and RPC integration` job remained in progress at the latest check, still starting its disposable local Supabase services. Do not claim the authenticated browser integration is complete until that job concludes.
- No connected Staging or Production project was accessed or modified; these checks ran in disposable CI environments only.

## U3.6 Phase 5 Quiz compatibility completion — 2026-12-11

- Continued from final Quiz batch 04; no additional question count was needed to meet the target.
- Rewrote six provisional Malay-answer translation records as supported English-answer knowledge questions. The six now assess their mapped English lesson objectives and retain Malaysian Standard Malay prompt, option and explanation support. Their answer keys remain English; no unsupported question type was introduced.
- Final en→en pack: 128 (68 knowledge, 60 word-definition); 63 approved legacy fill-blank baseline; 191 candidate questions.
- Final en→ms pack: 134 (78 knowledge, 56 word-definition); 63 approved legacy fill-blank baseline; 197 candidate questions.
- Updated validator and tests to require only the supported English-answer question types. Updated pack metadata and Quiz content README.
- Prior exact-head full foundation run #48757857981 completed: 15/15 DB foundation steps and 41/41 isolated local Supabase Auth/RPC integration steps passed, including authenticated Quiz RPC and Chromium tests, signed-out Flashcards/Preferences, Lessons allowance, Chinese Dictionary regressions, Supabase security advisors and local service shutdown.
- Exact-head reruns for the final compatibility edits: content validator #48758755683 and full Quiz database foundation #48758755684. Both were in progress at the time of this archive update; results must be appended after completion.
- No new migration, SQL import, connected Staging/Production database access/write, PR, merge or deployment. Draft content remains unapproved.
- Next: complete the exact-head reruns, then proceed to Flashcards and EducationTile on a separate feature branch. Quiz release approval remains a separate gate.


## Exact-head Quiz verification completed — 2026-12-11

- Final application head: `27b60c959388764c2fe670803e9ebd24dcdac8bf`.
- Exact-head draft content validation [#48758938776](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48758938776) passed after fixing the punctuation-normalized duplicate relative-clause distractor.
- Exact-head Quiz database foundation [#48758938775](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48758938775) passed both jobs: `quiz-db-foundation` **15/15** steps and local Supabase Auth/RPC integration **41/41** steps. Auth integration included authenticated Quiz RPC tests, authenticated Chromium Quiz runtime tests, signed-out Flashcards/Preferences browser regressions, Lessons allowance regression, Chinese Dictionary pinyin/category/course-switching tests, Supabase security advisors and disposable local service shutdown.
- The six unsupported Malay-answer items have been replaced with supported English-answer knowledge questions. Final packs remain draft and not release-approved.
- Quiz content/runtime work is now complete for the current U3.6 target. No connected Staging/Production database operation, SQL import, PR, main merge or deployment was performed.
- Next work begins on English Flashcards/Recall and EducationTile, using the approved U3.6 Phase 1 criteria: expand/measure Flashcard runtime eligibility by mode/pair and improve reviewed Malay sentence examples without bypassing review; retain EducationTile's 240 approved questions per English pair unless the UK/US fairness/content audit identifies a real gap.

