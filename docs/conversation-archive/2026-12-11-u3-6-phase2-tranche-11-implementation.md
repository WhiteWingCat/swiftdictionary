# U3.6 Phase 2 — English Dictionary tranche 11 implementation and corrective QA (2026-12-11)

## Work completed

- Implemented 109 unique English dictionary headwords on u3.6-phase2-english-dictionary.
- Added English definitions, IPA pronunciations, two English examples, Simplified Chinese definitions/examples, categories and source/translation provenance.
- Added Malaysian Standard Malay overlays for all 109 entries.
- Static comparison across 810 baseline entries, 506 legacy expansion entries and U3.6 tranches 01–11 confirms **1,850 total unique headwords** (534 U3.6 tranche entries). No duplicate headwords were found.
- Updated content/languages/en/manifest.json to u3.6.0-phase2-p8, with knownHeadwordCount: 1850 and both tranche 11 assets registered.
- Registered English batch 11 and Malay overlay 11 in js/core/content-loader.js; bumped the English package and HTML loader cache versions.
- Extended scripts/dictionary/validate-u3-6-english-dictionary.mjs and tests/u3-6-english-dictionary-batch.test.cjs to include tranche 11.

## Corrective audit

The initial tranche 11 draft was not acceptable: Malay definition fields contained English source definitions and the first Malay example field contained Chinese text. The follow-up audit corrected all 109 Malay definitions and both Malay examples, supplied IPA for all 109 entries, and removed untranslated Latin text from Chinese examples. The second Malay example is a grammatical Malay usage note. These translations remain machine-assisted drafts and require independent language review.

Static verification after correction:
- Baseline: 810.
- Legacy expansion: 506.
- U3.6 tranche 01–11: 534.
- Total: 1,850 unique entries.
- Tranche 11: 109/109 IPA; 109/109 Malay headword/definition/two examples; no CJK leakage into Malay; no Latin leakage into Chinese examples.

## Verification and release boundary

- Current-head GitHub Actions and Chromium browser regression have not yet been confirmed. The previous passing workflow predates tranche 11 and is not evidence for this implementation.
- No PR, staging preview, Supabase operation, migration, Production deployment, merge or main modification occurred.
- Feature branch: u3.6-phase2-english-dictionary.
- The previous 157-word editorial candidate inventory was created against the 1,741-word baseline. Eight of its candidates overlap with tranche 11; 149 remain unique before the next tranche's final duplicate/sense audit. At least 151 additional unique entries are needed to exceed 2,000.


### Tranche 11 regression closeout — GitHub Actions run #121 (2026-12-11)

- Current corrected feature-branch head: d2c118287f1f05857bd35bfc182061f0d7f6f52a.
- GitHub Actions run #121 passed both dictionary validators, all 10 Node tests across the three dictionary test files, and all 4 Chromium browser regression tests.
- The earlier failing run #120 exposed two issues in sequence: a CJK example left in the Malay translation for accuracy, then a stale test expectation of 1,741 translated entries. Both were corrected. The corrected audit found no CJK in tranche 11 Malay fields and no Latin text in its Chinese examples.
- Tranche 11 is regression-verified. Staging preview and device acceptance are still pending; no PR, database operation, migration, merge or deployment.
