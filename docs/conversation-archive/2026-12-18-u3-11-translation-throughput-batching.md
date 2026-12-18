# U3.11 — Translation throughput and batch-safety engineering checkpoint (2026-12-18)

## Owner clarification

The one-versus-ten benchmark is a temporary development experiment only. It exists to measure throughput, quality and bottlenecks; it is not a Translation Bus product feature. Do not expose benchmark controls/results to learners or add it to What's New. After U3.11 validation, remove temporary benchmark components while preserving useful regression tests and recorded evidence.

## Application branch and changes

- Feature branch: `u3.11-multilingual-translation-bus`.
- Current application head: `78b5ede52464a2148351e4284d205c8f35780df5`.
- Added bounded cross-record translation batching. The worker groups compatible claimed jobs by content type, source language and target language; a queue claim is capped at four jobs. It flattens only the translatable text fields into one ordered translation request, split into model chunks of at most eight fields.
- Dictionary headwords remain translated individually with their own part-of-speech and definition context. Controlled POS labels, immutable fields, source IDs, answer options and answer identity are not included in generic model batches.
- Batch output is now a strict JSON array of objects containing an immutable zero-based item index and translation. The parser requires every index exactly once, rejects duplicate/missing/out-of-range IDs, validates non-empty text, and restores original order. This prevents a model that reorders its output from silently attaching a translation to the wrong source field.
- If a batch response is malformed or its item mapping is invalid, the translator falls back to the existing single-field prompt for that chunk. If a grouped queue translation attempt fails, the worker retries each record through the single-record path so one problematic source cannot block its whole claimed batch.
- Existing per-record structural QA, LaBSE screening, semantic review and target-language fluency review still run before publication. Batching does not weaken or bypass any publication gate.
- The temporary benchmark now calls the same cross-record batching path as the real queue and records Hy-MT3 model-generation call counts in addition to elapsed translation/review timings. Queue wait and publication remain explicitly simulated; this benchmark never contacts Supabase.
- Added contract coverage for chunk boundaries, order preservation, malformed-response fallback, duplicate item IDs, multi-record field alignment and queue-level sharing of one translation batch.

## Verification at checkpoint

- Exact-head disposable infrastructure validation [50296943507](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50296943507) passed. It includes exporter/diff tests, Deno checks, catalogue checks, all six U3.11 migrations against disposable PostgreSQL and the SQL integration tests.
- Local worker workflow [50296914352](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50296914352) passed its OIDC/status checks and correctly skipped enqueue, model installation and queue processing because Staging worker controls remain disabled.
- Exact-head local translation model validation [50296943455](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50296943455) was pending with no jobs allocated at the time of this checkpoint. Do not claim its exact-head Python contract suite or full CPU model smoke has passed until that run completes.
- Earlier exact-head contract validation [50296556249](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50296556249) passed, but it predates the latest indexed-batch parser and queue-level benchmark changes; it is not a substitute for run 50296943455.

## Safety and boundaries

- No paid inference API, paid runner or hosted model endpoint was introduced.
- No Production change, merge, release, UI change, What's New entry or public announcement.
- Staging worker remains disabled, source enqueue remains disabled and daily budget remains zero; no queue processing/publication was performed in this continuation.
- The benchmark is still temporary and must not become part of the shipped Translation Bus. The measured throughput and linguistic pass rate remain unverified until the new exact-head benchmark artifact is recovered and inspected.
