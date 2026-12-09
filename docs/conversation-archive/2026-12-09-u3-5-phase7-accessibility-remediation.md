# U3.5 Phase 7 — accessibility remediation implementation

**Date:** 2026-12-09  
**Focused branch:** `u3.5-phase7-accessibility-fixes` (created from current `main`)  
**PR:** [#36](https://github.com/WhiteWingCat/swiftdictionary/pull/36) — merged into the U3.5 candidate branch only  
**Candidate integration commit:** `8273ac193b42d249fe5f6c7e8bc9941f91b08e4b` on `u3.5-phase6-linguistic-qa`

## Remediation implemented

### A11Y-01 — lesson detail accessible name

Updated the generated lesson detail `<h2>` in `lessons.js` to use `id="lessonDetailHeading"`, matching the existing `aria-labelledby` reference on `#lessonDetailPage`. This repairs the source-level dangling accessible-name reference without changing lesson content or navigation.

### A11Y-02 — Flashcards modal keyboard lifecycle

Added one shared modal-focus manager to `flashcards.js` for the body-level `#flashOverlayRoot` overlays. It observes modal insertion/removal, moves focus into the active modal, traps Tab/Shift+Tab within the active modal, maps Escape to the modal's existing close action where available, and restores focus to the previously active element after dismissal. The observer avoids re-focusing when content changes inside the same modal.

### Regression coverage and workflow

- Added `tests/browser/u3-5-phase7-accessibility.spec.js` with Playwright checks for the lesson detail heading relationship and the Flashcards setup modal focus/Tab/Escape/restore lifecycle.
- Added `.github/workflows/u3-5-phase7-accessibility.yml` to run `node --check` on both changed scripts and the focused Chromium spec on the Phase 7 branch and consolidated Phase 6 candidate branch.
- PR #36 was based on current `main` and merged only into `u3.5-phase6-linguistic-qa`; `main` was not changed by the feature PR.

## Verification status

- Source reinspection confirms `lessonDetailHeading` is now present in the generated lesson heading template.
- Source reinspection confirms the Flashcards focus manager, focus placement, keyboard handler and modal observer are present.
- The changed `lessons.js`, `flashcards.js` and Playwright spec were fetched from the candidate branch and successfully parsed by the JavaScript V8 engine using `new Function(source)`. This is a syntax-parse pass, not script execution.
- No GitHub Actions run or status check was returned for the candidate integration commit. The workflow's Node `--check` step and Playwright browser spec are therefore **NOT RUN / UNVERIFIED**. Do not mark either remediation as fully verified until CI or an equivalent browser run passes.
- The two issues are considered **implementation-addressed, verification-pending**, not fully closed.

## Remaining Phase 7 work

- Obtain passing Node syntax and Playwright evidence for the integrated candidate commit.
- Inspect actual rendered phone/tablet/desktop screenshots across Dictionary, Lessons, Quiz, Flashcards and EducationTile.
- Run keyboard/screen-reader and automated accessibility checks beyond these two focused regressions.
- Exercise all nine en/zh/ms learning/support pairs, including same-language pairs and selector round-trips.
- Measure cold/warm constrained and normal mobile/desktop performance, actual transfer bytes, request counts, LCP/CLS/long tasks/DOM/memory.
- Complete runtime privacy/network inspection and Malaysia PDPA/international transfer risk screening.
- Run risk-based cross-feature regression on the exact final Phase 7 candidate.

No Staging or Production database change, migration, content import, preview, `main` merge or deployment occurred.
