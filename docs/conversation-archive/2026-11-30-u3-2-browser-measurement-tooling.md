# Update 3.2 — Phase 0 browser-measurement tooling investigation

**Date:** 2026-11-30  
**Phase:** 0 — baseline and architecture audit  
**Status:** Browser benchmark runner prepared on an isolated feature branch; execution and measurements are not yet verified.  
**Documentation branch:** `docs/master-development-record`  
**Application baseline:** `main` at `fc542722c57678d5df5bde26c96713a4fdce29e1`

## Scope and safeguards

Continued the owner-approved U3.2 proposal to establish repeatable browser performance measurements without asking the owner to collect HAR/Performance traces as a prerequisite. Inspected the existing Playwright configuration, checked for package manifests/lockfiles and CI workflow evidence, tested the available production-site inspection routes, and prepared an isolated GitHub Actions Lighthouse runner.

No production `main` change, Supabase change, production data access, or release deployment was made. The benchmark runner is on `perf/u3.2-baseline-runner`, created from current `main`. It is not merged and no application source has been modified.

## Existing automation findings

- `playwright.config.js` exists on `main`. It configures Chromium, `@playwright/test`, `tests/browser`, and a local Python static server on port 4173.
- A root `package.json`, `package-lock.json`, `pnpm-lock.yaml` and `yarn.lock` were not found at the checked paths. The existing config therefore does not by itself establish a reproducible, self-installing Playwright environment.
- The `tests/browser` directory exists, but the available GitHub connector can fetch files and not enumerate directory contents. Common guessed test filenames were not present; this is not proof that the directory is empty.
- Search did not surface an existing `actions/checkout` workflow, and the available workflow-run query returned no PR-triggered runs for the audited main commit. The connector does not expose a general workflow-list/run-dispatch operation, so the absence of all GitHub Actions workflows cannot be asserted.
- The current environment cannot run a real browser against the live site. The web inspection route could not open the Pages hostname and the container's direct network request failed at DNS resolution. No live response headers or Lighthouse measurements have been observed in this session.

## Benchmark runner prepared

Created branch `perf/u3.2-baseline-runner` from current `main` and added:

`/.github/workflows/u3-2-performance-baseline.yml`

Latest runner commit: `12d0c8c73939fd7944759ef34a2d78739c5528a3`.

The workflow is restricted to that dedicated branch plus manual dispatch. It runs Lighthouse CLI pinned to `12.8.2` on GitHub-hosted Ubuntu, collecting three mobile and three desktop lab runs against the read-only public production URL `https://swiftdictionary.pages.dev/`. It records median Performance score, FCP, LCP, Speed Index, TBT, TTI, total byte weight and request count, and uploads the raw JSON reports as a 30-day workflow artifact.

A separate read-only header step captures two responses for the HTML document and up to eight local JS/CSS assets extracted from the live HTML, preserving response headers for inspection of `Cache-Control`, `CF-Cache-Status`, `Age`, content encoding and validators where returned. This only sends ordinary public GET requests; it does not alter production configuration or content.

The workflow file was inspected after creation and its asset-path parsing was corrected. However, the connector currently reports no commit status for the latest workflow commit and does not expose the general Actions run listing/dispatch API. Therefore the workflow's execution, syntax acceptance by GitHub Actions and measurement results remain **unverified**. Do not report the baseline as measured until a successful run and its artifact are inspected.

## Limits and next steps

1. Verify that GitHub Actions actually starts the branch workflow and that the Lighthouse runner completes. If it does not, diagnose the actual run/check evidence and change approach rather than repeating the same attempt.
2. Inspect the uploaded artifact and confirm the run metadata, mobile/desktop medians, request counts, transferred-byte estimates and actual response headers.
3. Treat these as synthetic GitHub-runner lab measurements, not as measurements of the owner's own device/network or real-user field data.
4. Add repeatable feature-navigation and course-switching scenarios only after confirming the existing browser test harness and dependency setup. The current Lighthouse runner covers only the initial public landing page; it does not measure authenticated feature flows, heap snapshots or long-session memory.
5. Continue Phase 0 until the baseline evidence and delivery headers are available. Then complete Phase 1 module boundaries, lifecycle/error/retry contracts and rollback planning before any application-code implementation.
6. Keep all implementation on a focused feature branch and use the approved staging Supabase project only when a data/backend change is genuinely needed. Production remains untouched without explicit approval.

## Current recovery point

- Production source remains unchanged at the audited main baseline.
- Documentation is recorded on `docs/master-development-record`.
- Benchmark branch: `perf/u3.2-baseline-runner`.
- Latest benchmark workflow commit: `12d0c8c73939fd7944759ef34a2d78739c5528a3`.
- No verified Lighthouse run, response-header capture, HAR, browser trace, heap snapshot or performance gain is claimed.


## Follow-up — draft PR trigger attempt (2026-11-30)

To verify the runner without merging it, the workflow was also configured for `pull_request` events targeting `main`, and a draft PR was opened:

- [Draft PR #26 — U3.2 read-only performance baseline runner](https://github.com/WhiteWingCat/swiftdictionary/pull/26)
- Head branch: `perf/u3.2-baseline-runner`
- Latest workflow commit at PR creation: `5a7213ee54a0a96c84899984875e349ef6eb2986`

The PR remains draft and unmerged. The available GitHub connector returned no workflow runs for the PR head commit and no combined commit statuses. This does **not** prove that Actions is disabled; it means the current integration cannot verify whether the run was queued, skipped, or unavailable. No logs or artifacts were available to inspect. Do not merge the PR or report a measured baseline based on this attempt.

Next investigation should use a GitHub Actions run-list/checks surface if one becomes available, or an alternative external public PageSpeed/Lighthouse measurement route. Keep production unchanged. If the repository requires an owner-side Actions enablement/approval, ask only after confirming that from actual GitHub evidence.

The temporary draft PR #26 was subsequently **closed without merging** because no workflow run or check status could be verified and a PR-triggered Pages preview was unnecessary for this test. The benchmark branch remains isolated for further diagnosis; no production source or deployment was changed by merging.
