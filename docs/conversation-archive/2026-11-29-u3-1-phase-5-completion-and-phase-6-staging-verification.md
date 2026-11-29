# 2026-11-29 — U3.1 Phase 5 content completion and Phase 6 staging verification

## User request

Continue Phase 5 implementation until a staging preview is available. Keep the work isolated from production and preserve the established SwiftDictionary development rules.

## Phase 5 content delivered

Feature branch: `feature/update-3.1-phase-5-content`.

The Quiz typed question bank now contains 420 approved records and 420 private answer keys. Seven session/translation pairs have 20 questions at each of Beginner, Intermediate and Advanced:
- English → Simplified Chinese
- English → Malay
- English → English support snapshot (the backend language snapshot used when English learners choose Malay display support)
- Simplified Chinese → English
- Simplified Chinese → Malay
- Malaysian Standard Malay → English
- Malaysian Standard Malay → Simplified Chinese

The content was prepared as original SwiftDictionary material, with one blank in both prompt fields. Every question maps to an active permanent lesson catalogue record and topic. The source validators check unique IDs, pair/difficulty thresholds, answer-key matching, blank markers and client-side answer leakage.

The English support-snapshot pool was necessary because the website's Malay display option is an overlay: English Quiz sessions use an English backend snapshot while the browser renders Malay support text. The support pack now has 180 typed-question overlays across English/Chinese learning content (60 English default IDs, 60 English support-snapshot IDs, 60 Chinese IDs). The asset cache version was updated to `3.1.0-p1`. No canonical typed answer or accepted alternative is shipped to the browser.

## Phase 6 staging database work

Only the approved staging project `ivatvkfrtifgfheeaelj` (SwiftDictionary Indie Staging) was modified. Six migrations were applied:
1. `swiftdictionary_update_3_1_quiz_typing_runtime`
2. `swiftdictionary_update_3_1_quiz_typing_intermediate_content`
3. `swiftdictionary_update_3_1_quiz_typing_advanced_content`
4. `swiftdictionary_update_3_1_quiz_typing_alternate_translation_content`
5. `swiftdictionary_update_3_1_quiz_typing_catalog_schema_fix`
6. `swiftdictionary_update_3_1_quiz_typing_english_support_snapshot`

Two integration defects were found and corrected before final application:
- The original Beginner seed SQL had malformed closing parentheses/statement terminators. The migration source was corrected and then applied successfully.
- The typed selection helper referenced `public.learning_content_catalog`; the actual catalogue is `private.learning_content_catalog`. A follow-up migration corrected the helper, and the original migration source was aligned as well.

The authenticated staging integration test is saved at `supabase/tests/quiz_typing_authenticated_rpcs.sql`. It uses synthetic accounts and sessions and ends with rollback. It passed for:
- Chinese learning / English translation
- Malay learning / English translation
- Malay learning / Simplified Chinese translation
- English learning with Malay display support (English/English backend snapshot)

It verified three-argument session start, typed question selection, no answer-key/correctness data in active session/save payloads, typed answer persistence as correctness only, mixed question submission, and answer visibility only in completed review. No test accounts or sessions were retained.

Staging counts: 420 approved typed bank rows, 420 private answer-key rows. Direct anon and authenticated reads of both private key tables are denied. Public Quiz start/save/submit RPCs are executable by authenticated users, not anon. The security advisor showed no new U3.1 finding; only pre-existing private-schema RLS informational notices and the previously deferred leaked-password-protection warning remain.

Unicode normalization spot checks passed for NFC/decomposed accents, sharp-s, and Greek final sigma equivalence.

## Automated verification

GitHub Actions run `46231264197` passed on code head `07036275c8590535c61bcf46b9c2437f1f13541a`: syntax checks, Lesson typing, secure Quiz typing, Malay content validation, full architecture/content regression and Cloudflare build-routing checks.

The later feature commit `b0871d3ebb782c9654f4c26d3221b089b7fa485c` only expanded the rollback-based staging SQL test to include Malay → Chinese. That expanded test was executed successfully against staging after the CI-tested code head.

## Remaining work / handoff

- Phase 5 content preparation: complete.
- Phase 6 staging migration and authenticated RPC verification: complete.
- Real-browser/device/IME/accessibility review: pending preview.
- Staging preview: not yet created at the time of this archive.
- Next step: create a non-merge pull request from the feature branch to `main` solely to trigger the configured Cloudflare Pages preview. Confirm successful Pages deployment and staging database routing before sharing the exact preview URL.
- Do not merge the PR, modify `main`, update production Supabase or publish Update 3.1 without separate owner acceptance. README and What's New remain unchanged until a main-branch update is explicitly approved.
- Malaysia PDPA/security review remains a pre-publication gate.

No production database, GitHub main branch or production deployment was modified.


## Staging preview created

PR [#22](https://github.com/WhiteWingCat/swiftdictionary/pull/22) is open as review-only and remains unmerged. The active Cloudflare Pages project `swiftdictionary` reported a successful deployment for commit `1ccdd87e149c24040fbd391904f79b755178ac2f`.

- Branch preview: https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev
- Deployment URL: https://f820fd6e.swiftdictionary.pages.dev
- Active Pages project: `swiftdictionary`; non-main preview build routes to isolated staging Supabase.
- An obsolete `swiftdictionary-testing` Workers webhook reported a failed build, but the active Pages deployment succeeded. Do not use the obsolete Workers project.
- Owner browser/device/IME/accessibility review is now the next gate. Do not merge PR #22 or modify production before owner acceptance and Malaysia PDPA/security review.


## Staging-only QA mode follow-up

Owner approved adding a staging-only U3.1 typing QA panel and unlimited staging Lesson/Quiz test allowance. The feature branch now contains `typing-qa-mode.js` and the index wiring. The panel is restricted to the exact U3.1 Pages preview hostname and staging Supabase project; it is shown only to an account in the private staging allowlist. It loads real approved Quiz typing prompts for the seven available language pairs and three difficulties, checks answers server-side, and writes no Quiz session, reservation, learning history, or progress.

The script `supabase/staging-only/20261129_u31_typing_qa.sql` is intentionally outside the standard production migration folder and was applied only to staging as `u31_staging_typing_qa_and_quiz_allowance`. It extends the existing account-specific exemption to make Quiz allowance unlimited for the allowlisted staging account. QA RPC privileges were verified: anon denied, authenticated allowed subject to the private allowlist check. The staging allowlist is still empty, so the owner's allowance and QA panel are not yet active.

The new authenticated RPC integration test was attempted but the SQL execution safety layer blocked synthetic auth-user/allowlist setup. Runtime verification remains pending. U3.1 Quiz typing CI `46233294566` and Cloudflare routing guard `46233294564` passed. Cloudflare Pages confirmed successful deployment for `26c4f4f54e736f18c25d7c87836186780b7525f0` at https://feature-update-3-1-phase-5-c.swiftdictionary.pages.dev. The obsolete Workers webhook failures are not the active Pages deployment.

Next step: obtain the exact staging sign-in email from the owner, map it to the staging auth UUID, add only that UUID to the private allowlist, and run a real authenticated check confirming unlimited Lesson/Quiz allowance and no-write QA behaviour. PR #22 remains review-only and unmerged; production and main remain unchanged.


Owner staging account activation (2026-11-29): the owner supplied `wingcatwhite@gmail.com`; the matching auth UUID was found in the staging project only and added to `private.learning_limit_exemptions` with the U3.1 staging QA reason. An authenticated-context SQL check using that UUID confirmed `private.quiz_request_context()` returns `personal_test_access=true`, `daily_limit=2147483647`, `remaining_count=2147483647`, and `plan_enabled=true` for the owner staging account. `public.is_personal_learning_test_access()` also returned true under authenticated role. The exemption applies to Lesson and Quiz limit logic through the existing helper. This is not a production entitlement and must be removed from the staging allowlist when U3.1 staging QA is complete. The owner should refresh/sign in again on the preview; full browser-side panel interaction has not yet been personally confirmed.
