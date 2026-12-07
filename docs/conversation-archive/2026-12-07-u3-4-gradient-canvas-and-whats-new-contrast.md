# U3.4 follow-up — full-page gradient and What's New contrast — 2026-12-07

## Owner feedback

After reviewing the visible U3.4 Dictionary-theme changes, the owner noted that several standalone pages still retained a dark global canvas rather than the Dictionary page's blue-to-purple gradient. The About SwiftDictionary prompt was explicitly excluded because it is a prompt. The owner also requested white text in What's New and a visual update to its “×” close button.

## Implementation

- Promoted the canonical Dictionary panel gradient `linear-gradient(145deg,#1d3558 0%,#29365f 55%,#342d50 100%)` to the full-page canvas of Premium Plan, Feedback & Suggestions, Terms & Conditions and Dictionary Data Sources.
- Aligned standalone page headers with the same blue-to-purple gradient so the global surface reads as one continuous theme.
- Kept the About SwiftDictionary prompt unchanged as requested. Existing About dialog surface treatment remains its own prompt panel.
- Set What's New intro copy, section list items and empty-state text to white with a subtle dark text shadow for legibility.
- Rebuilt the What's New close control as a rounded gradient button with a white “×”, visible lower/drop shadow, hover/pressed states, keyboard focus ring and reduced-motion support.
- Advanced the shared stylesheet cache to `ui-polish.css?v=3.4.0-p9` across the app shell and all four standalone pages; advanced the shell build revision to `u3.4-ui-polish-09`.
- Added static and Chromium regressions for p9 cache usage, full-page gradient backgrounds, white What's New text, close-button gradient/radius and responsive standalone layouts.

## Verification

- Workflow [#47823888841](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47823888841) passed.
- Focused local browser regression: **2/2** passed.
- Cloudflare Pages preview asset/cache verification: **passed**.
- Actual Cloudflare Pages live Chromium regression: **2/2** passed, including the four standalone pages, What's New text/close button and mobile overflow.
- Screenshot artifact: [16060964637](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47823888841/artifacts/16060964637).
- An earlier run exposed a stale test expecting the old solid dark canvas. The test was updated to assert the new gradient background; the subsequent full workflow passed. The first p9 run also exposed test-regex escaping in the new static checks, which was corrected before the successful run.

## Release boundary

- Application branch: `u3.4-development`
- Final tested app commit: `2f07be6cc03f66a4882d62ad6859638b0cc86939`
- Shared stylesheet: `ui-polish.css?v=3.4.0-p9`
- Preview: https://u3-4-development.swiftdictionary.pages.dev
- Documentation branch: `docs/master-development-record`
- No Production `main` merge/deployment, Production or Staging Supabase change, data change, payment behavior or Phase 6 work was introduced.
- Phase 6 remains unopened; this correction only advances the pre-Phase-6 visual acceptance work.
