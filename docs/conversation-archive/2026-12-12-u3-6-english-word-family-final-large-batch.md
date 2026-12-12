# 2026-12-12 — U3.6 English word-family final large batch

## Owner direction

The owner requested one final large Word Family batch before moving to polishing, with the intention of releasing U3.6 to `main` as soon as practical. Future updates may continue adding legitimate families; the current final batch is not a permanent cap on future dictionary enrichment.

## Rules and references read

- Read MDR Section 2 — Standing development rules in full before implementation.
- Read the latest U3.6 plan, Phase 0 audit, Phase 1 requirements, latest batch-08 archive and relevant preceding word-family archives.
- Key constraints applied: preserve existing functionality; dictionary search remains free/unlimited; keep inflectional verb forms separate from Word Family; validate against the searchable catalogue; use focused regression; do not claim unverified test results; keep application changes on the existing approved cumulative U3.6 feature branch; no Staging/Production writes or deployment without approval.

## Baseline and implementation

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Baseline before this batch: `2eb0973de9eab8e95892fbfc15adea4d41d60bf9`.
- Final implementation head at documentation checkpoint: `d5408bd52e102ad0dcefcdf79c0a4dc06d46534d`.
- English searchable Dictionary remains **2,414 headwords**.
- Word Family grew from **229 families / 632 distinct members** to **258 families / 700 distinct members**.
- Added **29 new curated families / 59 member links**. Extended seven existing families with 8 additional members, for a net increase of **68 distinct family-member words**.
- New family groups: intention/intentional, juxtapose/juxtaposition, quantity/quantitative, sediment/sedimentology, type/typical, bake/bakery, finance/financial, capable/capability, vulnerable/vulnerability, account/accountant/accountability, attend/attendee, coast/coastal, editor/editorial, eligible/eligibility, press/pressure, history/historiography, method/methodology, unify/unification, autonomy/autonomous, demography/demographic, supplement/supplementary, flexible/flexibly, gentle/gently, custom/customer, object/objective, define/definition, face/interface, town/downtown and study/student.
- Existing family extensions: Come adds overcome/income; Solve adds resolve/resolution; Regulate adds regulatory; Depend adds dependency; Create adds creature; Success adds successive; Class adds classification.
- All 68 candidate words were confirmed present in the 2,414-headword searchable catalogue before inclusion. No Dictionary headwords or family-only definition records were added.
- Deliberately excluded false lookalikes, compounds that do not represent useful derivational relationships, and ordinary inflectional -ing/-ed forms. -ing remains in Word Forms, not Word Family.
- Updated `data/english-word-families-u3-6.js`, cache key in `js/languages/english-dictionary-detail.js` (`wf35`), and `tests/english-dictionary-detail.test.mjs`.
- Structural verification at exact head: **258 unique family IDs / 700 distinct member words**, no duplicate IDs or member words. Focused tests now enforce floors of 258 / 700 and assert the new family relationships.

## Validation status

- Structural catalogue check: **Passed** — 2,414 searchable headwords inspected; all proposed members found in the catalogue.
- Structural family check: **Passed** — 258 unique IDs / 700 unique member words; no duplicates.
- Exact-head U3.6 Games content workflow:
  - [#48949443706](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48949443706), head `e766ea551589a81a947a196040ab1eb2d4116968`: syntax, Flashcard draft validation, Quiz draft validation, EducationTile audit and focused U3.6 Games tests **Passed**; Playwright browser regression was still running at checkpoint.
  - [#48949439801](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48949439801), head `85494e634f4a797a02f1e39f5678a5d165b39904`: superseded intermediate head; do not use as final-head evidence.
- Exact-head English Dictionary/Lessons/Daily Learning workflow:
  - [#48949443671](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48949443671), head `e766ea551589a81a947a196040ab1eb2d4116968`: focused lesson/daily tests, English dictionary validator, translation-overlay/search-index tests **Passed**; workflow was still running at checkpoint.
- The branch advanced once after the family data commit to the exact test commit `d5408bd52e102ad0dcefcdf79c0a4dc06d46534d`; workflows above checked out the same family content and cache-key commit `e766ea551589a81a947a196040ab1eb2d4116968`, but do not claim browser regression passed until the final exact-head run is complete.
- Do not claim full application regression, live Staging acceptance or owner visual acceptance from these automated checks.

## Release and data boundaries

- No Supabase Staging or Production writes/migrations.
- No PR, main merge, Pages preview/deployment or Production release.
- Main remains untouched. Application changes remain on the existing U3.6 feature branch.
- AI-assisted/curated family content remains pending language review; no independent native-speaker review is claimed.
- Proceed to polishing only after exact-head validation results are reconciled. Release remains subject to the U3.6 Phase 7/8 acceptance and explicit release gates.

## Exact recovery point

- Application branch: `u3.6-phase6-games-expansion`.
- Application head: `d5408bd52e102ad0dcefcdf79c0a4dc06d46534d`.
- Changed application files: `data/english-word-families-u3-6.js`, `js/languages/english-dictionary-detail.js`, `tests/english-dictionary-detail.test.mjs`.
