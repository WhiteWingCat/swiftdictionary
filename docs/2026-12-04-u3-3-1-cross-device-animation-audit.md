# SwiftDictionary U3.3.1 — Cross-device visual and animation reliability audit

Date: 2026-12-04  
Status: In progress  
Implementation branch: `fix/u3.3.1-cross-device-animation-audit`

## Scope

U3.3.1 covers the complete SwiftDictionary website. Audit every animation, transition, and animated state on both desktop and mobile, including components that were not mentioned in the initial report. The reported EducationTile, Daily Learning, Dictionary, and mobile layout issues are starting evidence, not the boundary of the audit.

Review all page surfaces and state changes: navigation, dictionary filters and word details, Lessons and readers, Daily Learning activities, Quiz transitions and feedback, Games/EducationTile, Flashcards, Dashboard tabs and panels, Collections, notifications, account dialogs, overlays, loading and empty states. Include responsive breakpoints, repeated interactions, interrupted transitions, route/page changes, and reduced-motion behaviour.

## Initial source inspection

Files inspected on the main branch include:

- `index.html` — global styles, dictionary, quiz, dashboard and page-level UI.
- `games.js` — Games hub, EducationTile layout, transitions and feedback.
- `daily-learning.js` and `lessons-ui.css` — Daily Learning reader lifecycle and responsive drawer styling.
- `lessons.js`, `lesson-typing-practice.js`, `lesson-topic-highlights.js`, and `permanent-lesson-confirmation.js`.
- `quiz.js` and `quiz-typing-practice.js`.
- `flashcards.js`.
- `favorite-collections.js`.
- `js/core/ui-notifications.js`, `account-deletion.js`, and `premium-plan.js`.

### Findings

1. The main `index.html` stylesheet has a global `@media (prefers-reduced-motion: reduce)` rule applying `animation: none` and `transition: none` to all elements and pseudo-elements. This is an accessibility behaviour and must be preserved. If a desktop operating system/browser reports reduced motion while a mobile device does not, the site will intentionally suppress desktop animations. This is a plausible explanation for device-class differences, but the actual preference on the user's desktop has not been measured.
2. EducationTile's mobile layout did not reduce the board frame or 3×3 grid when a question appeared. A compact selected-question state has been added on the isolated implementation branch, with transitions for board width, grid width, gap, and padding.
3. Daily Learning mounts its reader and applies the open state across two animation frames. Its stylesheet contains repeated responsive and reduced-motion overrides. Runtime testing is required to distinguish a rendering/timing issue from preference-based motion suppression.
4. EducationTile's runtime stylesheet contains multiple appended generations of responsive and animation rules. The complete cascade and state transitions need consolidation/verification rather than assuming the first matching declaration is authoritative.
5. Owner tested the Cloudflare preview and reported that desktop still showed no animation. Follow-up inspection confirmed the global reduced-motion rule in `index.html` was disabling all CSS animations and transitions on every element when the desktop environment reports `prefers-reduced-motion: reduce`. This explains a site-wide desktop failure more directly than individual component defects, although the actual desktop media-query value has not yet been observed.

## Follow-up fix after desktop preview report

- Narrowed the global reduced-motion rule in `index.html`: it no longer sets `animation:none!important` and `transition:none!important` on every element. Automatic scrolling remains non-animated.
- Updated EducationTile, Quiz, Flashcards, Collections, Daily Learning, and toast reduced-motion overrides to preserve short feedback/opacity transitions (approximately 0.16–0.18 seconds) rather than suppressing every visual state change.
- These changes are committed to the implementation branch and need a fresh Cloudflare preview plus owner desktop verification. This is a source-level correction; no desktop runtime pass is claimed yet.

## Verification standard

A component is not marked as passing because a class, keyframe, or animation declaration exists. Verify actual visible motion and stable final layout on desktop and mobile. Capture or inspect the start, intermediate, and final states. Test:

- initial entrance and exit;
- success and error feedback;
- replacement/content changes;
- repeated open/close and next/previous actions;
- interrupted transitions and navigation during animation;
- loading, completion, results, and dismissal states;
- responsive layout at narrow phone, large phone, tablet, and desktop widths;
- normal motion and reduced-motion preferences.

Record separate desktop and mobile results. If an environment cannot be tested, mark it unverified; do not infer a pass.

## Current status

- Isolated feature branch created.
- EducationTile mobile compact-board change committed to the feature branch.
- README work-in-progress note committed to the feature branch.
- Source audit has identified the site-wide reduced-motion rule and several layered/overridden animation implementations.
- No visual runtime pass has yet been completed. No staging preview or production deployment is authorized by this work-in-progress record.

## Owner feedback fixes — 2026-12-04

- EducationTile: on question close, retain the 3×3 tile DOM's immediate visibility and animate only the board's FLIP layout return. Do not replay the nine-tile entrance animation on every question close; this avoids the brief board disappearance/re-entry reported after a round.
- Flashcards Recall: separate the full 5,000 ms feedback phase from a subsequent 2,000 ms round-transition phase. The transition deadline is now feedback plus transition (7,000 ms after answer submission); the next round remains hidden under the transition overlay until the transition interval completes.
- Dictionary: add a slide-out keyframe to the expanded word-details panel. Closing now keeps the backdrop mounted through the exit animation, then removes it; reopening during the exit cancels the pending close cleanup.
- These are frontend-only changes. No Supabase schema/data or production deployment changes.
- Runtime verification and a fresh Cloudflare Pages preview remain outstanding; do not treat source edits as a cross-device pass.


## Owner follow-up — board disappearance and strict Recall phase separation (2026-12-04)

- Screenshot review identified that the EducationTile HTML renderer still assigned `educationtile-tile-motion` on both question open and question close. Its keyframes begin at zero opacity, so the tiles visibly disappeared during the close handoff even though the JavaScript entrance-animation call had been removed. The class condition is now limited to question opening; question closing retains the tile elements and uses only the board layout-return motion.
- Re-checked Flashcards Recall source sequencing: `ROUND_FEEDBACK_MS = 5000`, `ROUND_TRANSITION_MS = 2000`, and the round deadline is their sum. The feedback phase timer completes before `playRoundTransition` is called; the transition entrance therefore begins after feedback, not during it. The transition overlay remains for its own 2,000 ms interval before removal.
- Games lazy-load revision bumped to `3.3.0-p56`.
- These changes remain frontend-only on the U3.3.1 feature branch. Fresh Cloudflare Pages deployment and owner verification are pending; no merge or production deployment is authorized by this record.
