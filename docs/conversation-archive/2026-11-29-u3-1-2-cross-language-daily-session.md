# Update 3.1.2 — Cross-language Daily Learning session hotfix

**Date:** 2026-11-29  
**Feature branch:** `fix/update-3.1.2-cross-language-daily-session`  
**Pull request:** [#24](https://github.com/WhiteWingCat/swiftdictionary/pull/24)  
**Latest recorded head:** `c29ba73f2704134b452b181711db5e82f773ada9`

## Owner retest

After Update 3.1.1, the owner retested Chinese Daily Application and received:

`This Daily Application is temporarily unavailable. Please refresh Daily Learning and try again.`

## Investigation and confirmed root cause

Reviewed the live-main source, Chinese Daily Learning content, content-package adapter/bootstrap, prior U3.1.1 archive and U2.3 session migration.

Chinese source content itself is present: seven approved Daily Application records, each with two questions. The failure was not caused by an empty Chinese content catalogue.

The confirmed root cause is in the original `start_daily_activity_session` database RPC. It searches for an unfinished session using only `user_id` and `activity_type`, and returns it before loading the user's current `learning_language`. It does not filter by `language_code`. The partial unique index also permits only one open session per user/activity category.

Consequently, if an unfinished English Daily Application session exists and the learner switches to Chinese, starting Chinese Daily Application can return the English session. The frontend then correctly rejects the mismatched content and displays the temporary-unavailable message.

## Implementation on the hotfix branch

1. Call the existing start RPC with the selected course's content.
2. If it returns an `in_progress` session whose `language_code` differs from the currently selected course, abandon that session through the existing trusted `abandon_daily_activity_session` RPC.
3. Retry the start RPC with the same selected-course content.
4. Verify that the returned session language matches the active course before content resolution.
5. Add regression coverage for language mismatch detection, abandonment-before-retry ordering and final language validation.
6. Bump the Daily Learning cache version to `3.1.2-r1`.
7. Update README and in-app What's New to 3.1.2; extend the U3.1 workflow branch trigger.

This is safe because answers are not persisted until the activity is completed. Abandoning an unfinished session is free and does not create a completion event.

## Database and privacy

No Supabase schema migration or direct production database mutation is required. The correction uses the existing trusted start and abandon RPCs. No allowance, account or personal-data changes are introduced.

## CI and release status at archive time

PR #24 is open against `main`. At latest head `c29ba73f2704134b452b181711db5e82f773ada9`, the U3.1 integration passed 169/169, age-gate tests passed, PostgreSQL allowance and U2.7 regression passed, Cloudflare build-routing passed, and Cloudflare Pages passed. Chinese dictionary browser, browser smoke, Supabase local Auth, ACL and Flashcards checks were still running at this checkpoint. No merge or production deployment is claimed yet. The earlier CI failure was a stale test expecting What's New 3.1.1; its expected version was updated to 3.1.2, after which the U3.1 suite passed.

## Next actions

1. Inspect all latest-head CI checks and fix failures without repeating ineffective approaches.
2. Confirm the Cloudflare Pages preview succeeds.
3. Merge PR #24 after verification.
4. Confirm the production Pages deployment and update README on main.
5. Record final evidence in the MDR and this archive.


## Latest-head verification update — 2026-11-29

PR #24 is still open and mergeable at `c29ba73f2704134b452b181711db5e82f773ada9`. All application-relevant checks passed, including the U3.1 regression, Daily Learning fix tests, browser smoke/age-gate/Chinese dictionary/Flashcards tests, Supabase Auth/RPC, PostgreSQL migration/ACL/allowance checks and Cloudflare build routing. The active Cloudflare Pages preview passed. The only failing check is the retired `swiftdictionary-testing` Workers Builds integration, which is separate from the successful Pages deployment. No database migration is required. No merge or production deployment has occurred.

The separate production hygiene PR #25 is open and mergeable at `e6708d42fe0738258887760f2e422b92843bb36d`. All application-relevant checks passed, including the new production artifact pruning and architecture tests; Cloudflare Pages preview passed. Only the same retired Workers Builds integration failed. No production deployment or database change has occurred.

Both PRs await explicit owner approval before merge. If approved, merge PR #24 first, then verify PR #25 against the updated main before merging the cleanup.


## Final latest-head verification — 2026-11-29

Rechecked PR #24 head `c29ba73f2704134b452b181711db5e82f773ada9` directly. All 17 check runs have completed. All application-relevant checks passed: local Supabase Auth/RPC integration, Quiz DB foundation, active Cloudflare Pages deployment preview, Chromium mock Flashcards, Flashcards, Quiz typing/security/content regression, PostgreSQL migration/allowance, 16+ age-gate accessibility/account flow, Supabase CLI Auth compatibility, Chinese dictionary static/Chromium checks, PostgreSQL ACL regression, Cloudflare build routing, browser regression smoke and U2.7 lesson-start allowance. The only failed check is `Workers Builds: swiftdictionary-testing`, a retired integration unrelated to the active Pages project. The GitHub status endpoint has no conventional status entries; GitHub Actions check runs are complete.

PR #24 remains open and mergeable. The branch preview deployed successfully. No Supabase migration or production database mutation is required. No merge or production deployment has occurred.

PR #25 was also rechecked at `e6708d42fe0738258887760f2e422b92843bb36d`; its application-relevant checks and Cloudflare Pages preview passed, with only the same retired Workers Builds failure. However, PR #25 is based on the same older main as PR #24 and overlaps README/build/workflow files. It must be rebased and retested after PR #24 is merged, preserving the 3.1.2 release entry, cache-busting version and U3.1.2 workflow trigger.


## Owner approval and merge — 2026-11-29

Owner approved the planned sequence. PR #24 was squash-merged into `main` as `adfb776296965404d85e2b2a591136cae5a791f0`. The cross-language session fix is now part of the production branch. No Live Supabase migration was required. The merge-triggered Cloudflare Pages production deployment still needs independent confirmation.


## Production deployment confirmation — 2026-11-29

PR #24 was squash-merged as `adfb776296965404d85e2b2a591136cae5a791f0`. Its merge-triggered GitHub Pages workflow deploy check and the active Cloudflare Pages check both completed successfully. The production branch now contains the 3.1.2 cross-language session recovery fix. No Live Supabase migration was required.


### README and final Pages status

The README release label was corrected from "Hotfix candidate" to "Current production release" after merge verification. README-only commit: `fc542722c57678d5df5bde26c96713a4fdce29e1`. Its build and active Cloudflare Pages checks both passed. The current main head after this release-status correction is `fc542722c57678d5df5bde26c96713a4fdce29e1`.
