# U3.4 shared UI polish before Phase 6 — 2026-12-07

## Owner request and scope

The owner requested a final set of visual changes before Phase 6:
1. Course selector, Translation selector, Premium Plan and Account surfaces should match the global background, including dropdowns.
2. Every Preferences panel, button and dropdown should be updated.
3. The Premium Plan page should match the current SwiftDictionary appearance.
4. What's New, loading screens, notification pop-outs, Feedback & Suggestions, Terms & Conditions, Dictionary Data Sources and About SwiftDictionary should use the current global appearance.

## Implementation

- Added ui-polish.css as a shared design layer based on the U3.4 global navy gradient, surface, border, text and shadow tokens.
- Applied the shared layer to global Course/Translation selectors and listboxes, Account menu and avatar actions, and the Premium Plan entry point. Existing selector state and keyboard behavior are preserved.
- Updated Preferences account cards, fields, custom language selectors, daily activity toggles, save action, account deletion and learning-history deletion buttons. Destructive actions remain visually distinct.
- Updated the standalone Premium Plan page's hero, availability notice, comparison table, Free/Premium tier panels, notes and navigation. Premium remains informational and unavailable for purchase.
- Overrode the dynamic What's New modal and toast styles with the shared visual system; updated auth/page loading overlays, About dialog, focus treatments and responsive behavior.
- Updated Feedback & Suggestions and its type selector to a custom accessible listbox. The hidden select remains the value bridge for existing form generation, copy and GitHub issue actions.
- Updated Terms & Conditions and Dictionary Data Sources page backgrounds, panels, links, notices and mobile text wrapping without changing legal or attribution content.

## Verification and corrections

- Initial browser attempt 47813114433 failed because the test fixture did not dismiss the asynchronously displayed What's New prompt, and a long source identifier could overflow the narrow Data Sources layout. The fixture was corrected to dismiss the prompt before UI interactions; standalone long attribution text/code now wraps safely.
- Follow-up workflow 47813564912 passed 4/4 static Node tests, 2/2 Chromium browser tests and Pages preview checks.
- Final workflow 47817148379 passed JavaScript/test syntax checks, **4/4** static Node tests, **2/2** focused local Chromium tests, **2/2** live Cloudflare Pages Chromium tests, and Cloudflare Pages branch-preview verification. Browser coverage includes global selectors/listboxes, Account menu, Preferences cards and actions, loading, About, What's New, toast, Premium, Feedback custom listbox, Terms, Data Sources and mobile overflow.
- Final Cloudflare Pages check completed successfully for commit b5ee12ee83b926f4d2b5b583bf41280fa06e73d1.

## Reinspection and correction — 2026-12-07

The owner reported that the previously claimed changes were not visible. Reinspection found two verification defects:
- The shared stylesheet was edited after its initial introduction, but the stylesheet URL stayed at revision p1. Browsers could reuse a cached earlier response. All page references now use the cache-busted revision `ui-polish.css?v=3.4.0-p3`; the shell build revision is `u3.4-ui-polish-03`.
- The previous browser suite ran against the local static server and the Cloudflare step only checked that files/links existed. That was not evidence of the deployed rendered UI. A new Playwright suite now opens the actual Cloudflare Pages branch preview and asserts computed styles on live DOM elements.

The reinspection also identified the separate Account sign-in dialog as part of the requested Account UI. It is now styled to match the global navy-gradient surface, including its overlay, dialog panel, Google sign-in action, status and setup notice. The retained legacy Premium information dialog is themed as well; the active Premium Plan button continues to navigate to the standalone Premium page.

Final live validation on application head `b5ee12ee83b926f4d2b5b583bf41280fa06e73d1`:
- 4/4 static Node tests passed.
- 2/2 local Chromium regressions passed.
- 2/2 live Chromium regressions against `https://u3-4-development.swiftdictionary.pages.dev` passed.
- The live suite verifies computed gradient styles and interaction on the deployed selectors, Account menu/sign-in dialog, Preferences cards/fields/dropdowns/actions, loading overlay, About dialog, What's New dialog/sections, notification toast, Premium page, Feedback dropdown/form, Terms and Data Sources; it also checks mobile overflow.
- The final screenshot artifact is available from [workflow #47817148379](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47817148379), artifact `u3-4-ui-polish-live-preview-screenshots`.
- Cloudflare Pages deployment check for final branch head `b5ee12ee83b926f4d2b5b583bf41280fa06e73d1` subsequently completed with **Deployed successfully**. The branch preview URL is `https://u3-4-development.swiftdictionary.pages.dev`.
- The disconnected legacy Workers Builds check for `swiftdictionary-testing` remains red and is not the active hosting path. Two unrelated legacy feature checks also ran because the shell file changed: the Lessons check has a stale assertion for feature-loader revision p76; the Quiz Node tests passed 34/34 but its branch-preview revision polling timed out while the Pages deployment was still in progress. The dedicated UI workflow and active Pages deployment both passed. These unrelated workflow definitions were not changed as part of the visual work.

No Production `main` change, Production Pages deployment, Supabase migration/configuration/data change, or payment behavior was introduced. The active preview remains the branch-specific Cloudflare Pages URL; Production is intentionally unchanged.

## Release boundaries and next state

- Application branch: u3.4-development.
- Final application head: b5ee12ee83b926f4d2b5b583bf41280fa06e73d1.
- Production main, Production deployment, Supabase schema/RLS/RPC/configuration, Staging/Production data and payment/subscription functionality were not changed.
- Phase 5 remains active pending existing owner acceptance and Phase 0 legal/privacy/achievement-state gates. Phase 6 has not started.
