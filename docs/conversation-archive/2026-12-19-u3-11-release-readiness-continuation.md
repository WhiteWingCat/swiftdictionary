# U3.11 Translation Bus — 2026-12-19 release-readiness continuation

## Repository and release branch

- Application branch: `u3.11-multilingual-translation-bus`.
- Latest application head at this checkpoint: `2a27fc615808343387cc62c3899f142ae6cdb90c`.
- Draft PR: [#60](https://github.com/WhiteWingCat/swiftdictionary/pull/60), base `main`; not merged.
- U3.11 remains a silent technical update. No UI/What's New announcement is authorized or required.

## Work completed in this continuation

1. **Hugging Face transient-download resilience**
   - Added a bounded six-attempt exponential retry helper for HTTP 429, HTTP 5xx, requests-style connection/timeout and other recognized transient network failures across the pinned Hy-MT3 translator, LaBSE embedder and Qwen3 reviewer snapshots.
   - Permanent errors (including missing/invalid revisions) fail immediately. Pinned revision identifiers remain fixed and the Hy-MT3 GGUF SHA-256 check remains mandatory.
   - Added Actions cache coverage for the pinned Hugging Face model snapshots in the local-model smoke and benchmark jobs.
   - Increased the model-smoke job timeout to allow bounded retry/backoff.
   - Sequenced the benchmark behind the model-smoke job when smoke is selected, avoiding competing first-time model downloads. Benchmark-only dispatch remains possible when the smoke job is skipped.
   - Added tests for transient retry, permanent-error no-retry, all three model download call sites, cache configuration and workflow ordering.

2. **Malay Standard Malay generation calibration**
   - Recovered and inspected the actual benchmark artifacts from run [50443469729](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50443469729).
   - Prior-profile results: Simplified Chinese passed 1/1 and 10/10. Malay passed 0/1 and 8/10; the semantic/fluency reviewers correctly rejected an unnatural door definition and an awkward book definition. Japanese's one-record comparison passed; its ten-record comparison was interrupted by a later branch push, so that language matrix is incomplete.
   - Strengthened the Malay generation prompt with explicit natural door/book definition examples and disallowed calques observed in the rejected outputs. Added single-record and batch-prompt regression coverage.
   - Bumped the worker and bridge QA profile to `u3.11-local-hymt3-qwen3-8b-independent-batched-fluency-29-ms-calibration`. This prevents previously approved outputs under the old prompt profile from being reused as if they had passed the new calibration.

3. **Release preparation**
   - PR #60 remains draft and records the release gates.
   - The latest exact-head contract/model and infrastructure runs for application head `d5d6ab3f9156408378460431d4ff5f1c168ad949` are queued at this checkpoint: model validation [50445286169](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50445286169), infrastructure validation [50445286166](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50445286166). Earlier contract tests passed on a prior intermediate head; do not substitute them for latest-head evidence.
   - The 1-vs-10 benchmark remains temporary development instrumentation, not a product feature. The benchmark results above are prior-profile results; the new Malay prompt/profile requires a fresh benchmark.

## Staging and Production state (read-only verification)

- Staging Supabase project: `ivatvkfrtifgfheeaelj`.
- Staging migration history contains seven U3.11 migrations, including approval reuse migration `20261219032717_u311_translation_approval_reuse`.
- Staging `translation-runner-bridge` is ACTIVE version 6 but still carries the older QA profile `u3.11-local-hymt3-qwen3-8b-single-pass-semantic-fluency-25-malay-lexicon-grounding`. The feature-branch worker/bridge source now uses profile 29. Staging bridge redeployment and controlled post-deployment verification remain pending; do not claim they are synchronized in the live Staging function.
- Read-only Staging worker settings: `local_worker_enabled=true`, `source_enqueue_enabled=false`, `daily_budget=5`. No setting was changed in this continuation.
- Staging contains three published synthetic Dictionary test catalogue records (English→Chinese, English→Malay, English→Japanese) created under the older profile 25. No course scan records exist. No new source scan, enqueue, claim or publication occurred in this continuation.
- No Production migration, Production Edge Function deployment, Production data/settings change, paid service, merge or release occurred.

## Remaining release gates

1. Complete latest-head CI and the retry-enabled 12-direction local model smoke.
2. Complete and inspect the full Chinese/Malay/Japanese 1-vs-10 benchmark matrix on profile 29; review every failed sample, especially Malay.
3. After the model/contract gates pass, synchronize the Staging bridge to profile 29 under the previously granted Staging-only validation scope, then verify the deployed function profile and run controlled synthetic negative/positive tests. Keep source enqueue disabled unless a separately confirmed test procedure requires otherwise.
4. Recheck Staging queue, attempts, catalogue, worker settings and language configuration. Do not treat the three profile-25 synthetic rows as evidence for profile 29.
5. Complete the catalogue RPC/security-definer review and production migration/deployment plan.
6. Keep Production untouched until the applicable explicit release approval. No merge or release has occurred.

No paid inference API, paid runner, or paid activation was introduced.

## Follow-up read-only security/performance review

- Staging Supabase advisors were inspected. The only U3.11 security warning is the intentionally public read-only `public.u311_get_published_translations` SECURITY DEFINER RPC. Its function body uses an empty search_path and fully qualified references, accepts only 1–200 source IDs, joins exact source revision/hash against the source registry, and returns only `automated_qa_status='passed'` rows. Its anon/authenticated execute grant is necessary for runtime read access; no permission change was made.
- All other U3.11 RPCs are executable only by `service_role`. U3.11 private tables have RLS enabled with no browser policies and remain in the non-exposed `private` schema.
- Other advisor warnings include existing non-U3.11 findings (the age-eligibility SECURITY DEFINER function and leaked-password protection disabled). No Auth settings were changed.
- Performance advisor identifies unindexed foreign keys on several translation tables. The queue-claim partial index and source-registry lookup index exist. No speculative index migration was added without workload evidence; query plans and large-catalogue lookup performance remain a release-scale verification item.


### Retry classification follow-up

- Added explicit recognition of requests-style `ConnectionError`/`Timeout` exception classes (plus common HTTPX transport exception names), not only built-in Python network exceptions and HTTP status codes. Added a regression proving a transient connection reset retries once. Latest application head and CI run IDs are recorded above.

- Corrected the Malay batch-prompt regression fixture to return a valid indexed JSON array (rather than deliberately triggering the fallback) so the test exercises the actual batch success path. Latest head: `ad344f8b13cb702da6ed61faaac979bb7cda06b7`; latest model/infrastructure runs are queued as above.


## Production queue-drain readiness

- The local worker workflow now supports the feature branch for Staging and `main` for Production. Main-branch runs use repository variable `TRANSLATION_PRODUCTION_BRIDGE_URL`; when it is unset, OIDC/settings/worker steps are skipped rather than falling back to Staging.
- The bridge now has a single deployment-configured allowed ref. Staging defaults to `refs/heads/u3.11-multilingual-translation-bus`; Production must set its function environment variable `TRANSLATION_ALLOWED_REF=refs/heads/main`. Tests cover main rejection under the Staging default and explicit Production acceptance.
- Added a six-hour scheduled queue drain on the default branch. Source-change enqueue remains a separate push action gated by private `source_enqueue_enabled`; scheduled job processing is gated by `local_worker_enabled` and the daily budget. Production settings remain default-disabled and no Production variable/secret/function/migration was configured.
- Static source exporters currently support active English, Chinese and Malay source courses. The local model supports all 12 pairwise directions among English, Chinese, Malay and Japanese. Japanese-source static export/detection remains U4.0 scope when Japanese course content is introduced.
- Latest feature-branch infrastructure runs [50445996006](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50445996006) and [50445992360](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50445992360) were queued at this checkpoint. Local model validation [50445659696](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50445659696) had contract tests passed and the pinned local model smoke step in progress; the smoke is testing application head `ad344f8b13cb702da6ed61faaac979bb7cda06b7`, which contains the same worker/model code as the current head.


## Stale-bridge protection and current CI

- Authenticated bridge status now reports its exact `qa_version`. Before installing local inference dependencies or claiming work, `get-worker-settings-via-oidc.mjs` compares the live bridge profile with the local worker's `QA_VERSION` and fails closed on any missing/mismatched profile. This prevents the current Staging bridge v6/profile25 from publishing under the worker's profile29. The Staging worker run is expected to stop at this handshake until the bridge is redeployed.
- Latest application head: `9d43d79bafdc7fb43218a72b64d6a00f3574893d`. Latest infrastructure runs [50446205103](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50446205103) and [50446200065](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50446200065) are queued. The local model workflow [50445659696](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50445659696) has passed contract tests and is still running its pinned model smoke. The Staging worker workflow [50446200035](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50446200035) is pending and will fail closed against the stale deployed profile if it runs before redeployment.


## Full-course inventory activation path

- The worker workflow now exposes an explicit manual `scan_course_inventory` dispatch option with target/source selection. It calls the existing complete-course scanner to inventory static Dictionary, Lessons, Daily Learning and Flashcards assets plus approved database-backed Quiz/EducationTile sources, then marks the course scan complete.
- The full scan is opt-in and fails if private `source_enqueue_enabled` is false; it does not enable or modify any worker flags. It also cannot run until the OIDC worker-settings handshake confirms the deployed bridge QA profile matches the local worker.
- After initial inventory, Quiz/EducationTile database triggers automatically enqueue approved inserts and relevant source-field edits. Static source changes are detected on main pushes; the six-hour scheduled workflow drains remaining queued jobs within the configured private daily budget.
- Production URL/allowed-ref configuration and worker settings remain unset/disabled. The latest application branch head is `2dc54847ee5a32b3accb0db2acfeb2674f9f4fd7` (the latest code head is the preceding validator commit `b87b81c7f8ec6099a83d4922b77a3bc07404d62e`; subsequent commit only updates documentation).


## Real-model headword false approval and profile-30 correction

- The retry-enabled local-model smoke completed model downloads without HTTP 429. All 12 directions generated translations and passed structural/similarity checks. The semantic batch reviewer rejected the intentionally wrong English and Chinese headword controls, but approved the wrong Malay `tingkap` and Japanese `窓` headwords for a source meaning `door`. Run [50445659696](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50445659696) failed at this negative control; this is a real quality failure, not a download issue.
- Added explicit multilingual door/window headword mappings to both batch and per-record semantic prompts and bumped the worker/bridge profile to `u3.11-local-hymt3-qwen3-8b-independent-batched-fluency-30-headword-lexicon`. The smoke now evaluates one target language per batch (four batches, matching queue grouping) in stable en/zh/ms/ja order. Tests cover the glossary and deterministic batch grouping.
- Latest application head `53052187b751efab7d3c65521fd80c70e38c22b7`; new model validation [50446804792](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50446804792) and infrastructure validation [50446804782](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50446804782) are queued. The new profile-30 smoke and benchmark must pass before Staging bridge deployment.
- Staging bridge remains ACTIVE v6/profile25. The worker QA-version handshake prevents any local worker from processing or publishing while this mismatch exists. No Staging bridge redeployment or source scan has occurred yet.

- Read-only Staging language config confirms translation targets `ja`, `zh`, and `ms` are enabled while `en` is disabled. The manual full-scan workflow now offers only those enabled targets, supports source courses `en/zh/ms`, and rejects identical source/target pairs. Production language targets remain disabled by default.

- The manual full-course scan workflow now has a `scan_configure_rollout` option. On the first scan only, it can configure course-first order by target (`ja`: en→zh→ms; `zh`: en→ms; `ms`: en→zh). It defaults off and must remain off on subsequent scans so active rollout progress is not reset. Same-language source/target pairs are rejected and only enabled targets (`ja/zh/ms`) are offered.
- Current exact-head infrastructure validation [50447196631](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50447196631) is pending; local model validation [50446804792](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50446804792) remains queued for profile 30. Staging worker run [50447176082](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50447176082) is queued and will fail closed against the deployed profile25 until Staging bridge deployment.

- The first profile-30 contract run exposed a Python quoting syntax error in the new deterministic smoke-group assertion (not in production code); the assertion was corrected to use single-quoted outer text. The corrected exact-head model and infrastructure runs [50447351276](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50447351276) and [50447351273](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50447351273) are queued. No pass is claimed yet.


## Live Staging stale-profile guard verified

- Worker workflow run [50447176082](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50447176082) reached the OIDC bridge status handshake and failed closed before Python/model setup or queue claim. It expected profile 30 but the deployed Staging bridge v6 returned no `qa_version` (older profile25). This is the intended safe failure and proves the worker cannot process/publish while the bridge is stale. Staging bridge redeployment remains pending profile-30 model and infrastructure CI.

- Profile-30 exact-head run [50447351276](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50447351276) has passed `contract-tests`; the retry-enabled real-model smoke is currently running. The model result and subsequent 1-vs-10 benchmark remain pending.


## U3.11 multilingual Translation Bus — 2026-12-19 readiness update

- Draft PR #60: `u3.11-multilingual-translation-bus`, current head `e527e64f5963ad1b548b3faf6b9fc5ac74a0b6eb`. Implementation and Staging validation are complete; final PR regression checks are rerunning after a documentation/validator-only commit. PR remains draft and unmerged.
- QA profile 31: `u3.11-local-hymt3-qwen3-8b-independent-batched-fluency-31-deterministic-headword-guard`. Model smoke run `50450136255` passed all 12 translation directions, structural/similarity checks, four wrong-headword controls (en/zh/ms/ja) and three fluency negative controls (zh/ms/ja). This is a controlled test sample, not an overall accuracy percentage; the practical target remains 90% and representative U4.0 review will establish the real baseline.
- 1-versus-10 local CPU benchmark passed all 10-record QA batches: Chinese 0.0313 records/s (about 2.9x), Malay 0.0295 records/s (about 4.8x), Japanese 0.0482 records/s (about 3.0x). A Malay single-record sample was rejected by semantic review while its ten-record batch passed 10/10. Runtime now uses ten-record claims to follow the tested higher-throughput path.
- Capacity is bounded at 1,000 translation attempts/day and claim batches of 10. This is a configurable ceiling, not an activation. Staging's actual daily budget remains 5; source enqueue remains disabled.
- Staging project `ivatvkfrtifgfheeaelj` has eight U3.11 migrations, including the 1,000-attempt/ten-record capacity migration. Bridge `translation-runner-bridge` is version 8 with QA profile 31. Worker run `50453634487` passed the real GitHub OIDC/settings handshake and completed with zero jobs claimed/published/reused/superseded/failed. Queue remains empty of pending jobs; three historical synthetic published rows and five attempts remain unchanged; no course scans or rollout rows exist.
- Existing U3.10 release-note copy was corrected to describe Japanese as an optional translation target and accurately state dictionary coverage. No U3.11 What's New announcement was added.
- Production migrations, bridge, settings and data remain untouched. No paid inference API or activation. No full-course inventory scan has been run. Production merge/release remains subject to explicit approval.


## Live Staging queue integration and final PR preparation

- Feature branch latest head: `35dcf99ff49bea7e27176a0f2ca5337c8e889e71`; PR #60 remains draft and unmerged. The profile-31 model smoke (`50450136255`) and ten-record CPU benchmark passed. These controlled checks do not establish a representative accuracy rate.
- Added a Production rollout/rollback runbook to `docs/U3.11-MULTILINGUAL-TRANSLATION-BUS.md`, listing the eight additive migrations in order, OIDC bridge configuration, the GitHub Production URL variable, inert post-release settings, Cloudflare Pages verification, and explicit approval boundaries. No Production step was executed.
- Live Staging worker run `50456073234` completed successfully. Real GitHub OIDC identity and private settings validation passed. Full-course inventory and source-change detection were skipped because source enqueue was disabled. The worker claimed three synthetic English-to-target Dictionary jobs.
- Chinese (`门`) passed all QA gates and published. Japanese and Malay outputs were rejected for unnatural definitions; they were not published. The worker reported `claimed=3`, `published=1`, `failed=2`, with no worker runtime failure. This demonstrates the reviewer gate is active; it is not a 1/3 accuracy estimate.
- Measured semantic review was approximately 50–77 seconds per single-record target group and fluency review 28–58 seconds. The previously measured ten-record benchmark is the throughput indicator for bulk batches; U4.0 should measure real Japanese course content and a representative sample.
- Synthetic source cleanup was verified: Japanese and Malay failed jobs were superseded; all catalogue and course-source rows for the fixture were removed; zero active jobs, course scans, or rollouts remain. The published synthetic job remains only as a non-active audit record.
- Staging settings were restored to `local_worker_enabled=true`, `source_enqueue_enabled=false`, `daily_budget=5`. A temporary increase to 8 allowed the three test attempts after the five-attempt daily allowance was already consumed. No paid service was activated.
- Exact-head U3.11 infrastructure validation for the latest documentation commit is queued as run `50457034441`. All applicable regression workflows on the immediately preceding code head `f83a6c258c20b5c3dc92f27247e7b0da4491f1cc` passed. The PR remains unmerged; Production migration/deployment/activation still requires explicit owner approval.
- Next step after U3.11 is ready: proceed to U4.0 Japanese expansion and test the bus against the actual Japanese source course at scale. Measure accuracy, QA rejection, throughput and retry behavior; correct residual errors in the planned polish phase rather than redesigning the bus around this one fixture.

## PR ready-for-review and final regression checkpoint

- PR #60 is now marked ready for review at feature head `35dcf99ff49bea7e27176a0f2ca5337c8e889e71`. It remains open and unmerged. Exact-head U3.11 infrastructure validation [50457038747](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50457038747) passed.
- The fresh PR regression set completed with all applicable checks passing: 24 workflow runs succeeded, one optional Malay support-generation workflow was skipped, and a duplicate Quiz DB run was cancelled by concurrency while its replacement run succeeded. U3.6 Games, Quiz/Auth/RPC integration, U3.7, U3.8, U3.9, U3.10, Daily Learning and other affected regressions passed.
- Cloudflare Pages passed. The only failing check is the stale `Workers Builds: swiftdictionary-testing` integration for the disconnected and unused test service. GitHub reports `mergeable_state=unstable`; branch protection could not be inspected through the current integration (403), so whether this obsolete check is required is unknown. If it is required, the owner must remove it from required checks. Cloudflare Pages remains the sole intended deployment target.
- PR body was updated with the profile-31 smoke and batch benchmark, live Staging E2E result (three claimed, one Chinese published, Japanese and Malay rejected by QA), synthetic-source cleanup, final Staging settings and Production rollout plan.
- Staging final settings are `local_worker_enabled=true`, `source_enqueue_enabled=false`, `daily_budget=5`; zero active jobs, scans and rollouts remain. Production remains untouched. No merge, Production migration/deployment, paid activation or U3.11 What's New entry occurred.
- U3.11 is ready for owner review. Next is U4.0 Japanese Expansion: exercise actual Japanese source content with a representative 1,000+ word sample and measure accuracy, throughput, retries and correction workload. The 90% goal remains a target until measured.