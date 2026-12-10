# U3.5 Phase 8 Related Words enrichment — continuation checkpoint (2026-12-10)

## Scope and release boundary
The owner requested completion of remaining U3.5 Phase 8 work before preparing for merge approval. Scope is Chinese Dictionary Related Words completeness/translation quality while preserving the first-load loading-cover fix. No merge to `main`, Production Supabase write/migration, or Production deployment is authorized.

## Implementation
- Audited the latest MDR Section 2, U3.5 plan, Phase 8 remediation and staging archives, latest Chinese Dictionary feedback audit, and current branch/PR/CI.
- Found a corrupted generated Malay translation for `乖巧` (including unrelated `LUAR`). Added contextual Chinese/Malay/English overrides: `形容人聪明懂事，行为温顺得体。`, `bijak, patuh dan berkelakuan baik.`, and `clever; well-behaved; obedient; endearing`.
- Generator now reports any missing contextual override. Node regression explicitly checks record existence, exact en/zh/ms override values and override provenance.
- Identified a CI ordering race: the startup-cover workflow ran Node data tests against the old checked-in lexicon while the generator was producing a new one. Removed that duplicate pre-generation data-test step; the enrichment workflow remains responsible for post-generation data validation and Node tests. Startup-cover continues focused Chromium regression.
- Application branch: `fix/u3.5-related-translation-artifacts`; open [PR #46](https://github.com/WhiteWingCat/swiftdictionary/pull/46) targets `release/u3.5-phase8-preview`. Current branch head: `a8a982e8f307a67d068cbfa2ecf52ba7984d8007`.
- Commits: `45865a3` generator override/diagnostic; `0123471` override tests; `a8a982e` CI ordering correction.

## Further generation acceleration and current preview (2026-12-10)

- Generator now batches unique primary CC-CEDICT glosses through Argos/CTranslate2 in groups of 32, instead of issuing one model inference per gloss. It defers FMLD fallback translation until a term actually needs fallback, and bypasses MT for curated contextual overrides. Progress is emitted every ten batches. Latest generator optimization commit: `a11ecac`.
- Workflow dependency installation now prefers binary wheels and bounds network retries; Python syntax preflight remains before dependency installation.
- Fresh generation run [#48501952310](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48501952310) is running the generator step at checkpoint; validation and generated-file commit are pending.
- Latest Pages preview for application commit `a11ecac` deployed successfully: https://a256b575.swiftdictionary.pages.dev. It still contains the pre-regeneration lexicon; wait for the generated-data commit and next Pages deployment before declaring staging complete.
- Browser regression for the prior application revision [#48501329084](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48501329084) passed **17/17**. The latest generator-only changes do not modify browser-facing code.

## Optimized generation and refreshed browser verification (2026-12-10)

- Added generator performance changes on application branch: retain at most two useful glosses per term, skip Argos MT for contextual overrides that already have complete en/zh/ms values, and print progress every 100 terms. Commit `dbd1827`.
- A follow-up workflow-trigger commit `14dfb1b` starts the fresh generation run [#48500322609](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48500322609). At checkpoint, the Argos installation step was still running; dictionary generation/validation not yet complete.
- The revised branch browser workflow [#48500297855](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48500297855) completed successfully: **17/17 Chromium tests**.
- Cloudflare Pages deployed commit `14dfb1b` successfully: https://49ecb585.swiftdictionary.pages.dev. This is the optimized application preview but predates the regenerated lexicon commit. A fresh Pages preview must be confirmed after the generator commits its output.

## Verification
- Earlier generator run [#48496553937](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48496553937) produced diagnostic output of 2,202 records / 2,480 candidates (278 skipped; 1,316,811 bytes), but post-generation validation failed on a contextual override record. Output was not committed; these are not accepted final metrics.
- Earlier startup-cover run [#48496563012](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48496563012) failed because the pre-generation Node test read the old lexicon and detected the `乖巧` artefact. Classified as stale-data/workflow-ordering failure, not a browser defect.
- Corrected browser workflow [#48498431278](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48498431278) passed **17/17 Chromium tests**, including first-load cover, Chinese detail, legacy Related Words pinyin/translation switching and responsive/mobile checks.
- Fresh enrichment workflow [#48498275289](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48498275289) was still generating at checkpoint time. Final output, source-count/provenance validation, Node tests and generated-file commit remain unverified.
- Cloudflare Pages preview for `a8a982e` deployed successfully: https://56a316a3.swiftdictionary.pages.dev (branch alias https://fix-u3-5-related-translation.swiftdictionary.pages.dev). It predates the final regenerated lexicon and must be refreshed after generation.
- The disconnected legacy Worker `swiftdictionary-testing` build failed and did not deploy; Pages deployment succeeded.

## Acceptance and residual limitations
- Existing acceptance requires at least 2,000 generated exact-match terms, pinyin and en/zh/ms on every record, approved status, source IDs and CC BY-SA 4.0 provenance, non-zero pinned FMLD fallback usage, no symbol/formatting artefacts, and at least 3,000/3,506 legacy rows plus 85% resolution.
- Previous checked-in baseline resolved 3,214/3,506 legacy rows (91.7%) with structured detail data; do not treat this as the final regenerated result.
- Unresolved/ambiguous terms remain hidden; no pinyin or translations are fabricated. Human/native-speaker review remains post-main; machine-assisted translations are not independently certified.
- No Staging data/schema write, Production change, main merge or Production deployment occurred.

## Next actions
1. Inspect workflow #48498275289 logs, generated counts, missing overrides, source counts and skipped reasons.
2. Repair any failing source/quality rule without weakening validation; rerun if required.
3. Verify generator commit, exact-head Node tests and the 17-test Chromium workflow.
4. Confirm a fresh Pages preview and inspect About attribution, first-load concealment, Related Words and en/zh/ms switching.
5. Update PR #46 and MDR with final evidence; keep PR open for owner review and do not merge without approval.

Recovery point: `fix/u3.5-related-translation-artifacts` at `a8a982e8f307a67d068cbfa2ecf52ba7984d8007`; generator workflow #48498275289.
