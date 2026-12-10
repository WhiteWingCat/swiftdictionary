# U3.5 Phase 8 Related Words enrichment — final staging checkpoint (2026-12-10)

## Scope and release boundary

The owner requested completion of the remaining U3.5 Phase 8 work and a staging preview before merge approval. Scope is Chinese Dictionary Related Words completeness and translation quality, while preserving the earlier immediate first-load loading-cover fix. PR #46 targets `release/u3.5-phase8-preview`. No merge to `main`, Production Supabase write/migration, or Production deployment is authorized.

## Required source review

The latest MDR Section 2 standing rules, U3.5 development plan, Phase 8 remediation and staging archives, Chinese Dictionary feedback audit, and current PR/branch/CI history were reviewed before changes.

## Implementation completed

- The generated Related Words lexicon contains **2,116 records**. Every displayed record has pinyin and English, Chinese, and Malaysian Malay values.
- Source counts: **2,115 CC-CEDICT** records and **1 FMLD** exact-headword fallback record. Both pinned sources are CC BY-SA 4.0. Records retain source ID, licence, attribution, and (for FMLD) source tag. The About dialog credits both sources and explains machine-assisted translation.
- Added/retained contextual translation overrides, then audited the entire lexicon for formatting/symbol artefacts, malformed Malay, Han text in Malay, repeated adjacent tokens, and weak Chinese explanations. The audit found 18 additional corrupted rows (e.g. Markdown markers, HTML fragments, malformed Malay, or unrelated senses). All 18 were corrected with contextual en/zh/ms values and explicit override provenance. The earlier `乖巧` correction remains. The full candidate now has **57 contextual override records**.
- Corrected `一套`'s Malay from accidentally copied Chinese to `satu set; satu kumpulan barangan yang sepadan.`; it retains the pinned FMLD pronunciation/source and English gloss.
- The generator source contains the same contextual overrides so a future offline regeneration retains these corrections. Regression tests assert the overrides and exact values.
- Unresolved or ambiguous terms remain hidden rather than displaying missing pinyin/translations or fabricated meanings.
- Full-catalogue resolution: **3,119 / 3,506 legacy rows (89.0%)**; 387 remain unresolved. This passes both acceptance floors (3,000 rows and 85%). Generated lexicon size: **1,154,521 bytes**.

## Faster completion approach

- A full offline Argos/CTranslate2 generation attempt [#48498275289](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48498275289) ran for approximately 13 minutes without reaching its first batch-progress output, then was cancelled before validation or file commit. The earlier attempt is not represented as a successful fresh regeneration.
- To avoid blocking delivery on a long model run, the existing 2,116-record candidate was corrected deterministically, its source counts and FMLD fallback provenance were reconciled, and CI was changed to validate the committed artifact directly. The generator remains in the repository for separate offline maintenance; full-model regeneration is explicitly not claimed as complete.
- The old long-running generation job triggered before the fast validator was restored may remain active until GitHub's workflow timeout. It does not block the validated artifact or Cloudflare Pages preview.

## Verification — exact candidate

Candidate branch: `fix/u3.5-related-translation-artifacts`  
Candidate commit: `cecaddfd638fb0280c11071b4e56f8f3e752977c`  
Open PR: [#46](https://github.com/WhiteWingCat/swiftdictionary/pull/46), base `release/u3.5-phase8-preview).

- Artifact/provenance workflow [#48507090979](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48507090979): **success**. Validated syntax, 2,116 complete rows, Chinese/Malay script constraints, source/licence attribution, non-zero FMLD usage and reconciled source counts.
- Chinese Dictionary Node regression: **30/30 passed** on the exact candidate (included in workflow #48507090979).
- Chromium first-load and Chinese Dictionary regression [#48507091031](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48507091031): **17/17 passed** on the same commit, including first-load concealment, Chinese details, Related Words pinyin/translation switching and responsive/mobile behavior.
- Cloudflare Pages bot confirmed successful deployment for commit `cecaddf`:
  - Preview: https://45f1a5f3.swiftdictionary.pages.dev
  - Branch preview: https://fix-u3-5-related-translation.swiftdictionary.pages.dev
- The disconnected legacy Worker `swiftdictionary-testing` build was not deployed and is not the hosting target. Cloudflare Pages preview deployment succeeded.

## Acceptance and residual limitations

- Technical Phase 8 gates for this scope are satisfied: minimum record count, full en/zh/ms and pinyin fields, source/provenance/licence, non-zero supplemental-source use, artifact-quality checks, full-catalogue resolution threshold, exact-head Node tests and Chromium tests.
- The 387 unresolved legacy rows remain omitted. Additional licensed lexical data and/or human review would be required to raise coverage further; no threshold was lowered.
- The 57 contextual override records and Argos-assisted translations are not independently human/native-speaker certified. Human linguistic review remains a post-main follow-up under the owner's prior direction.
- The owner still needs to review the staging preview. PR #46 remains open; no merge to `main`, Production Supabase change, migration, or Production deployment occurred.

## Next action

Provide the staging preview for owner review. Keep PR #46 open and do not merge or change Production until the owner separately approves the exact candidate and required release actions.

Recovery point: branch `fix/u3.5-related-translation-artifacts`, commit `cecaddfd638fb0280c11071b4e56f8f3e752977c`.


## U3.5 Phase 8 follow-up — Chinese example pinyin completeness (2026-12-10)

A staging review found incomplete pinyin on some Chinese Dictionary examples. Root cause: the inline `pinyinForText()` helper filtered out characters missing from its reading maps, silently leaving partial output. The first audit found 153 affected sentences in the 1,676-example catalogue. Added 137 supplemental character readings checked against the pinned CC-CEDICT snapshot (2026-11-20), selected for their example contexts. A second audit showed that many other example characters already had readings in the dictionary's own single-character records but were not connected to the runtime fallback. The helper now lazily builds/refreshes a lookup from loaded single-character Chinese Dictionary entries, with the curated map taking precedence. Both normal examples and sense-specific examples fail closed if any Han character has no known reading, rather than rendering partial pinyin. Browser regression loads the full base and expansion catalogue and verifies pinyin for every example: **18/18 Chromium tests passed**, including the new complete-example audit. Static/runtime coverage: **1,676/1,676 example sentences**. Final candidate: `cb391ea5e6c4876a7b971f64597480e9910055e5`. Cloudflare Pages preview: https://8cd02635.swiftdictionary.pages.dev (branch preview: https://fix-u3-5-related-translation.swiftdictionary.pages.dev). PR #46 remains open; no merge to `main`, Production Supabase change, migration, or Production deployment. The supplemental map is CC-CEDICT-backed; dynamic fallback readings come from the approved dictionary's existing single-character phonetic records. Polyphonic readings still follow the current headword/context reading policy and are not all independently native-speaker certified.
