# U3.4 Lessons reconstruction and Dictionary filter dropdowns

> **Historical implementation checkpoint — the vertical Dictionary filter arrangement recorded here is superseded.** The final owner-approved layout is a horizontal row of Topic, All Categories, Alphabet and Saved Words (Chinese omits Topic). See [U3.4 Dictionary and Lessons full owner correction](2026-12-06-u3-4-dictionary-lessons-full-owner-correction.md) for the current design, cache/build fix and final verification.

**Date:** 2026-12-06  
**Owner request:** Restore the original Lessons banner Help & tips control and short description; fully redesign Lessons rather than recolour only Daily Learning; convert Dictionary Topic, Category, Alphabet and language-specific filters into one aligned dropdown column, with Saved words included.

## Development rules and decisions

- Phase 4 is explicitly blocked. Do not proceed until the owner visually accepts Dictionary and Lessons.
- Keep all U3.4 work on the existing cumulative `u3.4-development` branch. No new phase branch.
- Reconstruct the affected page structure where styling patches failed to deliver the intended design. Preserve existing feature behaviour and IDs used by the Lessons/Daily Learning runtimes.
- Keep regression targeted to changed surfaces and dependent language filters; do not repeat Full Chromium or unrelated historical suites.
- No Production/main merge, Supabase changes, README/What's New release updates or Production deployment.

## Lessons reconstruction

The prior Help & tips move was misunderstood. The user only wanted detailed Daily Learning descriptions in Help & tips, not the original control relocated or the banner introduction removed.

- Reconstructed the `#lessonsPage` composition in `index.html`:
  - Banner now contains the Lessons title, localized short introduction and the original circular question-mark Help & tips control.
  - Restored the `? ` button inside the banner at its original action position. The accessible label/title continues to identify Help & tips in English, Chinese and Malay.
  - Added a clear vertical page stack with distinct Daily Learning and Permanent Lessons panels while preserving all runtime IDs, content hosts and lesson reader entry points.
- Updated `lessons.js` to restore localized short banner descriptions for English, Chinese and Malay and keep the visible glyph as `?` while retaining accessible labels.
- Reconstructed the page-level presentation in `lessons-ui.css`, cache revision p6:
  - Strong blue-to-indigo-to-purple banner and complete page composition.
  - Distinct Daily Learning and Permanent Lessons surfaces, section hierarchy and panel spacing.
  - Four activity selectors with a four-column desktop / two-column mobile layout, styled active state and activity panels/cards.
  - Difficulty selector, allowance panel, library surface, topic selector, lesson cards, status chips and responsive mobile layout.
  - Focus and reduced-motion behaviour retained.
- Updated `js/core/feature-loader.js`, `build.sh` and static stylesheet revision contract to `lessons-ui.css?v=3.4.0-p6`.

## Dictionary dropdown reconstruction

- Replaced the visible multi-row button filter presentation with a single vertically aligned `#dictionaryFilterColumn` containing custom keyboard-accessible website dropdowns (the shared trigger/listbox UI, not native browser popup menus):
  1. Topic
  2. Category / Part of speech
  3. Alphabet / Pinyin initial
  4. Saved words
- Controls use the existing course-specific filter behaviour as their source of truth. Legacy filter rows remain hidden as implementation sources; the visible dropdowns dispatch the corresponding existing filter actions rather than duplicating filtering logic.
- English: topic, part of speech and alphabet dropdowns.
- Malay: localized Topik and Golongan kata dropdowns plus alphabet.
- Chinese: character-category and Pinyin-initial dropdowns.
- Updated the filter UI labels and visibility by selected course. The topic selector is hidden for Chinese; category and alphabet labels adapt to the selected course.
- Corrected `malay-category-filters.js` to insert its topic/word-class source rows beside the Chinese source row inside the hidden wrapper, rather than incorrectly assuming those rows are direct children of the panel.
- Exposed English and Malay filter reset APIs and connected them to Clear all so language-specific Topic/Category selections, alphabet, search and Saved words reset together.
- Extended `js/core/global-language-selectors.js` to enhance the three Dictionary selectors with the existing custom keyboard-accessible trigger/listbox UI. Preserved wrapper IDs and visible captions, styled the dropdown options in the current blue-purple theme, and synchronized selected labels after course changes and Clear all.
- Added explicit hidden-state styling for the Chinese course's hidden Topic selector.

## Regression updates

- `tests/browser/u3-4-lessons.spec.js`: verifies restored banner description and question-mark control, responsive banner position, the complete Lessons layout, and English/Malay/Chinese dropdown selections including Clear all.
- `tests/browser/u2-9-0-english-categories.spec.js`: migrated English topic/POS tests to the visible dropdown controls.
- `tests/browser/update-2-7-0-chinese-filters.spec.js`: migrated Chinese pinyin/category tests to the visible dropdown controls; combined category+pinyin test now waits for and asserts the selected category state before checking result cards.
- `tests/browser/u3-4-dictionary.spec.js`: migrated filter interactions to dropdowns while retaining filter summary, mobile sheet, clear-all and word-detail coverage.
- Updated static Lessons contracts and Phase 2/Phase 3 path-scoped workflows to include the English and Malay filter modules.

## Verification

- Latest Phase 3 Lessons/shared-shell workflow: **47637510752 — passed**. Static/runtime/content contracts passed and focused Playwright browser tests passed **13/13** with the custom Dictionary dropdown UI.
- Latest Phase 2 Dictionary/language workflow: **47637525458 — passed** on exact latest head `16b39acb8b9e58bf1eb500b10bec1200c78f90f4`: Dictionary/English/Chinese regressions **20/20 passed** and favourites/collections **7/7 passed**.
- Cloudflare Pages deployment for exact latest head `16b39acb8b9e58bf1eb500b10bec1200c78f90f4`: **success**. Preview URL: `https://1d645362.swiftdictionary.pages.dev`; stable branch preview: `https://u3-4-development.swiftdictionary.pages.dev`.
- A legacy Workers Builds check for `swiftdictionary-testing` appeared and failed; this is the disconnected/unused integration documented in the standing rules. It is not the active Pages deployment and was not used or treated as a blocker.
- No Full Chromium or unrelated historical regression was run. The relevant focused browser suites, static contracts and affected language/favourites suites were run.

## Current state

- Latest application branch head: `16b39acb8b9e58bf1eb500b10bec1200c78f90f4`.
- `u3.4-development` is 218 commits ahead of `main`, 0 behind. Production `main` remains unchanged at `87a8b864350001a6a5ecad364b4f9e715fc3a402`.
- No additional development branch, PR, main merge, Production deployment or Supabase modification.
- Phase 4 remains blocked until the owner reviews the latest Pages preview on desktop and mobile and explicitly accepts the Dictionary and Lessons appearance.
