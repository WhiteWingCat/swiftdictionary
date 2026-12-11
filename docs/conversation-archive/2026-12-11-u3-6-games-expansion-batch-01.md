# U3.6 Games English expansion — Flashcards and EducationTile batch 01

**Date:** 2026-12-11  
**Application branch:** `u3.6-phase6-games-expansion`  
**Base:** `main` at `cdd7111a0ab52dadef4ca6ff2cfc75e135e8b2e4`  
**Verified application head:** `ca7302eef853f33b8aa373a9e94ad500ec893964`  
**Exact-head GitHub Actions:** [#48766249213](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48766249213) — success

## Scope and development-rule compliance

Read MDR Section 2, the U3.6 plan, Phase 0/1 requirements and the relevant U3.5 Games / U3.6 variant, Dictionary, Lessons, Daily Learning and Quiz archives before implementation.

Created one focused application branch from current `main`. Documentation and this archive remain on `docs/master-development-record`. No PR, Pages preview, Staging or Production write, Supabase operation/migration, main merge or deployment was performed. No new service, tracking, personal-data field, allowance change or subscription gate was introduced.

## Flashcards / Recall

### Unique cue and answer eligibility correction

Reconstructed `buildRoundPools()` in `flashcards.js` so a target enters a mode pool only when both its displayed prompt cue and its correct answer value are unique after the runtime's NFKC/punctuation/whitespace normalisation. Sentence uniqueness is measured after blanking the target, not against the unblanked source sentence. The existing four-distinct-choice check, English/Chinese mode contracts, weak-memory filtering, reviewed Malay Sentence Recall gate and round/session behaviour remain in place.

This fixes a real ambiguity: the previous pool builder deduplicated the answer-option index but could still select two target cards that shared the same definition/translation cue or became the same sentence after blanking.

### Measured current-main eligibility

The source-backed test loads the current-main English Dictionary (1,316 headwords) and the 25 existing curated phrases, then applies the actual Malay support helper and the reconstructed pool builder. Raw English Flashcard source size is 1,341 cards. Eligible unique-cue / unique-answer pools after four-choice filtering are:

| Pair | Word Recall | Definition Recall | Sentence Recall |
|---|---:|---:|---:|
| en→en | 1,339 | 1,339 | 1,333 |
| en→zh | 1,329 | 1,339 | 1,333 |
| en→ms | 1,339 | 1,339 | 43 |

The English→Malay Sentence Recall pool remains exactly the 43 reviewed-example records (18 dictionary entries + 25 curated phrases). No AI-assisted pending example was promoted.

The separate U3.6 Phase 2 Dictionary branch contains 954 additional unique headwords (2,270 total). The 36 phrase candidates in this batch were checked against that separate tranche inventory at commit `16339bb7025f559b2e393a475e4fb15673ba4eb5`; zero phrase/headword collisions were found. The Phase 2 branch is not part of this application branch yet, so the runtime eligibility counts above are specifically the current-main 1,341-card baseline and must be remeasured when the dictionary branch is integrated.

### New phrase authoring pack

Added `content/flashcards/english-phrases-u3-6.draft.json` with 36 original multiword expressions. Every record includes an English definition/example and Simplified Chinese/Malaysian Standard Malay support definition/example, plus AI-assisted provenance and explicit pending review metadata.

All Malay example translations remain `pending_human_review` and explicitly ineligible for Malay Sentence Recall. The pack is not loaded by the runtime and is not approved for import or release. Existing Flashcards phrase content, account data, session persistence, timing, allowances and UI were not expanded or redesigned in this batch.

## EducationTile

### Read-only approved-bank audit

Inspected the checked-in U3.3 approved-content migration payload; no database was queried or changed. Each approved English pair (en→en, en→ms, en→zh) contains 240 records, with 60 Q, 60 T, 60 L and 60 B questions, and 80 records at each difficulty. No duplicate question IDs or exact normalised learning prompts were found within any pair.

Source provenance in the checked-in approved payload:

| Pair | EducationTile original | Lesson reuse | Quiz reuse | Total |
|---|---:|---:|---:|---:|
| en→en | 216 | 0 | 24 | 240 |
| en→ms | 192 | 12 | 36 | 240 |
| en→zh | 192 | 0 | 48 | 240 |

The en→en bank therefore records a historical 90/10 original/reuse split; en→ms and en→zh record 80/20. This is documented without reclassifying any approved row.

### Variant gap and additive drafts

The existing English banks contain very little explicit British/American spelling context. Added two draft-only supplements:
- en→en: 12 questions (3 Q, 3 T, 3 L, 3 B; 4 per difficulty).
- en→ms: 12 questions with Malaysian Standard Malay prompt/explanation and option support (same type/difficulty balance).

They cover colour/color, centre/center, travelling/traveling, cheque/check, defence/defense, licence/license, favourite/favorite, jewellery/jewelry, organisation/organization, tyre/tire and programme/program. A target variety is explicit in each dialect-specific prompt; a Both-variety blank accepts both valid forms. All additions are original AI-assisted drafts with review status pending. They are not imported, runtime-visible or approved for release. No en→zh additions were made because the audit did not demonstrate a corresponding gap.

## No-repeat / exposure rotation regression

Added a focused contract test against the existing EducationTile exposure migration. It verifies that a question revision already used in a session is excluded, that exposure ordering favours the least-served question, and that the established 80/20 original/reuse preference remains a tie-breaker. No migration or database row was changed.

An exploratory run of the legacy `tests/u3-3-games-runtime.test.cjs` suite exposed five stale assertions tied to old Games labels, old feature asset versions, an old Dashboard history label and an old animation name. The suite was not used as a release gate for this batch; instead, the focused no-repeat contract test was added, while the current U3.5 EducationTile expansion and content-validator suites were retained and passed.

## Verification

Exact-head GitHub Actions run [#48766249213](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48766249213) passed:
- `node --check` for `flashcards.js` and both new validators.
- English phrase-draft validator.
- Read-only approved EducationTile bank and variant-supplement audit.
- **41/41 focused Node tests**, including existing Malay support coverage, Chinese Flashcard mode regressions, synthetic duplicate-cue / duplicate-answer cases, current-main English en→en/en→zh/en→ms mode eligibility, EducationTile no-repeat/exposure rotation contract, U3.5 content expansion and the four-choice minimum.

This is source/Node verification, not browser or device acceptance. Desktop/mobile rendered gameplay, accessibility, feature loading/performance, EducationTile no-repeat session behaviour and the full cross-feature Phase 6 regression remain Not Run.

## Next work

1. Integrate/rebase against the approved U3.6 Phase 2 English Dictionary branch when the release sequence permits, then rerun all Flashcard mode-eligibility counts against 2,270 headwords plus curated phrases.
2. Continue Flashcard source/variant QA and review the 36 phrase drafts; do not relax the reviewed Malay example gate.
3. Continue targeted EducationTile UK/US content where a measured gap remains; retain the 240-question floor and avoid mechanical volume inflation.
4. Add/run focused rendered browser tests and full cross-feature desktop/mobile regression before the Staging acceptance gate.
5. Keep all content drafts pending until the required owner/review and release gates. No Supabase migration or content import is authorised by this checkpoint.
