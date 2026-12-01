# Update 3.2.1 — Page Lifecycle and Loading Experience

**Date:** 2026-12-01  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Application branch:** `perf/u3.2.1-page-lifecycle-loading`  
**Production base:** `main` at `75197ee8d07057e46db1a7d5d80843cedde6fb02`

## Owner request and decision

The user asked whether switching among Dictionary, Lessons, Quiz, Flashcards and Dashboard unloads the previous page. After the explanation that the application hides page DOM and retains loaded scripts, the user approved proceeding with page lifecycle improvements. The user also requested a full-screen loading treatment that blurs the current screen and indicates content loading before interaction, with future application packaging in mind.

The user approved development on an isolated feature branch. On 2026-12-01, the user explicitly authorized merging the completed and validated work to `main`. This does not authorize a production Supabase migration or allow claiming Cloudflare Pages deployment before it is verified.

## Source audit findings

- Navigation is a single-page application: the previous page root is hidden rather than physically unmounted.
- Successfully loaded feature scripts are cached by the feature loader for reuse. They are not unloaded on each route change.
- The original feature loader already deduplicates concurrent script/style loads and ensures the selected language/content feature before activating the feature.
- The current static page shell contains persistent page roots. Removing those roots outright would risk losing unfinished lesson/quiz/game state and would require a larger remount architecture.
- Dashboard's collections feature owns a MutationObserver and Supabase realtime channel; those can be disconnected while Profile is inactive.
- Daily Learning owns a page observer as well as global authentication/preference listeners and a midnight allowance reset timer. Only the page observer should be disconnected.
- Quiz has route-specific focus styling that can be cleared while retaining the session.
- Flashcards has page-owned overlay UI that can be hidden when the page is inactive. Its game countdown is server-authoritative.

## Implemented on the application branch

- Added a route loading coordinator in `index.html` for pending feature/content/profile tasks.
- Added a full-screen dark loading surface with a blurred background, spinner and English/Simplified Chinese/Malay status text.
- Interaction is blocked as soon as a route has pending work. The visible overlay is delayed about 120 ms to avoid flicker for fast/cached transitions.
- Loading work is tied to the active navigation version so stale route requests cannot reactivate an older page.
- Lessons releases generated lesson-card DOM when no lesson is active, while preserving an active lesson reader.
- Quiz clears generated history DOM/cache only when no session/result is active, preserving unfinished sessions and result views.
- Daily Learning disconnects its Lessons MutationObserver while inactive, hides its body-level reader while retaining answers/session state, restores it on Lessons/lesson-detail activation, and clears it on account change. The midnight allowance timer and global listeners remain active.
- Favorite Collections suspends its Dashboard observer and realtime channel outside Profile, clears rendered folder/card DOM, waits for profile data before mounting, and reconnects/refreshes on Profile activation.
- Flashcards hides its page-owned overlay when inactive and clears its generated home DOM only when no game is active/finishing. An active challenge and its server-authoritative countdown remain unchanged.
- Feature asset query versions were bumped for the changed scripts and feature loader to avoid stale immutable-cache copies.
- Added browser tests for loading interaction blocking, blurred overlay accessibility, Flashcards overlay lifecycle and Lessons DOM release/rebuild.
- Follow-up lifecycle audit found that Daily Learning's reader was being hidden and its in-memory answer state retained but not restored on return. Updated activation/deactivation so the reader DOM and answers are suspended while away and restored only when returning to Lessons for the same signed-in account; authentication changes continue to clear account-specific state.
- Bumped the Daily Learning and feature-loader cache versions after the final source changes.
- Updated `build.sh` so Cloudflare Pages builds no longer rewrite the U3.2.1 feature-loader and feature-script cache keys back to obsolete U3.2.0 values. The Cloudflare build-routing guard exposed this stale build-time override; its corrected run [46582339546](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46582339546) passed.
- Updated legacy U2.6 static tests to reflect U3.2 lazy loading: Flashcards and Malay language support assets are now expected in the on-demand feature/content loaders rather than eagerly in `index.html`.
- The first full Chromium suite reached 113 passed and 8 failed; all eight failures shared one outdated U2.9 Collections fixture that called the lightweight `initialiseFavoriteCollections` boot hook while expecting the Dashboard panel to be mounted. Updated Dashboard fixtures to call `activateFavoriteCollections`, and changed the Dictionary detail test to verify lightweight boot without activating Dashboard observers/realtime resources. The rerun is in progress.

## Test history and corrections

- Initial targeted run `46576845520` failed only in the two newly added browser tests because the What's New/release backdrop intercepted clicks. Added the same release/intro dismissal setup used by the existing browser harness.
- Follow-up run `46577594790` passed the lifecycle tests except the test assertion used a generic `header` locator, which matched both the application header and a Dashboard review header. Corrected it to target `body > header`.
- Run `46577821293` passed the targeted feature-loading browser tests and all listed compatibility regressions at that commit.
- Subsequent refinements separated one-time Favorite Collections initialization from Profile activation, kept Dashboard realtime/observer work dormant when invoked only for a Dictionary word-collection dialog, handled a detached panel on Profile re-entry, and sequenced collection activation after profile data loading.
- The full Node suite exposed stale asset-version/release-note assertions and a malformed Daily Learning lifecycle test block; these were corrected. Latest full validation run [46582265211](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46582265211) is currently running and must pass before release preparation.
- Test failures and corrections are recorded here rather than hidden.

## Flashcards pause/resume constraint

During review, the Flashcards completion path was found to rely on a Supabase server-side session start time. Pausing only the browser timer would desynchronise the UI from server validation and could reject a completed game. No browser-only pause was implemented.

A real pause/resume feature requires a coordinated backend migration/RPC change, staging validation and explicit owner approval before any production database operation. The user has not yet approved that migration. Until then, the game timer continues according to the existing server-authoritative rules while its page is inactive.

## Privacy, security and cost

- No new user data collection, analytics or third-party tracking was added.
- No Supabase schema/RPC change or production database operation was performed.
- Existing RLS/account isolation remains unchanged.
- No paid service or recurring infrastructure was added.
- Full page-root DOM unmounting remains deferred where it could discard active user state; stable shell nodes remain hidden and reusable.

## Recovery point / outstanding work

1. Continue from `perf/u3.2.1-page-lifecycle-loading`; recheck the latest commit and CI result before further edits.
2. Confirm the current test run passes after cache-key and lifecycle refinements.
3. Review route loading for course/translation switches and failure/retry behaviour.
4. Reassess safe disposal of generated page DOM without losing active lesson/quiz/game state.
5. Ask the owner whether a staging-first Supabase migration for true Flashcards pause/resume is wanted; do not proceed with that migration without explicit approval.
6. Do not open/merge a PR, modify production `main`, deploy Cloudflare Pages or modify production Supabase until the owner explicitly approves the release after validation.
