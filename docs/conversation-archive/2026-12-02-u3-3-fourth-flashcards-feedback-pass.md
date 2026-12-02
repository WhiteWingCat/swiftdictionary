# U3.3 Flashcards feedback pass 4 — Weak Memory, mode UI and round transitions

Date: 2026-12-02
Feature branch: `u3.3-phase-4-content-pipeline`
PR: #29 (draft/open)
Staging preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/
Immutable deployment: https://05be274e.swiftdictionary.pages.dev/

## Context

Reviewed the latest Master Development Record and the relevant U3.3 conversation archives before making changes. This pass addresses the owner's five latest staging feedback points for Flashcards. All application changes remain on the U3.3 feature branch; no `main`, Production Cloudflare Pages, Production Supabase or Supabase data changes were made.

## Feedback and implementation

### 1. Weak Memory descriptions were missing
- Found duplicate `openReviewPrompt()` declarations. The later declaration shadowed the earlier one and did not unhide `overlayRoot`, leaving the review overlay hidden in some entry paths.
- Updated the active declaration to explicitly unhide the overlay.
- The selected Weak Memory detail now renders a Description field. It uses the selected translation when available, then course-aware dictionary definitions and custom-card back text as fallbacks.
- Added regression assertions that open a Weak Memory item and verify the description is visible and non-empty.

### 2. Remove generic Flashcards headings from recall modes
- Removed the generic Flashcards banner and generic recall heading from the mode-selection home view.
- Removed the Flashcards kicker, generic title and generic description from the recall-mode setup prompt.
- Setup and in-game views now display the selected recall mode's own title and description only.
- Applied the same mode-specific presentation during active gameplay.

### 3. Update session exit buttons
- Restyled `Leave Game` and `Return to Games` with consistent high-contrast button treatment, hover/active/focus states and clearer labels.
- Added a `[hidden]` override so the Return to Games button remains hidden when the app sets its native `hidden` attribute.

### 4. Add a next-round transition
- Added a round-start overlay with the upcoming round number and a clear Next round label.
- Added animated entrance and exit transitions using opacity, scale and blur.
- The transition is used for both automatic round progression and the manual Next action.
- Added overlap and game-ending guards and shorter timings for users who prefer reduced motion.

### 5. Consolidate help content into How to Play
- Removed the redundant `?` help button from the Flashcards banner.
- Expanded the existing Games How to Play dialog with the information previously available in Flashcards help tips: supported recall modes and course availability, 60/120-second challenge duration, memory/answer window reductions, card-range selection, no-repeat behavior, Weak Memory review, translation-language effects, same-course/same-translation support and the shared daily Games allowance.
- Made the expanded dialog scrollable on shorter viewports.

## Related regression fixes
- Corrected the EducationTile entrance animation call to use the `enter` token rather than a boolean; the boolean was selecting the wrong tile-motion state.
- Updated tests to expect the subsequent `question-open` state after opening a tile and to inspect native Web Animations rather than an absent test-only animation log.
- Updated the selected-answer style test to move the pointer away before asserting the non-hover border color.

## Runtime/cache revisions
- Flashcards runtime: `3.2.1-p15`
- Games runtime: `3.3.0-p40`
- Feature loader: `3.2.1-p41`
- Flashcards stylesheet guard: `flashcardsStyles-p15`
- Games stylesheet guard: `u33-games-styles-p29`

## Validation
- JavaScript syntax checks: passed.
- Cloudflare Pages routing and artifact-pruning checks: passed.
- Games integration contract checks: passed.
- Games hub browser smoke tests: passed.
- U3.2 feature lifecycle browser regression: passed.
- Existing Flashcards browser regression: CI run `46876795396` was still in progress when this archive was written. Do not describe the complete CI suite as green until its final result is confirmed.
- Cloudflare Pages branch preview deployment for commit `bdf600e` succeeded.
- No staging or Production Supabase migration/data write was required for this UI-only pass.

## Release boundary
- PR #29 remains draft/open; no merge to `main` was performed.
- Production Pages, Production Supabase and production data remain untouched.
- The deployed branch preview is for owner testing only. Manual authenticated staging gameplay and accessibility review remain outstanding.