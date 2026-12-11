# U3.6 English Daily Learning and permanent Lessons translation verification

Date: 2026-12-11  
Application branch: `u3.6-phase2-english-dictionary`  
Verified feature head: `ad91be7fc299b1b5b39d81baa28f92d8d851baf9`

## Scope

The owner requested a focused verification and correction pass so translation selection works for both Daily Learning and permanent English Lessons. Work remained on the existing U3.6 feature branch. No new feature branch was created.

## Permanent English Lessons

- Corrected the Malay field-selection path in `lessons.js`. Malay lesson records are now selected for both English and Chinese learning courses when Malay is the chosen translation language; Malay-course content continues to avoid self-translation.
- Corrected practice translation selection. Runtime now prefers the lesson record's own Malay `practices` array and falls back to the legacy Malay practice support pack for the older lessons that still use it.
- Added the missing Malaysian Standard Malay record for the three older English expansion lessons: `b-question-forms-negatives`, `i-passive-voice` and `a-reported-speech`. Registered the new asset in the lazy Lessons translation loader and English manifest.
- A full 72-lesson coverage test exposed one legacy practice translation with only two translated choices where the English question has three. Completed the missing Chinese and Malay third options for `i-perfect`.
- Added `tests/u3-6-english-lesson-translation-coverage.test.mjs`. It loads the complete 72-lesson catalogue and checks Chinese/Malay topic, title, summary, explanation, practice prompt and option coverage, including practice counts and option counts.

## Daily Learning

The English baseline contained 28 Topics, 25 Applications and 93 Discovery records. The baseline had Chinese support but lacked Malay translations across those records. Added two lazy-loaded Malaysian Standard Malay support assets:

- `data/languages/english-daily-learning-ms-topics-applications.js`
- `data/languages/english-daily-learning-ms-discovery.js`

Coverage now includes:
- 28/28 baseline Topics: Malay titles, teaching bodies and example-support text.
- 25/25 baseline Applications: Malay titles and all 50 question prompts and explanations. Answer options remain in English because these activities assess English.
- 93/93 baseline Discovery records: Malay definitions, word-class labels and usage notes. English example sentences remain as the learning context.
- The four U3.6 Daily Learning tranches continue to provide their existing Chinese and Malay support, reaching the approved catalogue totals of 56 Topics, 50 Applications and 186 Discovery records. Revision remains adaptive.

The runtime now applies the Malay overlay whether the support assets load before the Daily Learning script or later after the learner changes translation language. The content loader requests the support assets for English Daily Learning when Malay is selected.

Additional runtime corrections:
- Discovery word-class labels now follow the selected translation language. Explicit fallbacks preserve useful Chinese word-class labels when older records do not carry a `partZh` field.
- The definition support line now follows the learner's course language rather than always selecting Malay.
- Discovery example translations are displayed in the Examples section, not beneath Definition.
- Daily Topic example support is displayed alongside its English example context.

Added `tests/u3-6-english-daily-learning-translation-coverage.test.mjs` to verify all baseline Chinese and Malay fields, all 93 Discovery records, and the loader/runtime application hook. Added a Chromium regression that loads Daily Learning in English first, changes the translation language to Malay, and verifies that the baseline Topic title, Application prompt and Discovery definition/word class are applied after the runtime is already loaded.

## Validation

GitHub Actions run **#248** on feature head `ad91be7fc299b1b5b39d81baa28f92d8d851baf9` completed successfully:

- First Node test group: 13 passed, 0 failed.
- Second Node test group: 11 passed, 0 failed.
- Both English dictionary validators passed.
- Playwright Chromium regression: **7 passed**, including the new Daily Learning dynamic-translation-load test.

Earlier failed CI attempts were resolved before this closeout:
- The new full-catalogue test identified and led to correction of the `i-perfect` third-option mismatch.
- Cache-bust validator expectations were updated alongside the content-loader and feature-loader revisions.

## Release and review boundaries

- Application changes remain on `u3.6-phase2-english-dictionary`; no PR or merge was created.
- Documentation is updated on `docs/master-development-record`.
- No staging preview, Supabase operation, database migration, Production deployment or main-branch change was performed.
- Daily Learning assignment, session persistence, daily allowance, completion behaviour and adaptive Revision were not intentionally changed.
- The new and existing Chinese/Malay translation text remains machine-assisted draft content. Independent human language review is still required before release.
- The browser test verifies the dynamic Daily Learning translation-load path and selected data fields. It is not a complete visual/device acceptance pass for every activity and all language combinations.
