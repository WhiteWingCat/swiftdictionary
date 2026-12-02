# SwiftDictionary U3.3 — Second Games hub and EducationTile feedback pass

Date: 2026-12-02  
Application branch: `u3.3-phase-4-content-pipeline`  
Current PR: [#29](https://github.com/WhiteWingCat/swiftdictionary/pull/29), draft/open  
Current branch head at archive: `53373de75ca4cb15aacc64c20220b749c582f400`  
Latest deployed application/runtime commit: `244b6da95229eec29a7fbfc2aa5dc1b06bd191f2`  
Games runtime cache: `3.3.0-p23`; feature-loader cache: `3.2.1-p20`  
Staging Supabase project: `ivatvkfrtifgfheeaelj`  
Production and `main`: untouched

## Owner feedback

After testing the staging preview, the owner requested:
1. Determine why EducationTile/Daily Lesson animations remained invisible and avoid gambling on a production merge.
2. Render L questions as one missing-letter answer field rather than a row of separate letter inputs.
3. Stack Flashcards above EducationTile, with Recent Games below both.
4. Use a 2×2 layout for short four-option Q answers.
5. Make both game illustrations clickable How to play controls.
6. Open Flashcards in a modal containing all supported recall modes and Weak Memory; remove redundant banner/title/heading content and restyle its controls.
7. Give Recent Games a ten-step pink-to-dark-purple gradient, repeated consistently for each following group of ten.
8. Restyle the non-interactive daily allowance display with dark-purple fill and pink outline.
9. Enlarge and center the EducationTile difficulty prompt; previous/next arrows change the selected difficulty and clicking the difficulty starts the game. Center the title/description and Cancel control with adequate spacing.

## Root-cause assessment: staging versus Production

CSS and JavaScript animations are frontend runtime behavior; they are not enabled by a Production Supabase project. The staging Supabase project does not decide whether CSS keyframes or Web Animations API transitions execute.

The previous delivery did have a cache-invalidation weakness: `games.js` had been revised without synchronizing the feature-loader cache key. That could leave the browser reusing an older runtime even though the branch source had changed. The current runtime and loader keys have now been advanced together, with `index.html`, `build.sh` and cache-routing tests synchronized. The latest runtime is `3.3.0-p23`, loaded through feature-loader `3.2.1-p20`. Explicit Web Animations API transitions now animate the tile set and question panel, with desktop horizontal and mobile vertical choreography plus a reduced-motion fallback.

This is the evidence-based fix; no Production Supabase switch or merge was used to test animations.

## Implemented on the application branch

- Flashcards and EducationTile are rendered in a vertical, full-width stack. Recent Games follows both cards.
- Flashcards opens in a modal rather than expanding its Games card. The modal retains the supported recall modes, duration controls and Weak Memory review. Redundant banner and heading elements are hidden, and modal controls use the dark-purple/pink treatment. Closing returns the user to Games.
- Both game illustrations are keyboard-accessible buttons opening a matching How to play dialog.
- EducationTile difficulty selection is a larger centered carousel-style dialog with previous/next arrows, a clickable selected difficulty, centered text and a spaced centered Cancel control.
- L questions render one text field for the missing letters in order. The existing server-authoritative full-answer evaluation/composition remains unchanged.
- Short four-option Q questions use two columns and two rows; the Submit button spans the full row. Longer options retain the regular one-column layout.
- Explicit tile-set and question-panel Web Animations API transitions supplement the existing board FLIP movement and CSS choreography. Mobile panel/tile motion is vertical; desktop motion is horizontal. Reduced-motion users receive a brief non-motion opacity transition.
- Recent Games rows receive per-row hue/lightness variables: pink on the first row through dark purple on the tenth, then repeat for subsequent groups.
- Daily Games allowance remains a non-interactive display, restyled with dark-purple gradient surface and pink outline.
- Dashboard history, server-authoritative game state, five-second feedback reveal, Game Over/result flow and staging preview labels are retained.

## Files changed

Application/runtime:
- `games.js`
- `js/core/feature-loader.js`
- `index.html`
- `build.sh`
- `README.md`

Regression coverage:
- `tests/browser/u3-3-games-hub.spec.js`
- `tests/cloudflare-build-routing.sh`
- `tests/u3-3-games-runtime.test.cjs`

Important implementation commits include:
- `0be5d8afd4df28efb5ee8de27546d35b2e351204` — primary Games UI and behavior refinements.
- `ab9e54030e9dc62b016a8c2a26b0863ea8ad6605` — corrected Recent Games template concatenation.
- `bc3c3795bf12ca848941e86dbcf9ad7e7894b98e` — gradient and compact answer-grid styling.
- `cedd9fe3768fe9c4ef5c74c3061fd354b7d8419f` — mobile vertical animation choreography.
- `778415254eb90e2b5479638dc181f788fb0fa8fe` and `244b6da95229eec29a7fbfc2aa5dc1b06bd191f2` — cache revisions and Pages application shell.
- `53373de75ca4cb15aacc64c20220b749c582f400` — final cache-contract test revision.

## Deployment and validation

- Cloudflare Pages successfully deployed application commit `244b6da95229eec29a7fbfc2aa5dc1b06bd191f2`.
- Branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/
- Immutable deployment: https://44395651.swiftdictionary.pages.dev
- The latest test-source changes and README-only updates are later commits on the same branch; they do not alter the deployed application artifact.
- Browser regression assertions have been updated for the vertical stack, clickable help icons, Flashcards modal, difficulty carousel navigation, one-field L input, compact Q options and active tile/question animations.
- **Do not claim the updated browser/Node regression suite has passed yet.** No fresh green GitHub Actions run was returned for branch head `53373de75ca4cb15aacc64c20220b749c582f400` during this session. Cloudflare Pages deployment success proves the branch artifact built/deployed; it is not a substitute for the regression suite.
- Owner should hard-refresh the branch preview and verify the new runtime, then test authenticated Flashcards setup/Weak Memory and EducationTile across desktop and mobile.

## Data and release safety

- No new Supabase migration or data write was required for this UI-only follow-up.
- Staging question bank remains 1,080 `status='preview'`, `review_status='pending'` questions; none were promoted or approved.
- Production Supabase, Production Cloudflare Pages, `main` and production settings remain untouched.
- PR #29 remains draft/open. Do not merge or deploy to Production without the separate release validation and explicit owner approval.
- Human linguistic/pedagogical review of the 1,080 preview questions remains outstanding.

## Exact recovery point

- Application branch: `u3.3-phase-4-content-pipeline`
- PR: #29, draft/open
- Current branch head: `632ba85b9b98a2b77c5739d7bd67a5722730dd17`
- Latest deployed runtime commit: `9437b43d95dd29ae824d7e1cd80327ea310bc0c0`
- Runtime/loader cache revisions: `3.3.0-p26` / `3.2.1-p24`
- Staging Supabase project: `ivatvkfrtifgfheeaelj`
- Next action: obtain a fresh green regression run, then owner hard-refresh and test the deployed branch preview. Keep all changes isolated from Production and `main`.


## Flashcards modal prompt styling follow-up

A final interaction review found that Flashcards' setup, result and Weak Memory prompts are mounted in the shared `#flashOverlayRoot` under `document.body`, not inside the Games modal DOM. Styling only descendants of `.games-flashcards-dialog` would therefore leave those prompts in the old dark-blue theme and could place their overlay behind the Games modal. Corrected this by toggling a `games-flashcards-active` body class while the modal is open, raising the shared Flashcards overlay above the Games modal, and applying the same dark-purple/pink border, surface and button treatment to setup/review/result prompts. Closing the modal removes the body class and deactivates the Flashcards overlay.

- Runtime cache now: Games `3.3.0-p26`; feature-loader `3.2.1-p24`.
- Latest Cloudflare Pages deployment succeeded for commit `9437b43d95dd29ae824d7e1cd80327ea310bc0c0`.
- Immutable preview: https://56e3ca2b.swiftdictionary.pages.dev
- Branch preview: https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/
- Current PR head: `632ba85b9b98a2b77c5739d7bd67a5722730dd17`.
- Latest browser/runtime regression remains unverified; no green Actions run was returned for this branch head.


## Daily Learning drawer animation follow-up

The owner also noted that the Daily Lesson/Daily Learning panel appeared to have the same animation issue. Inspection showed that the activity backdrop faded, but the drawer panel itself had a starting `translateX(-100%)` and opacity without an explicit transition/open-state transform. Added a 500ms slide-in/slide-out transition to `.daily-activity-modal`, aligned the existing 500ms close delay, and retained the reduced-motion override. This animation is pure CSS and independent of the Supabase environment. The feature-loader stylesheet cache was bumped to `lessons-ui.css?v=3.1.0-p4`, and its application-shell cache is now `3.2.1-p24`.

The latest successful Pages deployment is commit `9437b43d95dd29ae824d7e1cd80327ea310bc0c0`; immutable preview https://56e3ca2b.swiftdictionary.pages.dev. The latest branch head is `632ba85b9b98a2b77c5739d7bd67a5722730dd17`. Regression tests include a static assertion for the Daily Learning drawer transition; a fresh green Actions run is still outstanding.
