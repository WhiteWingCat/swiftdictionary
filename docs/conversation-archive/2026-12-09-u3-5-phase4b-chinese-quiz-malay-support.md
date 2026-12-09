# U3.5 Phase 4B — Chinese-course Malaysian Malay Quiz support

**Date:** 2026-12-09  
**Application branch:** `u3.5-phase4b-chinese-quiz-malay`  
**Latest verified branch head:** `17d0e6b1bb46f457f8a4effc8c6d73d70f6ff675`  
**Base:** Phase 4 English-support candidate `de878a1ee1467d0dde94e3f0435ab2b3bb84eba4`

## Scope and direction

The owner clarified that the requested feature is **Malaysian Malay as the support/translation language within the Chinese-learning course Quiz**. This is not Chinese translation content for the Malay-learning course and is not Malay-prompt/Chinese-answer content.

The corrected pack follows the existing zh→ms Quiz contract: Chinese remains the learning language and answer language; the Malay text translates the Chinese prompt and explanation. New records use the existing `fill_blank` text-answer format, with one Chinese blank and accepted Chinese answer. The initial draft briefly used the opposite Malay→Chinese direction; it was replaced before this closeout note. The final branch contains only the corrected zh→ms pack.

## Content added

- Added `content/quiz/questions.zh-ms.draft.json`: **72 Chinese-to-Malay support-language fill-blank questions**, one for each permanent Chinese lesson.
- Coverage is balanced: **24 Beginner / 24 Intermediate / 24 Advanced**.
- Each item has a Chinese learning prompt with one `{{blank}}`, a Malaysian Malay translation, a Chinese accepted answer, and Chinese/Malay explanations. Each question links to a valid lesson and objective in `curriculum-map.zh.json`.
- New content is original AI-assisted authoring and marked `contentStatus: approved` under `ai_assisted_owner_approved_for_live_review`, reflecting the owner's prior decision for live community review. This is not independent human/native-speaker linguistic certification.
- Existing 60 legacy zh→ms fill-blank records from the U3.1 migration remain a separate source path. The previously noted 60-vs-63 aggregate discrepancy is unresolved and no live query was made.

## Dictionary and Lessons translation status

- **Chinese Dictionary:** Phase 2 entries and structured Common Contexts/Related Words include English, Simplified Chinese and Malaysian Malay text.
- **Chinese lesson body:** all 72 lesson topics/titles/summaries/explanations have Malay support in `data/languages/malay-lesson-translations.js`.
- **Important remaining gap:** the 55 new lessons' embedded lesson-practice questions/options are not yet fully translated into Malay; the lesson-body translation file does not contain practice-question translations. The previous 17-lesson baseline has existing support. This is separate from the 72 Quiz zh→ms records and must remain visible as a follow-up content gap.

## Validation and limits

- A structural pass against the committed pack and curriculum map confirmed 72 records, 72 distinct lesson IDs, 24/24/24 difficulty distribution, valid objective mappings, one blank per Chinese prompt, accepted Chinese answers, and Malay prompt/explanation fields.
- Added `scripts/quiz/validate-chinese-malay-question-bank.mjs`, `tests/quiz/chinese-malay-phase4-bank.test.mjs`, and `.github/workflows/u3-5-phase4b-chinese-quiz-malay.yml`.
- GitHub Actions did not report a run for the latest commit at the time of closeout; the workflow is present but automated CI execution is **not yet verified**. The local/structural checks above are not represented as a passing CI run.
- The 72-item supplement does not yet mirror every one of the 585 zh-en Phase 4 records into Malay. The complete Malay support-language bank remains in progress; do not mark Phase 4's Malay-support gate complete or start Phase 5 on the assumption that all 585 questions are translated.
- No SQL import/export was applied, no migration was applied, no Supabase Staging/Production write occurred, no main merge/PR was created, and no deployment or preview was initiated.
- The Phase 4 English-support bank and its prior CI evidence remain unchanged. This branch is 17 commits ahead of its Phase 4 base and changes only the Malay Quiz pack, validator, tests, workflow and content README.

## Next work

1. Expand Malay support to the full Chinese Quiz inventory rather than treating the 72-item lesson sample as complete.
2. Finish Malay translations for the embedded practice questions in the 55 new Chinese Lessons.
3. Resolve the 60-vs-63 legacy zh→ms aggregate discrepancy with an authorized read-only check.
4. Run the new workflow and validate against the actual importer/runtime contract before any authorized database release.
5. Continue Phase 4 until its Malay support gate is genuinely complete; Phase 5 remains next but is not started.
