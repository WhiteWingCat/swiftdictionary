# Update 3.2.1 — Page Lifecycle and Loading Experience

**Status:** Merged and deployed to production Cloudflare Pages. Targeted and full browser/architecture regression validation passed. Legacy workflow failures triaged. A subsequent README-only commit triggered a separate Pages build.  
**Application branch:** `perf/u3.2.1-page-lifecycle-loading`  
**Production base:** `main` at `75197ee8d07057e46db1a7d5d80843cedde6fb02`  
**Owner approval:** Owner approved proceeding with page lifecycle improvements and a full-screen content-loading experience. The user has explicitly authorized merging the completed and validated work to `main`. Production deployment must still be independently verified after merge; no Supabase production operation is authorized or required.

## 1. Objective

Build on U3.2.0's on-demand feature loading by making page transitions safer and more predictable, reducing background work for inactive pages, and preventing interaction with a page before its required feature assets and content are ready.

The loading treatment is also an architectural foundation for a future application wrapper. It should remain independent of browser-native dialogs and use reusable route lifecycle hooks.

## 2. Scope

1. Inspect navigation and feature loading to distinguish hidden page DOM, retained scripts, active timers, observers, subscriptions and temporary UI state.
2. Add one route-level loading coordinator for Dictionary, Lessons, Quiz, Flashcards, Dashboard/Profile and Preferences.
3. Show a full-screen dark translucent loading surface with a blurred background and localized status text while route work is pending.
4. Prevent interaction during pending route work immediately. Delay only the visible overlay by a short interval to avoid flicker on cached/fast transitions.
5. Wait for the route's required feature scripts and content tasks before making the destination interactive.
6. Add safe page deactivation/activation hooks. Preserve active learning/game state and shared reusable scripts.
7. Suspend page-specific observers and realtime subscriptions when their page is inactive, then reconnect them on return.
8. Add browser regression coverage and retain existing multilingual, account, allowance and learning regressions.

## 3. Current architecture findings

- The application is a single-page shell. Navigation changes page visibility; page root DOM is not physically unmounted.
- The feature loader caches successful script loads and deduplicates concurrent loads. This is intentional and should remain.
- Cloudflare's build script also rewrites cache-busting versions in the generated Pages artifact; those overrides must stay aligned with the feature-loader registry or the deployed page can request stale versions. U3.2.1 updates the build-time overrides and regression guard.
- Physically deleting entire page roots would risk losing unfinished input, session UI and state. The initial implementation therefore keeps stable page roots and focuses on deactivating page-owned work and releasing transient DOM where safe.
- Shared content packages and loaded feature scripts remain cached to avoid repeat downloads and unnecessary refetching.

## 4. Implementation design

### Route loading coordinator

- A route collects its required asynchronous work: feature loading, selected-language content preparation, and route-specific profile data.
- The application shell and destination page are made non-interactive as soon as pending work exists.
- The visual loading layer appears after approximately 120 ms, avoiding a distracting flash when a route resolves quickly.
- The overlay uses a dark translucent surface, backdrop blur, a spinner, and short status text. English, Simplified Chinese and Malay copy are supported.
- The overlay is removed only when the route's pending work settles. Stale navigation work must not reactivate an older page.
- Failed feature loading must leave the existing inline retry/error UI available; the overlay must not remain stuck.

### Page lifecycle

- Lessons: clear the generated lesson-card subtree when no lesson is active; preserve the active lesson reader and its in-memory progress.
- Quiz: clear the generated history list and history cache only when no active session or result view is open; preserve an active session/result.
- Daily Learning: disconnect the page-specific Lessons MutationObserver while inactive. Hide the body-level reader while another page is active, preserve its in-memory answers/session, and restore it when Lessons/lesson detail is reactivated. Clear that reader state if the authenticated user changes. Keep the midnight allowance reset timer and global authentication/preference listeners alive.
- Flashcards: hide page-owned modal/overlay UI while inactive. Clear the generated home subtree only when no game is active or finishing; preserve an active game and its server-authoritative timing.
- Favorite Collections/Profile: disconnect the Dashboard MutationObserver and remove its realtime channel while Profile is inactive; clear rendered folder/card DOM and reconnect/refresh when Profile is activated. Wait for profile data to be ready before mounting the panel.
- Shared scripts, account state, content caches and unfinished learning/game state must not be discarded merely because the user navigates away.
- Daily Learning reader DOM and in-memory answers are hidden while another page is active, then restored on return to Lessons for the same signed-in account. A user/account change still clears the old reader state.

## 5. Flashcards timing constraint

Flashcards completion is validated against a Supabase server-side session start time. A browser-only pause would make the displayed timer disagree with server validation and could cause an otherwise valid game to fail on submission.

Therefore this update does **not** pause the authoritative game timer. The challenge state remains in memory and the existing countdown semantics continue while the page is inactive. A true pause/resume feature would require a matching Supabase RPC/schema migration, staging validation, a security review and explicit owner approval before any production database operation. Do not add or apply that migration without the owner's approval.

## 6. Privacy, legal and cost review

- The loading overlay and lifecycle hooks introduce no new personal-data collection or third-party tracking.
- Dashboard realtime activity is reduced while Profile is inactive; account-scoped data and existing RLS remain unchanged.
- No database schema, RPC or entitlement changes are in scope.
- No new paid service or recurring infrastructure is introduced.
- Malaysia PDPA and international privacy obligations are unchanged by this UI/runtime-only scope; reassess if the optional server-side game pause feature is approved.

## 7. Validation plan

- Verify each route blocks interaction while required content is pending and becomes interactive after completion.
- Verify the loading surface exposes a polite live status and an actual backdrop blur.
- Verify fast/cached transitions do not flash the visual overlay.
- Verify Lessons cards and Flashcards home DOM are released while inactive and rebuilt on return.
- Verify Daily Learning reader state is preserved across route exit/return and cleared on account change.
- Verify loading failures clear the overlay and retain retry UI.
- Verify navigation away from Profile disconnects the realtime channel/observer and returning reconnects them.
- Verify leaving Lessons disconnects its page observer without stopping the allowance reset timer.
- Verify Flashcards overlay state is page-scoped and an active challenge is not silently reset.
- Run targeted browser regressions plus the existing Malay Daily Learning, Chinese Lessons, allowance and account-related compatibility tests.
- Latest current-head targeted workflow [46585071944](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46585071944) passed all steps, including architecture/content tests, the complete Chromium suite, U3.2 feature-loading browser checks, and Malay/Chinese compatibility regressions. Full architecture/browser workflow [46585071956](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46585071956) passed both jobs, including the complete Chromium suite and ten repeated Flashcards smoke tests. Cloudflare build-routing guard [46585071946](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46585071946) passed. The PR's Cloudflare Pages preview check also passed.
- Several older, broad workflows remain red because their static assertions still assume pre-U3.2 eager script inclusion/runtime placement (permanent lesson confirmation, Chinese dictionary data, English expansion runtime ordering), rather than the current on-demand feature/content architecture. The Supabase CLI local integration job also hit a disposable-runner port collision on 54324. A legacy Workers Builds check is obsolete; Cloudflare Pages is the only active deployment platform. These checks do not replace the passing current targeted/full browser and architecture validation, but are recorded as CI debt rather than hidden.
- Legacy U2.6 account-deletion static assertions were updated to reflect U3.2 lazy-loaded Flashcards and Malay language support assets.
- The first full Chromium suite had 113 passes and 8 failures caused by stale U2.9 Collections test fixtures using initialization instead of page activation. Updated those fixtures to match the new lifecycle contract; the second full run is in progress.
- Confirm no Supabase migration is added and production `main` remains unchanged.

## 8. Release boundary and current recovery point

- Application branch: `perf/u3.2.1-page-lifecycle-loading`.
- Current implementation includes the route loading overlay, immediate interaction lock, delayed visual presentation, lifecycle cleanup for Quiz, Daily Learning, Flashcards and Favorite Collections, Daily Learning reader state restoration, cache-key updates in both the feature registry and Cloudflare build script, and updated regression assertions.
- The first targeted test run exposed test-harness issues (the What's New backdrop intercepted clicks; a generic `header` selector matched two elements). Both were corrected in the test harness; the application behaviour was not weakened to accommodate them.
- Full Node regression runs exposed stale asset-version/3.2.0 release-note assertions and a malformed Daily Learning lifecycle test block. The assertions were aligned with current assets/release notes and the lifecycle test was repaired.
- Latest full validation run [46582265211](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46582265211) is in progress; recheck its conclusion before treating validation as complete.
- PR #28 was squash-merged to `main`: [merge commit `aa17d09c8fcf0fdac492246420460b5a8120efda`](https://github.com/WhiteWingCat/swiftdictionary/commit/aa17d09c8fcf0fdac492246420460b5a8120efda). README and What's New were then updated for 3.2.1; latest `main` is `ec494254927e9e38b67e8981d8717364b6ec2e13`. The final application/release-loader commit `ec494254927e9e38b67e8981d8717364b6ec2e13` has a successful Cloudflare Pages check for project `swiftdictionary`. A later README-only commit `3ca8fa0e7d9a6b2dd27d7fc64c002aa990ce59ed` triggered a separate Pages build; the application release itself is confirmed deployed.
- No Supabase migration is included or required. Do not implement browser-only pause/resume for the server-authoritative Flashcards timer.
- After merge, verify Cloudflare Pages deployment independently and update README/What's New on `main`.

## 9. Deferred items

- Physical unmounting of static page roots is deferred until the relevant page can be remounted without losing active state; the stable shell remains hidden rather than destroyed.
- True Flashcards pause/resume is deferred pending explicit approval for the necessary backend migration.
- A future app shell can reuse the route lifecycle and loading coordinator, but native/PWA packaging is not part of U3.2.1.
