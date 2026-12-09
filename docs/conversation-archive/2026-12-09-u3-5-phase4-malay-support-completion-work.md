# U3.5 Phase 4 Malay support completion work — final verification complete (database activation pending)

**Date:** 2026-12-09  
**Application branch:** `u3.5-phase4-chinese-quiz-malay`  
**Latest application head:** `fea5bb7d1c2226b42ba6a7c9ea64364b2c3ee0a8`  
**Base:** Phase 4 English-support candidate `de878a1ee1467d0dde94e3f0435ab2b3bb84eba4`

## Scope and owner intent

Complete the remaining U3.5 Phase 4 Malay-support supplement before beginning Phase 5. Malay is the selected support/translation language for the Chinese-learning Quiz (zh→ms), not Chinese content for the Malay-learning course. Keep Phase 5 unopened until the Phase 4 supplement's content and runtime acceptance checks are complete.

## Work inspected and corrections committed

- Re-read the current Master Development Record, its Section 2 standing rules, the U3.5 Phase 4 status and relevant conversation archive. The standing safeguards remain in force: no production deployment or destructive database action without explicit approval; preserve existing account/authentication and Quiz behavior; validate selected-language refresh and translation completeness; keep generated answer-key source files out of production artifacts; scope regression to changed dependencies; document exact evidence and limits.
- Inspected the Malay support generator, lesson-practice generator, generated-content chunk builder, validators, runtime fallback, migration contract tests, browser tests and focused GitHub Actions workflow.
- The previous failed workflow had successfully generated 585 Malay Quiz records and reported 72 Chinese lessons with 442 practice prompts and 1,768 answer-option translations. Its lesson-practice structural validator passed. The run then failed because the Quiz JSON file ended with a literal backslash-n sequence, so JSON parsing rejected the generated pack.
- Fixed newline serialization in both `scripts/content/generate-chinese-quiz-malay.py` and `scripts/content/generate-chinese-lesson-practice-malay.py`:
  - `422dd2c5771846d1641c60f2db80d43697758994`
  - `7f65622bbf8e93d283d5138bc89aea83cf026e4d`
- Inspected the tests and found stale baseline assertions: the full 585-question pack test still expected only 145 unique IDs, and its SQL export test used CommonJS `require` in an ESM test file. Updated the test to require 585 unique IDs, describe all 72 lessons including the 55 Phase 4 additions, and import `spawnSync` using ESM:
  - `9edfaeac343d290f9961524e260d3867ed0f9f57`
- Found a runtime gap: the `zh-ms-` bank fallback supplied translated prompts and option glosses but omitted `explanationLearning`, leaving Malay explanations blank in answer review. Added the fallback from the record's translated `explanation_translation` field and expanded the runtime regression test for both knowledge and Chinese-translation question types:
  - `ca7f26b3547529640d335c360f95f1e2fabab33b`
  - `9fe446e99d312ea8a8ed0a7ac40e1359aa0e3a75`

## Content inventory and previous evidence

- Chinese Dictionary audit in the current MDR records 1,710 Chinese headwords with Malaysian Malay coverage, plus 322 structured detail records containing 644 Common Contexts and 966 Related Words; all 1,610 detail translation rows include Malay.
- Chinese Lessons have 72 lesson-body Malay support entries. The new practice-support generator fills the separate practice prompt/options gap across all 72 lessons. The previous completed generator pass reported 442 practice prompts and 1,768 option translations (112 from the 17-lesson baseline plus 330 generated across the 55 expansion lessons).
- The Chinese Quiz English-support bank contains 585 records (348 knowledge + 237 English-to-Chinese translation questions). The Malay generator previously reported a 585-record zh-ms pack (preserving 145 baseline records and generating 440 new support translations). The corrected JSON output still requires successful validation on the current head.
- The content is AI-assisted and owner-approved for live community review; it is not independently human/native-speaker certified. Structural tests do not certify linguistic naturalness or factual accuracy.

## CI and current state

- Earlier failed run [#48264794507](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48264794507) failed at JSON parsing after the newline serialization bug; it did not reach the Quiz validator, Node tests or browser checks.
- The earlier ESM content-chunk generator failure was diagnosed and fixed in the branch before the current head; subsequent runs were cancelled by the workflow's cancel-in-progress policy as newer commits arrived.
- The stale 145-ID assertion and ESM `require` issue are corrected in the test file.
- The missing Malay explanation fallback and regression coverage are corrected in `quiz.js` and `tests/quiz/chinese-selected-translation-language.test.mjs`.
- Latest focused workflow [#48267924472](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48267924472), on head `9fe446e99d312ea8a8ed0a7ac40e1359aa0e3a75`, was observed running. Dependency installation and the Phase 3 source fetch passed; the Malay Quiz generator was still in progress when this archive was written. Do **not** claim that the latest run, validators, Node tests or browser tests passed until the workflow completes and every relevant step is inspected.
- The latest run's generated output and any follow-up workflow on the committed generated-content head still need verification. Update this archive and the MDR with final run IDs, test counts and exact final branch head after completion.

## Database, release and phase boundaries

- The additive selected-translation-language migration remains a draft. It has not been applied to Staging or Production.
- No Quiz content SQL was imported; no approval/status promotion occurred in any database.
- No Supabase project, schema, RLS, RPC, user data or configuration was changed.
- No PR, main merge, README/What's New release update, Staging preview or Production deployment occurred.
- Do not begin Phase 5 until the corrected full Malay pack, 72-lesson practice support, runtime fallback, focused Node tests and focused browser checks pass on the exact committed head. Authenticated database-backed session verification remains a separate release/activation gate unless explicitly authorized and safely provisioned.

## Recovery point

Application branch: `u3.5-phase4-chinese-quiz-malay`  
Latest verified head: `fea5bb7d1c2226b42ba6a7c9ea64364b2c3ee0a8`  
Documentation branch: `docs/master-development-record`


## Follow-up recovery checkpoint — duplicate Malay translation collisions

- Latest application branch head: `15e49dc03125adc20f0e3009b509326ce830a8ac`.
- The previously in-progress run `#48267924472` completed and exposed a second failure after generation: duplicate translated option text in questions 210, 216, 519, 520, 529 and 530, plus a duplicate prompt at question 530. The lesson validator passed: 72 lessons, 442 prompts and 1,768 answer-option translations. Quiz validator stopped the run before Node/browser checks.
- Root cause was the offline translator collapsing near-synonym labels (e.g. “although” / “even though”) and sentence distractors containing Chinese target words. The generator now uses curated Malaysian Malay wording for the known conjunction pairs and context-preserving templates for sentence prompts/options so the distinct Chinese target terms remain visible. It also corrects the optional question-mark regex so the targeted templates actually match.
- Commits after the previous archive checkpoint: `57b1b7f8191dc4e3bd9c2656092dd728e622035e`, `b43276091acde922b32499751ff7ae0d71dcb913`, `15e49dc03125adc20f0e3009b509326ce830a8ac`. The first two attempts triggered/cancelled intermediate workflow runs under cancel-in-progress; the corrected current run is `#48269774342` on the exact latest head.
- Local pattern checks passed for representative sentence-option, contextual sentence-prompt and conjunction-prompt strings. This is not a substitute for the generated-pack validator.
- Current run `#48269774342` had reached Python dependency installation; generation and all later validations remain pending. Do not claim completion or proceed to Phase 5 until this run and any generated-content follow-up run pass on the exact final head.
- All release boundaries remain unchanged: draft-only content, no database import or migration application, no Staging/Production write, no main merge/deployment/preview, and no Phase 5 work.


## Final verification — 2026-12-09

**Status:** Phase 4 Malay support content/authoring and mocked browser acceptance complete. Database activation and authenticated database-backed session verification remain separate approval gates.

- Final application head: `fea5bb7d1c2226b42ba6a7c9ea64364b2c3ee0a8`.
- Generator/acceptance workflow [#48279483141](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48279483141) succeeded. The offline Quiz generator produced **440 new Malay translations** and a **585-question** zh-ms pack across 72 Chinese lessons. The Lesson practice generator and all content validators passed. The run committed the generated question pack, canonical support source and Lesson runtime slice.
- Final exact-head verification [#48281775912](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48281775912) succeeded on `fea5bb7d1c2226b42ba6a7c9ea64364b2c3ee0a8`. It rebuilt all five language-specific Malay runtime slices, ran the validators, repeated both Node test suites and all **16 Chromium tests**, found the generated artifacts already current, and passed the post-commit `git diff --exit-code` idempotence check.
- Quiz inventory: 585 questions = 348 knowledge + 237 Malay-to-Chinese translation questions; Beginner 187, Intermediate 193, Advanced 205. All 72 lesson IDs are covered.
- Lesson body: 72/72 records contain Malay topic, title, summary and explanation. Lesson practice: 442 prompts and 1,768 answer-option translations across 72 lessons. Eight duplicate option sets in two intermediate lessons were corrected; post-override duplicate and basic Indonesian-only lexical checks pass.
- Dictionary validation: 725 Chinese headwords and 825 senses in the base translation inventory; the separate U3.5 Phase 2 catalogue records 1,377 unique Chinese characters, 1,710 headwords, 322 structured detail records, 644 contexts, 966 related words and 1,610 Malay-inclusive detail translation rows.
- Broader support validation passed for 224 legacy Lesson practice questions, 229 legacy Quiz support questions and 2,788 Flashcard entries. This legacy `quiz.zh` support map is distinct from the new 585-row zh-ms question bank.
- Node tests: **14/14** focused Chinese Quiz/Lesson tests and **7/7** Dictionary/Lesson translation inventory tests passed; both suites passed again during post-commit verification. Chromium: **16/16** passed, including the Chinese Lesson Malay rendering check.
- Cache revisions were advanced for lesson-body translations (`3.0.0-ms2`), Lesson/Quiz/Flashcard support slices (`3.2.0-p2`) and curated overrides (`3.0.0-ms6`).
- The final workflow uses conditional offline generation: Argos is installed only when content/generator inputs change. The final exact-head verification skipped Python generation because inputs were unchanged, but revalidated the committed content and runtime chunks.
- Content remains AI-assisted and owner-approved for live community review, not independently native-speaker certified.
- No SQL import or Supabase migration was applied. No Staging/Production data or configuration was changed; no PR, main merge, preview or deployment occurred.
- Authenticated database-backed session verification remains pending separate explicit Staging authorization. The legacy 60-vs-63 zh→ms fill-blank count discrepancy remains a separate database audit item, not part of the new 585-question bank.
- Phase 5 has not started and remains on hold pending owner direction.


## Latest exact-head re-verification — 2026-12-09

- Current application branch head: `b5aa7bfb2e0b65ab9ab546474c833b302771a30a`.
- Latest exact-head workflow [#48283005683](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48283005683) completed successfully. The 72-lesson body validator, Dictionary inventory validator, Lesson practice validator, 585-question Quiz validator, generated SQL contract, 14/14 Quiz/Lesson Node tests, 7/7 Dictionary/Lesson Node tests and 16/16 Chromium browser tests all passed.
- The verification step rebuilt all five Malay runtime slices, re-ran validators and both Node suites, repeated the 16 Chromium checks, found the generated artifacts already current and passed `git diff --exit-code`. Offline Python/Argos generation was skipped on this verification-only commit because no source/generator inputs changed; the actual generation and generated-file commit were completed successfully by [#48279483141](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48279483141).
- No SQL import or Supabase migration was applied. No Staging/Production data or configuration was changed. Authenticated database-backed session verification remains pending separate explicit Staging authorization. Phase 5 remains on hold until owner direction.
