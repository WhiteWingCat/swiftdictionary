# U3.11 Translation Bus — 2026-12-18 continuation checkpoint

## Repository and branch
- Application branch: `u3.11-multilingual-translation-bus`.
- Latest code commit at this checkpoint: `2a331d09dda28f5759d7e8ca923fc9d2ab21cc88`.
- Recent commits: `328ae16d552629914339cdb951c2891ee93887cf` adds a regression proving semantic approval cannot bypass the independent target-language fluency rejection; `629c0ea4832e0be8c70cbd9e8d0ee148eba821a9` makes the full CPU benchmark manual-dispatch-only; `2a331d09dda28f5759d7e8ca923fc9d2ab21cc88` adds a contract test for that workflow cost guard.
- No open application PR. No merge to `main`.

## Verified implementation and tests
- Translation architecture remains local CPU inference on standard public-repository GitHub Actions runners: pinned Tencent Hy-MT3 1.8B translation, LaBSE similarity screen, Qwen3 8B semantic review, followed by a separate target-language fluency review for Chinese, Malaysian Standard Malay and Japanese.
- The semantic reviewer and fluency reviewer both fail closed on malformed/contradictory verdicts. The new test explicitly verifies that an initial semantic approval is not enough when the second fluency review rejects the translated text.
- Infrastructure validation run [50282705792](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50282705792) passed on commit `1674d8afc5c1ba600fc880120a8788366d598c8d`.
- Infrastructure validation run [50282588085](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50282588085) passed on commit `926d7024ba8e5a2abfcc6ceea0ae1cff9f283f03`.
- The follow-up test and workflow changes at `2a331d09dda28f5759d7e8ca923fc9d2ab21cc88` triggered exact-head Infrastructure Validation run [50289451932](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50289451932) and Local Translation Model Validation run [50289451906](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50289451906). Both were in progress at the checkpoint. Do not claim the new exact-head suites passed until their conclusions are successful.
- Earlier long-running model benchmark run [50282588190](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50282588190) was cancelled by later pushes before producing a result; it is not validation evidence.
- The full six-case 1-vs-10 CPU benchmark is now manual-dispatch-only, avoiding repeated long CPU runs on ordinary pushes. The contract suite checks this guard. The model smoke remains separately triggered by explicit dispatch or Hy-MT3 worker changes.

## Staging deployment and safety
- Staging project `ivatvkfrtifgfheeaelj` migration history confirms all six U3.11 migrations are present: the original three structural/runtime migrations, course scheduler, source withdrawals and worker settings. No new migration was applied in this continuation.
- The Staging `translation-runner-bridge` Edge Function was deployed from the current feature-branch source and is confirmed ACTIVE at version 5 (previously version 4). This synchronizes its pinned Hy-MT3 translator/Qwen3 dual-review QA profile with the current worker.
- Staging `private.translation_worker_settings` remains `local_worker_enabled=false`, `source_enqueue_enabled=false`, `daily_budget=0`. Target configs for `ja`, `ms` and `zh` are enabled in Staging, but the global worker/enqueue gates prevent processing. The queue and attempts tables are empty; the published catalogue has no rows. Existing Japanese Quiz/EducationTile overlays are unchanged.
- No source scan, remote queue enqueue, job claim, translation publication, secret change, paid runner, hosted inference API, Production migration/deployment, Production data change, merge or user-facing UI/release note occurred.
- The local workflow uses public GitHub-hosted standard CPU runners and open pinned model artifacts; it does not call a paid inference API. No paid activation or paid runner was used.

## Remaining work
1. Wait for and inspect exact-head CI runs [50289451932](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50289451932) and [50289451906](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/50289451906).
2. Confirm model-smoke results for all 12 language directions, wrong-headword and wrong-definition adversarial cases, and unnatural target-language fluency negatives. Contract tests alone are not linguistic-quality evidence.
3. Continue Staging-only integration verification of OIDC status/claim/publish path while retaining the zero budget and disabled worker/enqueue settings until the gates are passed. Do not claim a real queue claim/publish has occurred.
4. Keep Production untouched and keep U3.11 silent (no UI, What's New or announcement). Obtain any further operational authorization required before enabling the Staging queue or processing content.
