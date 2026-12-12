# 2026-12-12 — U3.6 Phase 6.5 Word Forms edge-case audit

## Owner direction and scope

The owner asked to continue Phase 6.5 polishing, complete as much as possible, and run regression only for affected areas. All application changes remain on `u3.6-phase6-games-expansion`. This work is scoped to English Dictionary Word Forms and its focused test suite.

## Findings and changes

- Added the `dye` spelling exception: **dyeing** (not *dying*, which belongs to `die`); the past form remains **dyed**.
- Corrected the compound verb **text message**: the verb head is `message`, so its forms are **text messages**, **text messaged**, **text messaged** and **text messaging**, not *texts message* / *texted message*. This agrees with the verb sense and forms documented by [Cambridge](https://dictionary.cambridge.org/dictionary/english/text-message) and [Oxford](https://www.oxfordlearnersdictionaries.com/definition/english/text-message_2).
- Corrected the plural of **quiz** to **quizzes** rather than the incorrect regular-rule output *quizes*.
- Corrected the common verb spelling of **program** to **programmed / programming** by adding it to the final-consonant doubling exceptions.
- Found that existing plural dictionary headwords were being treated as singular bases, causing incorrect outputs such as *peoples*, *criterias* and *medias*. Added reverse mappings so:
  - people → person / people
  - criteria → criterion / criteria
  - media → medium / media
  - and a broader set of unambiguous irregular plural headwords (including children, phenomena, indices, appendices and common -f/-fe plurals) receive their singular/plural relationship in the correct order.
- Corrected an over-escaped word-boundary expression in the localization audit. The audit now genuinely checks the 159 distinct curated Word Family morpheme labels for untranslated grammatical terms in both Chinese and Malay; all labels pass.
- Extended noun plural handling for Greek-derived `-sis` forms (for example, `autopoiesis → autopoieses`, `anastomosis → anastomoses`, and `hydrolysis → hydrolyses`) and added `locus → loci`. Marked plural-looking mass/discipline nouns such as `acoustics`, `mathematics`, `statistics`, `politics` and `debris` as not taking an ordinary count plural in this display.
- Audited the dictionary's 538 verb headwords against a standard inventory of common irregular base verbs. No additional missing common irregular base-form entries were identified in that comparison. This was a catalogue cross-check, not a claim that every dialectal or rare verb variant has been exhaustively certified.
- Rechecked the complete Word Family structure: **258 family IDs**, **700 member records**, **700 distinct member words**, no duplicate members, every family ID represented among its members, and no non-base member missing its morphology label.
- Refreshed the English Dictionary detail script cache key.

## Changed files

- `js/languages/english-dictionary-detail.js`
- `js/core/content-loader.js`
- `tests/english-dictionary-detail.test.mjs`

## Regression evidence

- **Passed — exact-head focused workflow:** [GitHub Actions #48954501996](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48954501996), application head `712148d5505a4a9ebe16f6d90a30f7250cac66c7`.
- An intermediate run [#48953129116](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48953129116) caught an incorrectly placed plural-rule condition; it was moved from verb third-person formation to noun plural formation before the final passing run. A further browser-only test extension verified the real dictionary modal for plural headwords.
- Script syntax checks passed.
- Focused Node suite: **6/6 passed**, 0 failures, including a catalogue-wide check that all **605 English verb headwords** produce five complete inflection rows.
- Dedicated Chromium browser suite: **3/3 passed**, including the Word Forms explanation and language-switching tests, noun plural UI for `people`, `criteria` and `media`, compound verb UI for `text message`, plus Chinese/Malay Word Family localization checks.
- Unit coverage also verifies `bacteria → bacterium / bacteria` and invariant plurals `species` and `aircraft`.
- The corrected Node audit covers all 159 distinct curated morpheme labels in both target languages. Browser regression remained scoped to the affected English Dictionary detail page.
- Broad workflows triggered by shared path filters are not treated as required proof for these localized helper changes.

## Release boundaries

- No PR, main merge, Staging preview/deployment, Production deployment, connected Supabase operation/migration or database write.
- No dictionary headword content, Lessons, Quiz or Games content pools were changed.
- AI-assisted linguistic content remains pending independent language review.
- Phase 6.5 polishing remains in progress; Phase 7 Staging acceptance and Phase 8 release readiness remain not started.
