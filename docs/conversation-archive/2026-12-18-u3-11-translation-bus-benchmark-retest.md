# U3.11 Translation Bus — 2026-12-18 one-versus-ten benchmark retest checkpoint

## Application branch and code
- Feature branch: `u3.11-multilingual-translation-bus`.
- Latest application head: `9fd48aeb26e2a6723aca6429f090cde02b3779f7`.
- Commits after prior checkpoint:
  - `f4acd6ca6a0cfc8b135492b9c72add37d44325a6`: permit one explicitly tagged push to launch the full benchmark while retaining manual dispatch as the normal path; isolate the benchmark concurrency group so it does not cancel model smoke validation.
  - `cd34c7efcfaa2720c0a5b2b91916c37ba948ec0c`: contract test for the guarded benchmark trigger.
  - `9fd48aeb26e2a6723aca6429f090cde02b3779f7`: add records-per-second throughput to the benchmark report and trigger the requested retest using the explicit `[run-1v10-benchmark]` commit marker.
- No open application PR and no merge to `main`.

## Previous benchmark baseline
The earlier post-correction automated QA benchmark used English-to-Simplified Chinese, English-to-Malaysian Standard Malay, and English-to-Japanese:
- Chinese: 1/1 and 10/10 samples passed automated QA.
- Malay: 1/1 and 8/10 samples passed automated QA.
- Japanese: 1/1 and 10/10 samples passed automated QA.
These are automated reviewer approvals, not human-certified translation quality. The benchmark measures a controlled one-record versus ten-record comparison; queue wait and publication remain in-memory simulations.

## Current retest
- Exact-head benchmark workflow run [50290099810](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50290099810), commit `9fd48aeb26e2a6723aca6429f090cde02b3779f7`.
- Contract-tests job completed successfully. The performance-benchmark job has started and is installing CPU-only dependencies; the actual 1-versus-10 inference benchmark has not yet started/completed at this checkpoint.
- Benchmark matrix remains target languages `zh`, `ms`, `ja`, each at batch sizes 1 and 10, with one measured repeat. It uses pinned Tencent Hy-MT3 1.8B, LaBSE and Qwen3 8B. The reviewer call includes the semantic verdict and the separate target-language fluency check; QA counts include only records passing the review gate. The report adds records/second.
- No Supabase connection or inference API is used by the benchmark. Queue wait and publication remain simulated, so they must not be presented as real database timings.
- Exact-head Infrastructure Validation [50290099811](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50290099811) passed successfully on the same commit, all 80 steps, with no failed steps.
- The prior exact-head model smoke run [50289451906](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50289451906) was cancelled by intervening branch pushes before its expanded 12-direction linguistic suite completed. It is not a pass; rerun the model smoke after the benchmark retest.

## Staging and safety
- Staging project `ivatvkfrtifgfheeaelj` rechecked read-only: `local_worker_enabled=false`, `source_enqueue_enabled=false`, `daily_budget=0`; translation jobs table empty; published catalogue count 0.
- `translation-runner-bridge` remains ACTIVE version 5.
- No source scans, queue enqueues, claims, publications, production data changes, production migrations/deployments, paid runners, paid inference providers, secrets or flag changes occurred.
- No user-facing UI, What's New or announcement change. U3.11 remains silent.
- No PR, merge or release.

## Remaining
1. Let benchmark run [50290099810](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50290099810) finish; download and inspect its JSON artifact, compare 1 vs 10 for all three targets against the previous QA approval baseline, and report per-stage timings plus throughput and limitations.
2. Rerun the 12-direction local model smoke/adversarial suite after benchmark completion; include wrong-headword, wrong-definition, malformed verdict and unnatural-fluency rejection checks.
3. Continue Staging-only integration checks without enabling queue processing. Production remains untouched.
