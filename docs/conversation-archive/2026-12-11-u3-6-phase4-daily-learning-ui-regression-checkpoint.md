# U3.6 Phase 4 — Daily Learning and permanent Lessons rendered translation regression checkpoint

**Date:** 2026-12-11  
**Application branch:** `u3.6-phase2-english-dictionary`  
**Application head:** `4a73c5cafccb9b229f9afb375bba2362dc2dae01`  
**Documentation branch:** `docs/master-development-record`

## Scope and current state

The approved Phase 4 English Daily Learning catalogue floors are reached: 56 Topics, 50 Applications and 186 Discovery records. Revision remains adaptive. Permanent English Lessons are complete at 72 records, balanced 24 Beginner / 24 Intermediate / 24 Advanced.

The prior content and translation-verification checkpoint added coverage for all 72 permanent lessons and all baseline Daily Learning records. Machine-assisted Chinese and Malaysian Standard Malay content remains draft material; independent linguistic review has not been performed.

## New work in this checkpoint

- Reviewed the current rendered Daily Learning card pipeline and permanent Lessons card rendering, along with the actual course and translation selectors.
- Identified that previous tests strongly verified content objects and lazy-loaded translation assets, but did not sufficiently assert the visible card/list text refreshes as the user switches the selected translation language.
- Added two focused Playwright tests to `tests/browser/u2-9-0-english-expansion.spec.js`:
  1. Rendered Daily Topic and Daily Application card/heading updates when switching English → Simplified Chinese → Malaysian Standard Malay → English.
  2. Rendered permanent English Lesson title/summary updates through the same translation sequence, including restoration to English.
- Added a shared test setup that opens the real Lessons page, waits for Daily Learning controls, dismisses first-run overlays and exposes the signed-out activity catalogue for UI rendering checks. It does not call session-start or write to Supabase.
- Commit: `4a73c5cafccb9b229f9afb375bba2362dc2dae01`.

## Verification

- Previous exact-head content checkpoint: CI run [#262](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48747947032) passed the lesson and Daily Learning translation coverage tests, four tranche tests, dictionary validators, package/search tests and the existing six-test English expansion browser suite.
- New exact-head CI run [#263](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48749171384) was triggered for commit `4a73c5cafccb9b229f9afb375bba2362dc2dae01`.
- At archive creation, the Node validation group had passed; Playwright runner installation had passed; Chromium installation was still in progress. The two new rendered UI tests are therefore **Not Run / pending CI**, not passed.
- No local browser/device or real-user manual acceptance was performed in this checkpoint.

## Boundaries and remaining gates

- No Staging preview, Supabase operation, database write, migration, PR, main merge, Production deployment or hosting change.
- Preserve session assignment, persistence, allowance and adaptive Revision behaviour; no runtime logic or database contract was intentionally changed.
- Independent human Chinese/Malay linguistic review remains pending. Machine-assisted translations must not be described as native-speaker reviewed.
- After the exact-head UI regression completes, inspect any failures and fix the application or test fixture based on logs. Then continue the approved U3.6 Phase 4 Quiz expansion using the approved Phase 1 requirements: 120 approved unique questions per supported English translation pair and at least three meaningful question types per pair, with balanced difficulty, variant-fair answers and private answer keys. Do not invent content or mark the wider U3.6 release ready before the later QA, integration and staging gates.

## Recovery point

Continue application work on `u3.6-phase2-english-dictionary` from `4a73c5cafccb9b229f9afb375bba2362dc2dae01`. Documentation remains on `docs/master-development-record`. Inspect CI run #263 before claiming the rendered UI tests pass.
