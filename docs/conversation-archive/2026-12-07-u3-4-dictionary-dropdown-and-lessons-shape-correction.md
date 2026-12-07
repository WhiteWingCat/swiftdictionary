# U3.4 Dictionary dropdown and Lessons shape correction

**Date:** 2026-12-07  
**Application branch:** `u3.4-development`  
**Verified branch head:** `dcd7ab0bfc56fc2eedb6b0c91be170cbb5b60e9c` (358 commits ahead, 0 behind `main`)  
**Production main:** `87a8b864350001a6a5ecad364b4f9e715fc3a402`

## Owner feedback addressed

1. **Dictionary filter dropdown clipping:** the custom selector listbox is now positioned relative to the viewport rather than constrained by the filter row or mobile sheet. It calculates available space, opens above the trigger when appropriate, remains above the mobile sheet, and repositions on scroll/resize. The filter row itself no longer clips overflow. Desktop pill placement and labels are unchanged.
2. **Lesson introduction prompt:** removed the redundant Close button and retained one **Dismiss** action. The existing Escape-key and backdrop-click close behaviours remain available. The actions row is no longer sticky and has no rectangular background/padding surface behind the button.
3. **Daily Learning tabs/panel:** tabs are independent fully rounded pills, with wrapping on mobile; the panel now has rounded corners on all four sides and a visible gap below the tabs. No more connected/cut-off tab-panel silhouette.
4. **Activity side panel:** removed the background rectangle behind the Back to Lessons and × controls. Grouped Mark activity complete / Abandon session into a flex action row with a 14px gap. Existing event selectors remain unchanged.
5. **Permanent Lessons:** restored one lesson per row at all viewport widths.
6. **Lessons typography:** applied a subtle 1px/2px dark text shadow throughout the Lessons page, lesson reader, activity drawer and introduction dialog.

## Implementation

- `index.html`: removed the duplicate intro button, retained Dismiss, focused Dismiss when opening the prompt, removed the old Close click handler, made the intro actions surface transparent, and removed clipping overflow from the Dictionary filter row.
- `js/core/global-language-selectors.js`: custom dropdowns use viewport-fixed positioning with available-space calculation and scroll/resize repositioning. Asset version bumped to p2.
- `daily-learning.js`: grouped complete/abandon buttons in `.daily-drawer-footer-actions`, preserving their data attributes and handlers.
- `lessons-ui.css`: independent pill-shaped Daily Learning tabs, full-radius panel, transparent drawer and intro action rows, footer gap, one-column Permanent Lessons grid, and subtle text shadows. Stylesheet cache bumped to p16.
- `js/core/feature-loader.js`, `build.sh`, static contracts and Phase 3 workflow now use Lessons CSS p16. Feature loader remains p73 and Daily Learning JS p14.
- Browser tests now verify dropdown viewport geometry/z-index, a single intro action, full-round tabs/panel, one lesson per row, text shadow, transparent drawer header and footer button gap.

## Verification

| Check | Result | Evidence |
|---|---:|---|
| Phase 3 Lessons/shared-shell browser suite | **14/14 passed** | GitHub Actions run [#47745746029](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47745746029) |
| Phase 3 syntax/static/runtime/content contracts | **Passed** | Same run; actual `build.sh` Cloudflare preview asset rewrite passed |
| Cloudflare Pages branch preview asset verification | **Passed** | Same run; expected branch preview, feature-loader p73, global selector p2, Lessons CSS p16 and Daily Learning JS p14 verified |
| Phase 2 Dictionary/English/Chinese browser suite | **21/21 passed** | GitHub Actions run [#47745476135](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47745476135) |
| Favourites/Collections regression | **7/7 passed** | Same Phase 2 run |
| JavaScript/source syntax | **Passed** | Phase 3 syntax step and static contracts |

### Regression diagnosis

- The first Phase 3 attempt correctly caught two test selectors still expecting Lessons CSS p15 after the stylesheet moved to p16. The browser fixtures were updated to p16. The corrected run then passed 14/14.
- Earlier failed runs also included static checks still expecting p15; those were updated to p16. No application runtime defect was indicated by those stale cache-version assertions.
- The Dictionary Phase 2 run passed after the viewport-fixed dropdown change, including mobile filter interaction.
- No Full Chromium or unrelated historical suite was run; the focused Playwright suites cover the changed components.

## Current gate and protected scope

- Owner review of this corrected preview is pending. **Phase 4 must remain blocked** until the owner approves Dictionary and Lessons.
- No main merge, Production Pages deployment, Supabase schema/data/RLS/RPC/configuration change, Staging data change, README/What's New release update or release PR was made.
- Work remains on the existing cumulative `u3.4-development` branch; no new feature branch was created.
- Preview: `https://u3-4-development.swiftdictionary.pages.dev/`.
