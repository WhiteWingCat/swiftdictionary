# 2026-12-12 — U3.6 English Dictionary word-family and word-form feedback remediation

## Owner feedback and accepted scope

The owner reviewed the latest U3.6 staging preview and requested:
1. Word Family must use the same visual language as the existing Dictionary detail panel.
2. Remove the explanatory paragraph about -ing not being a tense.
3. Remove present/past/future continuous constructions and teach useful word changes instead.
4. Inspect the English Dictionary and add more qualifying prefixes, suffixes and related word forms.

## Repository and branch

- Repository: `WhiteWingCat/swiftdictionary`.
- Application branch: `u3.6-phase6-games-expansion`.
- Latest application head after this remediation checkpoint: `d7c8776256265546a7dbd8af941420073b385949`.
- This branch is the active U3.6 Phase 6 branch; no new branch was created.
- Documentation remains on `docs/master-development-record`.

## Implementation

### Word Forms

- Replaced the Verb Forms & Future Constructions heading with **Word Forms**.
- Verb details now show only base form, third-person singular, past tense, past participle and -ing form.
- Removed present continuous, past continuous, future simple and future continuous constructions from the Dictionary detail UI.
- Removed the long explanatory paragraph in English, Chinese and Malay.
- Added singular/plural display for countable English nouns, including irregular forms (child/children, analysis/analyses, leaf/leaves) and invariant plurals (sheep/sheep).
- Common uncountable nouns are suppressed rather than given misleading plural forms.
- Preserved existing irregular verb handling, spelling variants and spelling rules (including admit/admitted/admitting, panic/panicked/panicking and arc/arced/arcing).

### Word Family

- Replaced separate gradient cards with understated Dictionary-style rows using the existing panel's typography, separators, muted labels and accent colour.
- Removed the family description paragraphs from the rendered detail panel.
- Kept clickable family members and their concise definitions, so users can open each related dictionary entry.
- Added **53 curated families** and **113 distinct member links** to the existing 13 families, for **66 families** and **168 distinct family words** in total.
- The additional groups are drawn from existing searchable English Dictionary entries, including adaptation, patient, secure, consider, create, employ, replace, comfort, polite, recommend, perform, support, achievement, awareness, assistance, leadership, measurement, resource, thoughtful and productivity.
- The content audit found 2,270 unique English dictionary headwords on the active branch. New family member links reference those existing headwords; this remediation does not inflate the headword catalogue or add unreviewed dictionary definitions.

## Files changed

Application branch:
- `index.html`
- `js/languages/english-dictionary-detail.js`
- `js/core/content-loader.js` (cache revision advanced from wf8 to wf9)
- `data/english-word-families-u3-6.js`
- `data/english-dictionary-detail.css`
- `tests/english-dictionary-detail.test.mjs`
- `tests/browser/u2-9-0-english-expansion.spec.js`
- `.github/workflows/u3-6-games-content-validation.yml` (updated browser grep to include the concise word-form test)

## Validation and corrections

- Static audit of the English base dictionary, legacy expansion and 15 U3.6 dictionary batches found 2,270 unique headwords.
- Family candidate groups were filtered against that searchable headword set; duplicate family members were rejected.
- Earlier exact-head Games workflow attempts exposed three test-authoring defects, not runtime defects:
  - An escaped newline was committed literally into the unit test file; corrected.
  - A noun-form test passed the translation language in the course-code argument; corrected to pass English course and Malay display language separately.
  - A literal escaped newline was committed in the browser regression; corrected.
- Exact-head workflow [#48935513989](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48935513989) passed syntax checks, content validators and all focused Node tests, including verb forms, noun singular/plural and 66-family/168-member completeness. Its browser step failed only on the browser test's literal escaped newline; that test was corrected.
- Exact-head workflow [#48935587578](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48935587578) is now running on the corrected head `e54b67699543b4ba488a20b479a49522f2fe2ba4`. Syntax checks, content validators and focused Node tests have passed; the targeted Chromium browser regression is still in progress.
- Do not claim the remediation is fully validated until the exact-head browser job passes.
- The earlier U3.6 English Games workflow passed 84/84 selected Chromium tests at the previous baseline head [#48932926922](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48932926922); that result predates these UI and word-form changes and is not evidence for this remediation.

## Safety and release boundary

- No Supabase project was queried or modified for this UI/content-display change.
- No Production database writes, Staging database writes, PR, main merge or Production deployment.
- No new Staging preview has been published from this remediation head yet.
- Keep the active feature branch and wait for exact-head tests before staging review. Owner feedback is implemented in source, but release/staging acceptance remains open.

## Recovery point

- Branch: `u3.6-phase6-games-expansion`
- Head: `d7c8776256265546a7dbd8af941420073b385949`
- Next action: run/inspect the focused U3.6 Games content and browser workflow on this exact head; correct any further failures before creating a fresh Cloudflare Pages preview for owner review.
