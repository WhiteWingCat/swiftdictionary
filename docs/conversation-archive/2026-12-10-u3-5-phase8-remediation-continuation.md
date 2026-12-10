# U3.5 Phase 8 remediation continuation — 2026-12-10

## Owner feedback and scope

The owner asked to complete the remaining Phase 8 remediation before preparing any merge to `main`. Scope remains limited to the Chinese Dictionary Related Words completeness gap and the brief initial-load UI flash. The user also asked how dictionary data is loaded and whether HTML size can be compared with other dictionary sites.

## Dictionary loading architecture clarified

- The selected course's full dictionary dataset is loaded into browser memory; pagination limits rendered cards, not the in-memory data set.
- Current page sizes: English 100 entries, Chinese 144 entries, Malay 100 entries. Search indexes the full selected-course data.
- Other courses are not preloaded; they are fetched when selected. Assets are cached within the browser session after first load.
- Chinese detail data and the Related Words lexicon are fetched on demand when a character detail panel opens.
- Recommendation: keep this model at current scale; plan chunked/incremental data loading and indexed search as the catalogue expands.

## Related Words remediation — still in progress

Feature branch: `fix/u3.5-related-word-completeness`.

- Runtime resolver builds a complete-word index from approved structured details, exact Dictionary entries and the separate generated lexicon. A row is shown only when pinyin and en/zh/ms translations are all present; missing values are not fabricated.
- Generator uses the pinned CC-CEDICT snapshot (`cc-cedict-2026-11-20`, CC BY-SA 4.0) for exact headword/pinyin matching and Argos offline en→zh/en→ms translations. Provenance states machine-assisted translation and does not claim independent human/native-speaker review.
- Generator was revised to translate individual glosses, retain valid gloss pairs when another gloss fails, cache translations globally by normalized source gloss, and remove obvious adjacent duplicate Chinese/Malay tokens before validation.
- Tests now check pinyin and all three translations, script validity, repeated adjacent translation phrases, and full-catalogue coverage (at least 3,000/3,506 legacy rows and 85%).
- Prior exact-head generation run #19 failed its 2,000-record floor with 1,751 records / 2,480 candidate terms. That run preceded the per-gloss retention/cache and duplicate-normalization corrections.
- Latest generator workflow run #24 [#48475907631](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48475907631) was still generating at the time of this archive update. It checked out commit `6cfe021ff7d5cbc2838bd6e3b1994f7defea3343`. The branch subsequently advanced with cache invalidation commits, so the workflow's final push may need a fresh run/reconciliation. No new generated output or full coverage result is claimed yet.
- The feature branch also bumps the detail renderer cache to `p7`, the content-loader script cache to `p2`, and the build revision to `u3.5-dictionary-p2` so browsers fetch the updated resolver.

## Initial loading flash — implemented and verified

- Root cause: the page-loading cover's normal 120 ms debounce can expose the first unhydrated route briefly if account initialization completes before the selected-course package.
- Added an immediate cover for the first route only; subsequent user navigation retains the 120 ms debounce.
- Added a delayed-English-dictionary browser regression and a focused CI workflow.
- Draft PR #43 was marked ready and squash-merged into `release/u3.5-phase8-preview` as `12cb9d992aa74afaff55e618828bc88c1d8e9068`. It does not touch `main`, Production, or Supabase.
- Full focused Chinese Dictionary browser workflow #48477055239 passed **16/16 Chromium tests**; push workflow #48477047716 also passed. The browser test deliberately holds the first dictionary asset, confirms the cover appears while it is pending, then confirms the cover clears after the page becomes ready.

## HTML and performance context

- Current staging-candidate `index.html` source remains **429,493 UTF-8 bytes (419.4 KiB)**, with 269,216 inline JavaScript bytes and 102,427 inline CSS bytes. This is a source-file size, not total network transfer.
- Previously recorded synthetic local Chromium baseline: LCP 188 ms, CLS 0.0002, one 53 ms long task, 1,231 DOM elements, 25 resources and about 1.48 MB aggregate resource transfer. These are lab metrics, not real-user or Cloudflare-network measurements.
- Public dictionary-site HTML byte counts could not be retrieved consistently with the available page-reading environment, so no guessed competitor comparison is recorded.

## Current state and next steps

- Phase 8 remains **IN PROGRESS**. The Related Words generator, generated data, full-catalogue coverage and browser regression must pass before final staging acceptance.
- The startup-loading fix is already in the release candidate branch. The Related Words branch is separate and has not been merged.
- Reconcile the generator run against the latest branch head; inspect record counts, skipped reasons, translation quality patterns and provenance; run Node and Chromium regressions; then open a PR into `release/u3.5-phase8-preview`.
- Verify the Pages staging preview after the release-branch update. No `main` merge, Production migration/write/deployment or Production Supabase change is authorized by this work.


## Generator run #24 result and correction

- Run #24 generated **2,085** complete records from 2,480 candidate unique terms (395 skipped), output size 1,136,273 bytes. Structural lexicon validation passed. Full legacy coverage audit resolved **3,080/3,506 rows (87.8%)**, exceeding both the 3,000-row and 85% floors.
- The Node suite passed **28/29**. Its only failure was the Argos Malay token fusion `Bukuno kuno` for 旧书; the duplicate-token check correctly caught the suffix repetition. The generated output remained on the CI runner and was not committed because the quality gate failed.
- Corrected the generator to normalize this known fused form to `Buku kuno`, without weakening the repeated-token assertion. Latest branch head: `8383e69014db09e9574bb7d4cbd102f80f45005c`. Workflow #25 [#48477621503](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48477621503) is running against that latest head. If it passes, inspect the committed data and samples before opening the staging PR.


## Latest corrected-token and browser-regression checkpoint

- Replaced the too-broad repeated-token regular expression with exact adjacent-token comparisons in both the generator and Node tests. This avoids rejecting valid Malay phrase lists such as `Buku bekas; buku lama; buku kuno` while preserving detection of genuinely duplicated adjacent terms.
- Focused Chromium workflow [#48479005208](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48479005208) passed **17/17** on `f273e658e572aa63b9e951672a55ebde61241286`. It covers first-load overlay visibility, the Chinese Dictionary detail UI, mobile viewport behavior, lazy asset loading and pinyin/translation switching.
- Draft PR [#44](https://github.com/WhiteWingCat/swiftdictionary/pull/44) targets `release/u3.5-phase8-preview`. Cloudflare Pages deployed commit `f273e65` successfully to [https://a3d4b80f.swiftdictionary.pages.dev](https://a3d4b80f.swiftdictionary.pages.dev). That deployment contains the earlier 2,144-record lexicon and predates the corrected regenerated inventory; it is not the final staging preview.
- Related Words generation workflow #30 [#48478998554](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48478998554) is running the Argos generation step. The next gates are output count, full 3,506-row coverage, exact-token quality, provenance/sample inspection, 29/29 Node tests, final-head Chromium tests and refreshed Pages preview.
- No `main` merge, Production Supabase change, migration or deployment occurred.


## 2026-12-10 — Post-merge translation-quality audit

- PR #44 was merged into `release/u3.5-phase8-preview` (staging only).
- Inspecting the 2,099-record lexicon revealed 210 entries with music-note artefacts and source-language fragments. These passed structural validation, demonstrating a gap in the earlier checks.
- Draft PR #45 adds cleanup/rejection of those known Argos artefacts, while keeping normal Malay `dengan` phrases valid. Tests assert no music-note or known malformed fragments remain.
- Browser regression workflow filters now include the related lexicon and detail script. A Pages preview for PR #45 commit `d5af006` deployed successfully to [https://41578848.swiftdictionary.pages.dev](https://41578848.swiftdictionary.pages.dev), but this is an interim build with the old generated lexicon.
- Workflow #41 [#48485747357](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48485747357) is regenerating data. It started before the later PR branch update, so its final push may be non-fast-forward; rerun from the latest head if necessary.
- Latest available Chromium run [#48480639074](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48480639074) passed 17/17 in 11.5s, but must be repeated after final data and cache-busting changes.
- Current staging `index.html`: 429,872 bytes; inline JS 269,595 bytes; inline CSS 102,427 bytes. These are uncompressed source sizes. Machine translations remain machine-assisted and not independently human-reviewed.
- Phase 8 is not closed. No main merge or Production change occurred.


## Clean staging branch reconstruction

A diff review found that draft PR #45 was based on a stale feature branch. Its `index.html` omitted the newer immediate-first-load loading-cover guard and its browser test file omitted the first-load regression test; merging would have reverted that fix. PR #45 is not to be merged. A clean branch `fix/u3.5-related-translation-artifacts` was created from `release/u3.5-phase8-preview` and currently contains only six follow-up files, preserving the release branch loading logic. It adds the cache revision updates (`u3.5-dictionary-p3`, Related Words `r2`), artifact rejection tests and browser coverage. Workflow #42 [#48487594459](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48487594459) is generating the corrected data on the original branch; copy its validated output into the clean branch and open a clean staging PR after the run succeeds.


## Final staging-preview checkpoint — 2026-12-10

- PR #45 was closed as superseded; its stale branch would have reverted the immediate-first-load loading-cover guard. Clean PR #46 is open against `release/u3.5-phase8-preview` and contains only seven intended files.
- Generated lexicon contains 2,116 records; 364 candidates were skipped; 3,119/3,506 legacy rows resolve (89.0%). Final file is 1,153,476 bytes. 34 contextual overrides disambiguate known polysemous terms. No music-note or known malformed translation artefacts remain.
- Workflow #48487594459 passed generation and 29/29 Node tests. Clean PR workflow #48489932932 passed 29/29 Node tests and 17/17 Chromium tests, including the immediate first-load cover and Related Words cache/artifact checks.
- Cloudflare Pages deployment succeeded for commit `c8a3534`: [https://29073b42.swiftdictionary.pages.dev](https://29073b42.swiftdictionary.pages.dev), branch alias [https://fix-u3-5-related-translation.swiftdictionary.pages.dev](https://fix-u3-5-related-translation.swiftdictionary.pages.dev). The unrelated old Workers build for disconnected `swiftdictionary-testing` failed; the Pages deployment succeeded.
- Staging HTML: 429,872 bytes; inline JS 269,595 bytes; inline CSS 102,427 bytes. Related lexicon (1,153,476 bytes) remains lazy-loaded on first Chinese detail view, not initial grid. Prior synthetic performance baseline was 188 ms LCP / 0.0002 CLS / 53 ms max long task; not remeasured as a field result.
- Technical gates are passed on the staging preview; PR #46 remains open for user review. No main merge or Production change. Machine-assisted translations are not independently human-reviewed.


Residual data limitation: 387/3,506 legacy rows remain unresolved (11.0%). The 364 skipped unique terms are primarily absent from the exact-match CC-CEDICT snapshot (208) or fail translation/quality validation (153); three fail exact/ambiguous pinyin checks. The UI resolver omits them rather than returning missing or guessed pinyin/translations. Full coverage requires a second compatible licensed Chinese source and/or human review.


## Final translation-quality audit follow-up

Manual inspection of PR #46's generated lexicon found several semantic problems missed by the initial automated tests: `一个` used a less relevant first gloss, `朋友` had singular/plural drift, `书本` carried an awkward editorial parenthetical, `堆积` had poor Malay phrasing, and `乌龟` included an unrelated English sense. Draft PR #48 builds on the PR #46 candidate and adds same-reading gloss aggregation, complete existing dictionary translation reuse for exact headwords, parenthetical cleanup, additional contextual en/zh/ms overrides, and symbol/formatting artefact checks. PR #47 was closed as redundant.

PR #48's fresh generator and regression workflows remain pending. The PR #46 baseline was 2,116 records, 3,119/3,506 resolved legacy rows (89.0%), 29/29 Node tests and 17/17 Chromium tests. The 387 unresolved rows remain intentionally hidden until another compatible licensed source or human review is available. Preliminary Pages preview at commit `766890f`: https://2d5c95f9.swiftdictionary.pages.dev; it predates the final regenerated lexicon. No main or Production changes.


### Consolidated Phase 8 candidate update

PR #48 has been closed as redundant. The semantic-quality corrections are now ported into PR #46's branch, which also adds a pinned FMLD CC BY-SA 4.0 fallback source. The workflow downloads the pinned FMLD text file, validates attribution and requires non-zero FMLD use. Fresh generation and regression workflows are pending. The previous 89.0% coverage is a baseline only, not the final consolidated result.


### Source/licence and workflow hardening

The CC-CEDICT snapshot is now fetched from a pinned raw commit with blob-SHA verification to avoid GitHub API rate limits. FMLD is downloaded from its pinned CC BY-SA 4.0 commit. The workflow rebases generated-data commits before pushing. The public About dialog now credits MDBG/CC-CEDICT contributors and Paul Andrew Denisowski, Jiong3/FMLD contributors, links the sources and CC BY-SA 4.0, and states the adapted lexicon is released under the same share-alike licence. Final generation and browser gates are pending.
