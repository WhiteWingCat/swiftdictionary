# 2026-12-12 — U3.6 English Dictionary morphology expansion tranches 16–17

## Owner direction

The owner clarified that the completed original English dictionary expansion phase must not be treated as a limit. The English Dictionary should continue growing during U3.6, and prefix/suffix/inflection coverage should be expanded substantially rather than stopping after a small number of families.

The owner also reaffirmed the earlier UI requirements:
- Word Family must match the existing Dictionary detail-panel appearance.
- Remove the long explanation about -ing and remove continuous/future constructions.
- Focus on meaningful changes to a word through prefixes, suffixes, verb forms and countable noun forms.

## Application branch and recovery point

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Exact current application head: `b8b7c0cec0837f5db00c94d4a417b59c13513662`.
- English content package version: `u3.6.0-phase6-dictionary-17`.
- Dictionary detail family-data cache: `wf11`.
- Runtime content-loader cache: `p29`.
- Documentation remains on `docs/master-development-record`.

## Dictionary audit and expansion

The active searchable English Dictionary contained **2,270 unique headwords** before this work.

Two new morphology-led content tranches were added:
- Tranche 16: 82 headwords.
- Tranche 17: 62 headwords.
- Net addition: **144 unique headwords**.
- Current searchable catalogue: **2,414 unique headwords**.

New entries include English definitions, phonetic transcriptions, two contextual English examples, Simplified Chinese definitions and examples, and Malaysian Standard Malay headword, definition and paired-example overlays. Translation records are explicitly marked `machine_assisted_draft`; human language review is still pending.

Representative additions include:
- Prefixes: `un-`, `in-`, `im-`, `dis-`, `mis-`, `re-`, `over-`, `under-`.
- Suffixes: `-ness`, `-ment`, `-ity`, `-ence`, `-able`, `-ible`, `-ful`, `-less`, `-ly`, `-tion`, `-ation`.
- New word examples: helpfulness, helplessness, reusable, readability, affordability, predictability, independence, accessibility, unavailability, hopelessness, meaninglessness, thoughtlessness, inaccuracy, illegality, irregularity, inefficiency, friendliness, unfairness, dishonesty, necessity, harmfulness, incompleteness, correctness, uncertainty, perfection, disapproval, preparation, disrespectful, overestimate, misunderstanding, reconnection, reorganization and miscommunication.

## Word Family expansion

- Baseline after the earlier feedback remediation: 66 curated families / 168 distinct member words.
- Added 19 further families while expanding tranche 16.
- Added 17 further families while expanding tranche 17 and extended the existing `honest` and `connect` families.
- Current total: **102 curated word families and 339 distinct family words**.
- Families now connect searchable dictionary headwords rather than relying on family-only labels for new additions.
- Word Family rows retain the Dictionary-style detail-panel layout and concise morpheme/relationship labels.

## Runtime and package integration

Updated:
- `data/english-expansion-u3-6-batch-16.js` (82 records).
- `data/languages/english-u3-6-malay-translations-16.js`.
- `data/english-expansion-u3-6-batch-17.js` (62 records).
- `data/languages/english-u3-6-malay-translations-17.js`.
- `data/english-word-families-u3-6.js`.
- `js/core/content-loader.js` (loads both tranches into the runtime English dictionary and both Malay overlays).
- `content/languages/en/manifest.json` (2,414 headwords; content version phase6-dictionary-17).
- `js/languages/english-dictionary-detail.js` (family-data cache wf11).
- `index.html` (content-loader cache p29).
- `scripts/dictionary/validate-u3-6-english-dictionary.mjs`.
- `scripts/dictionary/validate-english-expansion.mjs` (aligned its stale feature-loader reference with the current p87 runtime).
- `tests/u3-6-english-dictionary-batch.test.cjs`.
- `tests/english-dictionary-detail.test.mjs`.
- `tests/browser/u2-9-0-english-expansion.spec.js`.
- `.github/workflows/u3-6-english-dictionary-validation.yml` (includes the active Phase 6 branch and new content paths).

## Validation

- Static content audit: 2,414 unique headwords; tranche 16 has 82 records; tranche 17 has 62 records; both new Malay overlays have matching headword/definition/example coverage.
- Family catalogue: 102 groups / 339 distinct family words.
- Exact-head GitHub Actions workflow [#48938098993](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48938098993) passed on `b8b7c0cec0837f5db00c94d4a417b59c13513662`, including:
  - English Lessons and Daily Learning regression tests.
  - Legacy English expansion validator.
  - U3.6 English Dictionary validator.
  - English batch/translation/search-index Node tests.
  - Targeted Chromium English Dictionary browser regression, including new tranche 16 and 17 search and Word Family navigation checks.
- The separate U3.6 Games/Flashcards content workflow [#48938014533](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48938014533) was still running when this archive was written. It must not be reported as passed until it completes.

## Release and database boundaries

- No Supabase Production or Staging database writes.
- No PR, main merge, Production deployment or new Cloudflare Pages preview.
- No README or What's New changes because this work remains on the feature branch and has not been merged to main.
- New Malay translations remain machine-assisted drafts pending language review.

## Next action

Inspect completion of Games workflow #48938014533. If it passes, record the final status. Keep the feature branch available for the owner's next review; do not merge or deploy without the applicable approval.
