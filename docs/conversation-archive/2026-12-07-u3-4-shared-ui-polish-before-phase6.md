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
- Final workflow 47813900616 passed JavaScript/test syntax checks, **4/4** static Node tests, **2/2** focused Chromium tests, and Cloudflare Pages branch-preview verification. Browser coverage includes global selectors/listboxes, Account menu, Preferences cards and actions, loading, About, What's New, toast, Premium, Feedback custom listbox, Terms, Data Sources and mobile overflow.
- Final Cloudflare Pages check completed successfully for commit 4f7c247f74496d30694c9a78407932eb3eca1b10.

## Release boundaries and next state

- Application branch: u3.4-development.
- Final application head: 4f7c247f74496d30694c9a78407932eb3eca1b10.
- Production main, Production deployment, Supabase schema/RLS/RPC/configuration, Staging/Production data and payment/subscription functionality were not changed.
- Phase 5 remains active pending existing owner acceptance and Phase 0 legal/privacy/achievement-state gates. Phase 6 has not started.
