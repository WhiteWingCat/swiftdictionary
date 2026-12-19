# U4.0 implementation checkpoint 02 — Japanese target visibility and source batch 02

**Date:** 2026-12-19  
**Application branch:** `u4.0-japanese-expansion`  
**PR:** #61 (draft, open, unmerged)  
**Latest application head recorded:** `5360bc28dc5fe49f5b51b042cac8ca1cef6fd2bc`  
**Main baseline:** `5331bef87cf3c819b26d1c892da2e04b77e3f029`

## Owner authorization and release boundary

The owner explicitly authorized U4.0 implementation and requested that Japanese translations become visible for the existing English, Simplified Chinese and Malaysian Standard Malay courses. This authorization covers implementation work. Main merge, Production deployment, remote database writes/migrations and worker activation remain separate release gates. No Production or Staging write, migration, activation or merge occurred at this checkpoint.

## Japanese target-language visibility diagnosis

The U3.10 Japanese target-language overlays are present and complete; Japanese is registered as a translation target independently of its inactive learning-course status. A read-only audit confirms:
- English Dictionary: 2,414/2,414 entries and 3,029/3,029 senses.
- Simplified Chinese Dictionary: 1,710/1,710 entries and 1,849/1,849 senses.
- Malaysian Standard Malay Dictionary: 3,848/3,848 entries and 3,870/3,870 senses.
- Permanent Lessons: 72/72 translated lessons per existing course.
- Daily Discovery: English 95, Chinese 93, Malay 93.
- Private Quiz overlays: English 117, Chinese 120, Malay 108; EducationTile overlays: 120 per course.

The selector could appear while browsers continued running stale cached JavaScript. The fix in PR #61 refreshes affected HTML script versions, Cloudflare Pages build rewrites and PWA shell/precache identifiers across the content loader, feature loader, Dictionary translation overlay, UI-localization assets, Dashboard, Daily Learning, Lessons, Quiz, Flashcards, Games, standalone pages and offline fallback. Service-worker shell cache is advanced to v11. No translation regeneration or database migration is required.

Japanese remains inactive as a learning course. Do not set `public.languages.ja.is_active=true` as a workaround for target-language visibility.

## Visibility regression evidence

The exact-head targeted Chromium regression passed for:
- Japanese translations in English, Chinese and Malay Dictionary detail panels.
- Japanese translations in permanent Lesson cards for English, Chinese and Malay.
- Japanese interface copy when Japanese is selected.

The browser test intentionally holds Translation Bus requests unresolved and still expects the existing U3.10 overlay content to render. This verifies that restoring visibility does not require worker activation or paid inference. The focused regression and U3.10 content/runtime tests also pass.

## Japanese source Dictionary batch 02

The source-only Japanese package now contains **76 unique lexical headwords and 76 kanji-character records**, up from 25 words and 24 character records at checkpoint 01. Batch 02 adds 51 lexical headwords covering weekdays/time, family, animals, transport, common actions and descriptive vocabulary.

The source model keeps character records separate from lexical words, stores contextual readings and aligned furigana, and maintains reciprocal character/compound Related Words edges. Japanese source data has no en/zh/ms translation fields. Source translations remain separate reviewer-owned Translation Bus outputs.

Two examples were polished for more natural usage. Their source revisions were incremented to 2. The Japanese Dictionary exporter test now checks each exported source revision against the actual source record rather than assuming all records have revision 1. Manifest, README and source-validator test counts are updated to 76/76. Current source content version is `u4.0-ja-source-0.4.1`.

The package remains `in-progress` and `pilot-not-for-runtime`; it is not registered as a live Japanese Dictionary and does not count as the 1,000+ release catalogue. The Japanese learning course remains inactive.

## Validation at recorded head

Passed on `5360bc28dc5fe49f5b51b042cac8ca1cef6fd2bc`:
- U4.0 Japanese source validator and focused language regression.
- Japanese source Dictionary exporter and source-revision checks.
- U3.10 Japanese translation coverage/runtime regression.
- Targeted cross-feature Chromium browser regression.
- Cloudflare Pages build check and build-routing guard.
- PWA contract, Chinese Dictionary, Malay content, English Dictionary and English detail checks.
- Quiz DB foundation, premium foundation, PostgreSQL allowance and ACL regressions.
- General validate workflow, including U3.11 exporter/worker static and local tests.

At archive time, disposable local Supabase Auth/RPC integration and the English Games/Flashcards browser regression were still running. GitHub's obsolete `Workers Builds: swiftdictionary-testing` check fails because that disconnected integration is not the deployment target; Cloudflare Pages checks pass. Record their final outcomes after completion.

The first batch-02 regression exposed a duplicate character ID collision between `語` and `午`; it was corrected by assigning `午` the stable ID `ja.kanji.gozen` and rebuilding word-to-character links from exact glyphs. A subsequent exporter test correctly exposed that two edited records had revision 2; the test was updated to verify actual per-record revisions. The latest focused and exporter validation now passes.

## Remaining U4.0 work

- Continue expanding Japanese source Dictionary toward 1,000+ unique lexical headwords.
- Implement the character-centred Japanese Dictionary runtime/grid and expanded panels, retaining the compact responsive grid rules.
- Implement Japanese romaji/hiragana/katakana/furigana and Chinese Pinyin Preferences with safe account persistence and reviewed schema impact.
- Add Japanese Lessons, Daily Learning, Quiz, Flashcards and EducationTile source content/runtime integration.
- Test a representative Japanese source sample through the no-cost Translation Bus reviewer before any scaled processing. Measure acceptance/rejection and throughput; do not claim 90% without a representative measurement. Do not manually rewrite rejected translations without explicit owner permission.
- Add main README and What’s New changes only when a release is approved, describing actual differences from the prior live update.

## Current safety status

No remote database migration or write, Production/Staging data change, Japanese course activation, translation worker/source enqueue activation, provider credential use, paid API/model call, main merge or Production deployment occurred. PR #61 remains draft. The Cloudflare Pages branch build is a preview deployment only; no manual Production deployment was requested or performed.
