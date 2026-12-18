# U3.11 Translation Bus — benchmark execution refactor checkpoint

## Application branch
- Feature branch: `u3.11-multilingual-translation-bus`.
- Latest application head at this checkpoint: `40f005992f1a2fa2d1df4278b53e27a2fcfbc40e`.
- Benchmark refactor commits:
  - `80bc44f61c996384fb8e124d80457c874e3e3914`: add per-language benchmark selection and persist a JSON checkpoint after each completed language/batch-size comparison.
  - `d9c662ab1a9a475509e562f513aa6418c6f5fb59`: contract tests for target filtering, progress events, dual-review timing and checkpoints.
  - `fd3b1cd7a99499321387e3fdcc847f92ddf7ed32`: matrix benchmark jobs for Chinese, Malay and Japanese, with at most two concurrent CPU runners.
  - `51a1cbd6efe33b2e868fb24063a2de523c02cadb`: ensure the checkpoint artifact upload step runs even when the benchmark is interrupted.
  - `9ed0728395a2d1f6f8f4f022d1673b3dd3d47903`: assert matrix coverage and partial checkpoint upload; trigger the matrix retest with the explicit marker.
- Later model-smoke regression commits add checks that all 12 language directions, wrong-headword/wrong-definition rejections and target-language unnatural-fluency rejection cases remain present.

## Changes
- Benchmark script accepts `--target-language all|zh|ms|ja`; each matrix job runs its own target language at batch sizes 1 and 10.
- A checkpoint JSON file is rewritten after every completed comparison and a flushed JSON progress event is printed. If the 10-record comparison is interrupted, the completed 1-record comparison remains available in the checkpoint.
- Matrix uses `fail-fast: false` and `max-parallel: 2` to avoid launching all three model-heavy CPU jobs simultaneously.
- Artifacts are named per target language and the upload step uses `if: always()`, preserving partial output when available.
- Timing is named `dual_review_ms` and the methodology explicitly says it includes semantic and separate target-language fluency review. Queue wait and publication remain labelled as in-memory simulations, not Supabase measurements.
- All inference remains local CPU-only with pinned open models. No paid API/provider or paid runner was introduced.

## Validation
- Local Translation Model Validation run [50292765153](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50292765153) passed all contract-test steps at head `9ed0728395a2d1f6f8f4f022d1673b3dd3d47903).
- Translation Infrastructure Validation [50292831160](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50292831160) passed all 80 steps at head `9c9b9e52a6d1bacc97c890d377ca757690e79d8c`.
- Matrix benchmark run [50292831085](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50292831085) passed contract tests; Chinese and Malay jobs entered the local inference benchmark, with Japanese queued due the two-job limit. Final metrics/artifacts are not yet available at this checkpoint.
- Latest model validation [50293110777](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50293110777) passed contract tests and is queued for the full CPU smoke test.
- Latest-head Infrastructure Validation [50293110806](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50293110806) is running. Do not claim it passed until complete.
- The earlier monolithic benchmark [50290099810](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50290099810) was cancelled when the isolated matrix retest took over its benchmark concurrency group. It produced no usable benchmark artifact and is not a pass.

## Safety and remaining gates
- No Production or Staging data, migrations, secrets, flags, budgets, language enablement, worker activation or queue state were changed in this work. No source enqueue, claim or publication was performed.
- No PR, merge, release, UI, What’s New or user-facing announcement was created.
- Await per-language benchmark artifacts and inspect QA counts, stage timings and records/second. Then complete the full multilingual semantic/fluency smoke on the latest worker and confirm latest-head infrastructure validation. Update this archive/MDR with actual final outcomes; do not infer a pass from an in-progress run.
