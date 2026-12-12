# U3.7 Malay Expansion — navigation guidance and achievements checkpoint (2026-12-12)

## Owner direction and release boundaries

Continue the existing U3.7 work after the Dictionary, Daily Learning, Quiz and Games content batches. Review navigation/help prompts and achievements against the expanded Malay content. Preserve achievement IDs, existing eligibility thresholds, earned states and historical records. No staging preview, database write, merge or deployment was requested or performed.

## Application branch and verification

- Application branch: `u3.7-malay-expansion` (the same single branch used for all U3.7 work).
- Validated application head: `13978a8e1fa7090a849355407d0ea0f67d95df29`.
- Exact-head GitHub Actions run: [#48977736926](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48977736926) — completed successfully.
- The preceding attempt [#48977671015](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48977671015) failed because a literal escaped newline left the Dashboard `COURSES` declaration inside a line comment. The source was corrected, the workflow rerun, and the exact-head run passed.
- No PR, Staging preview, Production write, merge or deployment occurred.

## Achievement review and changes

### Preserved eligibility and identity

- Kept every existing achievement ID, title slot, reward/eligibility target, and source progress calculation.
- Kept legacy course milestones unchanged: English Master 20 / Advanced Master 6; Chinese Master 17 / Advanced Master 5; Malay Master 72 / Advanced Master 24.
- Added an explicit code comment that these are existing achievement milestones, not current course catalogue counts. Raising them would alter eligibility and previously earned states and therefore requires separate owner approval.
- Did not reset or rewrite user progress or historical records.

### Corrected misleading descriptions

- Replaced “complete every currently published Permanent Lesson” and “complete every Advanced Permanent Lesson” with descriptions that state the actual preserved milestone target for the course.
- Added target substitution to the description renderer; it changes copy only, not target calculations.
- Corrected the outdated Chinese-course note that claimed only 17 published lessons existed and that the 20-lesson milestone was not yet reachable. The note now states that the Chinese course has enough published lessons for the existing 20-lesson milestone.
- Corrected the English title “Advanced {course} Knowledges” to “Advanced {course} Mastery”. Achievement IDs remain unchanged.

### Navigation and contextual guidance

- Updated Daily Learning help copy in English, Simplified Chinese and Malay to explain the expanded Malay Daily Topic and Daily Application library and the available English/Chinese support text.
- Updated Games help copy in all three languages to distinguish Flashcards from EducationTile and explain the Malay question sets and support-language choices.
- Added a static Games help button wired to the existing `flashcards` introduction/FAQ content. It is hidden while Flashcards or EducationTile gameplay is active, so it does not intrude on game sessions.
- Quiz help continues to identify English, Simplified Chinese and Malaysian Standard Malay as supported learning courses.
- General Dictionary, Lessons and Quiz page descriptions remain accurate and do not state stale content totals, so no unnecessary wording changes were made.

## Tests and evidence

The successful exact-head run #48977736926 included:

- The first focused Node test group: 25 passed, 0 failed (Dictionary, word-family and Daily Learning/Discovery contracts).
- Existing Quiz bank validation: 120 questions per support language, 240 total, editorial draft.
- U3.7 Quiz validation: 144 questions per support language, all 72 mapped Malay lessons covered; passed.
- Flashcard Malay support regression: 19 passed, 0 failed.
- Dashboard achievement and navigation guidance tests: 21 passed, 0 failed.
- EducationTile draft structural validators passed for all three Malay packs; cross-pack audit passed.
- No threshold, earned-state, account-progress or historical-record mutation was performed.

## Remaining work

- U3.7-G remains: integrated risk-based regression, migration history/schema review and rollback plan, legal/privacy/licensing review, performance review, final README/What's New preparation and release checklist.
- Machine-assisted Malay content still requires human linguistic and answer-key review. Structural CI is not linguistic certification.
- The two Daily Learning migrations remain unapplied. Any Staging or Production write, preview, main merge or deployment requires explicit owner approval.

## Recovery point

- Application branch: `u3.7-malay-expansion`.
- Last fully validated application head: `13978a8e1fa7090a849355407d0ea0f67d95df29`.
- Successful exact-head workflow: [#48977736926](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48977736926).
