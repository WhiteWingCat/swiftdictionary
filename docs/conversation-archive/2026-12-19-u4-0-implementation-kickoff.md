# U4.0 Japanese Expansion implementation kickoff — 2026-12-19

## Owner request and authorization

The owner asked to enable Japanese translations for the existing English, Simplified Chinese and Malaysian Standard Malay courses after seeing the Japanese translation selector on the live site but not the translations themselves. The owner also explicitly authorized U4.0 implementation work to begin alongside the approved design plan.

Confirmed boundary:
- Japanese as a translation/support language for existing courses is distinct from Japanese as a selectable learning course.
- Keep the Japanese learning course inactive until U4.0 release gates are met.
- Continue U4.0 implementation on one application branch for the entire update.
- Translation reviewer owns en/zh/ms target wording and rejection decisions. The source author adds Japanese source content and monitors reviewer outcomes; do not manually rewrite rejected reviewer translations without explicit permission.
- No paid translation/API/model calls, recurring services or provider activation.
- Production and Staging writes/migrations, previews, merge and deployment remain separately approval-gated.

## Production read-only diagnosis

Production project was inspected read-only. No database writes or migrations were performed.

- `public.languages` contains `ja` with `is_active=false`. This correctly keeps Japanese inactive as a learning course.
- U3.10 target-language SQL explicitly permits `ja` for EducationTile when its course row is inactive; Quiz target routing checks the Japanese language row. Do not set `is_active=true` as a visibility workaround.
- Japanese Dictionary translation assets provide full coverage:
  - English: 2,414/2,414 entries and 3,029/3,029 senses.
  - Simplified Chinese: 1,710/1,710 entries and 1,849/1,849 senses.
  - Malaysian Standard Malay: 3,848/3,848 entries and 3,870/3,870 senses.
- Permanent Lessons support is 72/72 in each existing course. Daily Learning and 527 UI-localization catalogue entries are present.
- Active approved Quiz Japanese overlays: English 117, Chinese 120, Malay 108. All active rows passed automated QA and match current source revisions. Thirty-four additional stale Chinese Quiz rows are tied only to retired source questions.
- EducationTile Japanese overlays: 120 per existing course (30 each for Q/T/L/B), approved and matching active source revisions.
- The U3.10 target translation data is already in Production. No regeneration or migration is required to restore visibility.

## Root cause and corrective implementation

U3.10 updated Japanese translation loaders/renderers but left older browser cache identifiers in the deployed shell and Cloudflare Pages build rewrite rules. The Japanese selector could therefore be visible while the browser reused pre-U3.10 runtime JavaScript.

Draft PR #61 on `u4.0-japanese-expansion` refreshes cache identifiers for:
- `js/core/content-loader.js`
- `js/core/dictionary-translation-overlay.js`
- `js/core/feature-loader.js`
- Dashboard, Daily Learning, Lessons, Quiz, Flashcards and Games runtime assets
- Cloudflare Pages build cache-rewrite rules

It also updates legacy static validators/browser tests that pinned the previous cache version, and adds a regression test for all three Japanese target pairs and the build rewrite rules.

The fix is client-code/cache-only; it does not modify or regenerate translation data. It will not be considered live until the PR is owner-approved, merged, deployed by Cloudflare Pages and verified in a real browser.

## U4.0 source-model implementation started

The source course is being developed separately from U3.10 target translations.

Added on the application branch:
- `scripts/japanese/validate-japanese-source-content.mjs`: source-only validator for character/word identities, contextual readings, kana/romaji separation, furigana alignment, POS/conjugation, estimated JLPT bands, provenance, unique headwords and reciprocal character/compound relationships. It rejects embedded translation payloads.
- `content/languages/ja/dictionary/source-content.json`: non-runtime pilot with four kanji-character records and five lexical headwords. It demonstrates standalone character entries, context-specific readings, explicit furigana, compound vocabulary and Related Words relationships. It does not count as the 1,000+ release corpus.
- Japanese manifest/README updates recording the pilot, character-centred grid, romaji directly below Japanese text, expanded-panel supplementary writing forms and responsive layout direction.

The source-only contract resolves the conflict in the old U3.10 preparation validator: Japanese source records must not require hand-authored en/zh/ms translation fields. Translation outputs remain separate reviewer-owned records from the U3.11 Translation Bus.

## Branch and PR

- Main baseline: `5331bef87cf3c819b26d1c892da2e04b77e3f029`.
- Application branch: `u4.0-japanese-expansion`.
- Draft PR #61: [U4.0 Japanese Expansion: restore U3.10 visibility and start source model](https://github.com/WhiteWingCat/swiftdictionary/pull/61).
- Full implementation plan: `docs/development-plans/U4.0-Japanese-Expansion-Plan.md`.

## Safety and validation boundary

- Production/Staging database state was read only.
- No Production or Staging migrations/data writes, language activation, source publication, paid provider calls, merge or deployment occurred.
- Japanese remains inactive as a learning course.
- U4.0 source pilot is not runtime content.
- Exact-head CI is being used to validate the cache fix and source-only validator. Any failures are being triaged and corrected; no pass is claimed until the corresponding run reports success.
