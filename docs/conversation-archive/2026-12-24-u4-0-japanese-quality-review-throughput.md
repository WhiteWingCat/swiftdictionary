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

- Japanese Lessons validation passed on exact branch head `8df00071d6e7e29fdb88753045d92d1020560527` (run `51503434829`).
- U3.11 Translation Infrastructure Validation passed on earlier exact head `a07829458df7b9eec0dc1f9fdd8906402b051bea` (run `51501964337`).
- A newer U3.11 validation now includes the Japanese Dictionary exporter. Its first run caught an ordering mismatch: selected records were emitted in catalogue order rather than the explicit ID-list order. The exporter now preserves requested ID order. The exact-head rerun is pending; do not claim it passed until confirmed.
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

