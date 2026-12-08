# 2026-12-08 — U3.5 Phase 2 implementation progress

## Owner authorization

The owner explicitly initiated Phase 2 after Phase 1 completion. Phase 2 scope is Chinese Dictionary expansion and implementation of Common Contexts, Related Words and Pinyin Family.

## Branch and baseline

- Repository: WhiteWingCat/swiftdictionary
- Base: main at 2e4d9c399d11ff6104ab365fd9fc813f7b8b370b
- Feature branch: u3.5-phase2-dictionary
- Latest verified head: c4a81a02c4494f919f6aadf360f7a8b4642d4d96
- Compare: 62 commits ahead of main, 0 behind; 10 changed files.
- No PR opened; no merge to main.

## Implemented

- Added js/languages/chinese-dictionary-detail.js as a separate on-demand detail renderer and canonical pinyin-family index.
- Added data/chinese-dictionary-u3-5.js and data/chinese-dictionary-u3-5.css.
- Extended js/core/content-loader.js to load the new detail content/module only with the Chinese Dictionary package.
- Extended the Dictionary detail modal with Common Contexts and Pinyin Family sections; Related Words uses structured translated records where available and retains the legacy fallback for other entries.
- Added localized English, Chinese and Malay headings and translation refresh.
- Added selectable Pinyin Family members; selection opens the corresponding catalogue character.
- Pinyin normalization covers tone marks, numeric tones, neutral tone, ü/u: forms, and separate polyphonic readings.
- Preserved the initial HTML shell, free dictionary search, existing stroke-order behavior and other course-specific Dictionary behavior.
- Added focused content and browser regression workflow .github/workflows/u3-5-phase2-dictionary.yml.

## Content and quality checks

- Phase 0 baseline: 725 unique characters.
- Current U3.5 additions: 72 unique characters.
- Current catalogue: 797 unique characters.
- Added 144 Common Contexts and 216 Related Words, each with en/zh/ms translations.
- All new character records carry source IDs for the pinned CC-CEDICT and Unihan datasets; HSK 3.0 is used only as candidate metadata.
- All new character records and structured enrichment records carry owner-approved live-review status and AI-assisted review-basis metadata. This is not represented as independent native-speaker review.
- Automated script scan found two Malay translation strings containing Hanzi (one character gloss and one related context translation); both were corrected. Static tests now reject Hanzi in Malay definition/context/related translation fields.
- Polyphonic family rendering was corrected to display the sense associated with the selected reading, not the character's combined overall definition.
- Corrected a test expectation that incorrectly grouped qìng under qin; the syllable key is qing.

## Verification

- Workflow #47981861415: PASSED on exact head c4a81a02c4494f919f6aadf360f7a8b4642d4d96.
- JavaScript syntax checks: PASSED.
- Structured content and pinyin family Node tests: PASSED.
- Focused Chromium browser tests: PASSED, including U3.4 Dictionary and U2.7 Chinese filter regression.
- Cloudflare Pages branch preview: DEPLOYED successfully at https://u3-5-phase2-dictionary.swiftdictionary.pages.dev.
- Deployed-preview manual visual inspection: NOT RUN. Browser workflow tests use the local test server; the Cloudflare branch preview is deployed but has not yet been manually inspected.
- Production deployment: NOT RUN / NOT AUTHORIZED.
- Supabase schema/data/migration changes: NONE.

## Outstanding Phase 2 work and risks

1. Target is at least 109 net new unique characters (834 total). Current 72 additions leave 37 characters to the target. Do not add low-quality filler to satisfy a count.
2. Structured Common Contexts and Related Words currently cover 72 character records, not the entire 797-character catalogue. The remaining catalogue retains legacy related-word presentation where no structured enrichment exists.
3. Resolve or explicitly exclude the 10 multi-reading catalogue records previously identified without explicit sense arrays before claiming full pinyin-family coverage.
4. Audit provenance for the original 206 base entries; this tranche does not retroactively certify them.
5. Complete licensing review for CC-CEDICT share-alike attribution, Unicode notices and any other source metadata before release.
6. Review actual deployed branch preview on desktop and mobile; ensure existing stroke-order, free search and language-switch behavior remain correct.
7. Do not apply Supabase migrations, write Production/Staging data, merge to main or deploy Production without the relevant authorization and release gates.

## Exact recovery point

Continue from u3.5-phase2-dictionary at c4a81a02c4494f919f6aadf360f7a8b4642d4d96. Phase 2 remains IN PROGRESS, not complete.
