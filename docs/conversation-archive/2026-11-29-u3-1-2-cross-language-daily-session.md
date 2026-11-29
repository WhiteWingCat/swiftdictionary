# Update 3.1.2 — Cross-language Daily Learning session hotfix

**Date:** 2026-11-29  
**Feature branch:** `fix/update-3.1.2-cross-language-daily-session`  
**Pull request:** [#24](https://github.com/WhiteWingCat/swiftdictionary/pull/24)  
**Recorded head:** `8de2e603b59e0f8697e7a078da7e55e65fccd5f6`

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

PR #24 is open against `main`. At recorded head `8de2e603b59e0f8697e7a078da7e55e65fccd5f6`, the U3.1 integration, 16+ browser, Chinese dictionary, browser smoke, PostgreSQL, Auth, ACL, Cloudflare build-routing and Cloudflare Pages checks were queued or running. No pass, merge or production deployment is claimed yet.

## Next actions

1. Inspect all latest-head CI checks and fix failures without repeating ineffective approaches.
2. Confirm the Cloudflare Pages preview succeeds.
3. Merge PR #24 after verification.
4. Confirm the production Pages deployment and update README on main.
5. Record final evidence in the MDR and this archive.
