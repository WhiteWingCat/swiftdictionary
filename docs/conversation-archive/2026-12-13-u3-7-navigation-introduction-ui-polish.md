# U3.7 navigation introduction UI polish (2026-12-13)

## Owner feedback

The owner reported that:
- The signed-out Quiz prompt ("Sign in to take a Quiz") did not visually match the Quiz page.
- The Games navigation introduction prompt did not match the Games page appearance.
- Navigation introduction prompts used inconsistent layouts; the owner preferred the Quiz introduction interface for the other prompts, with each page retaining its own color treatment.

## Application branch

- Repository: `WhiteWingCat/swiftdictionary`.
- Existing U3.7 application branch reused: `u3.7-malay-expansion`.
- Latest application head after test corrections: `16cfc4d082f438b2c24ca4447910defb80ffb911`.
- No new feature branch was created. No Production migration, merge, or deployment was performed.

## Implementation

1. `index.html`
   - Unified Lessons, Quiz and Games introduction rendering: every FAQ now uses the same numbered `learning-intro-faq` card structure as Quiz, with a two-digit sequence number.
   - Kept the existing translated English, Simplified Chinese and Malaysian Malay introduction copy, per-page FAQ content, account-scoped dismissal and local fallback behaviour.
   - Games now identifies its eyebrow as "Games Guide" (translated for Chinese and Malay).
   - Updated the signed-out Quiz heading to "Sign in to take a Quiz".

2. `ui-polish.css`
   - Added shared responsive structure for the introduction panel, numbered FAQ cards, heading, and dismissal action.
   - Preserved the Lessons blue palette.
   - Added a Games purple/pink palette aligned with the Games page, including its backdrop, cards, number markers and action button.

3. `quiz-ui.css`
   - Restyled the signed-out Quiz card with the page's existing blue-to-magenta treatment, readable copy, border, shadow and action button.

4. Cache revisions
   - `index.html`: `ui-polish.css?v=3.4.0-p12`.
   - `js/core/feature-loader.js`: `quiz-ui.css?v=3.4.0-p5`.
   - `build.sh`: refreshes the Quiz stylesheet revision for Pages builds.

5. `tests/browser/u3-7-games-help.spec.js`
   - Added cross-page coverage for consistent numbered FAQ cards, page-specific color treatment, translated page labels and the signed-out Quiz card.

6. `.github/workflows/u3-7-targeted-integration-regression.yml`
   - Added both new test names to the targeted Playwright grep.
   - Added `ui-polish.css` and `quiz-ui.css` to push and pull-request path filters.

## Verification state

- Cloudflare Pages preview build-routing guard passed on the current exact-head workflow.
- Runtime JavaScript checks and browser regression are pending at the time of this archive update.
- Initial exact-head browser run [#49053400618](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49053400618) found two test-only issues: the Lessons palette assertion used an outdated expected border RGB value, and the auth-gated Quiz card needed to be revealed to isolate its visual style. Both test assumptions were corrected.
- Follow-up run [#49053558817](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49053558817) passed 27 tests but exposed one remaining test-only mismatch because the mock selected Chinese translation and the Quiz sign-in heading was correctly localized. The assertion was updated to accept the supported English or Chinese label.
- Final exact-head workflow [#49053677307](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49053677307), head `16cfc4d082f438b2c24ca4447910defb80ffb911`: **success**. Cloudflare Pages build-routing guard passed; runtime JavaScript checks passed; targeted browser regression passed **28/28**, including both new introduction UI tests.
- No live Staging deployment or HTTP preview verification is claimed.

## Recovery point

- Application branch: `u3.7-malay-expansion`.
- Application head: `16cfc4d082f438b2c24ca4447910defb80ffb911`.
- Final exact-head successful workflow: [#49053677307](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49053677307).
- Relevant files: `index.html`, `ui-polish.css`, `quiz-ui.css`, `js/core/feature-loader.js`, `build.sh`, `tests/browser/u3-7-games-help.spec.js`, `.github/workflows/u3-7-targeted-integration-regression.yml`.
