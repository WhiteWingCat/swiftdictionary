# Update 3.2.1 — Page Lifecycle and Loading Experience

**Status:** Implementation complete; latest targeted PR regression validation in progress  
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

- Quiz: clear route-specific focus styling while preserving the active quiz/session state.
- Lessons/Daily Learning: disconnect the page-specific Lessons MutationObserver while inactive. Keep the midnight allowance reset timer and global authentication/preference listeners alive because they serve application-wide state.
- Flashcards: hide page-owned modal/overlay UI while the page is inactive. Retain the active game state and existing server-authoritative timing.
- Favorite Collections/Profile: disconnect the Dashboard MutationObserver and remove the page's realtime channel while Profile is inactive; reconnect and refresh when Profile is activated.
- Shared scripts, account state, content caches and unfinished learning/game state must not be discarded merely because the user navigates away.\n- Daily Learning reader DOM and in-memory answers are hidden while another page is active, then restored on return to Lessons for the same signed-in account. A user/account change still clears the old reader state.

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
- Verify fast/cached transitions do not flash the visual overlay.
- Verify loading failures clear the overlay and retain retry UI.
- Verify navigation away from Profile disconnects the realtime channel/observer and returning reconnects them.
- Verify leaving Lessons disconnects its page observer without stopping the allowance reset timer.
- Verify Flashcards overlay state is page-scoped and an active challenge is not silently reset.
- Run targeted browser regressions plus the existing Malay Daily Learning, Chinese Lessons, allowance and account-related compatibility tests.\n- Targeted PR workflow `46581807813` is currently in progress on PR #28; wait for the final conclusion and inspect any failures before merge.
- Confirm no Supabase migration is added and production `main` remains unchanged.

## 8. Release boundary and current recovery point

- Application branch: `perf/u3.2.1-page-lifecycle-loading`.
- Current implementation includes the route loading overlay, immediate interaction lock, delayed visual presentation, lifecycle cleanup for Quiz, Daily Learning, Flashcards and Favorite Collections, and asset cache-key updates.
- The first targeted test run exposed test-harness issues (the What's New backdrop intercepted clicks; a generic `header` selector matched two elements). Both were corrected in the test harness; the application behaviour was not weakened to accommodate them.
- Latest CI run and commit state must be rechecked before treating validation as complete.
- PR #28 is open: https://github.com/WhiteWingCat/swiftdictionary/pull/28. The user has explicitly authorized merge after successful validation.\n- No Supabase migration is included or required. Do not implement browser-only pause/resume for the server-authoritative Flashcards timer.\n- After merge, verify Cloudflare Pages deployment independently and update README/What's New on `main`.

## 9. Deferred items

- Physical unmounting of static page roots is deferred until the relevant page can be remounted without losing active state; the stable shell remains hidden rather than destroyed.
- True Flashcards pause/resume is deferred pending explicit approval for the necessary backend migration.
- A future app shell can reuse the route lifecycle and loading coordinator, but native/PWA packaging is not part of U3.2.1.
