# SwiftDictionary U3.1 — 16+ age gate and production account-deletion rollout

**Date:** 29 November 2026  
**Feature branch:** `feature/update-3.1-phase-5-content`  
**Feature head:** `3c294c16d36e4af14f945d2ca3392fb49b3da54e`  
**PR:** [#22](https://github.com/WhiteWingCat/swiftdictionary/pull/22), open and unmerged  
**Documentation branch:** `docs/master-development-record`

## Owner approvals
The owner approved:
- Chinese IME and accessibility acceptance work.
- PostgREST private-schema exposure verification.
- Production account-deletion Edge Function deployment.
- Integration of a 16+ first-sign-in prompt.

## Production account deletion deployment
- Deployed the reviewed `main` implementation of `supabase/functions/delete-account` to production project `pzymiesazmpyvnfvsbsc` as Edge Function version 1.
- `verify_jwt=true`; deployed source SHA-256 matches the reviewed source hash `c355d6b02a492a2e75bd183c131919cda0fbc18a7da3c94aae1d6ee2a76ab9ba`.
- Function verifies the user from the bearer token, requires recent interactive authentication and explicit confirmation, revokes refreshable sessions, deletes the Auth user and verifies that the user no longer exists.
- Production Auth-user foreign-key inspection confirms cascade deletion for application-owned public/private records (profiles, preferences, saved words, learning records, collections, quiz/flashcard sessions and related data). Auth SCIM user records use SET NULL.
- No real account was deleted for testing. A safe disposable production test account and an endpoint invocation path are still needed for end-to-end lifecycle verification. The deployment is active; do not claim lifecycle acceptance is complete.

## 16+ first-sign-in prompt
- Added `age-gate.js` and integrated it into `refreshAccount` before profile/preferences/learning data hydration.
- The accessible blocking dialog asks users to confirm they are 16 or older. Users who select under 16 are signed out. No date of birth or identity documents are collected.
- Confirmation is account-scoped, versioned and stored in `public.user_age_verifications`; migration `20261129102028_swiftdictionary_update_3_1_age_16_plus_attestation.sql`.
- Migration is applied to staging only. RLS is enabled; anon cannot read the table or execute the confirmation RPC; authenticated can read only their own row and execute the restricted `confirm_my_age_eligibility()` RPC.
- Staging Security Advisor reports one intentional SECURITY DEFINER warning for the self-attestation RPC. It accepts no identity argument, derives the owner only from `auth.uid()`, and is executable only by authenticated users. The previously owner-deferred leaked-password-protection WARN remains.
- README and What's New 3.1.0 were updated; added `tests/update-3-1-age-gate.test.mjs`.

## Latest automated checks
- U3.1 workflow `46252114711`: Lesson typing 13/13, Quiz typing 19/19 and 162/162 static/content/security/accessibility tests — passed on feature head `5b7d322447ea28d2ef78b4524b44a16ef70b3e82`.
- Cloudflare routing guard `46251585313` and U2.9 QA `46251585342` — passed.
- U2.3/U2.5/U2.6/U2.7 and broad Quiz DB workflows were still running at the latest check.
- PR #22 remains open and unmerged at feature head `3c294c16d36e4af14f945d2ca3392fb49b3da54e`. Its description records the age gate and production function deployment.

## PostgREST exposure check and boundaries
- The connected Supabase SQL session returns NULL for `current_setting('pgrst.db_schemas', true)`, including when switched to the `authenticator` role; no role-level PostgREST schema setting was found. Supabase connector tools do not expose the project's API exposed-schema configuration, and direct HTTP probing was unavailable in this runtime.
- Direct anon/authenticated table grants on private-schema tables are absent. `anon` has no private schema USAGE; authenticated retains private schema USAGE because existing public SECURITY INVOKER RPC wrappers call private implementation functions. Revoking that USAGE without redesigning wrappers would break existing app flows.
- Therefore PostgREST exposure has not been conclusively verified. Owner Dashboard confirmation that `private` is excluded from Data API exposed schemas remains a release gate.

## Remaining gates
1. Finish remaining cross-version CI.
2. Complete real browser/device Chinese IME candidate confirmation and keyboard/screen-reader/mobile acceptance; automated static accessibility tests are not a substitute.
3. Owner confirms PostgREST exposed schemas exclude `private`.
4. Run safe disposable production account-deletion endpoint/cascade test without deleting any real user's account.
5. Apply and verify the production age-gate migration before the dependent main merge, after final staging acceptance.
6. Malaysian counsel and owner review of Act 709, Regulation 3(3), DPO/controller obligations, Section 129 cross-border transfers, Terms, Privacy Notice and DPIA.
7. Owner approval of controller/contact identity, mailbox verification, retention, privacy request handling and incident playbook.
8. Remove staging QA exemption after owner QA; obtain explicit merge/release timing approval.

## Production boundary
Production `delete-account` Edge Function v1 is active with JWT verification. The age-gate schema is present in both staging and production; production does not yet enforce the prompt because the app code remains on the unmerged feature branch. No production age migration, main update or Cloudflare production app deployment occurred.

**PR #22 remains review-only and unmerged.**


### Follow-up — account hydration isolation and latest regression (29 November 2026)
- Main `refreshAccount` now clears account context before each eligibility check, waits for the shared age-gate promise, rechecks the current Supabase session identity, and only then assigns `currentUser`. If the age-gate script fails to load, the app fails closed.
- `age-gate.js` deduplicates concurrent checks by user ID so multiple account-aware modules cannot open competing dialogs or hydrate independently.
- Cache-busting was updated for the age gate and What's New assets.
- Latest U3.1 workflow `46252114711` passed Lesson 13/13, Quiz 19/19 and 162/162 static/content/security/accessibility tests.
- The new-head cross-version U2.3/U2.5/U2.6/U2.7/U2.9, Quiz DB and Cloudflare routing guard runs remain queued/pending at this checkpoint.


### Follow-up — Chromium age-gate interaction coverage (29 November 2026)
- Added `tests/browser/u3-1-age-gate.spec.js`, included by the existing Playwright browser suite.
- Browser cases cover the accessible blocking dialog, focus trap and restoration, keyboard Escape containment, 16+ confirmation RPC, under-16 local sign-out without writing a confirmation, and deduplication of concurrent age checks.
- Latest feature head is `e9104dacc60d7be000015a83b8213d5b31747993`. Its new-head CI is queued/pending; do not report the browser tests as passed until the workflow completes.


### Follow-up — staging Quiz QA helper syntax fix (29 November 2026)
- Older Chromium regression logs pinpointed `Uncaught SyntaxError: Invalid or unexpected token` at `typing-qa-mode.js:129`. The source contained literal backslash-n tokens both in a JavaScript statement and in a CSS template literal.
- Replaced the literal tokens with actual line breaks. The source now has zero literal escaped-newline sequences.
- Added explicit CI syntax checks for `age-gate.js`, `typing-qa-mode.js` and `release-notes.js`; the U3.1 static suite now VM-parses the age gate, QA helper and inline application scripts.
- The old-head U2.7 browser run failed due the QA helper syntax defect; the old-head U2.3 browser run was cancelled after repeated authenticated Quiz initialization failures. New-head browser and cross-version workflows are queued/pending on `0ae8bc9cee1cf6644b3e5e7403d8152ec3dcb77e`; do not claim the fix is verified until they pass.


### Follow-up — latest U3.1 syntax and content regression passed (29 November 2026)
On feature head `0ae8bc9cee1cf6644b3e5e7403d8152ec3dcb77e`, workflow `46252941193` passed:
- Lesson typing: 13/13.
- Quiz typing: 19/19.
- Static/content/security/accessibility: 164/164.
- Explicit `node --check` for age-gate, staging QA helper and What's New modules.
- VM syntax parsing of inline application scripts.
Cross-version U2.3/U2.7 browser jobs, other compatibility checks and Cloudflare routing guard remain queued/pending.


### Follow-up — release-blocker alternative checks and dedicated age-gate browser CI (29 November 2026)
- Latest feature head before this follow-up was `0ae8bc9cee1cf6644b3e5e7403d8152ec3dcb77e`. U3.1 regression passed 13/13 Lesson, 19/19 Quiz and 164/164 static/content/security/accessibility checks; Cloudflare routing guard, U2.6 ACL drift and U2.9 dictionary QA passed.
- U2.3/U2.5/U2.7 browser and local Auth/Quiz database workflows were still running at the time of inspection. PostgreSQL sub-jobs passed for U2.3 and U2.7; Flashcards static tests passed. Do not mark their parent workflows complete until browser/local Auth jobs finish.
- Added a dedicated `age-gate-browser` GitHub Actions job to `.github/workflows/u3-phase1-validation.yml`. It installs Playwright/Chromium and runs `tests/browser/u3-1-age-gate.spec.js` (dialog accessibility/focus, confirmation, under-16 sign-out, concurrent request deduplication). The workflow now also triggers on changes to `age-gate.js` and this browser spec. New commit: `36930eea034089609d00aa104afb9023bd8abd00`; its workflow run had not appeared in the Actions listing at the moment this record was written.
- Supabase alternate verification: queried PostgreSQL runtime settings and effective schema privileges. `pgrst.db_schemas` and `pgrst.db_extra_search_path` are not visible as database GUCs through this connection; `anon` has no `USAGE` on `private`; `authenticated` does have `USAGE` (required by current security-invoker public wrappers calling private implementations). This does not prove whether `private` is included in PostgREST's exposed-schema list. The project configuration API is not available through the connected Supabase tools, so do not repeat the dashboard-navigation attempt or change schema grants as a guess. Leave the configuration as unverified and do not revoke authenticated schema USAGE without redesigning the wrappers.
- Production deletion lifecycle test remains blocked because the available Supabase connector exposes no Auth Admin user-creation/login or authenticated HTTP invocation capability; creating a fake `auth.users` row in SQL would not be a valid end-to-end test and could be unsafe. No production test account was created and no account was deleted. Do not repeat an invocation attempt without a legitimate disposable user's fresh access token.
- The active production delete-account function is version 1 with JWT verification enabled. Static source inspection confirms it requires POST, explicit `confirm: true`, a bearer token with recent non-refresh authentication, verifies that token with Supabase Auth, derives the target user exclusively from the token, revokes sessions, deletes that Auth user, and verifies absence before returning success. This is code review, not an end-to-end deletion test.
- Production main and Pages deployment remain unchanged. The 16+ UI remains inactive in production until the feature branch is released.


### Follow-up — owner acceptance and latest-head CI (29 November 2026)
- Owner explicitly accepted the Chinese IME behavior and accessibility review for release. This closes the manual IME/accessibility acceptance gate; the automated tests remain regression evidence, not a substitute for the owner's acceptance.
- On feature head `f6038e6a11c9c876c5fa6f5a8e331c98295ebd8f`, U3.1 CI passed again: 164/164 static/content/security/accessibility tests and dedicated Chromium age-gate tests 3/3. On later head `149d0195d128bb74033d035307865b6c17467c24`, U3.1 static suite and age-gate browser suite both completed successfully again.
- The Chromium age-gate test cases all passed: accessible blocking dialog with focus trap/restoration, under-16 sign-out without RPC confirmation, and shared pending check across modules.
- Cloudflare build-routing guard and U2.6 ACL regression passed on the current feature line; U2.9 English dictionary QA passed. U2.3 and U2.7 compatibility suites remain in progress, with PostgreSQL subtests in progress/success depending on latest attempt. U2.5 Flashcards checks and Quiz DB foundation remain pending in GitHub Actions.
- A prior Quiz DB/Auth workflow failure was diagnosed: its local Supabase bootstrap did not apply the U3.1 age-verification migration before authenticated browser tests. The workflow now applies all timestamp-ordered `20261129*_swiftdictionary_update_3_1_*.sql` migrations and is enabled on U3.1 feature branches. Its rerun remains pending; do not claim that local Auth/Quiz integration has passed until the new run executes.
- Supabase PostgREST exposed-schema setting remains unverified through the available API/SQL connector. The direct SQL alternative confirmed `anon` lacks `USAGE` on `private`, while `authenticated` retains it for security-invoker wrappers. No grant was changed. Stop trying the unavailable Dashboard setting; keep this as a documented configuration uncertainty unless an accessible configuration endpoint becomes available.
- Production delete-account function source and deployment were inspected; version 1 is active with JWT verification. Its code validates POST/explicit confirmation/recent auth, verifies the token with Auth, derives the UID from the token, revokes refresh sessions, deletes the Auth user, and checks absence before success. A full live deletion test remains unperformed because no disposable production user's fresh access token or safe invocation route is available through connected tools. No real account was touched.
- Production main and Pages deployment remain unchanged. The 16+ UI is not active in production until merge/deploy.


### Latest cross-version run status (29 November 2026, 11:05 UTC)
- Latest feature head remains `149d0195d128bb74033d035307865b6c17467c24`.
- Latest U3.1 run `46255324328` completed successfully: static/content/security suite and dedicated Chromium age-gate browser suite both passed.
- Latest Cloudflare build-routing guard `46255324346`, U2.6 ACL regression `46255324337`, and U2.9 dictionary QA `46255324434` passed.
- Latest U2.3 run `46255324304`: Supabase CLI local Auth compatibility and PostgreSQL 17 migration/allowance jobs passed; Chromium smoke tests remain in progress.
- Latest U2.7 run `46255324297`: PostgreSQL 17 lesson-start allowance passed; Chinese dictionary/Lessons Chromium browser suite remains in progress.
- Latest U2.5 Flashcards run `46255324303` and Quiz DB foundation run `46255324335` remain pending with no jobs started at the time of this check. The Quiz DB workflow includes the new U3.1 migrations step and feature-branch trigger; its run has not yet begun, so the original missing-age-migration failure is corrected in workflow source but the corrected end-to-end integration is not yet verified.


### Follow-up — documented PostgREST configuration API alternative (29 November 2026)
- Checked current Supabase documentation for an alternative to Dashboard navigation. Supabase documents a Management API read endpoint, `GET /v1/projects/{ref}/postgrest`, which returns the effective `db_schema` (exposed schemas) setting and requires `data_api_config_read` permission. The connected Supabase tool set does not include this endpoint/action or expose a Management API token with that permission. The existing `get_project` action returns project metadata only. No authorized route is available in this session to call the endpoint.
- Do not attempt further Dashboard navigation, direct unauthenticated API calls, or SQL grant changes. Mark private-schema exposure as unverified and skip until an authorized configuration-read capability is available. No schema/grant change was made.
- The current feature head is `149d0195d128bb74033d035307865b6c17467c24`. Latest U3.1 suite and age-gate browser tests passed. U2.3 local Auth and PostgreSQL subtests passed, with its Chromium smoke still in progress; U2.7 PostgreSQL subtest passed, with its Chinese Lessons browser suite in progress; U2.5 static checks passed with Chromium browser test in progress. Quiz DB foundation remains pending with no job started.


## Release-readiness follow-up — Live Quiz typing migration and release approval (29 November 2026)

### Owner authorization
- Owner explicitly approved finishing the remaining U3.1 work and pushing it to `main`, requiring README, What's New and Live Supabase migration.
- This is release authorization, not legal advice or a certification that all Malaysian/global privacy obligations have been satisfied.

### Live Supabase Quiz typing migration
- Applied all 23 remaining U3.1 Quiz typing migrations to production project `pzymiesazmpyvnfvsbsc`; the 16+ age-attestation migration was already present.
- Verified 24 U3.1 migration entries in the Live migration ledger.
- Because Supabase's migration action assigns a remote version ID at apply time, source migration filenames were renamed to match the exact Live version IDs. This keeps future migration pushes from attempting to replay already-applied SQL.
- Verified 441 approved typed Quiz questions and 441 private canonical answer keys. The bank covers English, Simplified Chinese and Malaysian Standard Malay across Beginner, Intermediate and Advanced, with the supported translation pairs.
- The age-confirmation table contains zero rows; no production user was used to test Quiz or age-gate writes.
- Typed answer keys remain in private tables with RLS enabled and no direct policies. No `private` schema grants were changed.

### Staging QA cleanup
- Removed the temporary owner-approved U3.1 staging-only unlimited Lesson/Quiz allowance exemption after owner preview QA.
- Follow-up SQL count returned zero remaining U3.1 QA exemption rows.
- Staging QA answer helper RPCs remain non-executable by `authenticated`.

### CI root-cause correction
- The corrected Quiz database workflow first exposed a migration revocation script that assumed staging-only QA RPCs existed in production/local bootstrap. The migration was made environment-safe by revoking only when each helper exists.
- The next integration attempt exposed a legacy test assumption that every Quiz question contains an options array. New typed questions intentionally have `options = null`; the existing authenticated Quiz test was corrected to guard JSON array access and avoid treating a typed item as a four-option item.
- Latest feature head at this checkpoint: `98785ac3777240ac63126df603332dc751558b2d`. The latest U3.1, Quiz DB/Auth, cross-version browser and routing runs were queued/pending; final CI status must be appended after completion.

### README and What's New
- Updated `README.md` on the feature branch to describe the owner-approved 3.1.0 release and record production migration status plus remaining operational caveats.
- Updated `data/release-notes.json` so the in-app What's New content no longer describes the release as a staging candidate.

### Remaining operational caveats
- PostgREST's configured exposed-schema list is still unverified because the connected tools do not provide the authorized Management API configuration read. No grant changes were made.
- Production `delete-account` Edge Function v1 is deployed and source-reviewed, but the full deletion lifecycle remains untested because no disposable production user and safe invocation token are available. No real account has been deleted.
- Malaysian PDPA/privacy, controller/contact, retention and incident-response governance remains an owner/legal follow-up. The 16+ gate is a self-attestation, not independent age verification or legal certification.
- No main merge or Cloudflare Pages production app deployment has occurred at this checkpoint.

## Latest U3.1 release verification checkpoint — 29 November 2026, 11:58 UTC

- Owner approved completing the remaining U3.1 work and merging to main.
- Feature branch head is `1514f17a01dd4936c5e7a339b4d5a3bf78a36a09`; PR #22 is open/unmerged; main remains `a303ed30cce32f271e10369783caa45103e579ae`.
- U3.1 content/security/integration checks passed 164/164; Chromium 16+ age-gate tests passed 3/3. Cloudflare build-routing guard, U2.6 ACL and U2.9 English dictionary QA passed. Quiz DB foundation PostgreSQL job passed; local Supabase Auth/RPC integration remains queued. U2.5 Flashcards static/functional checks passed and its Chromium job is in progress; U2.3 and U2.7 cross-version checks remain queued.
- Live Supabase recheck: 441 approved typed Quiz rows, 441 matching private answer keys, 441 language-matched keys, zero age confirmations; both private key tables have RLS enabled, no direct policies, and no SELECT grants for anon/authenticated. All 24 U3.1 migration ledger entries are present.
- `delete-account` Edge Function v1 is ACTIVE with JWT verification. Full deletion lifecycle was not exercised because no disposable production user and safe invocation credential are available; no real account has been deleted.
- The earlier Quiz DB integration migration error was traced to a staging-only QA helper revoke assumption and corrected to be environment-safe. A second test assumption that every Quiz question had four options was corrected for typed rows (`options = null`). Latest-head rerun is the source of truth.
- README and in-app What's New 3.1.0 are updated on the feature branch. README status will be refreshed on main after merge.
- Remaining caveats: PostgREST's configured exposed-schema list is not readable through the authorized connected tools; no grant changes were made. Malaysian PDPA/privacy governance remains owner/legal follow-up. No production Pages app deployment has yet occurred.

### Follow-up — 16+ attestation fixtures in legacy browser suites (29 November 2026, 12:11 UTC)
- Identified a compatibility gap introduced by the new age gate: older signed-in Playwright mocks created authenticated users without a matching `user_age_verifications` row, so the new gate correctly blocked account hydration in unrelated legacy Lessons/Daily Learning flows. The U2.4 local Quiz runtime helper likewise created disposable Auth users without the synthetic 16+ attestation.
- Added an already-attested row for synthetic test users in both U2.3 browser mock paths and in the U2.4 local Quiz runtime account seed. This does not weaken the production age gate; dedicated U3.1 tests continue to verify first-sign-in and under-16 behaviour.
- New feature head: `eef74131ffb45660d7df9aeeb99bd44faaea1882`. PR #22 body now distinguishes previous-head passes from latest-head CI, which has been queued/running. No production schema or user data changed.


### Latest-head cross-version browser verification (29 November 2026, 12:15 UTC)
- Current feature head remains `eef74131ffb45660d7df9aeeb99bd44faaea1882`.
- Latest-head U3.1 content/security/integration suite passed 164/164; dedicated 16+ age-gate suite passed 3/3. Cloudflare build-routing guard, U2.6 ACL regression, and U2.9 English dictionary QA passed. Quiz DB PostgreSQL foundation passed; local Auth/RPC Chromium runtime job is in progress.
- Latest U2.7 browser run passed 34 Lessons/Daily Learning tests, 6 Chinese dictionary filter tests, and the Chinese Lessons/pinyin regression (1 test). Its PostgreSQL lesson-start allowance regression also passed.
- U2.5 Flashcards static/functional checks passed; its Chromium mock-user browser suite is still running. U2.3 allowance/dashboard browser, Auth and PostgreSQL jobs remain queued.
- Synthetic user fixtures were corrected to include the 16+ attestation, not to bypass the production gate. No production data was changed. PR #22 remains open/unmerged; main SHA remains unchanged.


### Follow-up — Quiz test fixture uses the protected age-confirmation RPC (29 November 2026, 12:17 UTC)
- The U2.4 local Quiz Auth/RPC browser integration failed because the first fixture correction attempted to insert into `public.user_age_verifications` through the REST table endpoint. The migration intentionally grants no direct INSERT permission, so the service-role REST seed was denied (`42501 permission denied`). No production permissions were changed.
- Changed the fixture to sign in each synthetic local user and call the actual authenticated `confirm_my_age_eligibility()` RPC. This mirrors the real account flow and preserves the table's direct-insert restriction. The U2.3 mocked browser users retain pre-attested fixture rows, which allowed the latest U2.7 suite to pass 34 Lessons/Daily Learning tests, 6 Chinese filter tests and 1 Chinese Lessons/pinyin test.
- New current feature head: `bfa94637f535fc6b415775d80ec0ef4d44d71f53`. PR #22 remains open/unmerged; all latest-head workflows have been queued and will be the source of truth. No production user data or schema was changed.

## 2026-11-29 — Release continuation and latest-head test repair

Owner authorized completion and merge of U3.1 to `main`, with README, What's New and Live Supabase migration requirements.

- Production migration ledger was rechecked and contains all 24 U3.1 migrations: the 16+ attestation migration and 23 Quiz typing migrations. No duplicate migration replay was attempted.
- Live SQL returned 441 approved `fill_blank` Quiz questions, 441 canonical private answer keys, zero session answer snapshots, and zero age-confirmation rows. Both private answer-key tables have RLS enabled, no direct policies and no direct SELECT grants for `anon` or `authenticated`.
- Supabase Security Advisor findings were reviewed: private RLS/no-policy notices are intentional for internal-only tables; the authenticated `confirm_my_age_eligibility()` SECURITY DEFINER RPC is intentional and uses a fixed search path; leaked-password protection remains owner-deferred. No private grants were broadened.
- Latest U3.1 content/security/accessibility and Chromium age-gate checks passed. The Chinese Lessons regression passed on the latest head. A subsequent local Auth/RPC browser regression found that opt-in mock mode represented synthetic signed-in accounts without an age-attestation row, causing the new gate to correctly block the test navigation.
- Corrected `mock-testing.js` to seed a policy-version-matched age attestation for synthetic mock accounts and expose that table to read-only mock queries. This is isolated test-fixture behavior only; production age-gate logic and policies were not weakened.
- New feature head: `25ce708c9a42d12c53c69caf1c900d9b5b2e335f`. Latest-head workflows were triggered. U3.1 passed; U2.3, U2.7 browser, U2.9, Quiz Auth/RPC, U2.6 and Flashcards were still running or queued at the time of this archive update.
- README and in-app What's New are updated on the feature branch. Refresh README's current-release status with the final merge SHA after merge. No main merge or Pages production deployment has occurred at this checkpoint.
- Unverified caveats remain: authorized PostgREST exposed-schema configuration read is unavailable through connected tools; the production account-deletion lifecycle has not been exercised with a disposable production account; Malaysian PDPA/privacy governance still requires owner/legal review. No real user account was deleted and no age confirmation was recorded.

## 2026-11-29 — Update 3.1.0 final merge and documentation close-out

Owner authorized completing U3.1 and pushing to `main` with README, What's New and Live Supabase migration requirements.

- PR #22 was squash-merged successfully as `aa93b15bbb0f39189504b3dd7cc21c0aeef7f063` from feature head `25ce708c9a42d12c53c69caf1c900d9b5b2e335f`.
- Latest-head verification passed U3.1 content/security/accessibility and Chromium age-gate (3/3), Cloudflare build-routing, U2.3 browser/Auth/PostgreSQL, U2.6 ACL, U2.7 Chinese dictionary/Lessons/Daily Learning, U2.9 English dictionary, Quiz PostgreSQL foundation and local Supabase Auth/RPC integration. The local Auth/RPC job also passed signed-out Flashcards/Preferences, Lessons allowance and Chinese dictionary/course-switching browser regressions, plus local security advisors.
- The standalone U2.5 Flashcards workflow remained queued behind an older running attempt. The relevant current-head signed-out Flashcards/Preferences regression subset passed within the Quiz foundation workflow; the duplicate queued workflow was not treated as a blocker.
- Production Supabase ledger contains all 24 U3.1 migrations. Live verification confirmed 441 approved typed Quiz questions, 441 private canonical answer keys, zero session answer snapshots and zero age confirmations. Both private answer-key tables remain RLS-enabled with no direct policies and no direct SELECT grants to `anon` or `authenticated`. No migrations were replayed after merge.
- README's main-branch release heading/status and migration history were refreshed in follow-up commit `7c3543fcc6f465848c930a269dbb630848f6d35d`. In-app What's New (`data/release-notes.json`) is at 3.1.0 and was included in the merge.
- Cloudflare Pages production deployment is expected from the main-branch update, but its completion has not been independently confirmed in the connected tools.
- Unresolved caveats remain explicit: authorized PostgREST exposed-schema config read unavailable; no disposable production account/token was available for full delete-account lifecycle test; Malaysian PDPA/privacy governance remains owner/legal review. No real account was deleted, no age confirmation was recorded and no private grants were broadened.
