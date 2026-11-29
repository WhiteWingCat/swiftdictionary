# U3.1 owner feedback fixes and refreshed staging preview — 2026-11-29

## Owner feedback and implementation

The owner tested the previous U3.1 preview and reported seven issues/requests. Work continued on `feature/update-3.1-phase-5-content`; no main-branch, production Supabase or production Cloudflare changes were made.

1. **Remove duplicate Quiz typing prompts.** Added replacement content for items that overlapped with the existing four-option permanent Lesson practice. The replacement prompts use distinct examples and learning contexts rather than reusing the same exercise.
2. **Add enough context to Quiz typing prompts.** Revised ambiguous learning/translation prompts so the intended concept is clear and a reasonable alternative response is less likely to be rejected without explanation. Curated natural sentence alternatives where appropriate.
3. **Chinese keyboard guidance.** Both Lessons and Quiz descriptions now recommend a Chinese keyboard when the selected learning course is Chinese. English and Chinese UI descriptions carry the guidance.
4. **Align translation blanks.** Corrected mismatched learning/translation prompts so the blank refers to the same target concept and appears in the correct translated context.
5. **Repair Chinese pinyin.** Added missing prompt pinyin, corrected known mismatches and extended pinyin to the Chinese sentence-typing prompts. The staging QA reader also returns prompt pinyin for Chinese course questions.
6. **Add full-sentence typing.** Added three complete-sentence questions for each of the seven supported learning/translation pairs: English→Chinese, English→Malay, English→English support snapshot, Chinese→English, Chinese→Malay, Malay→English and Malay→Chinese. This provides three full-sentence items per supported translation route for every learning course.
7. **Reveal Lesson answers after repeated failure.** Permanent Lesson typing now reveals the correct answer after the third failed check.

## Implementation and source changes

The feature branch contains the following focused additions/corrections:

- Lesson typing prompt updates and distinct contextual examples across English, Chinese and Malay.
- Chinese-course keyboard guidance in both Lessons and Quiz.
- Quiz content migrations for duplicate replacement, contextual wording, translation alignment, Chinese pinyin corrections, and full-sentence question issuance.
- Private answer-key records for all full-sentence Quiz questions; browser assets do not contain the Quiz answer keys.
- Regression tests for three-failure Lesson answer reveal, Chinese keyboard descriptions, duplicate replacement/context corrections, translation alignment, pinyin coverage, and full-sentence question coverage across all course/translation pairs.

Relevant migration files on the feature branch include:

- `20261129180000_swiftdictionary_update_3_1_chinese_typing_feedback.sql`
- `20261129183000_swiftdictionary_update_3_1_chinese_typing_translation_alignment_fix.sql`
- `20261129190000_swiftdictionary_update_3_1_duplicate_quiz_content_replacements.sql`
- `20261129193000_swiftdictionary_update_3_1_sentence_answer_variants.sql`
- `20261129200000_swiftdictionary_update_3_1_complete_chinese_quiz_pinyin.sql`
- `20261129203000_swiftdictionary_update_3_1_translation_context_and_ambiguity.sql`
- `20261129204500_swiftdictionary_update_3_1_malay_prompt_restore.sql`
- `20261129210000_swiftdictionary_update_3_1_chinese_pinyin_quality_fix.sql`
- `20261129220000_swiftdictionary_update_3_1_sentence_topic_catalog_fix.sql`
- `20261129230000_swiftdictionary_update_3_1_typed_quiz_pinyin_and_sentence_mix.sql`
- `20261129231000_swiftdictionary_update_3_1_sentence_selector_punctuation_fix.sql`
- `20261129232000_swiftdictionary_update_3_1_all_course_sentence_typing.sql`
- `20261129240000_swiftdictionary_update_3_1_english_malay_sentence_typing.sql`

## Staging database and QA verification

Only staging project `ivatvkfrtifgfheeaelj` was changed. The two final sentence-typing migrations were applied there under migration ledger records:

- `20261129074417` — `20261129232000_swiftdictionary_update_3_1_all_course_sentence_typing`
- `20261129074421` — `20261129240000_swiftdictionary_update_3_1_english_malay_sentence_typing`

Staging verification returned:

- **441 approved typed Quiz questions** and **441 matching private answer keys**.
- Every approved typed Quiz question has exactly one blank in both the learning and translation prompts.
- All 126 approved Chinese-course typed Quiz questions have non-empty prompt pinyin; zero are missing pinyin.
- Every supported learning/translation pair has three approved full-sentence questions in Beginner.
- All 21 full-sentence questions have private answer keys; all 21 canonical answers passed the server-side QA answer checker.
- The staging QA question RPC returned the expected bank for all seven supported pairs and all three difficulties (20 Intermediate/Advanced items and 23 Beginner items per pair, including the three sentence items).
- A canonical answer passed and an unrelated answer was rejected in the server-side QA check.
- QA calls remain read/check-only: they do not create Quiz sessions, reserve questions, write progress/history, or consume allowance.

The owner-specific unlimited Lesson/Quiz test allowance remains in the staging-only personal test allowlist for the current QA period. It is not a production entitlement and must be removed when U3.1 staging QA is complete.

Security advisor review after the staging migrations still reports pre-existing private-schema RLS informational notices and the deferred leaked-password-protection warning. It also reports two warnings for the intentionally staging-only QA SECURITY DEFINER RPCs; both require an authenticated user and the private personal-test allowlist in their function bodies. Keep the QA SQL under `supabase/staging-only/`; do not include it in production migrations. No production schema or user entitlement was changed.

## CI and preview deployment

- U3.1 Quiz typing integration regression passed on the latest recorded feature head.
- Cloudflare build-routing guard passed, confirming the non-main preview build route.
- The current PR remains review-only: [PR #22](https://github.com/WhiteWingCat/swiftdictionary/pull/22), from `feature/update-3.1-phase-5-content` to `main`. It is open and unmerged.
- Cloudflare Pages project `swiftdictionary` reported a successful Pages deployment for commit `99973c6d8e9875f3896a362b37b7d99690300392`.
- Deployment URL: https://6dcc3e7c.swiftdictionary.pages.dev
- Stable branch preview: https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev

The obsolete `swiftdictionary-testing` Workers webhook may continue to report failed/in-progress builds; it is not the active Pages project. The active Pages deployment above is the authoritative preview result.

## Remaining gates and recovery point

- Owner should re-test the refreshed branch preview, especially Chinese IME typing, all seven Quiz pairs, pinyin alignment, translation blanks, sentence-level typing and the third-failure Lesson answer reveal.
- Any new owner feedback should be fixed on the same feature branch and revalidated.
- Full production release still requires owner acceptance, Malaysia PDPA/security review, explicit merge approval, production Supabase migration approval and the normal README/What's New update when main is updated.
- PR #22 must remain unmerged until explicit approval. Production Supabase, main, README, What's New and production Cloudflare configuration remain unchanged.

**Additional regression fix:** a legacy Chromium test caught that the Lessons description did not follow the selected Chinese translation language while learning English. Updated `renderLessons()` to localize the English-course intro when the support language is Chinese, while preserving the Chinese-course keyboard recommendation. U3.1 integration regression and Cloudflare build-routing guard passed on the refreshed head. The U2.5 browser workflow subsequently passed after the localization fix; the U2.3 allowance/dashboard smoke workflow also passed. The separate Quiz database foundation workflow remained pending at handoff.

**Recovery point:** feature branch `feature/update-3.1-phase-5-content`; latest recorded source head `99973c6d8e9875f3896a362b37b7d99690300392`; review-only PR #22; staging project `ivatvkfrtifgfheeaelj`; active branch preview URL above.
