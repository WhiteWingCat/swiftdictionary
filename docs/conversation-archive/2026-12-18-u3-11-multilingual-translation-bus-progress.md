# U3.11 — Multilingual Translation Automation progress checkpoint (2026-12-18)

## Owner-approved intent

The owner approved U3.11 as a silent developer-only update: it must not appear in What's New or other user-facing release announcements. The translation system may automatically publish generated translations after automated QA. Implementation may proceed, but the approval does **not** authorize a Production migration, provider spending, secret configuration, Edge Function deployment, scheduling, merge or release.

## Current implementation branch

- Feature branch: `u3.11-multilingual-translation-bus`
- Head: `3ccf9c038d2411158f4f839bf8c051c6f23041bf`
- Exact-head CI run: [50234752859](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50234752859) — passed.
- No PR, merge to `main`, deployment or What’s New change has been made.

## Implemented on the feature branch

1. Private translation queue, language configuration, catalogue and daily-attempt ledger; RLS enabled and browser roles have no direct access to private tables.
2. Idempotent source enqueue, bounded concurrent worker claims, retry/dead-letter handling, lease recovery, source-revision supersession and automatic publication after deterministic QA.
3. Worker stays disabled unless explicitly enabled and configured. Daily job budget defaults to zero; source payloads are capped at 64 KB and provider output at 4,096 tokens.
4. Quiz and EducationTile database triggers enqueue approved source revisions. Japanese QA-passed prompt/hint/explanation text is mirrored into existing U3.10 private overlays. Existing approved manual translations are preserved. Answer options remain in their original source rows and are never sent to the translation provider; overlay validation allows prompt-only support translations without altering option identity/order or correct answers. Withdrawal of an eligible source supersedes pending jobs.
5. A bounded public read-only RPC exposes only QA-passed catalogue records, with at most 200 requested source IDs per call.
6. Dictionary exporters for English, Simplified Chinese and Malaysian Standard Malay follow the runtime asset allow-list, normalize language-owned source text, use stable runtime IDs, and require targeted IDs outside guarded Git-diff mode. Git-ref diff detectors emit only new/changed records and fail if an existing translatable record changes without a source-revision bump.
7. Dictionary runtime client batches/caches catalogue reads, rejects stale source revisions, fills only missing fields, and preserves existing static/manual translations.
8. Permanent Lesson exporters and Git-ref revision detectors cover English, Simplified Chinese and Malaysian Standard Malay. The Lessons loader and renderer can apply published translations while preserving target-language vocabulary, answer values, pinyin/pronunciation and existing static overlays.
9. CI includes Node syntax/fixture tests, Deno type-checking, full source-export/diff checks for Dictionary, Lessons, Daily Learning and built-in Flashcards, catalogue client tests, and all three U3.11 migrations plus queue/source-trigger/game-overlay publication integration tests against disposable PostgreSQL 16.

10. Daily Learning exporters and runtime application cover English, Chinese and Malay Topics, Applications, Discovery and Revision. English source arrays are exposed through the existing runtime module; source-revision checks reject stale catalogue rows. Answer choices/indexes, headwords and pronunciation remain unchanged.
11. Built-in English phrase cards and Chinese Flashcards have source exporters, revision-guarded diff detection and runtime support-field application. Malay dictionary-derived Flashcards inherit the Dictionary translation reader. User-created Flashcards are excluded.
12. Non-Japanese Quiz and EducationTile runtime catalogue reads now apply QA-passed prompt/support translations to the exact question revision pinned in each session. Quiz session snapshots expose the pinned question revision; EducationTile payloads expose the current question ID/revision. Existing manual/static translations take precedence, and the adapters do not mutate options, answer IDs/order, correct-answer identity, scoring, session state or game mechanics.
13. The worker now requires two QA gates before publication: deterministic structural validation, followed by an independent semantic-review model. The reviewer model must be explicitly enabled and differ from the translation model; malformed, rejected, unavailable or non-exact reviewer verdicts fail closed. Content-specific review guidance distinguishes translatable Dictionary headwords/parts of speech from immutable Lesson/Daily Learning/Flashcard vocabulary and limits Quiz/EducationTile review to prompt/support fields. Both model IDs are stored in the published provider profile. Each attempted job makes at most two provider calls; retries are bounded and the daily attempt budget remains zero by default. Quiz translation selection also recognizes a target once a published row is available, and answer-review snapshots receive the same support translations.

## Verification

The exact-head passing workflow [50234752859](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50234752859) validated:
- targeted Dictionary and permanent Lesson exports for English, Simplified Chinese and Malaysian Standard Malay;
- Daily Learning source export fixtures for English, Chinese and Malay, plus Git-ref diff checks for all three;
- built-in English phrase and Chinese Flashcards source export fixtures, plus revision-guarded Git-ref diff checks;
- catalogue client batching, caching, invalidation, manual-overlay preservation, stale-revision rejection, Daily Learning and Flashcards application, Quiz prompt/explanation application and EducationTile prompt/hint/explanation application;
- Node syntax checks, worker Deno type-checking, five Deno structural/semantic QA unit tests and static source contracts;
- all three U3.11 migrations applied to a disposable PostgreSQL 16 database;
- queue idempotency, no self-translation, Quiz/EducationTile enqueue and withdrawal triggers, zero/default daily budget enforcement, bounded public reads, QA-passed publication, Japanese game-overlay mirroring while leaving option translations null, and exact-revision identity fields in Quiz/EducationTile runtime payloads.

The passing disposable database test is not evidence of a remote migration or linguistic quality.

## Explicitly not done

- No Production or Staging schema/data changes; all three U3.11 migrations have only been applied to disposable PostgreSQL 16 in CI.
- No translation provider or semantic-review model selected/configured, API key configured, paid translation call made, Edge Function deployed, schedule/cron activated or language configuration enabled. Worker remains disabled and daily budget remains zero; CI semantic-review tests use only mocked fetch responses.
- Japanese-source support awaits U4.0 Japanese course content.
- No real provider-backed semantic review has run; mocked tests verify fail-closed behavior but not the review model's accuracy. Native-speaker review remains a post-release follow-up.
- No PR, merge to main, deployment, user-facing notice, release note or What’s New entry.

## Next development work

1. Prepare Japanese source-language support when U4.0 Japanese source content exists.
2. After separate provider/secret/cost approval, validate the independent semantic reviewer against real provider responses and enforce the approved daily budget.
3. Complete broader end-to-end/runtime verification and audit remaining content categories, then separately request approval before any remote migration, scheduled processing, merge or Production release.

## Guardrails

Keep this feature silent. Do not expose translation controls or notices to learners. Keep the feature branch isolated from `main`. At this checkpoint it is 241 commits ahead and one commit behind `main`; the sole main-side commit is an archive-only documentation addition and was not imported into the feature branch. No remote or paid action is authorized by this progress checkpoint.


## No-paid local translation runner feasibility batch (2026-12-18)

The owner previously approved pursuing GitHub Actions instead of a paid translation API. The repository is public, and the selected standard `ubuntu-latest` GitHub-hosted runner is covered by GitHub's free public-repository policy. This does not imply that every possible runner class or external service is free; only the standard runner used here is in scope.

- Application branch: `u3.11-multilingual-translation-bus`.
- Current feature head: `0af395bf57ea6ed03a9d957b169119497b7f4188`.
- Added `scripts/translation/local-worker.py`, a CPU-only local inference feasibility runner. Translation model: `facebook/m2m100_418M`, pinned to `55c2e61bbf05dfb8d7abccdc3fae6fc8512fd636` (Hugging Face model card declares MIT; 101 languages include English, Simplified Chinese, Malay and Japanese). Similarity screening model: `sentence-transformers/LaBSE`, pinned to `836121a0533e5664b21c7aacc5d22951f2b8b25b` (Apache-2.0; multilingual embeddings). LaBSE is a similarity model, not a semantic-review LLM; its score must not be represented as an independent semantic approval.
- Added seven payload/safety contract tests in `scripts/translation/test_local_worker.py`, including immutable Quiz/EducationTile options, answer identity, headword exclusions, placeholders, numeric values, and bounded language/payload contracts.
- Added `scripts/translation/requirements-local.txt` and `.github/workflows/u3-11-local-translation-model.yml`. The workflow runs Python contract checks on feature-branch changes and a local model smoke test. It calls no inference API and requires no provider API key.
- Exact-head local-model validation run [50245025828](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50245025828) passed: Python compile, all seven contract tests, CPU dependency installation, model downloads, and smoke translation across all 12 directions among English, Chinese, Malay and Japanese. The sample sentence produced non-empty target-language outputs; LaBSE similarity scores ranged from 0.8905 to 0.9616. This is a basic model-loading/directionality smoke test, not a representative translation-quality benchmark or linguistic certification.
- Exact-head existing U3.11 infrastructure regression [50245025858](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50245025858) passed on the same feature head, including the three existing migrations and disposable PostgreSQL integration suite.
- An earlier smoke workflow attempt [50244934011](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50244934011) passed its contract job but failed before model installation because `setup-python` could not find a default requirements file for pip caching. This was corrected by adding the pinned requirements file and `cache-dependency-path`; the corrected run 50245025828 passed.
- No local runner queue-claim/publish bridge or GitHub OIDC-to-Supabase integration has been implemented yet. No queue job was claimed or published. The existing translation worker remains disabled and its daily budget remains zero.
- **Still required before automatic publication:** an independent semantic-review model distinct from M2M100, calibrated positive/negative multilingual review fixtures, end-to-end worker-to-Supabase bridge tests, and explicit authorization before any remote deployment, secrets/configuration, schedule or language activation. LaBSE similarity alone is not a substitute for the approved independent semantic-review gate.
- No API key, paid inference endpoint, Supabase remote migration, Staging/Production data write, Edge Function deployment, scheduled job, merge, deployment, UI change, README release copy or What's New notice was made. U3.11 remains silent and isolated.


## Local queue runner and OIDC bridge batch (2026-12-18)

- Latest application branch head: `9e83a9b636bbbe0da8660cf8a402102dabc946ba` on `u3.11-multilingual-translation-bus`.
- Added `supabase/functions/translation-runner-bridge/index.ts`. It verifies GitHub OIDC JWT issuer, audience, subject, repository, exact feature ref, exact workflow ref, and owner actor before accepting any request. It uses the Supabase service-role credential only inside the Edge Function and exposes only bounded claim/publish/fail RPCs.
- Bridge default is fail-closed: `TRANSLATION_LOCAL_WORKER_ENABLED` must be exactly `true` and `TRANSLATION_MAX_JOBS_PER_DAY` must be a positive integer. Otherwise it returns an empty, disabled response before touching the database. Supabase's SQL daily budget and language-enabled flags remain additional gates.
- Added `.github/workflows/u3-11-translation-worker.yml`, manual `workflow_dispatch` only; no cron/schedule. It requests short-lived OIDC identity and does not reference GitHub Secrets or provider API keys.
- Extended `scripts/translation/local-worker.py` with `--run-queue`: bounded claim, local M2M100 translation, immutable/structural QA, LaBSE similarity screening, independent Qwen reviewer, and publish/failure RPC calls. Errors fail closed and retry through the existing queue; superseded jobs are not published.
- Existing infrastructure CI [50247445329](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50247445329) passed on the worker/bridge code, including Deno type-check of the new bridge, all three migrations and PostgreSQL integration tests.
- Local model contract tests passed in [50247445495](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50247445495). The model-smoke job is still running at this checkpoint.
- The Qwen reviewer initially returned a fenced JSON object rather than bare JSON. The raw fixture response was `approved: true` with an empty issue list; parsing was corrected to strip only one complete ```json fenced block before strict JSON validation. The current smoke run is checking positive approvals and deliberately incorrect negative fixtures. Previous Qwen smoke attempts failed closed at parsing; no translation was published.
- **Not yet production-ready:** the Qwen positive/negative reviewer fixtures must pass; add queue-orchestration tests; complete end-to-end OIDC claim/publish tests against a disposable Supabase-compatible environment; then obtain explicit approval before deploying the Edge Function or configuring its secrets/flags. The worker workflow is manual only, and the bridge is not deployed.
- No job has been claimed or published. No GitHub worker workflow was dispatched. No Supabase remote deployment, migration, secret change, budget enablement, language enablement, Production/Staging write, merge, release note or UI change occurred.


## Semantic reviewer adversarial finding and stronger-model replacement (2026-12-18)

- The Qwen2.5-1.5B candidate was rejected: adversarial fixture `door -> tingkap` (window) with a correct door definition was approved. This proves the 1.5B reviewer is insufficient for the publication gate. It must not be used for production review or publication.
- Replaced it with official `Qwen/Qwen2.5-7B-Instruct-GGUF`, Q4_K_M quantization, pinned to `bb5d59e06d9551d752d08b292a50eb208b07ab1f`. The official 7B model card declares Apache-2.0 and describes multilingual support across 29+ languages, including Chinese, English and Japanese. Malay performance remains to be tested; the model card does not explicitly enumerate Malay. The selected quantized model is approximately 4.68 GB.
- Runtime uses `llama-cpp-python==0.3.38` with the published CPU wheel index; no hosted inference provider is used. The independent reviewer requests grammar-constrained JSON and receives explicit instructions to check each headword separately from its definition.
- Updated worker and bridge QA version/profile to Qwen 7B Q4_K_M. No 1.5B reviewer remains in the current feature profile.
- The existing local model test run [50248014479](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50248014479) is running the Qwen 7B positive/negative fixtures at this checkpoint. Python compile and seven contract tests passed before the model-smoke job began.
- Existing U3.11 infrastructure validation [50248014155](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50248014155) passed, including Deno bridge check and PostgreSQL integration.
- Current feature branch head at this checkpoint: `1d48b3b6fa165b49d36f85d1b136ac3e859b476a`.
- The local worker, OIDC bridge and manual worker workflow remain isolated and undeployed. No jobs claimed/published, no schedule, no secrets/configuration change, no daily budget enablement, no language activation, no remote Supabase change, no merge or release.
- Do not pass the publication gate until Qwen 7B rejects the deliberately incorrect headword fixtures across the relevant language pairs and the queue integration is tested. If it still fails, choose another licensed reviewer or keep automatic publication disabled; never weaken the adversarial test.


## Qwen 7B reviewer test refinement (2026-12-18)

- Current feature head: `450aa6a7f448f97fa4a68c6c32b0bb8bdffbea89`.
- Qwen 7B Q4_K_M model download and `llama-cpp-python==0.3.38` CPU runtime installation succeeded in run [50248014479](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50248014479). Its 12 M2M100/LaBSE directionality smoke cases passed with similarity scores 0.8905–0.9616.
- The first semantic review rejected the supposedly positive Malay fixture because its definition translation used unnatural wording (`penghadang`). This is a valid QA catch, not a reason to relax the reviewer. The positive and negative fixtures now use a natural Malaysian Standard Malay definition: `Bahagian yang boleh dibuka dan ditutup untuk keluar masuk ke dalam bilik, rumah atau bangunan.`
- Current rerun [50248445215](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50248445215) passed Python compile and all seven contract tests; Qwen 7B positive/negative model review is still running.
- The 1.5B model remains rejected because it approved a deliberately incorrect headword. Only the Qwen 7B candidate is in the current code/profile.
- No jobs claimed/published, no worker workflow dispatched, no Supabase deployment or configuration, no Production/Staging write, no language activation, no merge or release.


## Event-driven detection and course-first onboarding implementation (2026-12-18)

- Latest recorded application branch head at this checkpoint: `38e832bdf0ec661f13afa8ee09e5f5e77df9d826` on `u3.11-multilingual-translation-bus`.
- The translation lifecycle now has a source-push path: content-asset changes trigger the feature-branch worker workflow, run revision-guarded detectors for Dictionary, permanent Lessons, Daily Learning and built-in Flashcards, combine JSONL source envelopes, then call the OIDC bridge. The workflow is gated by GitHub Actions variable `TRANSLATION_SOURCE_ENQUEUE_ENABLED`; the bridge independently requires the same-named Edge Function environment flag. Both are fail-closed and have not been enabled.
- Added `scripts/translation/enqueue-via-oidc.mjs`: it validates source envelopes, caps each record at 64 KB and batches at 20, deduplicates exact source identities, rejects conflicting revisions, and uses short-lived GitHub OIDC tokens. No service-role key or provider key is passed to Actions. Unit tests cover malformed envelopes, payload size, duplicate/conflicting revisions and bounds.
- Extended `translation-runner-bridge` with OIDC-authenticated `enqueue`, `configure_rollout` and `complete_course_scan` actions. The enqueue/configuration controls are disabled unless `TRANSLATION_SOURCE_ENQUEUE_ENABLED=true`. Authentication permits only the exact repository, feature branch, workflow, actor and either the push or manual-dispatch event. Deno type-check passed in infrastructure run [50253103393](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50253103393).
- Added `scripts/translation/scan-course-sources.mjs` for a complete source inventory of the supported Dictionary, Lessons, Daily Learning and built-in Flashcards exporters. It uses each exporter's guarded all-ID mode, sends bounded OIDC enqueue batches, then marks the course scan complete with the exact exported source count. `--configure-order` configures the ordered source-course rollout on the first scan. CI dry-run for Korean-target/English-source inventory passed without network or database access in [50252926923](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50252926923). No remote scan was run.
- Added migration `20261218140000_u311_translation_course_scheduler.sql`: private per-language rollout configuration, per-course scan completion, latest-source registry, service-role-only rollout/scan RPCs, source registry updates on enqueue, and course-aware queue claims. A target in `course_first` mode processes only the first ordered source course until every source in its completed inventory has a QA-passed catalogue row matching the latest source revision and hash; it then advances in order. Once every course is complete, it automatically returns to incremental processing.
- Added an after-insert trigger on `public.languages` that creates a private translation config row with `enabled=false`. New languages are therefore discoverable for onboarding but cannot receive jobs until explicitly enabled. The scheduler does not enable a language, start a scan, or activate a model.
- Disposable PostgreSQL integration tests verify English course first, no Chinese job claimed early, Chinese starts only after English reaches 100%, and rollout switches to incremental after all courses are complete. They also verify newly inserted `vi` is registered disabled. All three U3.11 migrations plus integration tests passed in [50253103393](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50253103393).
- Queue orchestration tests now cover empty/disabled queues avoiding model downloads, successful publication, superseded publication, semantic rejection, and releasing all claimed jobs when model initialization fails. Python compile, the seven existing safety contracts and the new queue orchestration tests passed in [50253262097](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50253262097).
- Qwen 7B model smoke remains under calibration. Run [50252360386](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50252360386) failed because the reviewer treated correct localized Malay `kata nama` as a suggestion to use English `noun` and proposed optional wording refinements despite acknowledging the translation was accurate. The prompt now explicitly distinguishes blocking defects from stylistic suggestions and identifies common Malay POS labels; QA version bumped to `u3.11-local-structural-qwen7b-labse-2`. Latest model-smoke run [50253262097](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50253262097) is running against that calibration. Do not publish until all positive and deliberately incorrect negative multilingual fixtures pass.
- Refactored queue mode to claim before loading models. If worker is disabled or queue empty, it returns without downloading M2M100/LaBSE/Qwen. If local model initialization fails after claim, every claimed job is explicitly failed/released through the bridge rather than left processing until lease expiry.
- Updated U3.11 technical docs to identify the local-only runner as the selected execution path. The older provider-backed Supabase Edge worker remains legacy code and is not to be configured/deployed for this no-paid-API implementation. The local runner makes no hosted inference API calls; pinned model artifacts are downloaded and run on the standard public-repository GitHub Actions runner.
- No Production/Staging Supabase migration, secret/flag/budget/language change, remote enqueue, course scan, queue claim, translation publication, Edge Function deployment, schedule, PR, merge, release note or UI change occurred. Korean appears only in disposable tests as an example target; it is not enabled or activated. Cloudflare's existing Pages Git integration automatically ran feature-branch build checks/previews; no manual preview or Production deployment was requested.
- Remaining before deployment approval: latest Qwen 7B smoke must pass all positive/negative fixtures; current-head infrastructure validation must pass the newest static workflow contracts; add real OIDC claim/publish integration tests against a disposable Supabase-compatible environment; verify main-branch workflow/bridge identity after merge planning. Only then prepare a separate explicit deployment/configuration approval checkpoint.


## Qwen3 reviewer candidate and OIDC bridge test hardening (2026-12-18)

- Current application branch is continuing on `u3.11-multilingual-translation-bus`; current recorded application head before the latest CI run is `f82777e93fe00a18caf0b6632633ded992ca7db2`.
- Qwen2.5-7B was rejected after its reviewer repeatedly emitted contradictory false-positive issues for a correct Malay dictionary record. The current reviewer candidate is official `Qwen/Qwen3-8B-GGUF`, Q4_K_M, pinned to `7c41481f57cb95916b40956ab2f0b139b296d974`. Its official model card declares Apache-2.0 and support for 100+ languages. The reviewer now uses the GGUF-embedded chat template, a deterministic seed, recommended non-thinking sampling settings and the documented `/no_think` soft switch (the pinned llama-cpp-python API does not accept an `enable_thinking` keyword). Qwen3 is a new candidate, not yet validated.
- The first Qwen3 model-smoke attempt [50253971832](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50253971832) passed Python contract tests and installed the CPU runtime, but failed before reviewer inference because llama-cpp-python 0.3.38 rejected an unsupported `enable_thinking` keyword. That call was removed and the documented `/no_think` prompt directive added; QA profile version is now `u3.11-local-structural-qwen3-8b-labse-4`. Qwen3 model-smoke run [50254321453](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50254321453) is testing the updated candidate.
- Refactored the OIDC bridge into exported `authenticate` and `handleRequest` functions with injected JWKS/config/Supabase dependencies. Added Deno tests that create a local RSA key and verify exact issuer, audience, repository, ref, workflow, actor and event claims, plus feature-flag gating and enqueue/rollout/scan/claim/publish/fail RPC routing. Initial bridge handler test run [50254255367](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50254255367) passed Deno type-check and bridge tests. Expanded tests additionally cover manual dispatch and wrong issuer/audience; run [50254453673](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50254453673) is validating those additions.
- Prepared post-merge workflow identity without merging: the worker workflow can trigger on the U3.11 feature branch and `main`; checkout uses the triggering ref. The bridge accepts only those two exact refs and requires the matching workflow_ref and subject for each. Other branches remain rejected. Disposable tests cover feature and main identity.
- Latest infrastructure run [50254631906](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50254631906) is validating the main-ref allowlist and latest OIDC workflow assertions.
- No Production/Staging migration, flag/secret/budget/language change, remote enqueue, course scan, job claim, translation publication, Edge Function deployment, schedule, PR, merge, release note or UI change occurred. Both source-enqueue and local-worker activation flags remain disabled; daily budget remains zero. Qwen3 must pass all positive/negative fixtures before publication can be considered.
