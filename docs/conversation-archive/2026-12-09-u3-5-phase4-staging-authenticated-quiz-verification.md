# U3.5 Phase 4 — Staging activation and authenticated Quiz verification

Date: 2026-12-09

## Outcome

**Phase 4 COMPLETE for content, runtime support and Staging-backed authenticated verification.** Phase 5 — Chinese Flashcards and EducationTile expansion — is next.

The owner explicitly approved the additive migration to Staging only and authenticated Quiz session verification. All database actions in this record targeted the Staging project, SwiftDictionary Indie Staging (`ivatvkfrtifgfheeaelj`). Production was not accessed or changed.

## Content and runtime

- Chinese Quiz English-support bank: **585 questions**, 348 knowledge + 237 Chinese-translation questions, covering all 72 permanent Chinese lessons. Difficulty distribution: Beginner 187, Intermediate 193, Advanced 205.
- Chinese Quiz Malaysian Malay-support bank: **585 questions**, 348 knowledge + 237 Chinese-translation questions, covering all 72 permanent Chinese lessons. Difficulty distribution: Beginner 187, Intermediate 193, Advanced 205. Chinese remains the learning and answer language; Malaysian Standard Malay is the selected support language.
- Preserved the original 145 baseline questions in the authoring packs; 440 new items extend coverage across the 55 Phase 3 lessons.
- All 72 Chinese lesson bodies have Malay topic/title/summary/explanation translations.
- All 72 Chinese lessons have Malay practice support: **442 prompts and 1,768 answer-option translations**.
- The canonical Malay runtime support slices and validators passed the final previously completed exact-head workflow #48283005683. The selected-translation migration also passed workflow #48284814865 after the runtime SQL change.
- AI-assisted content is owner-approved for live community review, not independently native-speaker certified.

## Staging database work

1. Applied `20261209150000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql` to Staging only. The Chinese Quiz availability/session-start functions now filter by the learner's selected translation language and accept `en`, `ms` or `zh`. Chinese remains the learning and answer language. Existing authenticated-only execution grants are preserved.
2. Applied the two additive Phase 3 Chinese permanent-Lesson catalogue migrations (`20261209150000_u3_5_chinese_lessons_batch01.sql` and `20261209153000_u3_5_chinese_lessons_batch02.sql`) to Staging. Read-only verification reports **72 active Chinese permanent Lessons**.
3. Imported all **585 zh→en** and **585 zh→ms** Phase 4 question records into Staging. The new imported rows remain `status='draft'` with `approved_at IS NULL`. They were not permanently promoted to approved content.
4. The old zh→ms aggregate discrepancy is reconciled: the original U3.1 source has **60 direct fill-blank questions** (20 per difficulty), and U3.1 migration `20261129112038_swiftdictionary_update_3_1_sentence_answer_variants.sql` adds three Beginner sentence-typing records (`u31-zh-sentence-ms-001` through `003`). This explains the **63 approved legacy rows** found in Staging; it is not an unexplained surplus.

## Authenticated Staging integration

Added and executed `supabase/tests/u3_5_chinese_quiz_authenticated_staging.sql` against Staging. The test temporarily activates draft question rows inside one transaction and rolls back the entire test.

Both selected support-language pairs passed at all three difficulty levels:

| Support language | Beginner | Intermediate | Advanced |
|---|---:|---:|---:|
| English (zh→en) | 10/10 | 15/15 | 20/20 |
| Malaysian Malay (zh→ms) | 10/10 | 15/15 | 20/20 |

For all six authenticated sessions, the test verified availability, selected-language metadata, the support-language translation question, answer-key redaction, active-session resume, answer saving, submission and completed answer review. Every submitted answer was evaluated correctly.

The test transaction rolled back. Temporary approvals, test accounts, sessions and test allowance changes were not retained. A separate updated SQL regression test, `supabase/tests/quiz_translation_language_eligibility_fix.sql`, passed against Staging and confirms selected-language filtering and authenticated-only execution.

## Exact-head automation

- Workflow #48284814865 passed on the migration-enabled code head `e6c6fbe354350ac60fc4d0ea246f52da4902e7e6`.
- Latest exact-head workflow [#48286108456](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48286108456) **passed** on `eedc49c5322486a56010ebeb01fe1579a65821e8`. It passed 15/15 focused Quiz/Lesson Node tests, 7/7 Dictionary/Lesson inventory tests, 16/16 Chromium tests, all 72-lesson body/practice validators, the 585-question zh-ms validator, and the post-generation idempotence check (`git diff --exit-code`). It rebuilt the five Malay runtime slices and confirmed the committed generated artifacts were already current.
- Earlier content generation and verification runs #48279483141 and #48283005683 passed, including the 585-question pack, 72-lesson practice translations, focused Node suites and 16 Chromium browser checks.

## Release boundaries and next phase

- Staging only. No Production migration, data write, configuration change or deployment.
- No merge to `main`, PR, Cloudflare Pages preview or Production deployment in this phase. The feature branch must be reconciled with the then-current main before any future release action; Phase 8 release authorization remains separate.
- New 585-question zh→en and zh→ms banks remain drafts pending the release gate. The existing 63 legacy zh→ms records are separate pre-existing approved content.
- **Phase 4 exit gate is satisfied. Phase 5 is next:** Chinese Flashcards and EducationTile expansion, including same-language/cross-language coverage, mode mix, pinyin and translation consistency, answer integrity and existing game/session regressions.
