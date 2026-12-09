# U3.5 Phase 7 — initial static responsive, accessibility and performance audit

**Date:** 2026-12-09  
**Application baseline:** `u3.5-phase6-linguistic-qa` at `e3a00cc69faca4b6d4819d6bc4b19d29ce7ddff9`  
**Scope:** read-only source inspection; no application code or runtime state changed.

## Method and evidence boundary

Inspected the candidate's `index.html`, `ui-polish.css`, `lessons-ui.css`, `quiz-ui.css`, `dashboard-ui.css`, `js/core/content-loader.js`, `js/core/feature-loader.js`, `js/core/language-registry.js`, `js/core/global-language-selectors.js`, `lessons.js`, `quiz.js`, `flashcards.js` and `games.js`. Compared `index.html` source size with current `main`. Reviewed the exact Phase 6 GitHub Actions job and step outcomes for context. This is a source-level audit, not a rendered-device or runtime test.

## Static checks passed

- One main landmark and four labelled navigation landmarks are present. All 239 static IDs are unique.
- All 138 static buttons have visible text or an explicit accessible name. The four daily-preference checkboxes are correctly enclosed by labels; a simple attribute-only checker initially flagged them, but manual inspection confirmed they are labelled.
- The custom course/translation selector implements expanded/selected/option semantics and keyboard navigation for ArrowUp/ArrowDown, Home/End, Enter/Space and Escape, with focus restoration after choosing an option.
- Visible focus styles are present in the shell and feature styles. Responsive breakpoints and reduced-motion rules are present in shell, Lessons, Quiz, Dashboard and Games styles/runtime.
- Feature styles/scripts and language content are loaded through on-demand loaders with in-flight request deduplication. The initial HTML's external script list does not directly include Chinese Lessons, Quiz or Flashcards content assets.
- Source-size comparison: `index.html` is 406,769 JS string characters on the Phase 6 candidate versus 405,517 on `main` (+1,252). Inline CSS is 102,461 characters on both; inline script content is 246,713 versus 245,816 (+897). Both list 18 external script references and one stylesheet. These are source-character counts, not actual transfer bytes or performance measurements.
- Listed Chinese Dictionary assets total about 1,136,139 characters, Chinese Lessons 634,794, and Chinese Flashcards 933,421. They are registered behind feature/language content loading paths; actual request timing, compressed bytes and browser memory were not measured.

## Accessibility findings — failed

### A11Y-01: unresolved lesson detail accessible-name reference

`index.html` sets `aria-labelledby="lessonDetailHeading"` on `#lessonDetailPage`. The generated lesson-detail `<h2>` in `lessons.js` does not have `id="lessonDetailHeading"`; the target is absent from the static page and the generated heading template. The detail section therefore has an unresolved accessible-name reference when shown. This is a confirmed source-level defect.

### A11Y-02: Flashcards modal focus management missing

`flashcards.js` generates five modal/alertdialog patterns with `aria-modal="true"`, but the script contains no `.focus()` call, keydown handler, Escape handler, focus trap or autofocus for those overlays. Its `flashOverlayRoot` is appended directly to `document.body`, outside the Games wrapper dialog. The Games wrapper's separate focus trap therefore does not contain the Flashcards overlays. Keyboard focus may remain behind the modal or escape it. This is a confirmed source-level defect requiring focused correction and browser verification.

## Remaining Phase 7 checks

- Actual rendered screenshots and visual checks at phone, tablet and desktop widths: **BLOCKED / NOT RUN** — no authorized rendered preview or local browser session was available for this audit.
- Keyboard-only and screen-reader testing; automated accessibility engine: **NOT RUN**.
- Runtime switching across all nine en/zh/ms learning/support pairs, both directions and return-to-previous-language refresh: **NOT RUN**.
- Cold/warm constrained and normal mobile/desktop performance, actual transfer bytes, request counts, LCP/CLS/long tasks/DOM/memory: **NOT RUN**. Do not infer performance from source character counts.
- Runtime privacy/network inspection and full Malaysia PDPA/international transfer risk review: **NOT RUN**.
- Full cross-feature regression beyond the existing Phase 6 focused run: **NOT RUN**.

## Next action and branch boundary

Phase 7 remains **IN PROGRESS**. Both accessibility findings must be resolved and browser-tested. Standing branch rules require a focused branch from current `main` unless the owner explicitly authorizes a cumulative branch based on the Phase 6 candidate. No code fix, migration, Staging/Production change, PR, preview or deployment was made during this read-only audit.

## Phase 6 CI reference

Exact-head workflow [#48306346835](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48306346835) passed on `e3a00cc69faca4b6d4819d6bc4b19d29ce7ddff9`. Its completed job steps include all content validators, 102 Node tests, 37 Chromium browser tests and JavaScript syntax checks. These Phase 6 results are context only and do not count as Phase 7 device/performance/accessibility acceptance.

## Follow-up static privacy and dependency scan

Compared candidate `index.html` external script references and external URLs with `main`, and scanned the candidate shell/content loaders and Lessons, Quiz, Flashcards, Games and mock-testing scripts for common analytics/tracking SDK markers, `sendBeacon`, WebSocket and direct `fetch` use.

- The only external script-reference change is the versioned content loader (`js/core/content-loader.js` from v3.2.0-p2 to v3.5.0-p1). No new external host or external URL was introduced in `index.html` compared with `main`.
- No common analytics/tracking SDK markers were found in the scanned files; no `sendBeacon` or WebSocket use was found.
- Existing third-party CDN usage remains present for Supabase JS and Hanzi Writer / Hanzi Writer data. The static scan does not determine the CDN's runtime request pattern, network metadata exposure, privacy policy or cross-border processing.
- Runtime network capture, storage/cookie inspection and PDPA/international transfer assessment remain **NOT RUN**. This static source scan is not a legal compliance review.