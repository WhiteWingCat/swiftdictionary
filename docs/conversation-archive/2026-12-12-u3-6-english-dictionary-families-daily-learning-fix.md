# 2026-12-12 — U3.6 English Dictionary morphology, word families and Daily Learning loader fix

## Scope

Follow-up to the U3.6 Phase 6 English expansion staging preview. The owner asked for a grammar-accuracy review of English verb forms, clickable derivational/negative word families, investigation of a Daily Learning load failure, and a slight reduction in Lessons panel brightness.

Application branch: `u3.6-phase6-games-expansion`  
Latest preview build at checkpoint: `828f36c485f9500ab02a53a0eed34815f39eddea`  
Branch preview: https://u3-6-phase6-games-expansion.swiftdictionary.pages.dev

## English grammar research and verb forms

The owner's suggested change from `will admit` to `admitting` was not adopted. The grammar distinction is:

- `admitting` is the present participle and can also function as a gerund; the form itself is not a future tense.
- Present continuous: `am/is/are admitting`.
- Past continuous: `was/were admitting`.
- Future simple construction: `will admit`.
- Future continuous construction: `will be admitting`.

The Dictionary detail section is now titled **Verb Forms & Future Constructions**. It shows base form, third-person singular, past simple, past participle, present participle/gerund, present continuous, past continuous, future simple and future continuous where appropriate. Continuous constructions are suppressed for common stative verbs where they are not normally used. Future-time constructions are not presented as a new inflected verb ending.

Implementation: `js/languages/english-dictionary-detail.js`, integrated in `index.html`. The morphology helper handles regular spelling changes (including consonant doubling, final -ie, final -c), common irregular verbs, phrasal verbs, and common US/UK spelling variants. The section labels and grammar note adapt to English, Chinese or Malay translation selection.

## Clickable English word families

Added an English-only **Word Family** section to the Dictionary detail panel. It provides 13 curated families and 55 distinct member links, with clickable members opening their own definitions and examples. Family definitions/examples are available in English, Chinese and Malaysian Standard Malay.

Families cover:
- fortune / fortunate / unfortunate / misfortune / fortunately / unfortunately
- stable / unstable / stability / stabilize / stabilization
- admit / admission / admissible / inadmissible / admittedly
- access / accessible / inaccessible / accessibility
- analyze / analysis / analytical / analyst
- happy / unhappy / happiness / happily
- possible / impossible / possibility / possibly
- agree / disagree / agreement / disagreement
- connect / connection / disconnect / reconnect
- care / careful / carefully / careless / carelessness
- responsible / irresponsible / responsibility / responsibly
- activate / deactivate / activation
- compose / decompose / composition

The curated set demonstrates prefixes such as `un-`, `in-`, `im-`, `ir-`, `dis-`, `de-`, `mis-` and `re-`, plus suffixes such as `-ness`, `-ity`, `-ly`, `-ment`, `-ible`, `-ize` and `-ation`. Prefixes are not treated as universally interchangeable antonym generators; only reviewed family links are presented. The Chinese pinyin family UI is unchanged.

Assets:
- `data/english-word-families-u3-6.js`
- `data/english-dictionary-detail.css`
- `js/languages/english-dictionary-detail.js`

## Daily Learning load failure — root cause and correction

The user reported that Daily Learning could not load. The failure was reproduced in the browser regression suite.

Root cause: the feature loader called `SwiftDictionaryContentLoader.ensure(..., "dailyLearning", ...)` before loading `daily-learning.js`. The U3.6 English tranche scripts register their content through the Daily Learning runtime. They therefore threw errors equivalent to “Daily Learning runtime must be initialised before tranche 01”; the runtime did not receive the expanded English pool and later rejected the undersized Discovery pool.

Correction: `js/core/feature-loader.js` now loads the Daily Learning runtime first, then ensures the language/translation-specific content assets, and only then marks the feature loaded. Other features retain their existing content-first loading order. A `data-daily-learning-ready` marker and diagnostic browser assertions were added.

The staging catalogues were already present: 56 Daily Topics, 50 Daily Applications and 186 English Daily Discovery entries. No staging migration was needed for this frontend load-order defect.

A separate Cloudflare build cache-rewrite mismatch was corrected. The build script had been rewriting the feature-loader and Daily Learning runtime URLs to older cache keys. The current build rewrites are aligned with feature-loader p87, Daily Learning p20 and Lessons CSS p27, preventing stale preview assets from masking code updates.

## Lessons UI

Reduced the brightness of the Lessons content, Daily Learning and library panels slightly. Also applied a restrained darker gradient to the permanent Lessons panel and individual lesson reader. Text contrast, existing palette and layout remain unchanged.

## Validation checkpoint

- Local disposable Supabase integration run [#48931839178](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48931839178): **passed**. The `quiz-db-foundation` job passed 15/15 steps; the local Supabase Auth/RPC integration job passed 46/46 steps.
- The same integration run verified the U3.6 English catalogue and 186-item Discovery RPC. The permanent Lessons allowance / Daily Learning browser regression step passed; its two tests passed, including the local-midnight reset test.
- Focused Node coverage includes `tests/english-dictionary-detail.test.mjs` and `tests/feature-loader-order.test.mjs`; the focused U3.6 content-test workflow step passed at the latest Games validation checkpoint.
- New browser coverage in `tests/browser/u2-9-0-english-expansion.spec.js` checks `admitting`, `accessing`, `analyzing`, continuous constructions, clickable family members and Chinese/Malay family translations.
- The latest full U3.6 English Games browser regression workflow [#48931955097](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48931955097) was still running at the time of this archive checkpoint; do not record it as passed until the job concludes.
- Cloudflare Pages deployed commit `828f36c` successfully. Branch preview URL: https://u3-6-phase6-games-expansion.swiftdictionary.pages.dev

No Production database changes, no Staging database writes, no main merge and no Production deployment were performed.

## Grammar references

- Cambridge Dictionary, English Grammar Today — present continuous: https://dictionary.cambridge.org/grammar/british-grammar/present-continuous-i-am-working
- Cambridge Dictionary, English Grammar Today — future with will and shall: https://dictionary.cambridge.org/grammar/british-grammar/future-will-and-shall
- Cambridge Dictionary, English Grammar Today — present participles: https://dictionary.cambridge.org/grammar/british-grammar/participle
