# U3.6 Phase 4 English Daily Learning expansion — tranches 02–04

**Date:** 2026-12-11  
**Application branch:** `u3.6-phase2-english-dictionary`  
**Documentation branch:** `docs/master-development-record`

## Catalogue completion

Approved minimums: 56 Daily Topics, 50 Daily Applications, 186 Daily Discovery records; Daily Revision remains adaptive.

Baseline before tranche 01: 28 Topics / 25 Applications / 93 Discovery.

| Tranche | Topics | Applications | Discovery |
|---|---:|---:|---:|
| 01 | 5 | 5 | 10 |
| 02 | 10 | 10 | 21 |
| 03 | 10 | 10 | 20 |
| 04 | 3 | 0 | 42 |
| **New total** | **28** | **25** | **93** |
| **Final catalogue** | **56** | **50** | **186** |

All three approved minimums have been reached.

## Content scope

Tranche 02 includes present perfect, countable/uncountable nouns, polite requests, defining relative clauses, frequency adverbs, second conditionals, result connectors, separable phrasal verbs, academic paraphrasing and concession markers. It adds 10 Applications and 21 Discovery words covering academic and professional vocabulary.

Tranche 03 includes past habits, question tags, gerund/infinitive meaning, reported questions, future arrangements, comparative modifiers, formal email structure, cause/effect paragraphs, passive reporting and cohesive reference. It adds 10 Applications and 20 Discovery words.

Tranche 04 closes the catalogue with prepositions of place, present perfect continuous, conclusion synthesis and 42 Discovery words.

## Localization and runtime

- Topic records include Simplified Chinese and Malaysian Standard Malay titles, teaching bodies and example translations.
- Application records have two English assessment items per activity; localized prompts and explanations accompany English answer options so the activity continues to assess English.
- Discovery records include localized definitions, explanatory text, examples, collocation tips and word classes.
- Tranches are additive lazy-loaded assets:
  - `data/english-daily-learning-u3-6-tranche-01.js`
  - `data/english-daily-learning-u3-6-tranche-02.js`
  - `data/english-daily-learning-u3-6-tranche-03.js`
  - `data/english-daily-learning-u3-6-tranche-04.js`
- Loader and English manifest updated to `u3.6.0-phase4-dl4`; the manifest now records 56/50/186 and lists all four tranche assets. Runtime loader script cache-bust in `index.html` is `3.6.0-p15`.
- Tests added:
  - `tests/u3-6-english-daily-learning-tranche-02.test.mjs`
  - `tests/u3-6-english-daily-learning-tranche-03.test.mjs`
  - `tests/u3-6-english-daily-learning-tranche-04.test.mjs`
  The CI workflow runs these alongside tranche 01, the English lesson suite and existing dictionary checks. The package regression also asserts the Daily Learning target totals and asset registration.

## Validation status

Static inspection confirmed the four new assets contain 28/25/93 unique additions, with localized fields and bounded Application answer indices. The final manifest includes the 28/25/93 baseline plus the new content, reaching exactly 56/50/186.

CI run #223 failed because the existing dictionary package regression still expected the earlier content version `u3.6.0-phase4-dl1`. Updated that expectation to `u3.6.0-phase4-dl4` and extended assertions for Daily Learning counts and file registration. CI run #228 completed successfully on feature head `5adc42e8db5ee3012263f24be232770a2ae4421f`. It passed the permanent Lessons tests, all four Daily Learning tranche tests, dictionary validators and package/translation/search tests; the Playwright English expansion browser suite passed all 6 tests. A previous run exposed stale loader cache-bust expectations, which were updated to `3.6.0-p15`. Earlier missing Chinese/Malay practice prompts in the final permanent Lessons tranche were filled. The existing browser regression had stale expected lesson level counts (8/6/6); it now expects 24/24/24 and passed in run #228.

The CI Playwright browser suite passed its six English expansion tests; however, Daily Learning activity rendering was not separately exercised across all three display languages. Independent human language review remains pending. Translations are machine-assisted drafts and require human review before release. Tranche 01 was also corrected after a field-level audit found Chinese text in Malay Topic titles and English text in Chinese Discovery explanations. No staging preview, Supabase write/migration, PR, merge or Production deployment has been performed. No session assignment, persistence, allowance or adaptive Revision behaviour was intentionally changed.
