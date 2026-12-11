# U3.6 Phase 2 — Legacy English translation audit checkpoint (2026-12-11)

## Audit findings

A retained-catalogue audit was run against the 810-entry English base dictionary, 506-entry U2.9 expansion and the canonical Malay translation source.

- All **1,316/1,316** legacy English headwords have a matching Malay definition record and matching sense count.
- Before corrections, **1,316/1,316** legacy entries had no Malay translated example arrays and no Chinese translated example arrays.
- The Malay source contained clear headword artefacts and mistranslations, including abiotic translated as "antibiotik", ability as "kemampuan mahkluk", and several entries containing editorial fragments such as "[ Gambar di hlm.".
- This audit is a focused first pass, not a complete linguistic certification. Machine-assisted translations remain drafts pending independent language review.

## Corrections implemented

Corrected 14 legacy headwords: ability, abiotic, abrogate, accretion, accurate, apoptosis, heuristic, lacunary, overwhelm, parsimony, pleiotropy, shudder, transdisciplinary and measure.

- Replaced malformed/incorrect Malay headwords with contextual Malaysian Standard Malay glosses.
- Added **34 Malay example translations** across the 14 entries, preserving the source sense structure (including multi-sense heuristic, shudder and measure).
- Added **34 Simplified Chinese example translations** to the corresponding English dictionary records, including sense-level examples for multi-sense entries.
- Regenerated the English Malay runtime translation slice from the canonical source.
- Updated cache versions for the base English dictionary, legacy English expansion, Malay translation slice and content loader.
- Added Node regression assertions for the 14 corrected entries and the legacy translation-slice cache version.

## Remaining audit scope

- **1,302 legacy headwords** still need Malay and Chinese example translations.
- The broader legacy Malay headword/definition quality audit remains open; the 14 corrections are confirmed examples of real source defects, not an exhaustive list.
- U3.6 new tranche content remains AI-assisted draft material pending independent language review.

## Process and recovery

- Application branch: u3.6-phase2-english-dictionary.
- Canonical Malay source: data/languages/malay-dictionary-translations.js.
- Generated English runtime slice: data/languages/malay-dictionary-translations-en.js.
- English base and expansion: data/languages/english-dictionary.js, data/english-expansion.js.
- Regression test: tests/u3-6-english-dictionary-batch.test.cjs.
- No PR or preview was opened; no Staging/Production Supabase operation, migration, database write, merge or deployment occurred.
- The new regression assertions and cache-version checks have been committed, but no new CI run was available/observed at this checkpoint. Do not represent the latest audit patch as CI-verified until a run is observed.

## Regression closeout — GitHub Actions run #107

The first post-audit CI run failed because the legacy English expansion validator still expected the previous base/expansion asset cache versions, and the runtime expansion file had been edited without updating its canonical JSON batch source. Both causes were corrected:

- Added the measure example translations to canonical source batch 06, including sense-level Chinese examples.
- Regenerated data/english-expansion.js from the seven ordered canonical batch JSON files, restoring exact source/runtime parity.
- Updated validate-english-expansion.mjs to expect the newly cache-busted English base and expansion assets.
- GitHub Actions run **#107 completed successfully**: both dictionary validators, all three Node test files, Chromium installation and all **4 Playwright browser tests passed**.

The 14-entry legacy correction set is now CI/browser-regression verified. The remaining 1,302 legacy entries still require paired Malay and Chinese examples. This does not mean the entire retained catalogue has passed language-quality review.
