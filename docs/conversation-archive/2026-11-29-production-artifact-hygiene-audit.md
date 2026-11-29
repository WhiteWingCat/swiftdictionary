# SwiftDictionary — Production runtime inventory and artifact hygiene audit

**Date:** 2026-11-29  
**Status:** Audit completed; cleanup PR #25 open, not yet merged/deployed.  
**Branch:** chore/prune-development-only-production-assets  
**Latest recorded head:** e6708d42fe0738258887760f2e422b92843bb36d

## Owner request

Identify code/features unused by the live website, remove obsolete runtime code, retain only approved future work, and avoid repeatedly checking the same unused scripts.

## Audit scope

Static inspection of production main's index.html, application script/style/page references, Cloudflare Pages build.sh, root and nested repository file inventory, runtime content loading references, and test/QA tooling. This is a source-reference audit, not a browser network/heap measurement.

## Findings

- Removed obsolete one-off U3.1 staging QA panel `typing-qa-mode.js`, its script tag, and the inline `SWIFT_DICTIONARY_QA_CONTEXT` bridge. It was guarded to one historical staging host and had no remaining approved roadmap purpose.
- Kept `mock-testing.js` in Git because local/preview regression tests actively use it. It is not a live feature; the production build removes its script tag and file while local/non-main preview builds retain it.
- No other orphaned top-level live feature scripts were found. Remaining app scripts are referenced by the app shell or injected by build.sh. Terms, Feedback and Data Sources pages are linked from the live site; Premium Plan is opened by its navigation handler; banner and styles are referenced.
- The production Pages artifact now excludes `.github/`, `content/`, `docs/`, `scripts/`, `supabase/` and `tests/`, plus root README/build/test config and duplicate historical root migration SQL files. They remain in Git for CI, source authoring, validation, migration history, documentation and future approved work. Draft quiz/flashcard content is therefore not shipped as static public content.
- Retain `ARPHICPL.TXT` and `THIRD_PARTY_NOTICES.md` as legal notices, as well as all live HTML pages, scripts, styles, language data, config and image assets.

## Automated safeguards

- Extend Cloudflare build-routing tests to verify local/preview builds retain development fixtures/mock adapter while production output removes them.
- Add an architecture test preventing the retired QA panel/bridge from returning.
- Remove the retired file from the CI syntax check and remove stale test-fixture references.
- Update README with the deployment hygiene decision.

## PR and validation

PR #25: https://github.com/WhiteWingCat/swiftdictionary/pull/25

Initial PR check found a stale dependency in `tests/update-3-1-age-gate.test.mjs` which attempted to read the removed QA file. This was fixed on the branch and the latest CI run was triggered. At this checkpoint, the latest-head test run was still in progress. Cloudflare Pages preview had succeeded. The separate legacy Workers Builds integration still reports a failure for the retired `swiftdictionary-testing` project; this is not the active Pages deployment.

## Permanent rule

MDR standing rule 13 now requires production artifact hygiene, a live/development/historical/future classification for assets, exclusion of test and authoring content from production, removal of obsolete runtime code, and automated inventory checks. This is the baseline audit; do not repeat a blanket scan every release. Revisit when the runtime asset graph or build pipeline changes or a concrete unused dependency is reported.

No production main branch, live deployment or Supabase project was changed by this audit.


## Final latest-head check — 2026-11-29

At PR #25 head `e6708d42fe0738258887760f2e422b92843bb36d`, all application-relevant checks passed, including architecture/content regression, build-routing/pruning, browser tests, Supabase local Auth/RPC, PostgreSQL/ACL/allowance and the active Cloudflare Pages preview. The only failed check is the retired Workers Builds integration for `swiftdictionary-testing`; the Pages preview succeeded independently.

**Merge sequencing dependency:** PR #25 was created from the same pre-3.1.2 `main` base as PR #24. It overlaps PR #24 in `README.md`, `build.sh` and `.github/workflows/u3-phase1-validation.yml`. Do not merge PR #25 as-is after PR #24: rebase/update it against the resulting main, preserve the 3.1.2 README release entry, the `daily-learning.js?v=3.1.2-r1` cache-busting rule, and the U3.1.2 workflow branch trigger, then rerun Pages and application checks. The PR #25 cleanup must not roll back the hotfix metadata or cache version.

PR #25 remains unmerged. No production Pages deployment or Supabase change has occurred.


## Reconciliation after Update 3.1.2 merge — 2026-11-29

PR #24 was merged first as `adfb776296965404d85e2b2a591136cae5a791f0`. PR #25 was then reconciled onto that exact main commit using a new tree/commit based on the main tree, preserving all cleanup file changes while carrying forward the 3.1.2 main changes.

Reconciled cleanup head: `b9031edb40133a14595f6a77847a72b491ef1842`.

The combined README contains the 3.1.2 hotfix release entry plus the production artifact hygiene note. The build script retains `daily-learning.js?v=3.1.2-r1` and adds production-only pruning. The workflow retains the U3.1.2 branch trigger and drops the obsolete QA-panel syntax check. GitHub now reports the PR as mergeable. Cloudflare Pages preview passed; the remaining application checks are still running. Do not merge until they finish successfully.

No Supabase migration is required for either PR. The production cleanup has not yet been merged.


## Merge and production verification — 2026-11-29

PR #25 was squash-merged as `b467aeb1d219233a9cb459236fd4d8568bd55e05`; this is the verified current `main` head. All 15 application-relevant checks on the reconciled cleanup head passed, including the active Cloudflare Pages preview and build-routing/pruning regression. The only failed check was the retired Workers Builds integration for `swiftdictionary-testing`. The merge-triggered Cloudflare Pages production check completed successfully.

Verified production-branch content:
- README contains the 3.1.2 release entry and production hygiene note.
- `data/release-notes.json` reports `currentVersion: 3.1.2` and includes the Daily Learning cross-language session fix in What's New.
- `build.sh` retains the `daily-learning.js?v=3.1.2-r1` cache version and prunes development/test/source assets only for the production build.
- The obsolete QA bridge and script are absent from `index.html`; the production build removes the preview-only mock adapter script tag and file.
- Runtime assets and public legal notices are retained; source materials remain in Git for development and future planned implementation.

No Supabase migration was required. The one-time production asset hygiene audit is complete; no recurring blanket unused-code scan is needed.


### Final release-status README update

After the production cleanup merge, the README's 3.1.2 status was updated to "Current production release" and the successful merge-triggered Pages deployment was recorded. The README-only commit is `fc542722c57678d5df5bde26c96713a4fdce29e1`; its build and active Cloudflare Pages checks both passed. This is the verified current `main` head.
