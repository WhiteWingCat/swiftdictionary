# U3.9 Daily Learning language-pool follow-up — 2026-12-14

## Owner report and scope

After the first U3.9 Daily Learning pool fix reached Production, the owner reported that Chinese still displayed:

> Daily Learning could not load: Daily Discovery requires an approved language-specific pool of 90 or more entries.

Malay briefly displayed activity content but returned the same error after refresh. The owner explicitly authorized this as a bugfix and directed that the resolved change be applied to `main` without a separate merge approval.

## Root cause

The previous change removed the English-specific fixed pool size, but the runtime still trusted a language content-package snapshot that could be incomplete during feature/content initialization.

Two additional lifecycle defects were identified:

- Chinese Daily Learning captured `window.SWIFT_CHINESE_DAILY_LEARNING` at runtime evaluation. When the runtime loaded before the Chinese content asset, that constant retained an empty fallback even after the live global catalogue loaded.
- Malay Discovery is derived from the approved 93-word list and the Malay Dictionary. A package could retain an early partial Discovery array; rebuilding only on a content-ready event was not a sufficiently reliable guarantee at the point of scheduling.

The scheduler's 90-entry and divisible-by-three validation was retained. It was not lowered.

## Implementation

Application branch: `fix/daily-discovery-runtime-pool-resolution`, created from main `9352e4e4dbadd45efd7234b022168f695c3a20f2`.

PR: [#56 — Fix incomplete Chinese and Malay Daily Discovery pools](https://github.com/WhiteWingCat/swiftdictionary/pull/56).

Changes:
- Daily Discovery now resolves a complete language-owned pool independently of partial package snapshots.
- Chinese scheduling reads the live `window.SWIFT_CHINESE_DAILY_LEARNING.discovery` catalogue instead of relying on the early captured fallback.
- Malay scheduling rebuilds the approved 93-entry dictionary-derived catalogue at the point of use.
- The scheduler now explicitly rejects a non-array pool as well as pools below 90 or not divisible by three.
- Bumped the lazy-loaded Daily Learning runtime URL from `daily-learning.js?v=3.6.0-p20` to `p21` so existing browsers do not retain the old runtime.
- Added `tests/daily-discovery-runtime-pool-resolution.test.mjs` for partial Chinese/Malay package snapshots and complete catalogues; expanded the language-pool workflow; updated the older Lessons UI assertion to match the new resolver contract.

No Supabase migration, production database write, RPC change, account-data change or service-worker cache-policy change was required.

## Verification

Successful checks on the final PR head `cc978e0bb7a46751103000bacab3a4a0f6b3057c`:
- Daily Learning language-pool regression: [run #49234743857](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49234743857) — passed.
- Chinese dictionary/Lessons UI and PostgreSQL allowance regression: [run #49234743861](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49234743861) — passed.
- U3.6 English Dictionary, Lessons and Daily Learning validation: [run #49234743787](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49234743787) — passed.

An unrelated Quiz database-foundation workflow also ran on the PR. Its frontend validator failed on the existing `index.html` inline-stylesheet-boundary assertion; this change did not modify `index.html` or Quiz. The Daily Learning, Chinese Lessons and U3.6 validation jobs passed. The separate local Supabase Auth/RPC workflow later completed with an unrelated stale release-acknowledgement assertion expecting `release:3.6.0` after the live code had moved to `release:3.9.0`. A separate U2.9.0 English dictionary QA workflow also failed two existing Premium browser assertions (unexpected dialog/button count); 30 other tests in that job passed. These broad legacy failures did not touch the Daily Learning pool paths. The focused language-pool, Chinese Lessons and U3.6 English Daily Learning checks on the final PR head all passed.

## Merge and deployment

PR #56 was squash-merged to `main` as `6b6e33ee78823583df56badbe11cecff9c6c187f`.

README and `data/release-notes.json` were updated to clarify that the fix resolves partially initialized language packages and rebuilds Malay's approved dictionary-derived pool.

The latest main head after those documentation commits is `f82f350dbd84b1325c853160d25e965be0e14f39`. GitHub Actions dynamic workflow #49235008729 completed successfully, but inspection showed it is the GitHub Pages Jekyll build/deploy workflow (`dynamic/pages/pages-build-deployment`), not the configured Cloudflare Pages deployment. The Cloudflare Pages Production deployment was not independently verified in this session. A successful GitHub Pages run or merge is not evidence that the Cloudflare production hostname is serving the fix.

## Recovery point

- Application fix: PR #56 merge commit `6b6e33ee78823583df56badbe11cecff9c6c187f`.
- Latest main head including release documentation: `f82f350dbd84b1325c853160d25e965be0e14f39`.
- No database rollback or migration is involved.


## Production cache-version follow-up

The owner reported that Cloudflare Pages was live but the Chinese/Malay Daily Learning fix still did not appear. Inspection found the final deployment blocker: `js/core/feature-loader.js` correctly referenced `daily-learning.js?v=3.6.0-p21`, but Cloudflare's `build.sh` rewrote that URL back to `p20` for every build. Thus the deployed app continued requesting the old runtime despite the source fix being present on main.

- Corrected the build-time rewrite to `3.6.0-p21`.
- Extended `tests/cloudflare-build-routing.sh` to reject the stale `p20` rewrite and verify that both preview and production build outputs retain the `p21` runtime URL.
- PR #57: [Fix Cloudflare Pages Daily Learning cache version](https://github.com/WhiteWingCat/swiftdictionary/pull/57), squash-merged as `39a82f2ce58bbf93115589776dfe034d14cb60ac`.
- Cloudflare build-routing regression passed on the final PR head (run #49236190271). Cloudflare Pages preview check passed on that PR head (Cloudflare Pages check details were available in the PR commit checks). PWA contract and Premium foundation validations also passed.
- The Cloudflare Pages Production check for merge commit `39a82f2ce58bbf93115589776dfe034d14cb60ac` completed successfully (Cloudflare Pages check conclusion: `success`). The separate GitHub Pages Jekyll build/deploy workflow is not the production hosting signal and is not used as evidence for Cloudflare.


## Second cache-layer correction — feature-loader URL

The owner reported that Daily Learning still failed after the earlier `p21` runtime fix and the Cloudflare `p21` build rewrite. A further source trace found that the HTML shell continued requesting `js/core/feature-loader.js?v=3.2.1-p87`, and `build.sh` explicitly rewrote that URL back to `p87`. A browser retaining the older feature-loader response could therefore continue loading the stale Daily Learning runtime URL even while the current source contained `p21`.

Correction applied directly to `main` under the owner's existing explicit bugfix direction:
- `index.html` now references `feature-loader.js?v=3.2.1-p88`.
- `build.sh` now rewrites the shell reference to `p88`.
- `tests/cloudflare-build-routing.sh` now asserts the `p88` shell reference.
- The feature-loader's Daily Learning script reference remains `daily-learning.js?v=3.6.0-p21`.

Commits created on `main`: `0fd73215f1c1712999cef22e61a8a7769ec7d011` (HTML shell), `c660372951437211c2feac68737aa58e5de88e80` (routing regression expectation), and `626328436fb761da271a4dce11d0f78a7bd4840d` (Cloudflare build rewrite). Read-back confirmed `p88` is present in the HTML, build rewrite and routing test, with no remaining `p87` reference in those three files.

Verification boundary: GitHub Actions push-run lookup and combined commit status returned no runs/statuses for the final direct-main commit at the time of inspection. No Cloudflare deployment status or live HTTP response was independently returned during this pass. The cache chain is corrected in source; deployment and authenticated browser regression remain unverified. No Supabase writes, migrations or approval changes were made.
