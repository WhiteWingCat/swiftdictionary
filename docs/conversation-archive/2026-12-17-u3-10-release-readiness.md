# U3.10 release-readiness follow-through — 2026-12-17

## Scope

Continue U3.10 Japanese translation/support for the existing English, Simplified Chinese and Malaysian Standard Malay courses. Japanese remains a translation target only; it is not activated as a learning course and no Japanese-source vocabulary is being added.

Application branch: `u3.10-japanese-preparation-performance`
Draft PR: https://github.com/WhiteWingCat/swiftdictionary/pull/58
Exact application head verified: `d3ce190297b1073f15cb228569f706fc5565e621`

## Dictionary translation expansion

Added 300 source-linked Japanese Dictionary entries in three 100-entry tranches (51, 52 and 53). Each tranche adds 30 English, 40 Simplified Chinese and 30 Malay records. Tests verify source entry identity, every source sense, example-count parity, Japanese-script headwords/definitions/examples, and Japanese Chinese/Malay detail metadata.

Exact full-runtime coverage on the verified head:

| Course | Fully translated entries | Partial entries | Translated senses | Missing senses |
|---|---:|---:|---:|---:|
| English | 1,011 / 2,414 | 0 | 1,532 / 3,029 | 1,497 |
| Simplified Chinese | 485 / 1,710 | 11 | 573 / 1,849 | 1,276 |
| Malaysian Standard Malay | 850 / 3,848 | 0 | 872 / 3,870 | 2,998 |

Coverage remains intentionally partial and is disclosed in README, the Japanese support README and What's New. Entries without Japanese translations fall back to existing source-language text. The exact counts are pinned by a regression test.

The three new 100-entry tranches were verified in exact-head GitHub Actions run **49966441989**, which passed **397/397 tests**, zero failures, zero skips, on `d3ce190297b1073f15cb228569f706fc5565e621**. After the PWA release-copy contract was updated to the new exact coverage counts, the final current-head U3.10 language foundation run **49967229392** also passed **397/397 tests** on `5908309d9dfb14be2928339b318f51f6d8ae2bab`; the PWA contract passed on that same head in run **49967229506**. Both include the tranche 51–53 source-sense/example parity and exact full-runtime coverage checks.

## Windows browser performance and readiness

The Windows Chrome/Edge browser A/B workflow completed successfully on the tranche-52 snapshot:

- Main vs U3.10 local static comparison: 30 samples per browser; no failed samples (run **49964568898**).
- Interactive readiness A/B: 30 samples per browser; no failed samples (run **49964581991**).
- Chrome median interactive readiness improved from **4.20s to 3.34s**; Edge from **4.18s to 3.37s**.
- First-search interaction medians on the U3.10 snapshot were **56.9ms Chrome** and **63.8ms Edge**. Both browsers returned three results and the search control was enabled.
- The Japanese UI localization module was not downloaded in English sessions.
- Anonymous Production baseline (run **49964594478**) passed with cold Dictionary readiness medians of **1.57s Chrome / 1.45s Edge** and approximately **544KB** transferred. This is a separate real Production baseline, not an installed-PWA measurement.
- CPU profile and main-thread trace diagnostic workflows passed. The trace recorded a longest Chrome RunTask around 791ms and Layout around 675ms on the Production snapshot; attribution was browser-limited, with most sampled CPU time reported as inline/native and a smaller release-notes script contribution. These diagnostics are recorded for future profiling, not treated as a confirmed Japanese regression.

After tranche 53, Windows Production baseline, CPU profile, interactive readiness and main-vs-branch A/B workflows were configured to rerun automatically when Japanese Dictionary, Lesson, Daily Learning or UI-localization assets change. All five tranche-53 Windows workflows (A/B, interactive readiness, CPU profile, main-thread trace and Production baseline) completed successfully.

## Cross-feature and database validation

- U3.10 language foundation exact-head run **49966441989**: 397/397 passed.
- Daily Learning language-pool, U3.7 Malay content, U3.7 targeted integration, U3.8 Premium, U3.6 Quiz expansion, U3.6 Dictionary detail, migration filename validation and Cloudflare routing guards passed on the same head; other U3.5/U3.6/U3.9/ACL/Quiz DB cross-feature jobs were still running or queued at archive time.
- The 14-digit/unique-prefix migration filename validator remains in CI.
- Quiz database foundation and the complete disposable local Supabase/Auth/RPC integration passed on the final code head `5908309d9dfb14be2928339b318f51f6d8ae2bab` in run **49967229531**. All seven structural migrations and 19 content batches were applied only to a disposable Staging-bootstrap database, followed by overlay SQL assertions, security advisor checks and authenticated/signed-out Chromium regressions.
- All 26 U3.10 migrations remain unapplied in remote Production and Staging. No remote U3.10 migration was executed in this follow-through.
- Historical migration ledger repairs remain metadata-only and owner-authorized. No migration SQL was replayed and no application schema or content data was changed.
- The broader migration-history reconciliation still has provenance exceptions and no authenticated Supabase CLI dry-run. A broad `supabase db push` remains prohibited; only the exact 26 U3.10 migrations are prepared for a future explicitly authorized Staging-first / Production-second release sequence.

## Release documentation and preview

- README, `data/release-notes.json` (What's New) and `content/languages/ja/README.md` now show the exact 1,011 / 496 / 850 translated-entry counts and sense totals.
- What's New records the 300 source-linked Dictionary additions.
- The Cloudflare Pages feature-branch preview is automatically generated and is non-production. It has not been treated as a manually reviewed Staging release.
- PR #58 remains open and draft. No merge to `main`, no Production deployment, and no Japanese course activation occurred.

## Remaining owner decisions / release gates

1. Confirm whether the disclosed partial Dictionary coverage is sufficient for U3.10 or request more source-linked batches.
2. Confirm acceptance of 12 skipped Staging Quiz source revisions (nine retired and three missing); they are omitted without changing source content.
3. Explicitly authorize the 26 targeted U3.10 migrations to Staging, followed by Production only after Staging verification. The Supabase management API does not provide a non-mutating dry-run.
4. Review the current feature-branch preview, then explicitly approve marking PR #58 ready, merging to `main`, and Production deployment after exact-head cross-feature and Windows reruns pass.

Human linguistic review remains a post-release follow-up and is not represented as passed by automated QA.
