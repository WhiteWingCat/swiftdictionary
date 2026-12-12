# U3.6 Staging preview readiness and deployment (2026-12-12)

## Scope and application branch

- Application branch: `u3.6-phase6-games-expansion`.
- Latest preview deployment commit: `1f1edb93e47923988c64f877b0d9c54bc584f7e8` (branch head later advanced with CI-only workflow edits).
- The branch includes U3.6 English Dictionary, permanent Lessons, Daily Learning, Quiz authoring, Flashcards and EducationTile work integrated for the preview.
- Cloudflare Pages check run `150480085274` reported **Deployed successfully** for commit `1f1edb9`.
- Branch preview: https://u3-6-phase6-games-expansion.swiftdictionary.pages.dev/
- The existing `build.sh` pins all non-main Cloudflare Pages builds to the SwiftDictionary Indie Staging Supabase project `ivatvkfrtifgfheeaelj`. No Production Pages build or Production database operation was performed.

## Staging catalogue migrations

Applied to SwiftDictionary Indie Staging only:

1. `20261212034002_u36_stage_english_catalog` — adds/activates the English stable-ID catalogue for 72 permanent Lessons, 56 Daily Topics, 50 Daily Applications and 186 Daily Discovery words. The transaction is idempotent and does not change user progress, activity sessions, answers or Quiz banks.
2. `20261212034318_u36_multilingual_discovery_rotation` — corrects the shared authenticated Discovery approval RPC to enforce 186 items for English while retaining 93 items for Chinese and Malay.

Verified active catalogue counts:
- English: 72 permanent Lessons; 56 Daily Topics; 50 Daily Applications; 186 Daily Discovery.
- Chinese Daily Discovery: 93.
- Malay Daily Discovery: 93.

Verified RPC security: `anon` cannot execute `private.is_approved_learning_content`; `authenticated` retains execute permission. The English catalogue SQL assertions passed against Staging. Both migration SQL scripts passed transactional dry-run/rollback checks before application.

Rollback scripts:
- `ops/staging/u36-stage-english-catalog-rollback.sql`
- `ops/staging/u36-multilingual-discovery-rollback.sql`

Rollback order is second migration first, then the catalogue migration. These scripts are staging-only and must not be run against Production.

## Existing Games and Quiz content boundary

- Existing approved EducationTile banks were preserved. Staging contains 240 preview rows per English pair (en→en, en→ms and en→zh); no existing approved bank was overwritten by U3.6 English variant drafts.
- Flashcards continue to build from the English dictionary catalogue and existing curated phrase support. The new 36 phrase additions remain draft-only and are not runtime-loaded.
- The new 24-per-pair UK/US EducationTile variant packs remain draft-only and are not imported.
- U3.6 Quiz additions remain authoring drafts and are not imported or approved by this staging catalogue work. The existing approved Quiz banks remain unchanged.
- Machine-assisted translations/content still require independent editorial and native-language review before release approval.

## Validation and outstanding acceptance

- U3.6 Games content validation had already passed on the preceding exact feature integration head. It includes Flashcards phrase validation, Quiz draft validation, EducationTile bank/variant audit and focused Node tests.
- Added `tests/u3-6-daily-discovery-pool.test.mjs` to assert 186 unique English Discovery IDs and alignment between the client pool and SQL RPC.
- Bumped Daily Learning runtime and content-asset cache keys (`daily-learning.js` p18, English tranche 01 dl5, Malay Discovery translations dlms3) in both the feature loader and Cloudflare build rewrite so the preview cannot reuse pre-U3.6 cached assets.
- Added `supabase/tests/u36_english_catalog.sql` and wired both U3.6 Staging migrations into the disposable local Supabase CI workflow. Assertions cover English 72/56/50/186, preservation of Chinese/Malay 93-item pools and RPC grants.
- First local Supabase CI attempt exposed an incomplete disposable baseline: the U2.7 legacy regression correctly rejected Chinese Daily Learning content when the Chinese 93-word Discovery seed was applied too early. The workflow now applies that seed only after the U2.7 regression, then checks all three language pools. A fresh exact-head CI run is pending.
- The exact-head Games content workflow passed focused Node tests and is running the Flashcards Chromium regression. Do not mark that browser check passed until the run concludes.
- Full visual/device acceptance against the deployed Pages preview remains owner testing. A successful Pages deployment is not equivalent to manual acceptance.

## Release boundary

- No main merge, no Production migration, no Production database write, and no Production deployment.
- The preview is a branch deployment connected to Staging. Keep it separate from any production release.
