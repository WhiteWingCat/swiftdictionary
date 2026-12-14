# U3.10 implementation kickoff — baseline and dependency audit

**Date:** 2026-12-14  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Status:** Phase 1 implementation audit in progress; no application runtime or database changes have been made.

## Authority and owner decisions

Read the canonical `docs/MASTER-DEVELOPMENT-RECORD-v2.md`, the finalized U3.10 plan and the planning kickoff archive. The legacy `MASTER-DEVELOPMENT-RECORD.md` is explicitly superseded and was treated only as a historical archive.

The finalized scope governs: everyday Japanese organized by JLPT N5–N1; Japanese integration with English, Simplified Chinese and Malaysian Standard Malay in both relevant learning/translation directions; AI-led accuracy work during development; human expert feedback only after the update is live; Japanese remains hidden until U4.0. Human review is not a release gate.

## Branch and recovery point

- Current `main` at kickoff: `626328436fb761da271a4dce11d0f78a7bd4840d`.
- Created exactly one cumulative application branch: `u3.10-japanese-preparation-performance`, based on that `main` head.
- Latest branch head at this checkpoint: `f1dc844f78c904e40eed0416d9f6e46eca22ca9d`.
- No phase branches were created. Existing historical/fix branches were not deleted because their merge/recovery state was not fully verified.
- No production source, database, Staging project or live configuration was modified.

## Repository dependency audit

Inspected the current production source contracts and related tests:

- `js/core/language-registry.js`: registry accepts 2–3-letter language codes but currently registers only `en`, `zh`, `ms`. Its default capabilities enable Dictionary unless explicitly overridden. Japanese must be registered as inactive with all runtime feature capabilities disabled until U4.0.
- `js/languages/adapters.js`: only English, Chinese and Malay adapters are registered. The shared search normalizer currently uses NFKC. That must not be reused as the canonical Japanese display/storage normalizer: Japanese source text must be preserved, NFC is appropriate for canonical equivalence, and any compatibility/width folding must be explicitly search-only. Chinese's single-Han grid behaviour must remain language-specific.
- `js/core/content-loader.js`: language assets and package assembly contain many explicit `en`/`zh`/`ms` branches. Translation assets are currently specially loaded for Malay; Lessons have an English→Chinese map and a separate Malay support path. Dictionary, Lessons, Daily Learning and Flashcards have different language-specific loading assumptions. A generic registry entry alone will not make Japanese work.
- `js/core/content-packages.js`: translation records are currently assembled by iterating the fixed `en`/`zh`/`ms` target list and defaulting legacy translations to English or Chinese. This must become explicit directed-pair data, not a blind fourth-language loop.
- `js/core/feature-loader.js`: feature loading is keyed by feature, learning language and translation language, which is a useful reusable foundation; its feature definitions and dependent content contracts still need auditing.
- `index.html`: both learning-course and translation selectors currently expose only English, Simplified Chinese and Malay.
- `content/languages`: only `en`, `zh` and `ms` manifests currently exist.
- Existing focused tests include `multilingual-architecture.test.cjs`, `language-adapters.test.cjs`, `translation-registry.test.cjs`, `content-loader.test.cjs`, `content-packages.test.cjs`, `dictionary-search-index.test.cjs`, `feature-loader-order.test.cjs`, `cache-policy.test.cjs` and `pwa-contract.test.mjs`. These are the likely focused regression entry points; historical unrelated suites are not being treated as automatic gates.

### Architectural findings to carry into implementation

1. Language registration and language runtime support are separate concerns. The registry's generic code format can represent `ja`, but selector exposure, content manifests, adapters, assets and backend contracts remain fixed to the three current languages.
2. Translation direction must be explicit. Japanese↔English, Japanese↔Chinese and Japanese↔Malay require six directed relationships for full two-way coverage; same-language immersion can remain an optional separate mode. No implicit machine-pivot should conceal a missing direct pair.
3. Japanese search cannot reuse Chinese single-character assumptions or assume whitespace tokenization. It needs mixed-script headword handling, kana/kanji readings, okurigana/furigana alignment, safe IME composition and NFC-aware matching. NFKC compatibility folding must not overwrite original text.
4. Content QA/provenance must distinguish deterministic structural validity and AI screening from human certification. No pre-release human-review status or queue is to be introduced.

## Read-only backend inventory

Both Supabase projects reported `ACTIVE_HEALTHY`; all inspection was read-only.

### Production — `pzymiesazmpyvnfvsbsc`, `ap-northeast-1`

- `public.languages` currently contains exactly three active codes: `en`, `zh`, `ms`.
- `saved_words.course`, `lesson_progress.learning_language` and `lesson_practice_results.learning_language` have explicit three-language checks.
- The private learning content catalogue constrains `language_code` to `en`, `zh`, `ms`; Daily Discovery approval logic also hard-codes the supported set and different expected pool sizes (English 186; Chinese/Malay 93).
- Multiple Quiz availability/start functions branch explicitly for Chinese and Malay, and shared lesson-progress RPC/trigger logic rejects any course outside the current three-code set. These are migration-impact targets, not permission to change them now.
- Existing user-owned tables inspected retain RLS and owner-scoped policies. Preserve these contracts.

### Staging — `ivatvkfrtifgfheeaelj`, `ap-southeast-1`

- Staging is healthy but its `public.languages` schema is older/different: the table exposes only `code` and `is_active`; Production also has `name` and `native_name`.
- Staging's `saved_words.course`, lesson progress and private content catalogue also contain three-language restrictions.
- Staging and Production migration histories use different generated versions for some equivalent migrations. The schema difference must be reconciled in the migration-impact plan before any future Staging validation or migration.
- No migration, SQL write, data mutation, branch, paid database feature or settings change was performed.

## Performance baseline instrumentation

The existing U3.2 Lighthouse workflows are pinned to an obsolete performance branch/preview and do not provide a current Windows Edge/Chrome baseline. A new Windows-only, anonymous Production measurement harness was added:

- `tests/performance/u3-10-windows-browser-baseline.mjs`
- `.github/workflows/u3-10-windows-browser-baseline.yml`

It is designed to collect one cold navigation, three warm reloads and a first Dictionary search interaction in Chrome and Microsoft Edge on a Windows GitHub runner. It records navigation timing, request/resource counts, transfer and decoded bytes, JavaScript/CSS bytes, CLS, long tasks, DOM element count and Chromium heap where available. It uses no account credentials or saved browser state.

The first Actions run, [#49243921358](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49243921358), was **cancelled during checkout** when the workflow was superseded by an immediate follow-up commit. The follow-up commits corrected the browser identity, asset-matching expressions and workflow YAML comment formatting. The latest branch head is `30ed2f5f4475e21842a182bf4aa20c2ec58744ab`. No new run was returned by the available run lookup. Therefore **no performance measurements have been collected yet**. Do not infer baseline values or performance gains from this harness existing.

The workflow currently measures normal browser mode only. A real installed-PWA baseline must be measured separately; an app-window launch or browser emulation must not be mislabeled as an installed PWA.

## Checkpoint evidence and status

| Area | Status | Evidence / limitation |
|---|---|---|
| Canonical MDR and applicable archives | Passed | v2 MDR, finalized plan, kickoff archive and recent Daily Learning follow-up read |
| Main source inspection | Passed | Registry, adapters, selectors, content loader/packages, feature loader, shell and focused tests fetched from exact main |
| Production/Staging schema inventory | Passed (read-only) | Both projects healthy; language tables, constraints, functions and RLS inspected |
| Japanese runtime implementation | Not started | No runtime code or Japanese content added |
| Windows performance baseline | Blocked / Not Run | Instrumentation added; first run cancelled before checkout; no samples |
| Installed-PWA performance baseline | Not Run | Requires a separately valid installed-app measurement |
| Tests | Not Run | No application implementation changed; workflow run did not reach test/measurement steps |
| Staging/Production writes or migrations | Not performed | Explicit approval gate preserved |
| Preview, PR, merge or deployment | Not performed | No preview requested or created |

## Next work

1. Complete Phase 1 with a successful Windows Edge/Chrome cold/warm baseline and separately capture the installed-PWA mode without conflating it with browser mode.
2. Finish the complete language-dependency map, especially the selector refresh path, dictionary search/tokenization, lesson and activity package loaders, Quiz/Games language-pair contracts, saved-word persistence and database RPC/trigger constraints.
3. Use those findings to prioritize measured Phase 2 performance bottlenecks before broad multilingual refactoring.
4. Keep Japanese inactive and hidden throughout U3.10. No Staging/Production write, migration, preview, merge or deployment is authorized by this checkpoint.
