# U4.0 Japanese Translation throughput diagnosis — 2026-12-24

**Application branch:** `u4.0-translation-throughput-recovery`  
**Application head inspected:** `9cc349d3745f7605ac3175672254f7ede7aea102`  
**PR:** #62 targeting `u4.0-japanese-expansion`  
**MDR branch:** `docs/master-development-record`

## Owner direction

The owner asked development to take more direct responsibility for translation work and to find a practical way around the Translation Bus bottleneck. The intended division is: author/repair translations directly when necessary; use the local reviewer as a quality gate and exception detector rather than allowing it to dictate content-development pace; keep queue and publication automation bounded and measurable.

## Latest local reviewer evidence

Real-model review run `51548905371` completed successfully. Its uploaded artifact was inspected directly:

- 15 Japanese headwords per target; 45 translations total.
- English: 14/15 accepted (93.33%).
- Simplified Chinese: 15/15 accepted (100%).
- Malaysian Standard Malay: 14/15 accepted (93.33%).
- Combined: **43/45 accepted (95.56%)** for this small curated sample only; it is not a statistically representative accuracy guarantee.
- Both rejections were the polysemous Japanese headword `もも` (peach): the model proposed English `leg` and Malay `paha`. The deterministic headword guard correctly rejected both rather than publishing incorrect meanings. Chinese `桃子` passed.
- CPU-stage times across the 45 records: 473.825 seconds generation, 894.779 seconds semantic review, 263.711 seconds fluency review. These are sample-stage measurements, not a production service-level guarantee.

The reviewer itself is therefore not showing a poor acceptance rate on this sample. The major production bottleneck is elsewhere.

## Read-only Staging queue reconciliation

Staging project `ivatvkfrtifgfheeaelj` was confirmed ACTIVE_HEALTHY. No database writes were performed.

Raw Japanese-to-existing-language job counts at inspection:

| Status | Jobs |
|---|---:|
| Published | 2,840 |
| Failed | 1,272 |
| Queued | 1,699 |
| Processing | 30 |
| **Total** | **5,841** |

The previously reported 48.62% published rate counts old source revisions as published. Comparing every queued/failed/processing/published job to the exact current feature-branch source packages revealed:

- Current source packages: 1,794 lexical words, 82 character records and 76 lessons (1,952 source IDs).
- Staging has 1,947 registered Japanese source IDs: 1,871 dictionary entries and 76 lessons.
- 1,720 registered source IDs have a source revision older than the current repository source (1,717 dictionary entries and 3 lessons); 227 source IDs match the current revision.
- Across the three target languages, **5,160 jobs are stale**: 5,151 dictionary jobs and 9 lesson jobs.
- Stale job statuses: 2,622 published, 1,259 failed, 1,249 queued and 30 processing.
- Current-revision job statuses: 218 published, 450 queued and 13 failed.
- Therefore only **218/5,841 (3.73%)** jobs are published for the exact current source revision at this snapshot: English 73, Chinese 70, Malay 75. The 48.62% headline is materially misleading for current-source coverage.
- Five Japanese character source records have no Staging dictionary job: `ja.kanji.u6b21` (次), `ja.kanji.u56de` (回), `ja.kanji.u770c` (県), `ja.kanji.u5e81` (庁), and `ja.kanji.u820e` (舎).

## Root-cause evidence

Read-only inspection of Staging function definitions established:

1. `private.enqueue_translation_jobs` updates the source registry to the new source revision/hash and inserts a new revision-pinned job, but does not supersede older queued/failed/processing jobs.
2. `private.claim_translation_jobs` claims queued/failed jobs and stale processing leases without checking that their source revision/hash still matches `private.translation_course_sources`.
3. Consequently, simply enqueueing the current revision can leave old-revision jobs eligible for retries and consuming worker attempts/daily budget. This is a database lifecycle defect, not merely a slow reviewer.
4. The safe fix is an additive migration that supersedes old nonterminal jobs when a newer source revision is registered and adds a source-registry revision/hash guard to claim selection. Previously published old-revision catalogue rows must remain inaccessible to current runtime reads through exact source-revision matching; cleanup policy should preserve audit history.
5. The Japanese custom exporter `scripts/translation/export-japanese-dictionary-sources.mjs` currently exports lexical words only. It does not export character records, and its payload projection is narrower than the existing Japanese character payload shape. It must be expanded and tested before a full current-source inventory is queued.

## Staging controls and worker identity

Read-only settings snapshot:

- `local_worker_enabled=true`
- `source_enqueue_enabled=true`
- `daily_budget=9000`
- Settings last updated `2026-12-21 08:17:42+00`.

The deployed Staging `translation-runner-bridge` is ACTIVE version 15 and still advertises QA profile 36. The feature branch contains a newer synchronized QA profile and the GitHub Actions automation-actor allowance, but it has not been deployed. The previously recorded worker dispatch `51492319953` failed all three slots with HTTP 401 because the workflow actor `github-actions[bot]` was not in the deployed allowlist. No new Staging worker dispatch was made.

## Release and operational boundary

- PR #62 remains open and unmerged; GitHub currently reports it non-mergeable because target-branch changes still need integration and exact-head regression.
- Japanese source-quality audit run `51538089958` passed with zero generic definitions, zero placeholder examples and zero findings.
- Japanese Lessons source validation run `51552784223` passed source validation, runtime asset consistency, lesson regression tests and Translation Bus source export.
- No main merge, Production change, Cloudflare Pages deployment, Staging database write, bridge deployment, stale-job reset, queue enqueue/retry, translation publication or paid model activation occurred.

## Recovery plan

1. Treat the local reviewer as QA, not the bottleneck; manually author or correct only genuine translation exceptions and terminology conflicts.
2. Complete and test the Japanese Dictionary exporter for lexical and character records, and ensure the Lessons exporter covers all 76 lessons.
3. Add the additive database migration described above so stale revisions cannot be claimed and are superseded when a current revision is registered.
4. Integrate the 28 target-branch commits with the feature branch, preserving QA-37 kana-homophone/single-record fallback safeguards and QA-39 target-script repair under one synchronized profile.
5. After explicit operational approval, deploy the bridge update to Staging, reconcile only the 1,720 stale source IDs, enqueue their current revisions, and run bounded local workers under the existing 9,000-attempt daily budget.
6. Re-measure current-revision publication coverage, accepted/rejected rates and end-to-end throughput. Do not use historical published job counts as current coverage.

No operational action above the approval gate has been performed.

## Safe source-diff regression follow-up

- A trial expansion of the Japanese exporter payload added immutable pronunciation/JLPT metadata to existing word envelopes. The source-diff gate correctly rejected the payload projection change as a translatable source change without a revision bump. The exporter was restored to its previously verified minimal lexical payload; no source revision was artificially bumped and no queue action was taken.
- Updated `scripts/translation/source-diff-utils.mjs` to compare Japanese translation-relevant fields while excluding immutable reading/romaji/Furigana/JLPT/link metadata. Reading-note text remains revision-guarded.
- Added regression coverage for immutable metadata-only changes and translatable reading-note changes. The isolated workflow now runs that regression test.
- Exact workflow run `51559568616` passed on head `e991f55f857aa795126153dae01de59240915d95`: Japanese source-diff detector reported 1,794 base records, 1,794 head records, 0 changed, 0 removed; regression tests passed. The workflow remains artifact-only and cannot enqueue or publish.
- The Japanese custom exporter still exports lexical words only. The five missing Kanji character jobs remain an identified inventory gap; do not claim they were fixed by this diff-utility change.

## Approved Staging recovery execution — 2026-12-26

The owner explicitly approved Staging-only database migration, stale-job reconciliation, bridge deployment and bounded queue recovery. No Production database, main branch or Cloudflare Pages production deployment is in scope.

### Database migration and transactional verification

- Applied Staging migration `20261226034144_u311_translation_source_revision_guard` to project `ivatvkfrtifgfheeaelj`.
- Updated `private.enqueue_translation_jobs`: serialize source refresh against claims, advance the per-target source registry, supersede older queued/failed/processing jobs on revision/hash change, preserve published history, and enqueue the current revision.
- Updated `private.claim_translation_jobs`: only claim jobs whose source revision and hash exactly match the current source registry.
- Updated `private.publish_translation_job` and `private.reuse_translation_job`: reject and supersede work whose source revision/hash no longer matches the registry.
- Executed a rollback-only SQL regression test using synthetic source IDs: revision 1 queued/failed/processing jobs were superseded by revision 2, revision 2 jobs were inserted, and a mismatched stale job was not claimable. The test transaction rolled back; verified zero synthetic test rows remained.
- Staging database linter reported no new migration-related findings. Existing warnings remain for unrelated exposed SECURITY DEFINER functions and leaked-password protection.

### Worker profile synchronization

- Combined QA-37 Japanese kana-homophone context safeguards with QA-39 target-script field repair as QA profile 40: `u3.11-local-hymt3-qwen3-4b-compact-context-split-fallback-40-japanese-kana-homophone-context-target-script-field-repair`.
- Added QA-37 single-record translation fallback after batch structural failures, retaining structural and similarity checks; added homophone-aware reviewer instructions and regression tests.
- Local worker contract workflow `51892956501` passed: compile, translation safety contracts, queue orchestration and benchmark harness contracts.
- Deployed Staging `translation-runner-bridge` version **16**, QA profile 40, with the automation actor restricted to explicit `workflow_dispatch` and the recovery branch included in the Staging ref allowlist.
- Real GitHub-issued OIDC identity and bridge status checks passed in worker workflow `51893217695`; worker was held disabled during inventory reconciliation.
- Copied the synchronized QA-40 worker, tests, bridge source/tests and bounded worker workflow to staging feature branch `u4.0-japanese-expansion` (commit `73e8c41f2fe2ad41590ca297579bae1fe2ad93bf`). The follow-up worker run passed OIDC and skipped model processing while the Staging worker setting remained disabled.

### Source inventory reconciliation

- Expanded the Japanese Dictionary source exporter and regression tests to include all 1,794 lexical words and 82 Kanji character records (1,876 dictionary records). Full export and dry-run passed in workflow `51893015578`; source-diff regression reported 1,876 base/head records, zero changed/removed.
- Triggered the approved Staging full-course scan in worker workflow `51893217695`. It validated 1,952 source envelopes (1,876 Dictionary + 76 Lessons), enqueued 5,175 missing/current jobs across English, Chinese and Malay, and marked each target/source course scan complete.
- Registry now contains exactly 1,876 Japanese Dictionary and 76 Japanese Lesson source IDs per target language.
- The five previously missing Kanji IDs are now registered for all three targets: `ja.kanji.u6b21`, `ja.kanji.u56de`, `ja.kanji.u770c`, `ja.kanji.u5e81`, `ja.kanji.u820e`.
- Current-revision job snapshot after reconciliation:

| Target | Published | Queued | Failed | Processing |
|---|---:|---:|---:|---:|
| English | 73 | 1,875 | 4 | 0 |
| Chinese | 70 | 1,875 | 7 | 0 |
| Malay | 75 | 1,875 | 2 | 0 |
| **Total** | **218** | **5,625** | **13** | **0** |

- Stale nonterminal jobs: **2,538 superseded** (1,249 queued + 1,259 failed + 30 processing). Historical stale published jobs: **2,622 retained**. No stale queued/failed/processing jobs remain eligible against the current source registry.
- Current-revision published coverage is **218/5,856 = 3.72%**. The previous raw 48.62% count included 2,622 published rows from obsolete source revisions and must not be reported as current coverage.
- Staging settings during the scan: `local_worker_enabled=false`, `source_enqueue_enabled=true`, `daily_budget=9000`. Model processing remains paused until QA-40 is synchronized on the scheduled feature branch and the bounded run cap is in place.

### Bounded throughput controls and remaining work

- Worker workflow now limits each of three CPU worker slots to at most **200 jobs per run** (600 per workflow run) rather than attempting 1,000 per slot and risking the 350-minute job timeout. The shared Staging daily budget remains 9,000 attempts.
- Staging target branch worker workflow is being checked after the QA-40 and 200-job cap synchronization. Only after that check passes will `local_worker_enabled` be re-enabled and a bounded queue-processing run started.
- No main merge, Production write, Cloudflare Pages production deployment or paid translation activation occurred.
