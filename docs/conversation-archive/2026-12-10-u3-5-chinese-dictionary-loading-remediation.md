# U3.5 Phase 8 — Chinese Dictionary and loading-transition remediation

**Date:** 2026-12-10  
**Application branch:** `release/u3.5-phase8-preview`  
**Candidate commit:** `8d9e91d1a103c8e8370f4491caa6b548b6695249`  
**PR:** [#42 — consolidated Staging preview candidate](https://github.com/WhiteWingCat/swiftdictionary/pull/42)  
**Staging preview:** https://release-u3-5-phase8-preview.swiftdictionary.pages.dev  
**Status:** Runtime remediation deployed and focused gates passed. Related-word data completeness remains open; this is not Phase 8 final acceptance.

## Owner feedback addressed

The owner reported Chinese Dictionary Related Words missing pinyin/translations and a brief old-UI flash during page navigation.

### Implemented runtime changes

- `js/languages/chinese-dictionary-detail.js`: replaced the legacy Related Words fallback with a structured resolver. It indexes approved `relatedWords` and `commonContexts` from the U3.5 detail lexicon, and exact matching Dictionary entries where all three locale definitions exist. Legacy pinyin is parsed even when attached directly to the Chinese term rather than separated by whitespace. No translations are invented; unresolved terms remain explicitly incomplete.
- `index.html` and `ui-polish.css`: made the route-loading surface opaque (`#101722`) and removed its backdrop blur so the previous page cannot show through. The external `ui-polish.css` override was the effective cascade winner; both the inline rule and external stylesheet were corrected, and the cache key was advanced to `3.4.0-p10`.
- Added a focused browser regression for legacy `到 → 迟到`, including pinyin and English/Malay/Chinese translation switching.
- Added a delayed-route regression that verifies the opaque loading surface, no backdrop blur, and main-content inertness until the Quiz feature script resolves.
- Added a synthetic cold-load performance capture to the candidate regression gate.
- Fixed a flaky legacy Chinese filter-test helper: it now waits for each pagination transition to update the grid before searching the next page.

## Chinese Related Words data audit

The catalogue contains 1,710 unique characters. Only 322 currently have U3.5 structured detail records (644 Common Context rows and 966 Related Word rows). Across the full catalogue, the legacy `related` fields contain 3,506 Related Words rows and 3,165 unique related terms.

- The approved structured detail lexicon currently resolves 781 legacy rows with verified pinyin and en/zh/ms translations.
- 2,725 legacy rows still have no exact approved translation record.
- 2,848 rows contain a legacy pinyin string that the new parser can recover; 578 rows have neither a pinyin string nor an exact structured pinyin match.
- A read-only comparison against the pinned CC-CEDICT snapshot found entries for 2,933 of the 3,165 unique related terms. That source was not bulk-imported here: English glosses alone do not supply the required Chinese and Malaysian Malay definitions, and machine-generated additions need explicit provenance and quality review. The CC-CEDICT source remains CC BY-SA 4.0.
- Therefore the renderer defect is fixed for records with recoverable approved metadata, but the entire Related Words content catalogue is **not complete**. Do not mark Phase 8 final acceptance or the Chinese Dictionary content gate complete until the remaining translations/pinyin are enriched and validated.

## Legacy UI and performance findings

- The shared `index.html` still contains static shells for Dictionary, Lessons, Daily Learning, Quiz, Games/Flashcards and Dashboard, plus a substantial shared inline runtime. Feature-specific scripts/data are partly lazy-loaded.
- The Games host still uses legacy DOM identifiers such as `flashcardsPage`; this is an active integration contract, not proof of a duplicate obsolete page. No shared shells or legacy IDs were deleted because a dependency-based retirement audit is still required.
- Current `index.html`: 406,144 characters / 429,493 UTF-8 bytes (419.4 KiB). Inline application scripts: 269,216 bytes (262.9 KiB); inline styles: 102,427 bytes (100.0 KiB); 17 external script tags.
- Candidate synthetic cold-load browser run (412×823, local CI server): LCP 188 ms; CLS 0.0002; one long task with 53 ms maximum; 1,231 DOM elements; 25 resources; 1,472,292 encoded resource bytes / 1,479,492 transfer bytes. Navigation HTML transfer was 429,793 bytes (429,493 decoded). Chromium reported approximately 10 MB JS heap.
- Dictionary search render latency under 4× CPU at 412×823: English p50/p75 0.6/1.4 ms; Chinese 0.7/1.2 ms; Malay 0.6/0.8 ms.
- These are synthetic local CI measurements, not field data or Cloudflare-network transfer measurements. Search interaction is healthy; the shared HTML/inline runtime and initial resource payload remain the principal performance risks.

## Regression and deployment evidence

- Candidate Phase 7 regression [workflow #48466354313](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48466354313): **23/23 Chromium tests passed**, including delayed-route concealment and cold-load metrics.
- U3.5 Phase 2 Chinese Dictionary [workflow #48466354349](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48466354349): **30/30 tests passed**, including the new legacy Related Words regression.
- U2.7 Chinese filter checks [workflow #48466354334](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48466354334): passed after the pagination helper was made deterministic.
- Quiz database foundation [workflow #48466354319](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48466354319): passed using a disposable local Supabase workspace; no Production database was touched.
- EducationTile content validation [workflow #48466354432](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48466354432): passed.
- U3.5 Phase 5 content validation passed; Games/EducationTile Chromium regression passed 13/13. The exact-head U3.5 Phase 5 workflow [#48466354393](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48466354393) completed successfully: Games/EducationTile **13/13 Chromium** and Flashcards/Recall **47/47 Chromium**. Its content validator also passed.
- Cloudflare Pages deployment check passed for the current candidate commit. The branch alias above points to the latest Pages preview. Cloudflare Pages remains the intended host; legacy Workers Builds are not used.

## Scope and safety

- All application changes are on the owner-authorized Phase 8 preview branch. `main` is unchanged and PR #42 remains draft/unmerged.
- No Production Supabase writes/migrations, no Production deployment, and no Staging data/schema changes were made in this remediation.
- Phase 8 remains open pending the remaining Related Words data enrichment, completion of the in-progress Flashcards gate, and owner review of the Staging preview.
