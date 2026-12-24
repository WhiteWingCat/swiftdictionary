# U4.0 Japanese source-quality and Translation Bus progress checkpoint 02

**Date:** 2026-12-24  
**Application branch:** `u4.0-translation-throughput-recovery`  
**PR:** #62 targeting `u4.0-japanese-expansion`  
**Application head:** `9d0451a1b2ebc9bb4c0771328d58cbdc263f5bc0`  
**MDR branch:** `docs/master-development-record`

## Japanese Dictionary source quality

- The source catalogue remains non-runtime and in-progress: 1,794 unique lexical headwords and 82 character records. Source, manifest and dictionary package content versions match at `u4.0-ja-source-batch-04-family-01-quality-batch-53`.
- The strict source-quality audit run `51538089958` passed on commit `15f095c5dcba54c55ed2505fd925b55e9a5fe39d`: 0 generic definitions, 0 placeholder/template examples, 0 total findings across 1,794 records.
- The duplicate-content regression also passed, confirming all 1,794 definitions and all 1,794 example sentences are unique verbatim strings.
- The source-contract test suite passed 20/20 tests on that audit run. The quality-audit regression suite passed on the same run.
- Japanese README now records the verified zero-finding result and exact CI run. This is a source-level audit result, not a claim that all Japanese translations are published.

## Expanded offline Translation Bus review

- The earlier 10-headword benchmark artifact `17735622506` was inspected. It contains 30 target translations: English 10/10 accepted, Chinese 10/10, Malay 9/10 (29/30 overall). The Malay rejection was `もも` translated as `dada`; the artifact predates the final deterministic headword guard and uses the earlier batch-27 source version. Treat it only as historical evidence, not the current pipeline acceptance rate.
- Expanded the fixed curated review sample to 15 Japanese headwords per target (45 total target translations), adding adjective, academic, health, food and cultural vocabulary. The sample includes `もも` to retain a known cross-language headword safety case.
- Added a regression assertion for all 15 unique, revision-pinned sample records and raised the offline review job timeout to 60 minutes. The workflow uses pinned CPU-local models and does not access Supabase, enqueue jobs, publish translations, or call a paid inference API.
- Latest workflow run `51548905371` is on commit `de21fe04db1d07787210a84b0e63ab3ac1cc66a2`. Contract tests passed; the 15-record-per-target real-model review was still running at checkpoint time. No updated acceptance or throughput figure is claimed until its artifact is inspected.
- Model-smoke-test and performance-benchmark jobs were intentionally skipped; this run is the Japanese source review, not the 1-vs-10 performance benchmark.

## Fresh read-only Staging reconciliation

Project: `SwiftDictionary Indie Staging` (`ivatvkfrtifgfheeaelj`). All queries below were read-only.

- Japanese Dictionary plus Lessons source inventory: 1,947 sources per target language (1,871 Dictionary + 76 Lessons), 5,841 target translation jobs across English, Chinese and Malay.
- Current job status: 2,840 published, 1,699 queued, 1,272 failed, 30 processing. Current published coverage is **2,840 / 5,841 = 48.62%**.
- English: 1,058 / 1,947 published (1,058 Dictionary, 0 Lessons); Chinese: 768 / 1,947 (768 Dictionary, 0 Lessons); Malay: 1,014 / 1,947 (1,014 Dictionary, 0 Lessons).
- Failed-job reasons show 812 structural/script or payload failures, 457 semantic/fluency reviewer rejections and 3 bridge/control failures. Most common structural issues are untranslated Japanese remaining in target fields and target headwords not being localized into the required script.
- All 30 processing jobs have locks older than 30 minutes; the oldest locks are from 2026-12-23 12:31 UTC. These are stale processing rows, not evidence of currently active inference.
- Worker settings currently read `local_worker_enabled=true`, `source_enqueue_enabled=true`, `daily_budget=9000`. The settings row was last updated 2026-12-21; course scans are complete, and course-first rollouts remain active for Japanese across all three targets.
- **No** Staging controls were changed, no stale locks were reset, no jobs were retried, no new sources were enqueued, and no translations were published. A separate explicit approval is required before any of those operational actions.

## Target-branch integration blocker

- PR #62 remains open and unmerged. The feature branch is 343 commits ahead and 28 commits behind the current target branch; GitHub reports mergeability state `dirty`.
- The 28 target-only commits include important U3.11 reviewer improvements: Japanese kana-homophone context (QA profile 37) and fail-closed single-record translation fallback after batch structural failure. The feature branch currently contains Japanese target-script field repair (QA profile 39), so the correct integration must preserve both sets of protections and synchronize the local worker, bridge and tests under a new QA profile version. Do not choose either branch's whole worker file blindly.
- A temporary reverse-direction synchronization PR #64 was created to test whether GitHub could merge the target branch into the feature branch; GitHub also reported it as `dirty`, so PR #64 was closed without merging.
- Next integration step: manually combine target QA-37 homophone guidance and single-record retry with feature QA-39 target-script repair; bump the shared worker/bridge QA profile and tests; run exact-head local-worker, bridge, exporter, source-diff, source-quality, Lessons and application regressions. Keep PR #62 open until the conflict is resolved and the exact-head suite passes.

## Safety and release state

- Japanese source package remains non-runtime and Japanese learning course remains inactive.
- No changes to `main`, Production Supabase, Production deployment or Cloudflare Pages were made.
- No Staging writes, queue activation changes, worker restarts, stale-lock resets, full-course scans, or translation publication occurred.
- No paid model/API activation or recurring service was introduced.
- PR #62 remains unmerged. Owner's merge approval is not used to bypass unresolved target-branch conflicts or failed CI.


## Staging worker dispatch blocker confirmed after checkpoint

- Read-only inspection of Staging Edge Function `translation-runner-bridge` confirms it is ACTIVE version **15**, with QA profile `u3.11-local-hymt3-qwen3-4b-compact-context-split-fallback-36-japanese-kanji-preservation`.
- Its deployed OIDC allowlist accepts actor `WhiteWingCat` only. The current GitHub Actions worker uses actor `github-actions[bot]` for scheduled/manual dispatch.
- Latest Staging worker dispatch run `51492319953` (2026-12-24 02:32 UTC) failed all three worker slots at the OIDC identity check with HTTP 401: `GitHub workflow identity is not authorized for this translation worker.` No queue claims or translation work occurred in that run.
- The feature branch contains a narrowly scoped `github-actions[bot]` actor allowance and profile synchronization tests, but this bridge change has **not** been deployed to Staging. The target branch's QA-37 changes alone do not resolve the actor mismatch.
- A Staging bridge deployment is an operational change and remains separately approval-gated. Do not deploy, change worker controls, reclaim stale locks, retry jobs or publish translations without explicit owner approval.


## Japanese Lessons source quality batch 11

- Read-only inspection of all 76 Japanese Lessons found one duplicate example phrase and two duplicate practice questions across N5, N2 and N1 lessons.
- Replaced the duplicated example with a distinct, natural Japanese sentence and updated its kana reading and Hepburn romaji. Rewrote both duplicate practice questions with lesson-specific contextual prompts and answer explanations.
- Incremented the three affected lesson revisions and updated the Lessons package version to `u4.0-ja-lessons-n5-n4-n3-n2-n1-batch-11`.
- Added a regression test requiring all 228 example phrases and all 228 practice questions to be unique across the 76 lessons.
- Regenerated `data/japanese-lessons-u4.0.js` from the canonical source package.
- Validation run `51552784223` passed all four steps: source package validation, generated runtime asset consistency, lesson regression tests and Translation Bus source export.
- Japanese Lessons remain in-progress, source-only and runtime-disabled.
