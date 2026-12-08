# 2026-12-08 — U3.5 Chinese Expansion plan finalized

## Purpose and owner decisions

The owner accepted the proposed U3.5 Chinese Expansion direction and asked to finalize the plan, adding three Dictionary requirements:

1. Translations for Chinese characters and vocabulary in common contexts, reflecting the contextual meaning rather than relying on a single generic gloss.
2. A Related Words section with useful Chinese vocabulary, pinyin, meaning and active-translation-language translation.
3. A Pinyin Family list immediately below Related Words, showing other characters sharing the same Mandarin pinyin syllable and grouping them by tone. The owner's example was the `ma` family: first-tone `妈 mā`, second-tone `麻 má`, third-tone `马 mǎ`, fourth-tone `骂 mà`, and neutral-tone `吗 ma`.

The family rule is tone-neutral syllable identity (initial + final); tone is displayed as the grouping. Polyphonic characters must be represented under each verified reading, and neutral tone must only be shown when linguistically valid. The example is illustrative, not an exhaustive character inventory.

## Finalized scope

U3.5 covers Chinese Dictionary, Lessons, Quiz, Flashcards and EducationTile. The Dictionary is the priority entry point and includes Common Contexts, Related Words and Pinyin Family in that order. The plan also requires context-sensitive translation refresh, same-language support (including Chinese–Chinese), accurate Mandarin Hanyu Pinyin, human linguistic review, content provenance/licensing review, U3.4 visual continuity, lazy language/content loading, and risk-based responsive/performance/security regression.

No arbitrary content-volume target was invented. Phase 0 establishes the current inventory; Phase 1 sets measurable targets and the content/source mix before bulk authoring.

## Phases

- Phase 0 — Read-only baseline and feasibility audit.
- Phase 1 — Requirements, data contract and content architecture.
- Phase 2 — Chinese Dictionary expansion.
- Phase 3 — Chinese Lessons expansion.
- Phase 4 — Chinese Quiz expansion.
- Phase 5 — Chinese Flashcards and EducationTile expansion.
- Phase 6 — Consolidated Chinese linguistic and translation QA.
- Phase 7 — Responsive, accessibility, performance, privacy and regression verification.
- Phase 8 — Staging review and release authorization.

The full acceptance criteria and implementation constraints are in [UPDATE-3.5.0-DEVELOPMENT-PLAN.md](../UPDATE-3.5.0-DEVELOPMENT-PLAN.md).

## Standing constraints carried forward

- Dictionary search remains free and unlimited.
- Preserve all supported language pairs, including English–English, Chinese–Chinese and Malay–Malay; translation selectors must refresh every dependent string without stale content.
- Preserve authentication, account isolation, saved words, lesson progress, Quiz sessions, Flashcards, EducationTile, allowances and RLS/security.
- Use U3.4 Dictionary as the visual reference: blue-to-purple gradient, raised controls/panels, readable contrast and responsive spacing.
- Keep feature/language assets lazy-loaded; do not force unrelated language downloads or introduce recurring paid infrastructure without approval.
- No Production Supabase changes, migrations, main merge or deployment without the required explicit approval.
- Perform Malaysia-specific and international legal/privacy and content-licensing risk reviews; do not claim legal certification.
- Keep implementation on a focused feature branch from then-current main; documentation remains on `docs/master-development-record`.

## Status and recovery point

- Plan status: **FINALIZED**.
- Application implementation: **NOT STARTED**.
- Branch: `docs/master-development-record` only.
- No feature branch was created; no application source, Staging or Production data, Supabase schema/RLS/RPC/configuration, migration, deployment or subscription/payment behavior was changed.
- Next step when implementation is authorized: Phase 0 read-only audit, then Phase 1 architecture/target approval before authoring or implementation.
