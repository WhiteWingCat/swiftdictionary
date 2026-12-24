# U4.0 Japanese source-quality recovery and Translation Bus review preparation

**Date:** 2026-12-24  
**Application branch:** `u4.0-translation-throughput-recovery`  
**PR:** #62, targeting `u4.0-japanese-expansion`  
**Application head at checkpoint:** `5fc61f5dfeb4bf22d6bacaac087c5cd4764ce070`  
**MDR branch:** `docs/master-development-record`

## Owner direction and release boundary

The owner asked development to continue through the remaining priorities: complete structural/regression validation, remediate Japanese source-quality defects, strengthen the audit, validate the Translation Bus on representative Japanese content, and measure reviewer acceptance and throughput.

This checkpoint is development-only. No main merge, Production deployment, Production or Staging database writes, queue activation, full-course scan, translation publication, paid provider activation or Japanese learning-course activation occurred. The Japanese source catalogue remains non-runtime.

## Japanese source catalogue and remediation

- Catalogue: 1,794 unique lexical headwords and 82 character records.
- Batch 26 repaired 34 batch-03 entries covering terrain, compass directions, body parts and common health vocabulary.
- Batch 27 repaired 29 batch-03 education/workplace entries.
- All 63 entries received word-specific Japanese definitions and contextual example sentences. Kana readings and romaji were refreshed; each modified source record revision was incremented.
- Manifest, source-validator expected content version and README were synchronized to `u4.0-ja-source-batch-04-family-01-quality-batch-27`.

## Quality audit

The exact CI audit after batch 27 reports:

| Finding | Remaining |
|---|---:|
| Generic/template definitions | 477 |
| Placeholder/template examples | 532 |
| Total field-level findings | 1,009 |

The previous exact baseline was 1,135 findings; batch 26 reduced it to 1,067 and batch 27 reduced it to 1,009. The audit distribution is 365 findings in batch 03 and 644 in batch 04.

The strict audit is expected to fail while content findings remain. The regression tests themselves pass and the baseline is locked to 477 definitions and 532 examples. Do not weaken the strict gate merely to obtain a green workflow.

Exact audit evidence: run `51502590267`, which printed 1,009 findings, 477 generic definitions and 532 placeholder examples before exiting non-zero at the strict content gate.

## Structural and source regression validation

- Japanese Lessons validation passed on exact branch head `9b910aa97a01c55546ecc9b3c120e9b38081f509`.
- U3.11 Translation Infrastructure Validation run `51504713893` passed on that same exact head, including Japanese exporter JSONL dry-run, revision-bump enforcement, same-ref no-op diff tests and static checks that the source-diff workflow has no OIDC/Supabase/queue access. The first exporter run caught an ordering mismatch; the exporter now preserves explicit ID-list order.
- The offline review harness has deterministic fake-model contract tests. The local model workflow contract-test job passed on run `51502748805`; the real-model review job was still in progress at this checkpoint.

## Japanese Dictionary Translation Bus exporter

Added `scripts/translation/export-japanese-dictionary-sources.mjs` and its contract test.

- Emits revision-pinned U3.11 JSONL envelopes with `contentType=dictionary_entry`, `sourceLanguage=ja`, source revision and U4.0 prompt version.
- Maps Japanese written form, canonical POS, Japanese definitions and sense-level examples into the existing Dictionary translation payload.
- Excludes pronunciation/reading assistance metadata from the translated payload.
- Requires an explicit stable-ID list; rejects empty/duplicate lists, unknown IDs, malformed senses/examples, missing revisions and payloads over 64 KB.
- Full-catalogue export requires the internal diff-mode guard.
- The test uses ten selected Japanese source records and validates the envelopes through `enqueue-content.mjs --dry-run`; it does not call the Supabase RPC.

No Japanese source queue jobs have been enqueued.

## Representative Japanese Translation Bus review harness

Added `scripts/translation/smoke-japanese-source.py` and `scripts/translation/test_japanese_source_review.py`.

- Uses ten real Japanese source records across terrain, education, workplace, places, food, nature and everyday vocabulary.
- Tests Japanese→English, Japanese→Simplified Chinese and Japanese→Malaysian Standard Malay.
- Runs the pinned local Hy-MT3 translation model, LaBSE similarity gate, batched Qwen semantic reviewer and independent target-language fluency reviewer.
- Mirrors the production dictionary headword-only backtranslation fallback.
- Records per-target accepted/rejected counts, acceptance rate, similarity, generation time, semantic review time, fluency review time and throughput.
- Runs only in an opt-in CPU GitHub Actions job; no Supabase connection, queue claim, publication, hosted inference API or paid provider activation is used.
- The contract test with fake models proves pipeline wiring only. It is not accuracy evidence.
- Real-model run `51502748805` had its contract-tests job pass and its `japanese-source-review` job still running. No acceptance percentage or throughput is claimed before the output artifact is inspected.

## Current next steps

1. Verify the Japanese exporter contract test and exact-head U3.11 infrastructure workflow after the ordering fix.
2. Finish the real-model Japanese sample and inspect the uploaded JSON artifact. Report measured acceptance/rejection and per-target throughput; distinguish semantic and fluency rejections.
3. Continue meaning-aware source remediation. Do not bulk-replace templates with guessed meanings or examples.
4. Expand audit coverage for additional repeated or generic patterns only when supported by concrete examples and regression tests.
5. Implement revision-aware Japanese source-change detection and worker integration. Keep automatic source enqueue disabled and do not run a full course scan without separate explicit approval.
6. Preserve source/translation separation: the Translation Bus reviewer owns en/zh/ms translations. Do not manually overwrite rejected translations.



## U4.0 Japanese source-quality recovery and Translation Bus reviewer checkpoint — 2026-12-24 (batches 30–36)

- Continued on the single isolated application branch `u4.0-translation-throughput-recovery`, PR #62 targeting `u4.0-japanese-expansion`. Current application head at this checkpoint: `01dbe5dd745c89791f3f3300e80fa3f8d4e52a7f`. PR remains open, unmerged and not mergeable while the strict Japanese source-quality audit is red.
- Japanese Dictionary source catalogue remains non-runtime and in-progress: **1,794 unique lexical headwords and 82 character records**.
- Remediation batches 30–36 corrected **140 records**: 60 batch-03 entries across social/public life, communication, policy and economics/management; 80 batch-04 entries across food/drinks, household equipment and conjunction/discourse markers. Every corrected record received a specific Japanese definition and contextual example; kana reading and romaji were refreshed and the source revision incremented. A follow-up wording review clarified the distinct conjunctions `それで` and `それに`.
- Exact CI strict audit on head `4485bc358ed4ca54caa28924f52dc55989827b08`: **623 field-level findings**, comprising 285 generic/template definitions and 338 placeholder/template examples. Distribution: batch 03 = 99 findings; batch 04 = 524. The strict audit is expected to remain non-zero until all blockers are corrected; the source-quality regression tests and Japanese Dictionary source-contract tests pass on this head. Do not weaken the strict release gate.
- U3.11 local translation-model contract suite passed on head `cd732c8b0609fbf981dcc0e7a80724d67d070239`; Japanese Dictionary source-diff validation passed on the same head. The harness headword-guard regression passed on `46aa854eb6114ef03b1a45627cd28f25693047c9`. Later source-only changes do not alter the local-worker contract code.
- Offline CPU Japanese Translation Bus sample run `51502748805` reviewed ten real Japanese source records in each target language: English 10/10 accepted (100%; generation 104.563 s, semantic review 207.566 s, 0.0482 reviewed records/s); Simplified Chinese 10/10 (100%; generation 121.735 s, semantic review 194.404 s, fluency 86.152 s, 0.0356 records/s); Malaysian Standard Malay 9/10 (90%; generation 190.414 s, semantic review 274.114 s, fluency 126.357 s, 0.0250 records/s). Combined acceptance was 29/30 (96.67%) for this small 10-record-per-language sample only; it is not a statistically representative accuracy guarantee or a production throughput forecast.
- The one rejected Malay result was Japanese `もも` (peach) translated with the incorrect headword `dada`. The fluency model gave a misleading diagnosis suggesting `mangga` (mango), while Malay `pic` / `buah pic` is the relevant equivalent. Added a deterministic headword-guard recheck at the offline harness boundary so a false LLM approval cannot override the known peach/chest contradiction. This remains an offline QA change; no translation was enqueued or published.
- A local-worker regression test had compared a translated target payload to its Japanese source object. Corrected it to snapshot and verify that the already-localised target payload remains unchanged. Contract tests subsequently passed.
- No merge to main, Production deployment, Production/Staging database write, queue activation, full-course scan, translation publication, paid provider activation, Japanese learning-course activation or Cloudflare Pages deployment occurred. Japanese source content remains non-runtime; automatic source enqueue remains disabled.
- Next: continue meaning-aware remediation (prioritise the larger batch-04 backlog), preserve reviewer-owned target translations, rerun exact-head tests, and repeat the offline reviewer sample on the newer source catalogue before claiming representative accuracy. Keep PR #62 open until the strict content gate and all applicable regressions pass.


## U4.0 Japanese source-quality recovery checkpoint — 2026-12-24 (batches 35–37)

- Continued on the isolated application branch `u4.0-translation-throughput-recovery`, PR #62 targeting `u4.0-japanese-expansion`. Current application head: `f67af6ae2af6c383b6d31570329f858a27d918f5`. PR remains open/unmerged and not mergeable while the strict source-quality gate is red.
- Japanese Dictionary source catalogue remains non-runtime and in-progress: **1,794 unique lexical headwords and 82 character records**.
- Batches 35–37 corrected **61 additional records**: 20 batch-04 conjunction/discourse markers and 41 batch-03 economic, public-policy, organisational, compliance and support terms. All received word-specific Japanese definitions and contextual examples; kana readings and romaji were refreshed and source revisions incremented. Two conjunction definitions received a follow-up terminology correction after review.
- Latest exact CI audit on head `ea963eea8e71a70f0cbe1f44841256b8569bce74`: **581 field-level findings**, comprising 264 generic/template definitions and 317 placeholder/template examples. Distribution: batch 03 = 57; batch 04 = 524. The strict audit is the only failed step; source-quality regression tests and Japanese Dictionary source-contract tests pass. Do not weaken the strict gate.
- U3.11 local translation-model contract suite and Japanese Dictionary source-diff validation passed on head `bc4fdc020fa49186835278360659e130e12381e9`. The exact source-quality test baseline is aligned with the CI findings.
- Translation Bus sample result remains the measured offline CPU run `51502748805`: English 10/10, Simplified Chinese 10/10, Malaysian Standard Malay 9/10; combined 29/30 (96.67%) on ten source records per target. This is a small sample, not a representative accuracy guarantee or production throughput forecast. Reviewed throughput: English 0.0482, Chinese 0.0356 and Malay 0.0250 records/s.
- One Malay rejection exposed the wrong translation of Japanese `もも` (peach) as `dada`, with a misleading fluency-review explanation suggesting `mangga` (mango). The harness now reapplies the deterministic peach/chest headword guard after model verdicts. No translation was published.
- No main merge, Production deployment, Production/Staging database write, queue activation, full-course scan, paid provider activation or Japanese course activation occurred. Source remains non-runtime; automatic source enqueue remains disabled.
- Next: continue the larger batch-04 backlog with meaning-aware definitions/examples; preserve reviewer-owned target translations; rerun exact-head tests and repeat the offline reviewer sample on the newer source catalogue before claiming representative accuracy.


## U4.0 Japanese source-quality and live Staging reconciliation — 2026-12-24

Application branch head at this checkpoint: 6a5599dd945f5618741b685a05ef3329b15f41f2  
Source catalogue: u4.0-ja-source-batch-04-family-01-quality-batch-46  
PR #62: open and unmerged; target u4.0-japanese-expansion.

### Japanese source remediation and audit

- The catalogue remains at 1,794 unique lexical headwords and 82 character records; Japanese remains non-runtime.
- Quality batches 39–46 corrected 172 records: 18 food entries, 20 abstract-concept entries, 13 growth/change/process entries, 35 descriptive adjectives, 42 conversational expressions, and 44 mimetic/descriptive expressions. Every changed record received a meaning-specific Japanese definition and contextual example; kana readings, Hepburn romaji and source revisions were refreshed.
- Batches 41–42 also corrected and regression-tested a small-tsu Hepburn romanization error.
- The audit was expanded to recognise an additional generic abstract-definition pattern. The latest exact source-quality CI run 51530814852 reports 251 remaining field-level findings: 125 generic definitions and 126 placeholder examples. The strict audit remains red by design. Its regression tests passed; do not weaken the gate.
- The latest U3.11 local-worker contract job passed on run 51531592338. Its real-model Japanese sample job was still running; no new acceptance or throughput figure is claimed at this checkpoint.
- The current sample harness still needs to apply the same deterministic target-script repair used by the production local worker before it can be treated as a fully representative pipeline sample. The follow-up sample must include and time that repair stage.
- The prior 29/30 sample is only a small pre-repair sample. It accepted incorrect English and Chinese headwords for もも (peach). PR #62 now has deterministic headword-guard tests for English legs, Chinese 腰果 and Malay dada, and confirms valid peach translations remain accepted.

### Read-only Staging operational reconciliation

A fresh read-only inspection of Staging on 2026-12-24 contradicts the earlier inert-queue checkpoints:

- Registered source rows: 5,844; published catalogue rows: 2,843; current registered-source coverage: 48.65%.
- Japanese Dictionary sources: English 1,058/1,871 (56.55%); Malay 1,014/1,871 (54.20%); Chinese 768/1,871 (41.05%).
- Japanese Lessons sources: 0/76 published for each target (English, Chinese, Malay).
- Across the 5,841 Japanese-to-existing-language sources (Dictionary plus Lessons), 2,840 current translations are published (48.62%).
- Japanese-source jobs: 2,840 published, 1,272 failed, 30 processing and 1,699 queued.
- Failed-job classification: 812 structural/script or payload-validation failures; 457 semantic/fluency reviewer rejections; 3 bridge/control failures. The most common issues are untranslated Japanese text in target fields and incorrect/missing target headwords. Do not relax these QA checks.
- Thirty processing jobs have stale locks from 2026-12-23; the claim RPC is designed to reclaim jobs locked for more than ten minutes.
- Staging controls currently read local_worker_enabled=true, source_enqueue_enabled=true, daily_budget=9000. This differs from the earlier recorded false/5 configuration. No settings or job state were changed.

### Staging worker/bridge blockers and approval boundary

- Staging bridge function translation-runner-bridge is ACTIVE v15 and reports QA profile 36.
- The U4.0 branch worker expects profile 37; its latest push run failed closed at the QA-profile mismatch. Manual-dispatch runs also failed OIDC authentication because the bridge did not yet permit the narrowly scoped github-actions[bot] actor for workflow_dispatch.
- PR #62 contains bridge/worker source changes for QA profile 39 and a narrowly scoped manual-dispatch actor allowance, with regression tests. The Staging bridge has not been deployed with those changes.
- No Staging setting changes, stale-lock resets, retries, queue claims, new scans, enqueues, publications or bridge deployments were performed. Production remains untouched.
- Owner approval to merge PR #62 into the U4.0 feature branch does not itself authorize a Staging bridge deployment or restarting a worker with the currently configured 9,000-attempt budget. Obtain separate explicit approval before either operation.

### Next actions

1. Complete the current real-model sample, inspect its artifact, and label it pre-repair.
2. Update the sample harness to invoke the same target-script repair helper as the local worker, record repair counts/time, and rerun the sample.
3. Continue meaning-aware remediation from the 251-field audit backlog; preserve the strict audit and exact-head regression checks.
4. Reconcile PR #62's bridge profile/identity fixes with the deployed Staging bridge only after explicit deployment approval.
5. Do not restart the worker, reset locks, retry jobs, enqueue new sources or publish translations until the owner explicitly approves the Staging operational plan.
