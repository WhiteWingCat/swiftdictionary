# U3.3 third Games hub and EducationTile feedback pass — 2026-12-02

## Owner feedback scope

The owner supplied twelve follow-up requirements after testing the latest U3.3 staging preview:

1. Q and T answers must retain a visible selected state.
2. The nine-tile EducationTile board needs a real entrance/exit transition, not only a question-panel fade.
3. Tiles must pop when correct, shake when incorrect, and pop again when a green tile is replaced.
4. L questions must accept the complete word, not only the missing letters.
5. Dashboard Analytics must include EducationTile performance statistics, distinct from Daily History.
6. Flashcards and EducationTile titles should sit beside their icons and be slightly larger.
7. Recent Games gradient should be darker and less bright.
8. Recent Games must identify both course and translation language.
9. Games titles, headings and descriptions should match Lessons/Quiz typography scale.
10. Flashcards mode-picker and Review Weak Memory prompts need visible titles and descriptions.
11. Weak Memory detail panels and the Dashboard Weak Memory entry must use the Games dark-purple/pink theme.
12. Starting a Flashcards challenge must move gameplay onto a dedicated page, not keep the active game inside a modal.

## Implementation

### EducationTile interactions and motion

- Q option IDs are normalized to strings before comparison, preventing numeric/string ID mismatches from dropping the selected state.
- Q and T buttons now receive an explicit `is-selected` class alongside `aria-pressed`, with a stronger pink/purple selected treatment.
- Four short Q choices use a compact two-column grid; the isolated mock Q question now provides four short choices so the browser test exercises the real layout.
- L prompts show one complete-word input, and the submitted value is the full trimmed word. The obsolete missing-letters-only model and input styling were removed.
- The board entrance uses a staggered nine-tile animation. The board panel animates during question open/close transitions. The tile-set animation also has CSS fallback classes and mobile vertical motion.
- Correct tiles receive a short pop, incorrect tiles receive a shake, and newly replaced tiles receive a second pop. Reduced-motion users receive shortened motion.
- Browser tests record persistent motion markers so the initial stagger can be verified after the entrance animation finishes.

### Games hub and Flashcards

- Flashcards and EducationTile are now full-width vertical cards, with each title beside its icon. Recent Games follows both.
- The Recent Games gradient is darker and less saturated, progressing through ten pink-to-purple tones and repeating consistently for each group of ten.
- Each Recent Games row shows both Course and Translation.
- Games headings, card titles and descriptions have been aligned with Lessons/Quiz typography.
- **Play Flashcards** opens the requested mode-picker prompt, now with a visible Flashcards title and description. Recall-mode setup prompts have their own title and mode description.
- Starting a challenge calls the Games page handoff: the picker modal closes, the app moves into the Flashcards page, and a Back to Games control is shown. The active challenge itself is no longer mounted in a prompt.
- The in-game Flashcards page has a dark-purple/pink design, a visible title/description and the played course/translation pair.
- Review Weak Memory now has a visible title and description. The review detail description panel, list controls, and Dashboard entry use the same purple/pink visual system.

### Dashboard analytics and Supabase

- Dashboard Analytics includes EducationTile completed games, successful rounds, mistakes, answer accuracy, win rate and a recent course-pair breakdown.
- The analytics summary is based on EducationTile games within the latest 50 completed Games sessions. Daily History remains a chronological activity log, so the two sections answer different questions.
- Added migration `supabase/migrations/20261202091812_u33_games_recent_language_metadata.sql`, extending the account-scoped completed Games history RPC with `learning_language_code` and `translation_language_code`.
- The migration was applied to the approved staging project `ivatvkfrtifgfheeaelj` only. The function retains its authenticated-user check, `SECURITY DEFINER`, empty search path, existing ACL and completed-only filtering. No answer text is exposed.
- No Production Supabase operation was performed.

## Cache and testing

- Games runtime: `3.3.0-p33`
- Flashcards runtime: `3.2.1-p11`
- Feature loader: `3.2.1-p33`
- Daily Learning stylesheet: `3.1.0-p4`
- The feature loader's lesson-typing cache key was also synchronized to `3.1.0-p4` after the build-routing regression exposed a stale source reference.
- Updated Node runtime assertions, Cloudflare build-routing checks and Playwright browser coverage for selected Q/T answers, compact Q layout, complete-word L input, tile entrance/feedback markers, vertical Games cards, modal-to-page Flashcards handoff, and Dashboard analytics.
- Staging SQL smoke check executed the revised private recent-games function under a dummy authenticated subject; it returned an empty items array without errors. The migration is recorded in the staging migration ledger.
- The first browser run exposed four failures: a two-option mock did not exercise the compact Q layout, an old test expected the Games hub to disappear behind the Flashcards picker, a style-ID assertion used the previous ID, and the tile entrance assertion inspected animations after they had finished. These are being corrected in the current regression pass. Do not mark the current browser suite green until the latest run completes successfully.

## Release boundary

- Work remains on `u3.3-phase-4-content-pipeline` and draft PR #29.
- No `main` merge, Production Supabase migration, or Production deployment is included.
- All 1,080 EducationTile staging preview questions remain `status='preview'`, `review_status='pending'`.
- Owner must verify the latest staging preview after the current Pages deployment completes, especially the Flashcards picker-to-game-page handoff and the EducationTile green/red/replacement tile motion.


## Follow-up corrections after staging verification

The owner subsequently reported that some Q/T selections still appeared unselected, the nine-tile board entrance remained invisible, and the requested green/red/replacement motion was not reliably visible. The correction pass found the concrete Q/T issue: a later `#gamesHub .educationtile-answer button` rule had higher specificity than the selected-state rule. A final ID-scoped selected selector now overrides it.

Tile entrance and feedback were made deterministic through direct Web Animations API calls on the board frame and each tile, rather than depending only on CSS classes. The board and tiles carry motion markers for regression coverage. Correct feedback uses a pop/bounce, incorrect feedback uses a shake, and a replaced green tile uses a second pop. Reduced-motion mode still has a short opacity/scale response.

The L question continues to use one input but explicitly accepts the complete word; the staging question bank's accepted answers were inspected and contain complete-word values. The browser test now submits a full-word correct answer. Dashboard Analytics wording now explicitly distinguishes aggregated EducationTile performance from Daily History's chronological activity list. Recent Games keeps the course/translation pair and uses a darker, less saturated ten-step gradient.

Flashcards' mode picker, setup and Weak Memory prompts now have visible localized headings/descriptions. The Weak Memory detail panel, its tabs/list controls and Dashboard entry have the dark-purple/pink styling. Starting a Flashcards challenge moves the game out of the picker prompt onto the dedicated Flashcards page. The in-game memory card and controls use the Games palette. Games/Flashcards banner typography was aligned to the Lessons banner scale.

The latest runtime cache chain is Games `3.3.0-p33`, Flashcards `3.2.1-p11`, feature-loader `3.2.1-p33`; Daily Learning stylesheet remains `3.1.0-p4`. The style node for Flashcards is versioned so new theme rules are not skipped if an older Flashcards style node already exists in the same page.

Cloudflare Pages deployed commit `b005444b9168aee56df838e89c82c7414d492930`: branch preview https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/, immutable preview https://840d3820.swiftdictionary.pages.dev.

A prior Playwright run on the pre-correction test commit had two test expectation failures: the test expected “complete word” while the interface copy says “entire word”, and the test expected English-only Flashcards headings while the test's course was Chinese. Both assertions have been corrected to check the actual full-word instruction and accept localized Flashcards labels. The latest run for the corrected tests is still in progress; no green suite is claimed yet. No new Supabase migration was required; the course/translation metadata migration remains applied to staging only. Production, `main`, and production Supabase remain untouched.


## Final visual-interaction correction — 2026-12-02

A final source review found why the nine-tile board could still look static despite having animation functions: question open/close ran three competing transforms on the board frame (CSS slide, FLIP and a second Web Animations API panel transform). The latter could override the actual layout slide. Removed the extra panel transform from question transitions so FLIP/CSS own the board movement, and changed the tile-set animations to move in the same direction as the board. The initial board entrance now uses a separate staggered rise for all nine tiles, with 70ms offsets; question open/close has direction-specific tile movement for desktop and mobile. The board frame retains its own entrance motion.

Q/T selected answers now expose an explicit `data-selected` attribute in addition to `aria-pressed` and `is-selected`, with a stronger pink/purple outline and visible checkmark. Corrected the Games style-node version guard/ID mismatch so a stale style node cannot suppress the current CSS. Green tile pop, red tile shake and replacement pop remain intact; reduced-motion users receive a shorter visible response.

The Playwright test now instruments `Element.prototype.animate` and checks the nine tile entrance calls, keyframes, 70ms stagger, question-open tile movement, and Q/T selected checkmark. Runtime assertions cover the board transition ownership and matching style-node version. Latest cache revisions are Games `3.3.0-p36`, Flashcards `3.2.1-p12`, feature-loader `3.2.1-p37`. Cloudflare Pages deployed application commit `89dd657ec73850b6bc4957f60c2620d0ec7a5969`; current branch head `89dd657ec73850b6bc4957f60c2620d0ec7a5969` contains subsequent test-only assertions; immutable preview https://ac570a24.swiftdictionary.pages.dev and branch preview https://u3-3-phase-4-content-pipelin.swiftdictionary.pages.dev/. GitHub Actions did not return a run/status for this head, so no green regression-suite claim is made. No Production database, `main` or Production deployment changes occurred.
