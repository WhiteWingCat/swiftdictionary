# 2026-12-12 — U3.6 Phase 6.5 Word Family morpheme localization

## Owner direction and scope

Continue the U3.6 polishing stage while keeping regression limited to affected functionality under MDR Section 2 rules. This follow-up improves the English Dictionary Word Family relation labels when learners use Simplified Chinese or Malaysian Malay as their support language.

## Implementation

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Previous polish checkpoint: `d4f4d5aa9c8c5306f2bf767550bca3880e2018b8`.
- Exact implementation/test head: `1d55cea16b955d23094bc8ccaacc3408c5b86746`.
- Added a localized morpheme-term formatter in `js/languages/english-dictionary-detail.js`.
- Chinese now renders common relation terms such as “prefix”, “suffix”, “compound”, “derivation”, “root”, spelling changes and historical derivation notes in Chinese while preserving the actual English affix notation (for example `un-` and `-ly`).
- Malay renders those terms as “awalan”, “akhiran”, “kata majmuk”, “terbitan”, “akar kata” and localized spelling-change descriptions while preserving the affix notation.
- English retains the original English morpheme labels.
- Updated the detail-script cache key in `js/core/content-loader.js` to `wf13`.
- Added Node unit assertions and browser regression for English, Chinese and Malay Word Family labels, including switching the support language while the modal remains open.
- No family data, dictionary headwords, definitions, search index, Lessons, Games, Supabase schema, or database records were changed.

## Changed files

- `js/languages/english-dictionary-detail.js`
- `js/core/content-loader.js`
- `tests/english-dictionary-detail.test.mjs`
- `tests/browser/u3-6-english-dictionary-detail.spec.js`

## Regression evidence

- **Passed — exact-head focused validation:** [GitHub Actions #48950410869](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48950410869), exact head `1d55cea16b955d23094bc8ccaacc3408c5b86746`. Script syntax, focused Node tests, Chromium installation and the dedicated English Dictionary detail browser regression all passed.
- Browser coverage verifies that Chinese and Malay relation labels change with the selected support language, affix spellings remain intact, and untranslated “prefix” / “suffix” labels are not left in the Malay family UI.
- Broader English Dictionary/Lessons/Daily Learning, Games and Quiz database workflows were also started by existing shared-file path filters. They are not needed as evidence for this focused Word Family UI change; they do not imply a database change or broader application acceptance.
- No full-application, authentication, live database, Staging, or Production regression was required or claimed.

## Release boundaries and remaining review

- No PR, Staging preview, connected Supabase operation/migration, main merge, Cloudflare Pages deployment or Production change.
- No new personal-data processing, tracking, external service, content licensing or privacy risk was introduced.
- This is a UI localization improvement, not independent linguistic certification. AI-assisted family content remains pending independent language review.

## Exact recovery point

- Branch: `u3.6-phase6-games-expansion`
- Commit: `1d55cea16b955d23094bc8ccaacc3408c5b86746`
