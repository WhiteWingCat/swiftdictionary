# U3.3.1 — Flashcards next-round latency follow-up

Date: 2026-12-05

## Owner report

The owner confirmed that the previous U3.3.1 fixes were finally visible and reported one remaining Flashcards issue:

- A delay when advancing to the next round.
- The previous question sometimes remained visible briefly after the transition appeared to finish.

The scope is a focused correction to Flashcards round selection and transition handoff. Preserve the game rules, question content, scoring, language support, allowance behaviour and existing animation timing.

## Starting checkpoint

- Repository: `WhiteWingCat/swiftdictionary`.
- Feature branch: `fix/u3.3.1-cross-device-animation-audit`.
- Existing PR: #30, draft/open/unmerged, based on `main`.
- Prior verified U3.3.1 browser checkpoint: `c33e42500fad7837fbb84d9b7e701a03d46d773e`.
- Production `main` baseline remains `5ad56679fa3d27d90c2011091f0728665c958a04`.
- No Production Supabase, `main`, or Production Pages action was authorized or performed.

The latest relevant MDR and the 2026-12-05 U3.3.1 browser-failure/focused-correction archive were read before editing. Standing rules require a targeted reconstruction, current-head browser evidence before claiming completion, README updates, and documentation-only records on the MDR branch.

## Diagnosis and implementation

### Repeated round-generation work

The existing `makeRound(deck)` rebuilt the same session-level data for every round: available/unique cards, eligible targets, mode-specific candidate pools, distinct answer indexes, and fresh target arrays. It also copied, filtered and shuffled the complete distractor pool to select three wrong answers.

Reconstructed only the round-builder path:

1. Added `buildRoundPools(deck)` to prepare mode-specific eligible targets and answer-option indexes once per session.
2. Shuffled each mode's eligible targets once and advanced a cursor on subsequent rounds.
3. Kept the shared `usedQuestionKeys` guard so the same card cannot recur across different modes in a Mixed session; already-used entries are skipped as each mode cursor advances.
4. Reused the preflight-built pool after rewinding its cursors. If the server-returned learning/translation language pair differs from the preflight context, the cache key forces a rebuild.
5. Replaced per-round full-pool distractor copying/filtering/shuffling with bounded selection of three unique indexes, excluding the target answer.

The cache is scoped to the active deck/session context and is invalidated by deck, language, mode, weak-only or weak-key changes.

### Previous-question paint handoff

The next question was already being prepared beneath the opaque round overlay, but the browser could reveal the overlay before the updated DOM had received a paint opportunity.

After preparing the next round, the transition now waits for two animation frames while the overlay remains opaque. Only then does it begin the exit phase. A cancellation/game-end check remains immediately after the wait. This is intended to ensure the new card is visibly ready before the old transition is removed.

### Preserved behaviour

- Answer feedback remains 5,000 ms.
- The separate transition remains 2,000 ms.
- Normal motion remains 240 ms entrance + 1,300 ms opaque hold + 460 ms exit.
- Reduced motion remains 160 ms entrance + 1,680 ms hold + 160 ms exit.
- Automatic round advancement, scoring, answer options, question uniqueness, course/translation snapshots and allowance handling are unchanged.
- The “Next round…” feedback control remains disabled during the existing five-second feedback period. This patch does not shorten that approved interval.

## Files changed

- `flashcards.js` — session candidate-pool cache, cursor-based selection, bounded distractor sampling, and two-frame pre-reveal paint handoff.
- `js/core/feature-loader.js` — Flashcards runtime cache revision `3.2.1-p56`.
- `build.sh` — aligned Pages build/cache revision.
- `tests/update-2-5-0/check-flashcards-page.mjs` — static guards for pool reuse, bounded distractor sampling and paint handoff; cache revision aligned.
- `tests/feature-loader.test.cjs` — cache revision expectation aligned.
- `tests/browser/update-2-5-0-flashcards.spec.js` — regression assertion that the next card is prepared and its memory text changes while the opaque transition is still mounted.
- `README.md` — records the patch and verification limits.

## Commits

All application and README changes are on `fix/u3.3.1-cross-device-animation-audit`, which remains associated with PR #30:

- `f23c0c6c389ce8dc655609dcabebd3c3c97e8d20` — round-pool cache and selection reconstruction.
- `f41a497ea59e14ff9c2ae72b18ee332f10dd94c3` — feature-loader cache revision.
- `0a3770b6d8f32159114e0fef4aa978e603aecd48` — build revision.
- `dbffb152f9a1e9f14d84fcf244c20573260c7422` — static regression and cache assertion updates.
- `a6ed9dd18ce3e86e2a8c96feaf7c3243ab971fbc` — feature-loader test revision.
- `9b37c545ad2f931566ebe957ce1a7b5e8cf5ea53` — browser transition regression assertion.
- `cdbda5b77bab40e1b3e31615285de01a00ee07e4` — reuse preflight-built pools by rewinding cursors.
- `f93d12d7e14985135351036dfc01cc660bc123b3` — README update.
- `77f76e567abd6421ba62d6b589ade451d5f81197` and `ccca23c247620aa5a550bf9a2a93ffba7f3bb9ed` — align stale cache-version checks to p56.
- `ccd1594149e89bfdb4a9b3118b84130ae53c36db` — update the static transition assertion to the new timer-resume handoff.
- `bcff7208cbfceeb89839d13f7e6ed9fffb8aee8c` — update legacy VM tests to evaluate `buildRoundPools()` and `makeRound()` together with a cache fixture.
- `a0785628a5ca8cb8caf0f2ab2389c49f93463393` — release the cached pool during game cleanup.
- `7434d61410159ffe36d348de0fa1d289509a3d65` — align the Games runtime static tests with cache revision p56 and the new transition timer handoff.
- `1add5764b6126d0f3268874aca444d65ceee76f7` — update the Flashcards duplicate-question static assertion to match the shared used-question cursor guard.
- `8334b58e8d0f219ee5464621252254893a3de35d` — correct the browser regression's dataset attribute expectation from camelCase to the HTML `data-round-prepared-at` spelling; latest feature head at this checkpoint.
- `f1f4c334bd6f51f49b7a3d639357416eff9abde1` and `dcb0ba5d621f27f97e38e42a72fb00aeeed4361b` — README verification/status updates; latest feature head at this checkpoint is `dcb0ba5d621f27f97e38e42a72fb00aeeed4361b`.

This archive and the MDR/index changes are documentation-only commits on `docs/master-development-record`. They are not part of the website branch.

## Verification

### Passed locally

- Node `--check` passed for the reconstructed round-builder and transition snippets.
- English single-mode simulation: 12/12 unique targets; each round had four distinct choices and the correct answer was present.
- English Mixed-mode simulation: 30/30 unique targets across Word, Definition and Sentence modes; each round had four distinct choices and the correct answer was present.
- Synthetic 5,000-card Node microbenchmark: initial candidate-pool build measured 19.74 ms; subsequent round selection median measured 0.003 ms. This is an isolated algorithm microbenchmark, not a real browser, mobile-device or end-to-end measurement.

### Current verification checkpoint

- The first follow-up CI run exposed stale p55 expectations in `tests/cloudflare-build-routing.sh` and `tests/update-2-6-0/account-deletion-static.test.mjs`, plus a static assertion tied to the old transition handoff. These were aligned to p56/current lifecycle.
- Legacy VM tests in `tests/update-2-3-1/mock-testing.test.mjs` that extracted only `makeRound()` were updated to include `buildRoundPools()` and a session cache fixture. The existing `clearTimers()` path now releases the cache on completion/abandon.
- Cloudflare Pages successfully deployed exact head `a078562` to `https://cfbc6b77.swiftdictionary.pages.dev`, then deployed the latest README-only head `dcb0ba5` to `https://8ec5dce5.swiftdictionary.pages.dev`.
- Current-head GitHub Actions workflows for `dcb0ba5` are queued/in progress. No current-head Chromium/browser pass is claimed. The updated Playwright regression has not yet been observed passing.
- Require current-head static/architecture checks, dedicated Flashcards Chromium and full Chromium. Inspect logs and test the latest preview before marking the issue complete.
- PR #30 remains draft/open/unmerged. Do not merge or promote to Production without the owner's explicit approval.

## Recovery point

Latest feature branch head at this documentation checkpoint: `8334b58e8d0f219ee5464621252254893a3de35d`.

Next action: obtain current-head CI and Pages preview evidence. If the browser regression fails, inspect the exact failing test/log and reconstruct only the affected code path; do not relax assertions to manufacture a pass.

No Supabase migration, database write, Production deployment, or `main` modification was made.


## U3.3.1 CI workflow correction — 2026-12-05

- Root cause of the recurring browser-check delay: `.github/workflows/u3-2-targeted-browser-regression.yml` launched the complete Playwright Chromium suite before its nine additional U3.2 compatibility checks, while `.github/workflows/u3-phase1-validation.yml` already owned the complete suite. This duplicated the full browser run on every PR and made the targeted check wait through a second full-suite execution.
- Corrected the targeted workflow on feature head `cccb0aee144d012f08270ba4b94c092ba9d35ad9`: removed its duplicate architecture/content regression step and duplicate complete Chromium step; retained the U3.2 lazy-loading check (three repetitions) and consolidated the nine Malay/Chinese/allowance browser cases into one Playwright invocation. The full Chromium suite remains required in the architecture workflow, with its single-worker execution retained for deterministic browser isolation.
- Verification of the workflow split on `cccb0ae`: targeted workflow passed. The lazy-loading spec passed 45 tests across three repetitions; the consolidated targeted compatibility command passed 9 tests. No duplicate full Chromium run occurs inside the targeted workflow.
- Before the workflow-only commit, the full Chromium run on application-code head `8334b58` passed 141 tests with 26 conditionally skipped in 7.9 minutes; the separate ten-repeat Flashcards home-style check passed 10/10. The current-head full Chromium run on `cccb0ae` is still in progress at this documentation checkpoint. Other PR workflows are also being verified; do not claim the PR is ready or merge until all required checks pass.
- This is a CI orchestration correction, not a reduction in browser coverage: one authoritative full Chromium run plus distinct targeted U3.2 regressions. Future test failures must be diagnosed from the failing test/log and fixed at source; do not blindly rerun the full suite or weaken assertions. Re-run only failed jobs after a diagnosed correction where possible.
- No production Supabase, `main`, or Production Pages change has occurred. No database migration is required.


## Final verification and merge — 2026-12-05

- Full Chromium on final PR head `cccb0aee144d012f08270ba4b94c092ba9d35ad9` completed successfully. Its complete browser regression step passed, followed by the ten-repeat Flashcards home styling regression, which also passed. The overall architecture/browser workflow concluded successfully.
- PR #30 was rechecked at the exact expected head, its description updated to reflect completed checks, and it was squash-merged with an expected-head SHA guard.
- PR #30: merged and closed. Application merge commit: `4b75dcd008d8e623a34e3892b0e04cf2c6cb2056`.
- Cloudflare Pages check for that application merge commit completed successfully and reported deployment success for the active `swiftdictionary` Pages project. The old `swiftdictionary-testing` Workers Builds integration is retired and is not used for production deployment.
- README was updated on `main` in commit `4baef7b110c2e86a5a8afd72bde6c1db9f3dd883`. The README-only commit triggered a follow-up Pages build; at this checkpoint its GitHub Actions build and Cloudflare Pages check were still in progress, so deployment of that latest documentation commit is not yet claimed.
- No Production Supabase migration or data change was required or performed.


### README follow-up deployment confirmed — 2026-12-05

- The README-only main commit `4baef7b110c2e86a5a8afd72bde6c1db9f3dd883` is the current `main` head.
- Its GitHub Actions build/deploy jobs completed successfully, and its Cloudflare Pages check completed with `success`, reporting **Deployed successfully** for the `swiftdictionary` project. Deployment check: https://github.com/WhiteWingCat/swiftdictionary/runs/145648953403 . The production project URL remains https://swiftdictionary.pages.dev .
- This confirms the latest main commit, including the corrected README release status, has completed its Pages deployment.
