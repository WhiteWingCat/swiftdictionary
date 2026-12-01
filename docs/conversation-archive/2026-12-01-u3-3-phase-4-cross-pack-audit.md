# SwiftDictionary U3.3 — Phase 4 audit and content QA continuation

Date: 2026-12-01  
Status: In progress — 3 of 6 directional draft packs complete  
Feature branch: `u3.3-phase-4-content-pipeline`  
Feature checkpoint: `282ba51600955e1ef7e6d2269ee7c8f8db58793c`

## Inventory

The three draft packs remain English→Chinese, Chinese→English and Malay→English. Each has 120 questions, 30 each Q/T/L/B, 96 original and 24 Quiz reuse candidates (80/20). Total: 360 questions, 288 original and 72 reused. All questions remain pending review.

## New cross-pack audit

Added `scripts/educationtile/audit-cross-pack.mjs` and wired it into `.github/workflows/educationtile-content-validation.yml`. The audit reports expected language-pair coverage, missing packs, per-pack Q/T/L/B and difficulty coverage, source mix and reused source identities that recur across pairs.

Current audit result:
- Expected directional pairs: 6
- Packs present: 3
- Structural-ready pairs: 3
- Draft questions: 360
- Missing: English→Malay, Chinese→Malay and Malay→Chinese
- Shared reused source identities across the current pairs: none

## Editorial corrections from QA

- English future conditional question now includes “tomorrow” to remove a possible zero-conditional reading.
- English passive-voice T item now explicitly tests the standard be-passive construction, avoiding overgeneralisation about get-passives.
- Chinese L item pattern now matches the missing Han-character answer.
- Malay formal-pronoun Q item now distinguishes standard “mereka” from colloquial or redundant forms.
- Earlier duplicate support-language Q distractor translations were corrected; validator rejects duplicate translated option texts.

## CI

[Actions run 46635671031](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/46635671031) passed all six validator tests, per-pack inventory reporting and cross-pack audit.

## Safety and release boundary

All content remains draft/pending review. No Supabase writes, staging imports, Production changes, `main` changes, staging preview or deployment occurred. Structural checks do not constitute human linguistic or pedagogical approval.

## Next

Produce the remaining English→Malay, Chinese→Malay and Malay→Chinese packs. Continue question-by-question language, answer, distractor and teaching-value review; only then consider staging-import approval.
