# U3.1 multilingual typing answer-length and review corrections — 2026-11-29

## Owner feedback

After testing the latest staging preview, the owner reported:
1. Some typing questions appeared to accept only a single word/character even when the complete answer should be a multi-character or multi-word expression, particularly in Chinese.
2. Completed Quiz review should compare the learner's submitted text with the expected answer.
3. Replace the English-course example name "Maya" with another name; suggested examples included Isabella, Jay, Gloria and Steven.
4. After saving a Quiz typed answer, show: "Answer has been saved. You can type again to change the answer."
The owner also asked to proceed into the next planned phase, identified as validation and regression.

## Implementation

Work continued on `feature/update-3.1-phase-5-content`; review-only PR #22 remains open and unmerged.

- Corrected Chinese permanent Lesson typing item `zh-b-time-01`: the prompt now asks for the complete expression `十二个月`, rather than inserting only `二` into a sentence that already supplied `十` and `个月`.
- Corrected `zh-b-time-02`: the prompt now asks for the complete weekday `星期二`, rather than only `二`.
- Replaced the English Lesson example's "Maya" with "Isabella".
- Confirmed the Lesson input is a text input with a 256-character HTML cap and the deterministic validator accepts up to 128 Unicode code points; it is not restricted to one word or one Chinese character. The input presentation has a responsive minimum width and expands to its container.
- Quiz review now displays separate "Your answer" and "Expected answer" blocks for typed questions.
- Quiz typed responses are retained only in the active page's in-memory state so the immediate post-submission review can show what the learner entered. Raw responses are not added to the database or persisted to browser storage. If the user opens a historical review in a later page session, the raw submitted text is unavailable by design; the review indicates that limitation and still shows the expected answer.
- After a successful typed-answer save, the Quiz status message now reads: "Answer has been saved. You can type again to change the answer." The saved text is restored into the input from the in-memory state, allowing edits and another save.
- Bumped typing script cache versions to U3.1 p6 in the HTML and Cloudflare Pages build routing so the updated content is not hidden by an older cached asset.

## Quiz content correction and staging migration

The same two Chinese time questions existed in the private Quiz bank and needed a separate server-side correction. Added:
- `supabase/migrations/20261129250000_swiftdictionary_update_3_1_chinese_complete_expression_answers.sql`

The additive migration temporarily moves the two approved bank rows to draft, updates their private answer keys while the bank rows are draft (the existing validator intentionally prevents editing approved keys), updates the learning/translation prompts and pinyin, then re-approves the rows. Existing issued session snapshots remain immutable; newly issued sessions use the corrected prompt and canonical answer.

Applied only to staging project `ivatvkfrtifgfheeaelj`. Staging migration ledger records version `20261129083627`, name `swiftdictionary_update_3_1_chinese_complete_expression_answers`. A read-only verification query returned:
- `u31-zh-beg-005`: prompt `一年有{{blank}}。`, expected answer `十二个月`.
- `u31-zh-beg-006`: prompt `星期一的下一天是{{blank}}。`, expected answer `星期二`.
Both rows are approved and include aligned English prompts and Chinese pinyin.

No production Supabase project was modified.

## Source commits

Feature branch `feature/update-3.1-phase-5-content`, in order:
- `9ac34099a2df4d933e7835c6c01acc6a7d96ae87` — Quiz review comparison, transient submitted-answer cache and save confirmation.
- `469723434a3640d836c44c3ad516ac361acb69fd` — complete-expression Chinese Lesson items and Isabella name.
- `8f7de839d060dee39180b9d2fe1436ec28fb894b` — Lesson typing regression assertions.
- `e9d6f1d71bded9bcd33104e1eb9b3f4df77df228` — Quiz review/save feedback regression assertions.
- `04169db37ff133a20fc74a282548fe128c0dd87c` — Chinese Quiz complete-expression migration.
- `4fa8d50290402e81af971e8d773e6b06e92acb6b` — typing asset cache version updates in HTML.
- `223fbbd9c3995131cb9f9abc65f02b694537a2e1` — Pages build cache-busting rule for the Lesson typing content.
- `f5862fca00affd2053a1a539442d114983e4b046` — Quiz migration regression assertions; latest recorded branch head at archive time.

## Validation evidence and limits

- GitHub Actions U3.1 Quiz typing integration regression run `46243174627` passed on the earlier feedback-fix commit `e9d6f1d71bded9bcd33104e1eb9b3f4df77df228`; all job steps passed, including Lesson typing, secure Quiz integration, Malay Quiz bank checks and full architecture/content regression.
- Cloudflare build-routing guard run `46243174670` passed on that same tested head.
- The later Quiz database migration, cache-bust changes and final migration assertion commit were made after that run. A fresh CI result for the latest head `f5862fca00affd2053a1a539442d114983e4b046` was not available at archive time. Do not treat the earlier green run as proof that the latest commits passed.
- The staging SQL migration applied successfully. A direct staging query verified the exact two approved prompts, expected answers and pinyin.
- The branch preview's refreshed deployment for the latest commit has not yet been independently confirmed.
- Real browser retesting of the new comparison UI, save/edit cycle, Chinese IME behaviour, mobile layout and language/translation switching remains pending owner confirmation.

## Phase 6 regression scope

Continue Phase 6 against the consolidated branch head:
- Run U3.1 syntax, Lesson, Quiz, content, architecture, Cloudflare build-routing and all existing major-version regression workflows.
- Check all Chinese Lesson typing items for answer-length/prompt scope mismatches, not only the two corrected examples.
- Check Chinese Quiz typed prompts and their private canonical keys, including all difficulty and translation variants; retain the 128-code-point cap and verify full expressions are accepted.
- Verify answer comparison for correct and incorrect typed Quiz responses; verify historical reviews degrade clearly without persisting raw answers.
- Verify saved answers remain editable, including after navigating away/back within the active session where supported; ensure the confirmation is announced accessibly.
- Verify English, Chinese and Malay course switching, translation-language switching, pinyin, IME composition, mobile widths, screen-reader status feedback, allowance/session lifecycle, account isolation and no-answer-key leakage.
- Verify the new migration in staging and run authenticated session issuance/save/submit/review checks for the corrected Chinese questions.
- Confirm the refreshed Cloudflare Pages branch preview routes to staging project `ivatvkfrtifgfheeaelj`.

## Release and privacy boundary

PR #22 remains review-only and unmerged. No changes were made to `main`, production Supabase, production Cloudflare configuration, root README or What's New. Do not merge, migrate production, or publish Update 3.1 without explicit owner approval. The Malaysia PDPA/security pre-publication review remains outstanding. The transient in-memory response cache avoids introducing raw-answer persistence or a new personal-data retention category.


## Latest-head CI correction and Phase 6 checkpoint

The first U3.1 run after the p6 cache-bust change (`46243367279`) failed only because the Quiz integration test still asserted the old p5 script version. All 12 Lesson typing tests passed; 12/13 Quiz tests passed. The stale assertion was corrected in commit `aa7c7293dbfd4f50769f5c96abf55e8bf839e480`. Latest U3.1 run `46243531584` passed: Lesson typing 12/12, Quiz typing 13/13, secure Quiz integration, Malay bank validation and full architecture/content regression. Cloudflare build-routing guard `46243531534` passed on the same head. Cross-version U2.3/U2.5/U2.6/U2.7/U2.9 and Quiz database foundation workflows were still running or queued at the latest check. Staging normalization verification confirmed both full Chinese answers match and the old one-character answer `二` is rejected. Latest Pages deployment remains unconfirmed.


## Malay-support variant audit and latest Phase 6 regression — 2026-11-29

A full audit of approved Chinese Quiz records with one-character canonical answers found that two alternate Chinese-learning/Malay-translation records still had the old partial answers: `u31-zh-beg-ms-005` and `u31-zh-beg-ms-006`. Added `supabase/migrations/20261129251000_swiftdictionary_update_3_1_chinese_malay_complete_expression_answers.sql` to correct them to `十二个月` and `星期二`, with matching Malay translation prompts and Chinese pinyin. Applied only to staging project `ivatvkfrtifgfheeaelj` under ledger version `20261129084040`. A read-only query verified all four English/Malay-support variants are approved, have the complete canonical answers and aligned pinyin. The remaining Chinese one-character answers are intentional character/grammar/classifier blanks, not partial date/weekday expressions.

Latest feature head: `dabc3adff30f033a24874c22c77ef32880554f6b`. CI run `46243704506` passed: Lesson typing 12/12, Quiz typing 14/14, secure Quiz integration, Malay bank validation and full architecture/content regression 144/144. Cloudflare build-routing guard `46243704524` passed. The staging inventory remains 441 approved typed Quiz questions, 441 private keys, zero invalid blank counts and zero missing Chinese pinyin. Cross-version U2.3/U2.5/U2.6/U2.7 and Quiz database foundation workflows were still running/queued at the latest check. Refreshed Pages deployment for the latest head remains unconfirmed.


### 2026-11-29 — Cloudflare Pages preview confirmation and regression progress

Cloudflare Pages deployment bot confirmed the latest feature commit `dabc3adff30f033a24874c22c77ef32880554f6b` deployed successfully to the actual Pages project `swiftdictionary`. Deployment URL: `https://8f224427.swiftdictionary.pages.dev`; branch preview: `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`. A separate failure notification references the obsolete `swiftdictionary-testing` Workers Builds project; it is not the Pages deployment and does not invalidate the successful Pages preview. The U2.3, U2.5, U2.6, U2.7 and U2.9 cross-version workflows have since passed. The Quiz database foundation run `46243704484` remains in progress in its authenticated Chromium Quiz runtime step; signed-out Flashcards/Preferences, Lessons allowance, Chinese Dictionary regression and local Supabase security advisor steps are queued. U3.1 core regression (12/12 Lesson, 14/14 Quiz, 144/144 architecture/content) and Cloudflare routing guard remain passed. Owner browser/IME/accessibility acceptance and Malaysia PDPA/security review remain outstanding. No production resources changed.


### 2026-11-29 — staging QA RPC hardening and refreshed Pages deployment

The staging Supabase security advisor initially identified two authenticated-executable SECURITY DEFINER QA RPCs (`public.check_my_quiz_typing_qa_answer` and `public.get_my_quiz_typing_qa_questions`) that returned canonical answer material. Added migration `20261129252000_swiftdictionary_update_3_1_revoke_quiz_typing_qa_rpcs.sql` and applied it only to staging project `ivatvkfrtifgfheeaelj`. Post-migration privilege verification confirms both `anon` and `authenticated` have no EXECUTE on either function. A second security-advisor scan no longer reports those two functions; remaining findings are 12 INFO-level private-schema RLS/no-policy notices (private schema, no API access) and the leaked-password protection warning, which the owner previously elected not to address. No production Auth or database settings were changed.

Latest feature head: `d75fd015c59a227f6477e909d8f8d0f9e51c1d4d`. U3.1 Quiz typing regression `46244155857` passed and Cloudflare routing guard `46244155900` passed. Cross-version U2.3/U2.5/U2.6/U2.7/U2.9 workflows are running again on this new head; Quiz database foundation `46244155916` is queued. Cloudflare Pages bot confirmed latest commit `d75fd01` deployed successfully to `swiftdictionary`: `https://64c5cab0.swiftdictionary.pages.dev`, with branch URL `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`. The prior run `46243704484` is still in authenticated Chromium Quiz browser test step; it is based on the prior head. No production resource was modified.


### 2026-11-29 — latest U3.1 regression pass and cross-version browser-test correction

Added explicit U3.1 regression assertions for saved-answer confirmation and editable draft preservation, submitted-vs-expected Quiz review, both Chinese complete-expression Quiz migrations, and absence/revocation of answer-revealing QA RPCs. Latest U3.1 workflow run `46244398604` passed; Lesson typing 12/12, Quiz typing 18/18, and full architecture/content suite 148/148. Cloudflare build-routing guard `46244398627` passed. Latest Pages deployment for commit `f299e50f0d076b1017695e0ff13fabb434ab5faa` succeeded at `https://4cd25d4f.swiftdictionary.pages.dev` (branch preview `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`).

The first broad Quiz database foundation run `46243704484` failed only at the existing end-to-end Malay dictionary/dashboard/lesson-start browser scenario. The app correctly displayed the first-time in-site Learning Guide modal, which intentionally intercepted clicks; the test had not dismissed it. Updated the test to verify and dismiss the guide before clicking the lesson card. This is a test setup correction, not a production app behaviour change. Fresh broad cross-version workflows on latest head are running; Quiz database foundation is queued behind the earlier run. U2.9 and Cloudflare guard have passed on the latest head; U2.3/U2.5/U2.6/U2.7 jobs are still running. No production resources changed.


### 2026-11-29 — English example-name audit and final U3.1 regression pass

A broader PR-wide audit found that `Maya` remained in the English Quiz seed and its Chinese/Malay support overlays even after the Lesson example had been renamed. Corrected the English source row and all English-support variants to `Isabella`; updated `data/typing/lesson-typed-translations.js`, `data/languages/malay-learning-support-translations.js`, and the original Quiz seed/alternate-translation/support-snapshot migrations. Added additive migration `20261129253000_swiftdictionary_update_3_1_english_typing_example_name_correction.sql` and applied it only to staging `ivatvkfrtifgfheeaelj`. Read-only verification confirms all three approved Quiz variants use Isabella and no affected typing source file contains the old name. Added a regression assertion covering all seven affected content/migration files.

Latest feature head: `eefe1616690173efd6ee6d9f97065c7b8af553f0`. U3.1 regression run `46244567080` passed: Lesson typing 12/12, Quiz typing 19/19, architecture/content 149/149. Cloudflare Pages bot confirmed latest commit `eefe161` deployed successfully to `swiftdictionary`: `https://f2087ded.swiftdictionary.pages.dev`; branch URL `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`. Cloudflare build-routing guard and U2.3/U2.6/U2.7/U2.9 cross-version workflows passed on the immediately preceding head `f299e50` (which included the first-time Learning Guide test correction). U2.5 checks were cancelled/requeued for the newest head. Quiz database foundation run `46244273473` remains in progress on `f299e50`; a fresh latest-head run is pending. Owner manual browser/IME/accessibility acceptance and Malaysia PDPA/security review remain outstanding. No production resources changed.


### 2026-11-29 — async Learning Guide test fix and latest-head verification

The first test correction dismissed the Learning Guide only if it was immediately visible; review of the app showed the guide is scheduled asynchronously after account-scoped preference loading. Updated the browser regression to wait up to 8 seconds for the in-site Learning Guide to appear, verify its lesson guidance, dismiss it and confirm the modal is hidden before clicking the lesson card. This remains a test-only correction; the modal is expected first-entry product behaviour.

Latest feature head: `505faf4f4b3c9fc6f3fe62f6890d32c4a5e9dd30`. U3.1 regression run `46244742604` passed: Lesson typing 12/12, Quiz typing 19/19, architecture/content 149/149. Cloudflare build-routing guard `46244742729` passed. Latest Pages deployment for commit `505faf4` succeeded at `https://b2c09841.swiftdictionary.pages.dev`; branch preview remains `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`. U2.9, U2.3, U2.6 and U2.7 workflows are running on latest head; U2.5 and Quiz database foundation are pending/queued. Prior Quiz database foundation run remains stuck in its authenticated Chromium step; latest run is queued behind it. Staging security check confirms `anon` has no `private` schema USAGE, and neither `anon` nor `authenticated` can SELECT any of the 16 private tables. Security advisor's 12 INFO private-table RLS/no-policy notices are therefore defense-in-depth, not exposed table grants. No production resources changed.


### 2026-11-29 — explicit Chinese multi-character Lesson matcher test

Added a direct matcher regression asserting `十二个月` and `星期二` are accepted as complete Chinese Lesson answers and that the partial single character `二` is rejected for both prompts. Latest U3.1 workflow on head `508c30f225cf5a8c357a9e58318eb759347e5071` passed: Lesson typing 13/13, Quiz typing 19/19, architecture/content 150/150. Cloudflare build-routing guard `46245106610` passed. Cloudflare Pages deployment bot confirmed commit `508c30f` deployed successfully to `https://ccc1adc5.swiftdictionary.pages.dev` (branch preview `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`). Cross-version U2.3/U2.5/U2.6/U2.7/U2.9 checks have passed on the previous test-equivalent head and are being rerun on `508c30f`; the broad Quiz database foundation workflow is still in its authenticated Chromium browser test stage. The 441-question/441-private-key staging audit remains clean (zero invalid blank counts and zero missing Chinese pinyin). No production resources changed.


### 2026-11-29 — broad Quiz database foundation and browser regression pass

The broad Quiz database foundation run `46244742567` completed successfully on test-equivalent head `505faf4`. Both jobs passed: PostgreSQL Quiz DB foundation, and Local Supabase Auth/RPC integration. The authenticated Chromium Quiz runtime suite passed all 26 tests, including the Malay dictionary/Dashboard favourites/permanent Lesson end-to-end path; the corrected test waited for and dismissed the asynchronous first-time Learning Guide. Additional browser checks passed: 7 signed-out Flashcards/Preferences tests, 2 permanent Lessons allowance/Daily Learning tests, and 6 Chinese dictionary/pinyin/category/course-switching tests (41 browser assertions/tests across those suites). Local Supabase security advisor completed with `--fail-on error`; disposable local services were stopped successfully. U2.5, U2.6, U2.7 and U2.9 workflows also passed on latest test-equivalent head `508c30f`; U2.3 remains in progress. Latest head `508c30f225cf5a8c357a9e58318eb759347e5071` U3.1 suite passed 150/150 and Cloudflare Pages preview is deployed successfully at `https://ccc1adc5.swiftdictionary.pages.dev`. A fresh broad Quiz DB run for `508c30f` is in progress; the completed run above is based on `505faf4`, whose only later code change was the additional Lesson matcher test.


### 2026-11-29 — latest-head cross-version pass and server normalizer verification

All cross-version workflows on latest feature head `508c30f225cf5a8c357a9e58318eb759347e5071` have now passed: U2.3 allowances/Dashboard, U2.5 Flashcards, U2.6 ACL, U2.7 Chinese dictionary/Lessons, and U2.9 English dictionary/Collections. U3.1 regression `46245106634` passed 150/150; Cloudflare routing guard `46245106610` passed; Cloudflare Pages deployment succeeded at `https://ccc1adc5.swiftdictionary.pages.dev`. Direct staging server-normalizer checks confirmed `十二个月` and full English/Malay sentences are accepted while partial `二` is rejected for both Chinese questions. A full Quiz database foundation/Local Supabase Auth+RPC workflow passed on `505faf4` with 26 authenticated Quiz browser tests, 7 signed-out Flashcards/Preferences tests, 2 Lessons allowance/Daily Learning tests and 6 Chinese dictionary tests; the latest-head full rerun for `508c30f` is still in the authenticated Chromium Quiz step. No production resources changed.


### 2026-11-29 — Phase 6 automated validation and regression complete

Latest feature head `508c30f225cf5a8c357a9e58318eb759347e5071` has a successful full automated regression matrix. U3.1 run `46245106634` passed Lesson typing 13/13, Quiz typing 19/19 and architecture/content 150/150. Cloudflare build-routing guard `46245106610` passed. Cross-version U2.3 `46245106627`, U2.5 `46245106578`, U2.6 `46245106638`, U2.7 `46245106590` and U2.9 `46245106592` all passed. Full Quiz database foundation / Local Supabase Auth+RPC run `46245106589` passed: PostgreSQL foundation, authenticated Quiz browser suite 26/26, signed-out Flashcards/Preferences 7/7, Lessons allowance/Daily Learning 2/2, Chinese dictionary/pinyin/category/course switching 6/6, and local Supabase security advisor (`--fail-on error`). The corrected Malay dictionary/Dashboard/lesson-start test passed and confirmed the Learning Guide modal is dismissed before lesson interaction. All disposable local Supabase services stopped successfully.

Cloudflare Pages deployed latest head `508c30f` successfully to `https://ccc1adc5.swiftdictionary.pages.dev`; branch preview `https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev`. Staging inventory remains 441 approved typed Quiz questions with 441 private keys, zero invalid blank counts and zero missing Chinese pinyin. Server normalizer tests accept full Chinese expressions and English/Malay full sentences, and reject partial `二` for the corrected Chinese questions. The staging security advisor no longer flags answer-revealing QA RPCs; those functions are revoked from anon/authenticated. No production resources were changed.

**Phase 6 automated validation/regression is complete.** Remaining release gates are owner browser/device/Chinese IME/accessibility acceptance and Malaysia PDPA/security pre-publication review. PR #22 remains review-only and unmerged; do not merge, update main, or migrate production without explicit owner approval.
