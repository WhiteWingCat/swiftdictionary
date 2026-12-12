# 2026-12-12 — U3.6 Phase 6.5 Word Forms clarity and focused polish

## Owner direction

The owner instructed that U3.6 proceed to polishing and that regression be limited to changes actually affected, following MDR Section 2 rules. This checkpoint covers a focused English Dictionary detail improvement; it does not close all polishing or release acceptance.

## Rules and scope

- Read MDR Section 2 standing development rules before other project documents.
- Follow rule 15 risk-based regression and rule 16 path-scoped/historical-suite restrictions.
- Scope limited to the English Dictionary detail modal: Word Forms explanation/localization and its direct script/style/loader/test dependencies.
- No Lessons, Quiz, Flashcards, EducationTile, authentication, account, database, or production changes were required by this UI update.
- UI-only text and styling: no new personal-data processing, tracking, third-party service, content licence, or schema requirement.

## Implementation

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion` (owner-approved cumulative U3.6 branch).
- Baseline: `d5408bd52e102ad0dcefcdf79c0a4dc06d46534d`.
- Exact final application head: `d4f4d5aa9c8c5306f2bf767550bca3880e2018b8`.
- Updated Word Forms to include a localized explanatory note for the verb `-ing` form:
  - English: identifies present participle and gerund functions and clarifies that the form alone does not express future time.
  - Simplified Chinese: explains 现在分词 / 动名词 and that `-ing` alone does not indicate future time.
  - Malaysian Malay: explains the corresponding functions and that the form itself does not indicate future time.
- The note is shown only for verb form sets, hidden for noun-only forms, and reuses the selected translation language. It uses semantic note markup and responsive wrapping.
- Localized the Malay Past participle label from the untranslated English label to `Partisipel lampau`.
- Added focused styling in `data/english-dictionary-detail.css`.
- Updated detail-script cache version in `js/core/content-loader.js` to `wf12`, and stylesheet cache version in `js/languages/english-dictionary-detail.js` to `wf10`. The Word Family data remains at `wf35`.
- Updated `index.html` Word Forms rendering and build revision to `u3.6-dictionary-p9`.
- Added Node assertions in `tests/english-dictionary-detail.test.mjs` and a dedicated focused Chromium spec `tests/browser/u3-6-english-dictionary-detail.spec.js`.
- Added dedicated path-scoped workflow `.github/workflows/u3-6-english-dictionary-detail-validation.yml` so future detail-only changes can use focused unit/browser checks rather than the Games or broad English content workflows.

## Changed files

1. `index.html`
2. `js/languages/english-dictionary-detail.js`
3. `js/core/content-loader.js`
4. `data/english-dictionary-detail.css`
5. `tests/english-dictionary-detail.test.mjs`
6. `tests/browser/u3-6-english-dictionary-detail.spec.js` (new)
7. `.github/workflows/u3-6-english-dictionary-detail-validation.yml` (new)

No dictionary headwords, Word Family data, Lessons content, Games content, Supabase migrations, or runtime database records were changed.

## Regression evidence and corrections

- **Passed — exact-head focused validation:** [GitHub Actions #48950169424](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950169424), exact head `d4f4d5aa9c8c5306f2bf767550bca3880e2018b8`. Script syntax, focused Node tests, Chromium installation and the dedicated Word Forms browser regression all passed.
- The browser regression covers English, Chinese and Malay explanatory copy; translation-selector refresh while the modal is open; Malay past-participle label; mobile note bounds/no horizontal overflow; and hiding the note for noun-only forms.
- **Passed — previous focused browser check:** [#48950115361](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950115361), head `9ef8fee8b01de9b04faff59fe3a7334b3c7fbe88`; same rendered note/translation/mobile behaviour before the final equivalent verb-form-set detection refinement.
- **Failed then corrected — implementation/test findings:** [#48949976489](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48949976489) found the note element had not yet been inserted into the modal. [#48950038196](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950038196) found the initial verb-detection expression kept the inserted note hidden. The DOM insertion and detection were corrected; subsequent focused browser runs passed. These were application implementation defects, not environment failures.
- **Blocked by infrastructure — broader dictionary workflow:** [#48950108803](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950108803) stopped while installing Chromium; its preceding Node/content validation step passed. This is an infrastructure/setup failure, not evidence of a Dictionary defect. The dedicated focused workflow completed successfully instead.
- Existing broad path-triggered English Dictionary/Lessons/Daily Learning and Games workflows were also started by the shared `index.html` / loader file paths; they were still running at the checkpoint. They are not used as the required evidence for this modal-only change.
- Disposable Quiz database foundation workflow [#48949961962](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48949961962) was auto-triggered by the existing shared-loader path filter and completed successfully. It used disposable local infrastructure only; no connected Staging or Production database was accessed or modified. It was not needed to validate this UI change.

## Release and environment boundaries

- No PR, Staging preview, Supabase Staging/Production write, migration, main merge, Cloudflare Pages deployment or Production change.
- Main remains untouched; MDR and archives remain on `docs/master-development-record`.
- No claim of full application regression, native-speaker language certification, owner visual acceptance or Phase 7 Staging acceptance.
- Existing AI-assisted English content remains pending independent language review.

## Next work

Continue polishing only where a concrete issue is found in the English Dictionary detail experience and its direct dependencies. Preserve the focused regression workflow. Broader feature regression is required only if a subsequent change touches a shared dependency or another feature's contract. After polishing is complete, proceed to the approved Phase 7 Staging acceptance and then Phase 8 release gates.

## Exact recovery point

- Branch: `u3.6-phase6-games-expansion`
- Commit: `d4f4d5aa9c8c5306f2bf767550bca3880e2018b8`
