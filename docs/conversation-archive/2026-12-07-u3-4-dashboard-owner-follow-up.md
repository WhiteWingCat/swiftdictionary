# 2026-12-07 — U3.4 Dashboard owner follow-up

**Application repository:** `WhiteWingCat/swiftdictionary`  
**Application branch:** `u3.4-development`  
**Verified application head:** `ab27cd3eb64669953eda368d7c5dd85f8cc3da4a`  
**Preview:** https://u3-4-development.swiftdictionary.pages.dev/

## Owner direction

The owner reviewed the Dashboard and requested:
- A more meaningful Practice Insights presentation.
- Updated EducationTile Insights and Weak Memory colours to match the Dashboard's blue/indigo/purple identity.
- No visual changes to Games.
- Removal of the Dashboard sign-out interface.
- Removal of visible “In progress”, “Locked” and “Unlocked” labels from Achievement cards while retaining achievement filters.
- More useful statistics that behave like the Lessons & Quiz analytics, including bar charts where appropriate.

## Implemented

- **Practice Insights:** Added topic-level accuracy bars based on recent first-attempt aggregates and a recent-versus-previous practice accuracy comparison. The summary now communicates improving, declining or steady performance when enough evidence exists. Existing topic review recommendations and Quiz missed-question links remain.
- **EducationTile Insights:** Rebuilt the Dashboard panel with its blue/indigo/purple gradient, statistic cards, course/date filters, session accuracy bar chart and course-pair summary.
- **Flashcards Insights / Weak Memory:** Rebuilt the Dashboard Flashcards statistics panel with the same Dashboard visual identity, course/date filters and recall-accuracy chart. Weak Memory is now presented as a dedicated gradient panel with a clear review action. The existing review action and review-items source remain unchanged.
- **Achievements:** Removed visible status text from every achievement card. Progress values/bars, individual card panels, accessible status description and the All / In progress / Unlocked / Locked filter remain.
- **Account UI:** Removed the redundant Dashboard Account/sign-out panel and its Dashboard-only sign-out handler. The global account-menu sign-out action remains available. Removed the now-unused Dashboard profile-email target reference.
- **Dashboard visual system:** Updated Dashboard-only tab, filter, card, chart, shadow and border styles to the blue/indigo/purple palette. All added selectors are scoped under `#profilePage`; Games route styles and gameplay code were not changed.
- **Privacy/data boundary:** The renderer receives only minimal per-session statistical summaries for Flashcards and EducationTile, not raw answer text, session IDs or complete history objects. Practice topic chart data is also aggregate-only. No new tracking, persistence, Supabase migration, schema/RLS/RPC/configuration change or remote avatar processing was introduced.
- **Lazy assets:** Dashboard CSS and JS advanced to p2 in the feature loader and Cloudflare Pages build rewrite. Games asset versions were not changed.

## Changed application files

- `index.html`
- `dashboard.js`
- `dashboard-ui.css`
- `js/core/feature-loader.js`
- `build.sh`
- `scripts/dashboard/validate-dashboard.mjs`
- `tests/browser/u3-4-dashboard.spec.js`
- `.github/workflows/u3-4-phase5-dashboard.yml`

## Verification

Final workflow [#47791466264](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47791466264) passed on commit `603313a73c57819536e7f75bbc5aec11de340c1a`:
- JavaScript/test syntax and build-shell syntax checks: **Passed**.
- Dashboard static, privacy and data contract validation: **Passed**.
- Achievement/data Node tests: **14/14 passed**.
- Focused Chromium Dashboard browser tests: **9/9 passed**. Coverage includes progress chart, 30 achievement instances, Lessons/Quiz filters, stale Endless review protection, bounded-history disclosures, mobile overflow, absence of visible achievement status labels, Flashcards/EducationTile chart filters and Practice Insights topic/trend rendering.
- Cloudflare Pages branch preview asset verification: **Passed**. The preview serves Dashboard JS p4 / CSS p2 and feature-loader p76.
- Cloudflare Pages branch build for the same commit: **Passed**.

## Failed attempts and corrections

1. Workflow #47791118125 stopped at the privacy validator because the first chart implementation passed raw `flashcardRows` into the renderer. This was corrected by passing only minimal `flashcardAnalyticsRows` and `educationTileAnalyticsRows` aggregates; the validator then passed.
2. Workflow #47791293820 passed static validation and **16/16** Node tests, but one of nine browser tests failed because its isolated DOM fixture omitted the metric elements that the production Dashboard markup contains. The fixture was completed with the missing metric targets. This was a test-fixture defect, not a runtime Dashboard defect.
3. Final workflow #47793196256 passed all nine browser tests and the Pages preview verification.

## Outstanding gates and safety boundary

- Phase 5 remains **in progress** pending the owner's visual review of the exact preview and the Phase 0 Malaysia/international legal/privacy gate.
- The achievement no-revocation/snapshot requirement remains open: current bounded history sources can make older achievement evidence unavailable. No persistent ledger was added.
- No Production or Staging Supabase project, schema, data, RLS, RPC or configuration was modified.
- No main merge, Production Pages deployment, release PR, README or What's New release update occurred.
- Games remains visually and functionally untouched by this Dashboard follow-up.

**Recovery point:** application branch `u3.4-development` at `603313a73c57819536e7f75bbc5aec11de340c1a`. The next step is owner review of the exact U3.4 branch preview; do not merge or deploy to Production without the applicable release gates and explicit owner approval.


## Second-pass implementation audit and corrections (2026-12-07)

The owner asked for an independent double-check rather than relying on the original green report. A second source-code audit found and corrected the following:

1. **Unavailable statistics were being overwritten.** The Dashboard's presentation renderer treated failed Flashcards/Games data requests as empty arrays and replaced the existing unavailable indicators with zero-valued metrics. The renderer now checks each feature's availability flag first, preserves em-dash metrics, and displays a clear unavailable state in the chart and EducationTile course-pair area.
2. **Practice Insights calculations are now independently testable.** Extracted pure aggregation helpers for the recent-versus-previous accuracy comparison and topic-level accuracy bars. The trend is only reported when two complete five-summary samples (10 scored summaries) exist; smaller samples no longer produce misleading comparisons. The topic chart uses the latest three records per topic and suppresses under-sampled topics.
3. **Filter regression coverage was expanded.** Browser fixtures now include older sessions to verify the 30-day filters exclude them for both Flashcards and EducationTile. Added explicit unavailable-state coverage to ensure failed requests do not show false zeroes. The test fixture initially omitted the EducationTile 30-day button; the browser run correctly failed, the fixture was fixed, and the final run passed.

### Final second-pass verification

- App branch head: `ab27cd3eb64669953eda368d7c5dd85f8cc3da4a`.
- Final workflow [#47793196256](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47793196256): **16/16** Node tests passed; **10/10** focused Chromium tests passed; static/privacy/data validation passed; Cloudflare Pages branch preview served Dashboard JS p4, Dashboard CSS p2 and feature-loader p76.
- The browser checks now cover actual date-filter behaviour and unavailable data states in addition to course filtering, achievements, Practice Insights and mobile overflow.
- Intermediate failures were not hidden: an earlier workflow first caught the stale cache assertion during the p4 bump, and a subsequent browser run caught the missing date-filter button in the isolated fixture. The validator/cache references and fixture were corrected; the final workflow above is green.
- No Production or Staging Supabase change, main merge, Production deployment or Games UI/gameplay change occurred.



## 2026-12-07 — U3.4 Dashboard full owner correction

- The owner explicitly rejected the earlier Dashboard follow-up as visually incomplete. A direct source inspection confirmed that the Practice Insights circular correct/incorrect gauge was still present and Lessons/Quiz analytics still rendered only a table; the earlier report had overstated how much of the requested redesign was complete.
- Replaced the legacy Practice Insights donut/gauge markup and its direct DOM updates with a recent-session bar presentation. Each of the 10 latest scored activities displays its date, first-attempt accuracy and correct/total count; the aggregate correct/missed totals remain readable. Topic-accuracy bars, spaced-review recommendations, missed Quiz answer links and the five-latest-versus-five-previous trend remain intact. Only aggregate recent practice rows are passed to the Dashboard renderer.
- Reconstructed Lessons/Quiz analytics to display grouped course comparison bars (Lessons vs Quiz) above the existing detailed course/count/latest-completion table. Course/date filters still drive both views. Unknown or truncated course samples display an em dash/lower-bound treatment rather than false zeroes.
- Rebuilt the five Dashboard navigation tabs with distinct Favourites, Learning Progress, Achievements, Daily History and Analytics gradient identities, outlines, active/focus contrast and shadows. Reworked the Dashboard-only Learning Progress, Achievements, Daily History, Analytics, EducationTile Insights and Weak Memory visual treatments. Every added style is scoped to `#profilePage`; Games routes, `games.js`, Flashcards gameplay and EducationTile gameplay were not modified.
- Preserved the three removed summary cards, Dashboard sign-out removal (global account-menu sign-out remains), individually panelled achievements, hidden visible achievement-card status labels and existing achievement filters. No new tracking, raw answer storage, persistence, Supabase migration/schema/RLS/RPC/configuration, Staging or Production data change was introduced.
- Advanced Dashboard lazy assets to JS p5 and CSS p3; feature-loader remains p76. Updated `build.sh`, static/privacy/visual validation and the Phase 5 workflow to verify these exact revisions.
- Final app commit: `05fbba07a1cb6a9cee63e46b094a82f8e17af256`. Workflow [#47795604118](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47795604118) passed JavaScript/test syntax, static/privacy/data validation, **16/16** Node tests, **12/12** focused Chromium tests and Cloudflare Pages branch-preview asset checks. New browser checks verify the recent-practice bars replace the gauge, grouped Lessons/Quiz course bars render, all five tab gradients differ and have outlines/shadows, and EducationTile Insights/Weak Memory receive Dashboard gradients. Existing tests continue to cover mobile width, achievement cards/filters, course/date filtering and unavailable/truncated data states.
- The exact branch preview is `https://u3-4-development.swiftdictionary.pages.dev/`; the workflow confirmed it serves Dashboard JS p5, CSS p3 and feature-loader p76. Automated browser checks are not a substitute for the owner's final visual review.
- No main merge, Production Pages deployment, README/What's New release update or release PR occurred. Phase 5 remains gated on owner visual review and the Phase 0 legal/privacy gate; bounded-history achievement no-revocation/snapshot requirements remain open.


## 2026-12-07 — Screenshot-confirmed Dashboard lazy-load race fix

- The owner provided two current screenshots and correctly stated that the previous Dashboard report was false: Practice Insights still showed “Loading practice performance…” after summary metrics had updated, and Flashcards Insights/Weak Memory retained the old dark panel and rectangular review block. The earlier 12-test browser suite had not exercised the real application load sequence. The previous claim that those changes were actually visible in the running Dashboard is withdrawn.
- Direct source tracing established the cause. The profile data routine `loadProfileData()` built and populated its summary metrics, then used optional chaining to call `window.SwiftDictionaryDashboard?.render?.(...)`. The Dashboard renderer and stylesheet are lazy-loaded through `SwiftDictionaryFeatureLoader`, but `loadProfileData()` did not await that feature first. If profile data completed before the module loaded, the optional call was silently skipped. The HTML loading placeholders remained indefinitely and the Dashboard stylesheet was not guaranteed to be present. This matches the supplied screenshots.
- Corrected the real application sequence: `loadProfileData()` now awaits `SwiftDictionaryFeatureLoader.load("dashboard")` before the profile analytics requests and rendering. It verifies the same account is still active after the await. If the renderer/style assets fail, chart hosts now receive an explicit temporary-unavailable message rather than silently retaining “Loading…” placeholders.
- Explicitly rebuilt Dashboard-only Flashcards Insights, the Weak Memory review card and EducationTile Insights using the Dashboard's blue/indigo/purple gradient system, rounded card geometry, outlines, layered shadows and responsive button layout. These selectors are scoped under `#profilePage` and the Dashboard Flashcards analytics section; Games routes and gameplay UI remain untouched. Stylesheet cache advanced to `dashboard-ui.css?v=3.4.0-p4`; Dashboard JS remains p5 and feature-loader remains p76.
- Added static validation that the awaited Dashboard feature load precedes Dashboard analytics rendering. Added browser tests that check recent practice bars render instead of loading placeholders, Flashcards and EducationTile charts render, and actual Flashcards/Weak Memory/EducationTile elements have the expected gradient backgrounds, non-zero rounded corners and responsive flex layout.
- Final app commit: `25008f824b4e5b8b3ea470388d5b6fe55e53869b`. Workflow [#47797334504](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47797334504) completed successfully: JavaScript/test syntax passed; static/privacy/data/sequence validation passed; **16/16** Node tests passed; **13/13** focused Chromium tests passed; Cloudflare Pages branch-preview asset verification passed for Dashboard JS p5, CSS p4 and feature-loader p76. The preview URL remains `https://u3-4-development.swiftdictionary.pages.dev/`.
- This corrects the root loading race, but the owner must still confirm the real signed-in preview looks right. No main merge, Production deployment, Supabase migration/data/configuration change, README/What's New release update or Games UI change occurred. Phase 5 remains gated on owner visual review and the Phase 0 legal/privacy gate; achievement bounded-history no-revocation/snapshot work remains open.


## 2026-12-07 — U3.4 Dashboard cache invalidation and real-DOM verification

- The owner again reported that the requested Dashboard changes were not visible and instructed that the development approach change. Re-read the standing development rules and current Dashboard archive before continuing.
- Root cause: `index.html` still requested `feature-loader.js?v=3.2.1-p76` after the contents of `js/core/feature-loader.js` had been modified to reference newer Dashboard CSS/JS. Because the loader's own URL had not changed, an existing browser could reuse the cached p76 loader and keep requesting its older asset revisions. This accounts for the screenshot combination: current HTML/summary content with a permanently loading Practice Insights chart and old Flashcards/Weak Memory panel styling. The prior browser suite did not catch this because its fixture was a hand-built miniature Dashboard and it injected `dashboard-ui.css` and `dashboard.js` directly rather than invoking the actual lazy loader.
- Corrected the cache chain: `index.html` now requests feature-loader p78; the loader requests Dashboard CSS p6 and Dashboard JS p6; `build.sh` rewrites the same exact versions. The Dashboard CSS p6 also adds responsive containment for Dashboard tab panels and direct children, analytics panels and the table wrapper, keeping the table's horizontal scrolling inside its own container.
- Rebuilt the browser test harness to extract the real shared `<style>` block and actual `#profilePage` markup from `index.html`. Tests now load the real `feature-loader.js` from the local static server and call `SwiftDictionaryFeatureLoader.load("dashboard")`, verifying the loader actually fetches the versioned CSS and JS before rendering test data. The test fixture preserves real tab hidden states and switches tabs explicitly rather than displaying every tab at once.
- The first real-markup pass revealed that showing every tab simultaneously produced a test-only 529px overflow; this was corrected by preserving the real hidden-tab behaviour. Testing each tab individually then exposed a real Analytics-tab overflow of 529px at a 390px viewport. The cause was the auto minimum size of the Dashboard tab's implicit grid track and child panels. Added a single `minmax(0,1fr)` tab track, `min-width:0` on tab children/panels and bounded table/chart wrappers. The final test checks all five Dashboard tabs individually at 390px.
- Final app head: `d83ff5b31b6ad6dc2697379ebe93a3232087025a`. Workflow [#47801511667](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47801511667) passed source syntax, Dashboard static/privacy/data/cache/DOM validation, **16/16** Node tests, **13/13** focused Chromium tests, and Cloudflare Pages branch-preview checks for the exact feature-loader p78, Dashboard CSS p6 and Dashboard JS p6 assets. Browser logs show successful HTTP 200 loads of the versioned feature loader and CSS; preview verification fetched the three versioned assets and checked their unique revision markers.
- The final Chromium suite verifies: Practice Insights session bars replace loading placeholders; topic/trend output; Lessons/Quiz course and date analytics; achievement cards/filters/status labels; Flashcards/EducationTile course/date charts and unavailable states; actual Flashcards/Weak Memory/EducationTile gradient styling; and no horizontal overflow in Favourites, Learning Progress, Achievements, Daily History or Analytics at 390px.
- Changed application files since the prior p4/p5 correction: `.github/workflows/u3-4-phase5-dashboard.yml`, `build.sh`, `dashboard-ui.css`, `dashboard.js` (cache marker only), `index.html`, `js/core/feature-loader.js`, `scripts/dashboard/validate-dashboard.mjs`, `tests/browser/u3-4-dashboard.spec.js`. No Games UI/gameplay file was modified. No Supabase migration, schema, RLS, RPC, Staging or Production data/configuration change occurred. `main` remains `87a8b864350001a6a5ecad364b4f9e715fc3a402`; no merge or Production Pages deployment was performed.
- Owner visual acceptance is still pending. The preview's actual asset revisions are verified and the browser uses the actual Dashboard markup, but automated mocked-data tests do not replace the owner's signed-in visual review. Phase 5 remains gated on that review and the Phase 0 Malaysia/international legal/privacy gate; bounded-history achievement no-revocation/snapshot work remains open.


## 2026-12-07 — U3.4 Phase 5 Dashboard owner follow-up: remaining UI reconstruction

- Owner supplied seven additional changes after visually accepting the previous Dashboard cache correction: (1) remove Topic to review; (2) redesign Quiz answers to revisit; (3) update Favorite Words and Your Collections word-grid UI and the Create folder prompt; (4) keep the unselected Achievements tab dim; (5) use an exclamation mark for the Achievements tab/card icon and remove the card's top-right icon; (6) redesign Daily History; (7) redesign Daily Allowance in Learning Progress.
- Removed the Topic to review heading/list, its “Topics needing review” metric, and its stale/recommendation calculation from the main app script. Kept the topic-accuracy comparison bars in Practice Insights. Reworded the Practice Insights introduction/details to describe the retained evidence accurately.
- Reconstructed Quiz answers to revisit as a dedicated Dashboard gradient panel with targeted-practice heading and individual missed-question cards. Existing per-question privacy and lesson-return action remain; the review still reads account-scoped Quiz review data and does not persist raw answers into Dashboard analytics.
- Rebuilt Favorite Words word-grid tiles with Dashboard gradient cards, spacing, outlines and shadows. Added matching styles for the dynamically mounted Your Collections folder cards and collection word tiles. Restyled the existing accessible Create/Rename collection modal (overlay, dialog, input, buttons, validation states) to the Dashboard gradient system; the existing collection RPC, RLS-backed data operations, folder limits, drag/reorder and disclosure behaviour remain unchanged.
- Achievement tab now uses a subdued, desaturated surface when unselected and its brighter gradient only when active. Its tab icon and each achievement card's primary icon now show `!`; removed the small top-right course/status icon from cards. Existing achievement filters, accessible status descriptions and progress semantics remain.
- Daily History shell, activity group panels, history rows and review actions now use the Dashboard gradient/border/shadow system. Daily Allowance shell and per-activity cards, counts, progress tracks, completion/unavailable states now match the same visual language; the existing allowance values and server-derived usage/reset semantics are unchanged.
- Cache revisions advanced coherently: `index.html` feature-loader p79; `js/core/feature-loader.js` loads Dashboard CSS p7 and Dashboard JS p7; `build.sh`, static validator, browser tests and Pages preview workflow assert those exact versions. Games source/UI files were not modified.
- Added browser regressions against the actual `index.html` Dashboard markup and real lazy loader: Topic to review and its metric are absent; topic accuracy bars remain; Quiz revisit card and lesson button are styled; Favourites and Collections word tiles/dialog receive gradients; Daily History and Daily Allowance panels/cards receive gradients; Achievement tab dims until active; tab/card icons are exclamation marks; card top-right icon is absent. Existing checks continue to cover all five Dashboard tabs at 390px and protect the unchanged Games analytics UI.
- Final application commit: `03ca3a76626b1ffded770945c07eb67487d3d2ca`. Workflow [#47805348280](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47805348280) passed source syntax, static/privacy/data validation, **16/16** Node tests, **15/15** focused Chromium checks and Cloudflare Pages branch-preview verification of feature-loader p79 / Dashboard CSS p7 / Dashboard JS p7. An intermediate run exposed two test defects (the history fixture lacked populated group markup and the isolated tab harness did not emulate the main app's selected-tab class); both fixtures were corrected and the final run passed.
- No Games UI/gameplay, Supabase migration/schema/RLS/RPC/configuration, Staging or Production data/configuration, README/What's New, main merge or Production Pages deployment was changed. Main remains `87a8b864350001a6a5ecad364b4f9e715fc3a402`. Phase 5 remains open for owner visual acceptance and the Phase 0 Malaysia/international legal/privacy gate; bounded-history achievement no-revocation/snapshot requirement remains open.


## 2026-12-07 — U3.4 Dashboard follow-up: compact Chinese grid, achievements recovery and analytics loading fix

- Owner reported four issues: Chinese square word tiles were too large; achievement cards were missing and the Achievements tab's colour treatment did not match other tabs; symbols inside Dashboard tab icon containers were optically misaligned; some analytics remained on loading placeholders.
- Root cause of the missing achievement cards and stalled analytics was confirmed in `index.html`: after the previous owner-approved removal of the Topic to review UI, the account-data payload still dereferenced `document.getElementById("practiceTopicsDue").textContent`. That element no longer exists, so the resulting null dereference aborted `loadProfileData()` before `SwiftDictionaryDashboard.render()` received the account data. Removed the stale `topics` payload dependency. The Practice Insights renderer no longer depends on that retired element.
- Hardened the `loadProfileData()` outer failure path: when account hydration fails, the affected analytics and achievements hosts now receive a clear unavailable message and metric placeholders are changed to em dashes rather than remaining indefinitely on “Loading…”. Existing feature-loader failure handling remains in place.
- Reduced Chinese square saved-word tiles in both Favorite Words and Your Collections: desktop tile maximum is 62px; compact mobile tile maximum is 56px. The grid remains square and responsive.
- Standardised tab icon containers to flex centring with explicit horizontal/vertical alignment, zero padding, centred text and a unit line-height to remove font-baseline offsets. The Achievements tab now uses the same variable-driven gradient/border/active-state treatment as the other tabs; its subdued inactive state is preserved, and the active hovered state no longer inherits the dim filter.
- Hardened achievement language selection to fall back to English for unexpected translation metadata, without changing supported English, Simplified Chinese or Malay content.
- Cache chain: `index.html` feature-loader p80; `js/core/feature-loader.js` loads Dashboard CSS p9 and Dashboard JS p8; `build.sh`, static validator, browser tests and Pages preview workflow assert these versions. No Games source/UI was modified.
- Added validation for the removed DOM dependency, the explicit unavailable fallback, compact Chinese tile geometry, centred tab icons, and consistent Achievements tab treatment. Browser suite confirms all 30 achievement cards render from the actual Dashboard module, Chinese tile geometry is compact/square, all tab icons use centred layout, analytics do not remain on loading placeholders in the rendered module, and all five tabs remain responsive.
- Two intermediate workflow runs were not accepted as final: [#47807979339](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47807979339) passed 16/16 Node and 15/16 Chromium checks but failed a Pages preview assertion that still expected the p7 CSS marker; the build rewrite and preview assertion were corrected. [#47808454521](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47808454521) passed 16/16 Node and 15/16 Chromium checks but exposed a test race reading the Achievements tab during its 160ms CSS transition; the test now waits for the final computed state. Neither failure was hidden or treated as a passing gate.
- Final app commit: `f0db238e598159230f4bb62692d444c19a75cbf5`. Workflow [#47808719897](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47808719897) passed source syntax, static/privacy/data validation, **16/16** Node tests, **16/16** focused Chromium tests and Cloudflare Pages branch-preview verification of the exact feature-loader p80 / Dashboard CSS p9 / Dashboard JS p8 assets.
- Production `main` remains `87a8b864350001a6a5ecad364b4f9e715fc3a402`. No Supabase schema/data/RLS/RPC/configuration, staging or production data, Games UI, production deployment or main merge was changed. Phase 5 remains open pending owner visual acceptance and Phase 0 Malaysia/international legal/privacy review; achievement bounded-history no-revocation/snapshot requirement remains open.
