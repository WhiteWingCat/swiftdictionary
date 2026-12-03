# SwiftDictionary U3.3 — six feedback fixes and regression pass

Date: 2026-12-03  
Project: SwiftDictionary U3.3  
Feature branch: `u3.3-phase-4-content-pipeline`  
PR: #29 (open; not merged)  
Final tested commit: `6e25cca8798d9ec03b9b27b173798d6fd9a2a3a9`

## Owner feedback and implementation

1. **EducationTile translations and Chinese Pinyin**
   - Question prompts now display the selected translation whenever it differs from the learning language.
   - Chinese-course prompts display Pinyin. A compact local subset of the pinned pinyin-pro dictionary is loaded only for Chinese EducationTile sessions; phrase readings take precedence over character readings.
   - Translation hints and explanation feedback are also rendered separately from the learning-language content.
2. **Word Recall black heading panel**
   - Removed the black box styling from the modal heading region. The heading now sits transparently within the purple modal surface.
3. **Flashcards result/legacy return behaviour**
   - Closing a result returns directly to the refreshed Games hub instead of leaving the user on the stale recall/home route.
   - The old post-result back-button step is no longer part of the return flow.
   - Failed result saves keep the game session available and provide Retry/Return controls, preventing a permanent Time's Up screen.
4. **EducationTile completion allowance**
   - The 9,999 staging Games QA exemption was already honoured by game starts and allowance RPCs, but completion logging still reached the normal daily completion trigger.
   - Applied a staging-only replacement of `public.enforce_learning_daily_limit()` so `flashcard` and `educationtile` completion records also respect `private.is_games_test_exempt()`.
   - Migration file: `supabase/staging-only/20261203_u33_staging_games_completion_exemption.sql`.
5. **Recent Games pagination**
   - Fetch limit increased to 50.
   - Recent Games displays ten entries per page and adds functional Previous/Next navigation with disabled states and a visible range.
6. **Malay Weak Memory across courses**
   - Detail resolution now loads the dictionary package for the selected card's language, not only the active course.
   - Review caches are invalidated on course changes.
   - Added regression coverage to verify Malay descriptions while English or Chinese is selected and to verify that course changes do not unmount the open Flashcards recall controls.

## Regression and deployment

Final GitHub Actions workflow: [47073601747](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/47073601747) — **success**.

- Static validation: passed (runtime syntax, Pages routing/artifact pruning, Games integration contracts).
- Games hub browser suite: 11/11 passed.
- U3.2 feature lifecycle browser suite: 15/15 passed.
- Flashcards browser suite: 43/43 passed.
- Total: **69/69 browser tests passed**.

Cloudflare Pages deployed the exact tested commit successfully:
- Immutable preview: https://ca1c0a8a.swiftdictionary.pages.dev/
- Branch preview: https://u3-3-phase-4-pipelin.swiftdictionary.pages.dev/

The separate Workers Builds check for the retired `swiftdictionary-testing` project remains irrelevant to the active deployment path; the Cloudflare Pages check is green.

## Scope and remaining acceptance

- Staging project only: `ivatvkfrtifgfheeaelj`.
- The completion allowance migration was applied only to staging.
- No Production Supabase changes, Production Pages deployment, `main` changes or PR merge.
- PR #29 remains open.
- Owner manual retesting is still required on the deployed preview, including real authenticated staging gameplay and desktop/mobile checks. Browser tests use the mock adapter and do not replace real-account acceptance.
