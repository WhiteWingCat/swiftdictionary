# U3.6 Phase 2 — English Dictionary foundation checkpoint

Date: 2026-12-10
Status: IN PROGRESS
Owner approval: Phase 1 requirements explicitly approved; Phase 2 authorized
Application branch: u3.6-phase2-english-dictionary
Application checkpoint: 74d17beda7285001f3e97b83bed307e0668c0ca1
Base: main 301997e3d8ee9efa7c27f57a975c6e68663d0035

## Delivered

- Seven additive English Dictionary tranches, 25 headwords each: 175 new unique entries.
- Total audited English Dictionary: 1,491 unique headwords (810 inline baseline + 506 existing U2.9 expansion + 175 U3.6). Remaining to minimum target 2,000: 509.
- Every new entry includes English definition and two English examples, Simplified Chinese definition and two translated examples, Malaysian Standard Malay headword and definition, and two translated Malay examples.
- Explicit AI-assisted source/translation metadata with review status draft. No native-speaker review or legal certification is claimed.
- English manifest translation targets set to en/zh/ms. New Malay translations are loaded via the existing language/feature-scoped lazy overlay.
- Dictionary details show Chinese/Malay translations beneath English examples when those support languages are selected; English→English does not show duplicate translation lines.
- Search adapter now indexes linked spelling aliases and UK/US spelling metadata for civilization/civilisation and theatre/theater.
- Cache-busting updated for changed content-loader, adapter, translation-overlay, and U3.6 data assets.

## Validation

At application checkpoint 74d17beda7285001f3e97b83bed307e0668c0ca1, the U3.6 GitHub Actions workflow passed:

- Legacy English expansion validator passed for the legacy 810+506 package (its reported 1,316 count is intentionally limited to that old package).
- New U3.6 validator: 1,491 projected and unique headwords; seven tranches ×25; 175/175 Simplified Chinese definitions/examples; 175/175 Malay headwords/definitions/examples; no duplicate headwords or detected language contamination; zero validator failures.
- Node tests: 9 passed, 0 failed, covering translation overlay, language-pair rendering contracts, search index and UK/US spelling alias search.
- Playwright English Dictionary browser regression: 4 passed, 0 failed, including live catalogue count/page calculation, Chinese catalogue isolation, headword search and permanent lesson route smoke coverage.

## Issues caught and corrected during the checkpoint

- Early Malay translation authoring field mapping initially placed example arrays in the definition field; corrected with proper Malay definition strings and two Malay examples per entry.
- Automated script checks caught Chinese characters/CJK punctuation in a small number of Malay definitions and Latin text in Chinese glosses; these were corrected. A permanent script validator now rejects CJK contamination in Malay and Latin contamination in Chinese translations.
- Browser test initially assumed the old fixed 1,316 count; changed to wait for the populated catalogue and calculate page count dynamically.
- An intermediate CI run failed because the legacy validator expected the old 3.5 content-loader query version. The validator and script cache-busting were updated to U3.6 p2; final checkpoint CI passed.

## Outstanding work

- Add 509+ further unique headwords to reach 2,000+.
- Complete field-level Chinese/Malay example translation audit for retained legacy entries; the current overlay coverage test validates definitions/headword records but does not certify every old example is translated.
- Expand UK/US linked variants beyond the two initial spelling pairs and implement the approved Both/British/American preference UI.
- Continue whole-catalogue duplicate, sense, IPA, translation, category, example and source review.
- Later phases must complete Lessons, Daily Learning, Quiz/Games, provenance/licensing, full cross-feature regression, performance, mobile/accessibility and staging acceptance gates.

## Release and environment safeguards

- No Supabase migrations or database writes; no Production or Staging modifications; no application merge or release.
- A draft PR #49 was briefly opened to trigger the existing PR regression workflow. GitHub/Cloudflare automatically generated a temporary Pages branch preview; the PR was closed immediately. It was not a Staging acceptance preview. No Production deployment occurred. Avoid PRs/preview deployments until the relevant Phase 5/7 gates are satisfied.
- Do not use the draft PR preview as a staging acceptance result.

## Recovery

- Application branch: u3.6-phase2-english-dictionary
- Checkpoint commit: 74d17beda7285001f3e97b83bed307e0668c0ca1
- Requirements: docs/UPDATE-3.6.0-PHASE-1-REQUIREMENTS.md
- Development plan: docs/UPDATE-3.6.0-DEVELOPMENT-PLAN.md
- MDR: docs/MASTER-DEVELOPMENT-RECORD.md
