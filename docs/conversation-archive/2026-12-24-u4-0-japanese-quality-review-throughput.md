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
