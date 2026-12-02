# U3.3 browser regression selector correction — 2026-12-02

## Finding

GitHub Actions run #599 on `fb696be` passed runtime syntax, Cloudflare Pages routing/artifact and Games integration contract checks. The Games hub Playwright suite ran 9 tests: 8 passed and one failed because a test asserted text against the non-unique `.games-recent-row` locator. The mock Recent Games list correctly contained both an EducationTile row and a Flashcards row; Playwright strict mode rejected the ambiguous locator.

## Correction

Updated `tests/browser/u3-3-games-hub.spec.js` to locate the EducationTile and Flashcards rows independently using their row labels, and scoped the Flashcards review button click to the Flashcards row. This avoids conflating the two history entries and preserves the intended assertion that Flashcards review opens its saved review rather than the Recall setup UI.

Commit: `a40946056eab7a20286b4758dbd5e4f8baaecb6e`.

## Verification boundary

Workflow #600 is running against the corrected commit. The staging preview is not yet cleared for owner retesting. Require successful Games hub, U3.2 lifecycle and existing Flashcards browser regressions, then verify that the Cloudflare Pages preview corresponds to the tested commit. No merge to `main`, Production Pages deployment or Production Supabase operation was performed.
