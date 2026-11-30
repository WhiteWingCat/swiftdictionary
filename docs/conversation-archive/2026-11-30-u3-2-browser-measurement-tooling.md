# Update 3.2 — Phase 0 browser-measurement tooling investigation

**Date:** 2026-11-30  
**Phase:** 0 — baseline and architecture audit  
**Status:** Browser benchmark runner executed successfully twice; six-run mobile and desktop cold-load baselines and response-header samples were inspected.  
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


## Verified execution and artifact analysis — 2026-11-30

The earlier status notes above describe the investigation before the Actions run-list endpoint was found. They are superseded by this verified follow-up.

The repository's public Actions run collection was accessible through the GitHub connector when queried by branch. It showed two successful executions of the benchmark workflow:
- [Push run 46343060573](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46343060573), commit `12d0c8c73939fd7944759ef34a2d78739c5528a3`, completed successfully.
- [Pull-request run 46343283010](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46343283010), commit `5a7213ee54a0a96c84899984875e349ef6eb2986`, completed successfully. The temporary draft PR #26 was closed without merging after this validation.

Each run completed all eight substantive workflow steps, including three mobile and three desktop Lighthouse passes, deployed response-header capture, median summary generation and artifact upload. The raw artifacts (about 1.7 MB each) were downloaded and inspected. This corrects the earlier connector limitation: the specialized commit-workflow helper only showed PR-triggered runs for a commit, while the generic Actions run collection exposed the push and PR executions when filtered by branch.

### Measurement conditions

- Lighthouse CLI 12.8.2 on GitHub-hosted Ubuntu; host browser HeadlessChrome 158.
- Mobile emulation: 412×823, Moto G Power 2022 user agent, 4× CPU slowdown, simulated 150 ms RTT and approximately 1.47 Mbps download throughput.
- Desktop emulation: 1350×940, 1× CPU slowdown, simulated 40 ms RTT and 10 Mbps throughput.
- Six cold-navigation samples per profile across the two successful workflow runs. Lighthouse cleared browser cache/storage for each sample. No warm-cache run was collected.

### Combined six-run results

| Metric | Mobile median (range) | Desktop median (range) |
|---|---:|---:|
| Performance score | 56.5 (52–70) | 64 (61–67) |
| FCP | 4,914 ms (2,831–5,543) | 1,454 ms (1,255–1,704) |
| LCP | 5,651 ms (4,007–6,024) | 1,671 ms (1,605–1,801) |
| Speed Index | 4,914 ms (3,101–5,543) | 1,454 ms (1,255–1,704) |
| TBT | 470 ms (373–598) | 16 ms (10–29) |
| TTI | 12,616 ms (12,049–12,870) | 1,714 ms (1,666–1,855) |
| CLS | 0.03 (0–0.06) | 0.77 (0.77–0.77) |
| Total byte weight | 1.81 MB (1.807–1.808 MB) | 1.81 MB (1.808–1.809 MB) |
| Requests | 57 (57–57) | 57 (57–57) |

The desktop CLS is consistently high and is the highest-priority layout-stability issue. The dominant Lighthouse layout-shift node is `body > main.wrap`; the exact initiating mutation is not yet proven. Mobile LCP is slow and variable; the hero banner is the LCP element. Mobile LCP breakdown in the first run attributes 62% to load delay and 23% to render delay.

### Additional evidence

- The landing page made 57 requests, including 51 scripts; the resource summary attributed about 1.56 MB to scripts.
- The inline script in `index.html` is approximately 288.8 KB and contains about 132 top-level function declarations spanning multiple feature areas.
- Lighthouse estimated render-blocking savings of 1,270 ms mobile / 850 ms desktop, about 114 KiB unused JavaScript and about 18 KiB unused CSS for the landing-page scenario. These are diagnostic estimates, not permission to delete useful source or future roadmap code.
- The browser's automatic `/favicon.ico` request returned HTTP 200 `text/html` and approximately 117 KB, indicating the app's HTML fallback is being served for a missing icon path.
- The HTML and seven sampled local JS/CSS assets returned `Cache-Control: public, max-age=0, must-revalidate`. Sampled JS/CSS had ETags. No `CF-Cache-Status`, `Age` or `Content-Encoding` header was present in the captured responses; no inference about full edge-cache behaviour is made.
- Full response reports and per-run data are retained in the Actions artifacts for 30 days from run creation. The artifact IDs were 15342852311 (push run) and 15343395832 (PR run).

### Phase 0 outcome and limitations

The landing-page baseline and deployed header sample are now verified. These are synthetic lab measurements from GitHub-hosted runners, not the owner's actual device/network and not real-user CrUX data. No warm-cache navigation, authenticated feature navigation, course-switch latency, browser heap snapshot, storage growth or long-session memory test has been performed. Those remain explicit Phase 6 requirements.

Phase 0 is complete for its static architecture audit and public landing-page baseline. Phase 1 design can proceed using the measured evidence. No app source, production main, Supabase, production data or deployment settings were changed. The benchmark branch remains isolated; PR #26 remains closed and unmerged.


## Superseding follow-up — expanded Phase 0 measurements (2026-11-30)

The six-run Lighthouse summary above was a valid initial baseline but has since been superseded by twelve cold runs per profile and a separate Playwright diagnostic. The full current evidence and exact p50/p75 values are in [the expanded Phase 0 measurement archive](2026-11-30-u3-2-phase-0-expanded-measurements.md).

Verified Lighthouse runs: 46347049056, 46349177383, 46349964508 and 46350404168. Each collected three mobile and three desktop runs against the same deployed HTML SHA. Verified Playwright runs: 46350437708, 46350731340 and 46350911878. These added cold/warm navigation, constrained CPU/network emulation, feature navigation, course/translation switching, repeated memory checks, multilingual dictionary-search latency and response-header capture for the largest content assets.

Key corrections to the earlier limitations:
- Warm-cache navigation and browser JS-heap profiling were measured in a disposable unauthenticated browser context.
- Lessons, Quiz, Flashcards and course/translation switches generated no extra requests, confirming all feature and language payloads are eager.
- Large language/content assets return Cache-Control public, max-age=0, must-revalidate, ETags and Brotli encoding. A warm reload revalidates 52 resources (304) and transfers about 15.9 KB.
- The constrained-mobile JS heap after forced GC was 31.2 MB and remained stable over three feature/course-switch cycles. This is JS heap only, not whole-process memory.
- Dictionary search latency was measured in English, Simplified Chinese and Malay. These tests were unauthenticated and did not access account data.

The latest isolated tooling branch commit is e3384112ed9d2ce4959e82081b5ebb59b6c9619a. The benchmark remains unmerged. Production main, Supabase, account data and Pages configuration remain untouched. Phase 0 is complete and Phase 1 design is complete; Phase 2 feature extraction is next.
