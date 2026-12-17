# U3.10 Japanese Dictionary combined expansion — 300-entry checkpoint

**Date:** 2026-12-17  
**Application branch:** `u3.10-japanese-preparation-performance`  
**Draft PR:** [#58](https://github.com/WhiteWingCat/swiftdictionary/pull/58)

## Owner direction

The owner requested substantially larger combined translation batches because the remaining Dictionary backlog exceeds 5,000 entries. The previous 75-entry tranche approach was too slow. Work therefore shifted to simultaneous English and Malaysian Standard Malay expansion, while maintaining Chinese coverage and all target-only/release restrictions.

## Application changes

Two combined source-linked Dictionary tranches were added:

- Tranche 55: 50 English and 100 Malaysian Standard Malay entries.
- Tranche 56: 50 English and 100 Malaysian Standard Malay entries.
- Total new entries in this follow-through: **300** (100 English, 200 Malay).

Each selected source entry was checked against the runtime source catalogue before authoring. Both tranches add Japanese headwords, definitions, sense examples, part-of-speech labels, breakdown/detail notes and related terms. The tranche-specific regression tests verify source identity, source sense-count parity, example-count parity and Japanese-script translations. These are draft machine-assisted translations; automated checks do not constitute human linguistic review.

The existing Chinese coverage was retained. QA also found and corrected two mixed-script defects in Japanese translation copy (a Devanagari fragment in a Japanese definition and a non-Japanese headword fragment).

## Exact full-runtime coverage

The audit loads 36 runtime source assets and reports:

| Course | Fully translated | Partial | Translated senses | Missing senses | Entries with no Japanese sense |
|---|---:|---:|---:|---:|---:|
| English | 1,111 / 2,414 | 0 | 1,632 / 3,029 | 1,397 | 1,303 |
| Simplified Chinese | 520 / 1,710 | 11 | 609 / 1,849 | 1,240 | 1,179 |
| Malaysian Standard Malay | 1,090 / 3,848 | 0 | 1,112 / 3,870 | 2,758 | 2,758 |

There are **5,240 entries without any Japanese sense** and **5,395 untranslated senses** remaining. The 11 partially translated Chinese entries are not counted as fully translated. Coverage remains partial and fallback behaviour remains in place.

## Verification

- Exact-head U3.10 language foundation regression run **49972966131** passed **399/399 tests**, 0 failed, on application code commit **32665f2189a6ae8f56796f1dac8f1202ba168684**.
- New tranche 55 source parity test passed.
- New tranche 56 source parity and detail-metadata tests passed.
- Full-runtime coverage arithmetic and release-copy assertions passed.
- The missing-Dictionary source export workflow **49972879991** completed successfully on the same translation content snapshot.
- Initial test iterations caught stale cumulative coverage expectations; these were corrected before the passing 399/399 run.
- README, What's New and Japanese support documentation were synchronized in documentation follow-up commit **1801ea8427bef0d0ca6e69058bd52c3fdb4888b9**. This follow-up changed documentation only; the tested application code is unchanged.

## Release boundaries and remaining work

- PR #58 remains open and draft.
- Japanese remains a translation target only, not an active learning course.
- No Production or Staging data/schema writes, migrations, merge to `main`, manual preview approval or deployment occurred.
- Continue larger combined English/Malay Dictionary tranches until coverage is substantially improved; preserve source-sense/example parity and verify full runtime totals after each expansion.
- Continue cross-feature, PWA and Windows performance readiness checks separately. Human linguistic review remains a post-release follow-up and is not claimed as passed.
