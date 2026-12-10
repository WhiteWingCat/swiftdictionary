# SwiftDictionary — Master Development Record

> Durable project handover and source-of-truth summary for future development conversations.
>
> **Repository:** https://github.com/WhiteWingCat/swiftdictionary


> [!IMPORTANT]
> **READ FIRST — HIGHEST-PRIORITY PROJECT RULES**
>
> Before starting any SwiftDictionary task, read **Section 2: Standing development rules** in full. These rules take priority over older notes, phase plans, conversation archives, implementation suggestions and default assumptions. Then read the current roadmap/plan and the latest relevant archive. If any older document conflicts with the standing rules or a newer owner decision, follow the standing rules and newest explicit owner decision, and reconcile the documentation.
>
> Required reading order:
> 1. **This MDR's Section 2 — Standing development rules** (highest priority; mandatory for every task).
> 2. The current update's plan and architecture/design documents.
> 3. The latest relevant conversation archive and archive index.
> 4. Older historical records only when needed to understand a decision or regression.
>
> Do not treat a historical status note as current without checking the latest branch, commit, CI and production state.

## 2026-12-10 — U3.5 release readiness and Production migration gate (LATEST)

- Owner reviewed the latest MDR/development rules/Phase 8 archives and indicated readiness to merge U3.5 to `main`. PR #46 (`fix/u3.5-related-translation-artifacts`) was squash-merged into the release branch only as `9008b80fc7137547c3c9a0cc9a6304bad0b00e16`; it was not merged to `main`.
- Release branch `release/u3.5-phase8-preview`, PR #42, current head `3034ea287d41a6420ce3f6aca6a056e9fb081c5e`, remains draft/open against `main`. `main` remains `4428bf4f1dbff204eca97caf8aa384942cfa7beb`.
- Latest Cloudflare Pages Staging preview deployed successfully: https://10d57425.swiftdictionary.pages.dev (branch alias https://release-u3-5-phase8-preview.swiftdictionary.pages.dev). README and What's New were updated to include the final Related Words/Pinyin/loading fixes and to distinguish Staging content from Production promotion.
- Phase 8 Related Words: 2,116 complete records, 3,119/3,506 legacy rows resolved (89.0%); 387 unresolved/ambiguous rows remain hidden. Full example-Pinyin audit covers 1,676/1,676. Exact-candidate artifact/Node and Chromium evidence: 30/30 Node and 18/18 Chromium.
- Exact-head checks on `3034ea2` all passed: Cloudflare Pages/build routing; Related Words artifact/provenance and Node 30/30; U3.5 Phase 2 Chinese Dictionary 33/33; U2.7 Chinese filters 6/6; Phase 7 candidate regression 23/23; Games/EducationTile 13/13; Flashcards/Recall 47/47; local authenticated Supabase Auth/RPC and Quiz foundation; English Dictionary/Collections 22/22; PostgreSQL ACL and U2.7 lesson-start allowance. The Malay support generator was correctly skipped because source inputs were unchanged. The only failed status was the retired/disconnected Workers Builds integration, which is not a release gate; Cloudflare Pages is the active deployment platform.
- Read-only Production/Staging migration comparison found three U3.5 migrations present in Staging but absent in Production: selected-translation Quiz RPC replacement; Chinese Lessons catalogue batch 01; Chinese Lessons catalogue batch 02. Production currently has 17 active Chinese permanent lesson catalogue entries (Staging has 72), 208 approved zh→en Quiz rows and 63 approved zh→ms legacy fill-blank rows. Staging has 497 new zh→en and 585 zh→ms Quiz rows active for review (88 older zh→en draft revisions remain draft); none is promoted to Production. Production EducationTile retains 2,160 approved questions; the 180 additions remain pending in Staging.
- The three migrations were reviewed and verified on Staging. They are additive lesson-catalogue inserts and private RPC function replacements with authenticated-only implementation grants. The two lesson batches add 55 IDs not present in Production; the function rollback can restore prior definitions from `20261123122000_swiftdictionary_update_2_8_0_chinese_quiz_runtime.sql`. No Production migration/write was made. They require separate explicit owner authorization before main merge.
- The 585 zh→en and 585 zh→ms Quiz banks are activated in Staging for review but have not been imported/promoted to Production. The 180 EducationTile additions remain Staging preview/pending; Production content is unchanged. These content-promotion decisions are separate from applying the three runtime/catalogue migrations.
- Privacy Notice remains unpublished; legal/privacy publication readiness is not certified. AI-assisted content is not independently human/native-speaker certified. The Argos full-model regeneration was not completed; the committed artifact was deterministically corrected and validated.
- Detailed archive: [U3.5 release readiness and Production migration gate](conversation-archive/2026-12-10-u3-5-release-readiness-and-production-migration-gate.md).
- The legacy U2.7 combined category/Pinyin test initially failed twice because its helper raced the asynchronous first Chinese Dictionary render. The test helper now waits for `aria-busy=false` and page 1; U2.7 and Phase 2 suites pass on the current head. No application runtime change was required.
- **Current release gate:** all active exact-head CI checks are green. Obtain explicit owner authorization for the three Production migrations and separately for the 497 zh→en / 585 zh→ms Quiz content promotion before applying them. Keep the 180 EducationTile additions pending. Then complete the approved main-merge/Pages release sequence. No main merge or Production deployment has occurred.

