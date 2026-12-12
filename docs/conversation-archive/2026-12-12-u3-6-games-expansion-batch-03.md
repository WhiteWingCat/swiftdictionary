# U3.6 Games English expansion — Flashcards and EducationTile integration / acceptance batch 03

**Date:** 2026-12-12  
**Application branch:** u3.6-phase6-games-expansion  
**Application head at this checkpoint:** 7bf098e53023c13d2a81480c7c4f92c67c393b8c  
**Successful desktop browser CI:** [#48924128174](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48924128174) — 48/48 focused Node tests and 81/81 browser tests passed.  
**Successful disposable Supabase CI:** [#48924304161](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48924304161) — both jobs succeeded, including EducationTile SQL and authenticated RPC regressions.  
**Constrained mobile performance CI:** [#48924673729](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48924673729) — running at archive creation; do not treat mobile performance as passed until this exact-head run completes.

## Work completed

### Flashcards and English catalogue integration

The feature branch includes the complete U3.6 Phase 2 English Dictionary catalogue: 2,270 unique headwords and 25 curated multiword expressions (2,295 raw Flashcard cards). The live englishWords handle exposes all 2,270 headwords. The focused mode-coverage test now loads all 15 U3.6 Dictionary tranches and measures the real Flashcards round builder against the full catalogue.

After normalized unique-cue, unique-answer and four-choice filtering, the exact eligible pools are:

| Translation pair | Word Recall | Definition Recall | Sentence Recall |
|---|---:|---:|---:|
| en→en | 2,285 | 2,285 | 1,751 |
| en→zh | 2,234 | 2,285 | 1,751 |
| en→ms | 2,287 | 2,285 | 43 |

The 43 English→Malay Sentence Recall cards remain the reviewed-example pool only. No pending Malay example was promoted. The runtime pool builder continues to reject duplicate prompt cues and duplicate correct answers after normalization.

The 36 original English phrase candidates remain in a separate draft-only pack, with English, Simplified Chinese and Malaysian Standard Malay definitions/examples. They were checked against all 2,270 headwords with zero collisions. Malay examples remain pending human review and ineligible for Malay Sentence Recall. No phrase draft is runtime-loaded or imported.

### EducationTile content and same-language correctness

The approved English EducationTile inventory remains 240 questions per pair (en→en, en→ms and en→zh), with 60 each Q/T/L/B and 80 per difficulty. Existing source provenance was audited without changing approved rows. The additive British/American variant drafts now contain 24 questions each for en→en and en→ms (six per Q/T/L/B; eight per difficulty). They cover spelling and vocabulary/usage differences. They remain pending review and are not imported; en→zh was not expanded because no corresponding gap was demonstrated.

A rendered same-language regression found that the question prompt and option renderers already suppressed translations, but translated hints and feedback explanations could still appear when learning and translation languages were identical. Added a shared hasDistinctTranslation() guard and applied it consistently to prompt translations, option translations, hints, correct-answer translations and translated explanations. Browser coverage now exercises en→en (no duplicate translation panel), en→zh (Simplified Chinese support) and the existing en→ms pair.

### Accessibility and performance

The EducationTile disabled-answer palette now keeps disabled choices fully opaque, with readable white text and the intended dark background. The axe audit waits for the question panel entrance animation to finish before sampling contrast, avoiding false positives from the transient animation blend while still auditing the rendered state.

Desktop cold/warm performance measured in the successful browser run:

| Metric | Result |
|---|---:|
| Initial DOMContentLoaded | 142 ms |
| Initial load event | 359 ms |
| Initial document transfer | 436,394 bytes |
| Cold Games/Flashcards feature-ready | 218 ms |
| Cold Games + Flashcards script transfer | 276,147 bytes |
| Warm feature-ready | 121 ms |
| Warm feature script transfer | 0 bytes |

These are synthetic local Chromium measurements, not production network guarantees. The desktop run also verified that the warm visit did not reload either feature script.

Added a separate mobile performance regression using a 390×844 viewport, 2× device scale, 4× CPU throttling and a 3G profile (150 ms latency / 200 KB/s download). The exact-head run passed: initial DOMContentLoaded 3,713 ms, load event 19,474 ms, cold Games/Flashcards ready 2,221 ms with 276,147 bytes of feature scripts, warm ready 159 ms with zero feature-script transfer, and no horizontal overflow.

### Disposable database / integration regressions

The disposable local Supabase workflow now runs the empty-bank, language-pair, synthetic RPC and shared active-session tests before importing the approved 2,160-question English/Malay/Chinese EducationTile baseline. This preserves the intended empty-inventory assertions while keeping all fixture data transaction-scoped and rolled back.

Synthetic approved test rows now explicitly set review_status='approved', matching the current database approval trigger. The RPC regression's expected readiness error now matches the current contract (“approved questions per type”). The successful database run verified:
- Empty inventory is blocked; a complete per-type/difficulty inventory becomes ready without exposing answer keys.
- All six directional en/zh/ms language pairs start and abandon without charging allowance.
- Authenticated EducationTile RPC integration, history isolation and review access.
- Reciprocal Flashcards/EducationTile active-session guards and uncharged switching.
- Legacy Flashcards API, Games overview and quota notification remain aligned.

All SQL fixtures ran against disposable local Supabase services; no connected Staging or Production database was queried or modified.

## Verification boundary

Successful exact-head desktop browser run #48924128174:
- 48/48 focused Node tests passed.
- 81/81 browser tests passed, including English Flashcards catalogue loading, EducationTile en→en/en→zh/en→ms, accessibility and desktop cold/warm performance.

Successful disposable database run #48924304161:
- Both Quiz database foundation and local Supabase Auth/RPC integration jobs passed.
- EducationTile SQL readiness, language-pair, RPC and shared-session regressions passed.

Mobile constrained performance run #48924673729 passed as part of the 82/82 browser tests. At 390×844 with 4× CPU throttling and 3G (150 ms / 200 KB/s), cold feature-ready was 2,221 ms and warm feature-ready was 159 ms with zero script transfer; no horizontal overflow was detected.

## Safety and release boundary

No PR, main merge, Pages preview, Staging preview, connected Supabase operation/migration, Production write or deployment was performed. All new phrase and variant content remains draft-only. The Phase 7 Staging acceptance gate has not been entered.
