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

A staging review found that some Chinese Dictionary example sentences displayed incomplete pinyin. Root cause: `pinyinForText()` silently filtered out Han characters absent from the `hanziPinyin` / `extraSensePinyin` maps, leaving a partial transcription. A full audit across the current Chinese Dictionary base and expansion data checked 1,676 example sentences and found 153 with at least one unmapped character. Added 137 supplemental single-character readings, cross-checked against the pinned CC-CEDICT 2026-11-20 snapshot and selected for the example contexts. Changed the fallback to return no pinyin for a line if any Han character lacks a known reading, rather than showing a misleading partial result. Added a Chromium regression that audits every loaded dictionary example and expects complete pinyin. Static audit after the change: 1,676/1,676 example sentences have character-reading coverage. Candidate commits: `e6a30d15` (pinyin map/fallback), `e359b11f` (last seven readings), `18b92ac6` (browser regression selector). PR #46 remains open; no merge to `main`, Production Supabase change, migration, or Production deployment. Await the browser workflow result before staging handoff. This pinyin correction is separate from Related Words and does not claim independent native-speaker review of every sentence-level reading.
