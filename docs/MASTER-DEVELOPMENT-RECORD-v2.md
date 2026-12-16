



### Hosting and branches

- Production hosting: **Cloudflare Pages**, project `swiftdictionary`, production URL `swiftdictionary.pages.dev`.
- `main` is the production application/source branch. Cloudflare Pages is the intended and only hosting platform; GitHub Pages and Workers Builds are not deployment targets. The disconnected `swiftdictionary-testing` Pages project is not used.
- Non-main branch previews, when explicitly requested/authorized, must use isolated Staging configuration. Do not create a preview unless the owner asks.
- Keep branch inventory minimal: `main`, the MDR branch, and only the active/recent feature branches required by the current workflow. The historical `2.4.0 quiz feedback` branch is a recorded retention exception.

### Supabase

- Production: project `pzymiesazmpyvnfvsbsc`, region `ap-northeast-1`.
- Staging: `SwiftDictionary Indie Staging`, project `ivatvkfrtifgfheeaelj`, region `ap-southeast-1`.
- Never infer migration state from filenames or a previous checkpoint. Inspect the target project's migration history and live schema before applying changes.
- Do not change Production or Staging data/settings without the appropriate explicit owner approval. Do not create paid backups or paid development branches.
- Preserve RLS and owner-scoped access for user-owned data. Public browser configuration may contain only the Supabase publishable/anon key; never expose service-role credentials.

### Authentication and user data

- Current sign-in is Google through Supabase. The owner's preferred future direction is email/password as the primary registration/sign-in method with Google as an alternative; this is a planning preference, not an implemented or independently approved migration.
- Account switching and sign-out must remain reliable on shared devices. Saved words and all account-owned records must remain isolated by authenticated user.
- Keep learning preferences synchronized appropriately between local state and the signed-in account. Avoid storing raw answers or unnecessary word-level activity.

### Product and UI safeguards

- The application includes Dictionary, Lessons, Quiz and Games experiences (including Flashcards and EducationTile), plus account/Profile/preferences surfaces. Inspect current `main` before assuming page names, navigation layout, route identifiers or runtime contracts.
- Preserve the established course/translation selector behaviour and refresh every dependent feature when selections change.
- Preserve existing allowances, resets, session/history behaviour, progress, gameplay contracts and accessibility unless a separately approved scope changes them.
- Dictionary lookup remains free and unlimited.

## 4. Current release position and operational follow-ups

### U3.10 — Supabase migration history reconciliation (2026-12-16)

- The owner authorized ledger-only migration-history repair in both Production and Staging. No migration SQL replay, schema change, application-data modification, or deployment was authorized or performed.
- Corrected the duplicate U3.5 migration filename prefix. The Chinese Quiz migration source now uses `20261209154000`, matching its recorded version in both environments; Chinese Lessons batch 01 remains `20261209150000`. Corrected the personal lesson allowlist source filename from the invalid 12-digit prefix `202611090001` to `20261109101305`; Production already used this version and Staging's ledger entry was aligned to it.
- Production U3.6 entries were aligned from generated versions `20261212100708` and `20261212100712` to repository versions `20261212034002` and `20261212034318`. Staging already had the canonical U3.6 versions.
- Beyond U3.6, guarded transactions aligned 49 one-to-one Production records and 56 one-to-one Staging records by exact migration name, with exact old-row counts and unoccupied canonical versions. A subsequent statement-hash audit found five Staging U3.0 records whose recorded SQL differed from the current repository file; those five version changes were rolled back to their original generated versions so the ledger would not falsely claim that the current source had been applied. Final net one-to-one alignments: 49 Production and 51 Staging, plus the separate Staging personal-allowlist timestamp correction.
- Production has nine repeated U3.0 migration-name groups. Each group's two ledger rows have identical statement hashes, and that hash matches the current repository SQL exactly. Duplicate execution rows were preserved. A separate Production U3.3.2 acknowledgement-regex migration has the canonical version but its stored SQL differs byte-for-byte from the current repository file (569 vs 578 characters); the constraint logic appears equivalent, but this is a source-provenance difference and was not rewritten.
- Staging still has two repeated-name groups. Its U3.3 staging-games completion-exemption rows have different statement hashes and no corresponding production migration file; the two U3.3.2 regex-fix rows have matching hashes to each other but differ from the current repository file. These histories were retained pending provenance review.
- Archived the exact SQL snapshots for the five Staging U3.0 source variants, both Staging U3.3 staging-games variants, both Staging U3.3.2 regex-fix rows, and the Production U3.3.2 regex-fix row under `docs/engineering/migration-history-snapshots/` on the MDR branch. Files use the `.sql.snapshot` suffix and are explicitly non-executable provenance records. The five Staging U3.0 variants are not all formatting-only: the Quiz content source is explicitly staging-only/draft, the Daily Discovery migration has a different index/update strategy, and the two flashcard review migrations contain earlier SQL logic. Exact hashes and version mapping are recorded in the snapshot README.
- Final read-back: Production 147 ledger rows, Staging 157; all three U3.5 rows and both U3.6 rows have canonical versions and exact names. No migration SQL was replayed.
- **Expanded full source-hash audit (2026-12-16):** compared the MD5 of current repository SQL against the concatenated SQL text stored in every remote ledger row with one exact local migration-name match. Production: 147 ledger rows, 126 one-to-one local source matches, 123 rows with stored SQL hashes, 101 exact source matches, 22 byte-for-byte mismatches, 3 rows with `statements IS NULL`. Staging: 157 ledger rows, 116 one-to-one local source matches, 112 rows with stored SQL hashes, 67 exact source matches, 45 byte-for-byte mismatches, 4 rows with `statements IS NULL`. There are also 21 Production and 41 Staging remote rows without a unique current local source file. Exact SQL for all 67 source mismatches was archived under `docs/engineering/migration-history-snapshots/`; the two Staging-only U3.3 repeated rows without local source were separately archived. A second tokenizer comparison (ignoring comments/whitespace in top-level SQL and dollar-quoted bodies, preserving string literals) classifies 41 mismatches as token-identical and 26 as token-different (Production 13/9; Staging 28/17). The 26 token-different rows include index/permission changes, content text/source-ID changes and runtime/function changes; all require semantic review. Token identity is a conservative source-equivalence signal, not a proof that historical SQL is safe to replay or ignore. The 49 Production / 51 Staging version alignments above were made by exact unique migration-name mapping, not SQL identity. Some aligned rows are among the 67 source mismatches, so those ledger alignments must be treated as provisional for future CLI deployment until source differences are semantically reviewed or superseded by reviewed forward migrations. The static CI audit fixture records the 2026-12-16 remote hashes; it is not a live Supabase check.
- Remaining unmatched historical/staging-only rows and repeated-name groups require provenance review. Do not bulk-renumber or delete them without identifying the exact SQL revision represented by each application.
- Consolidated into the existing U3.10 branch `u3.10-japanese-preparation-performance` and draft PR [#58](https://github.com/WhiteWingCat/swiftdictionary/pull/58), rather than maintaining a second branch for the same update. Added a 14-digit unique-prefix validator and CI workflow. The validator passed on the existing U3.10 feature branch with all 164 migration files valid and zero duplicate prefixes (run `49728315953`, head `5be5af4738b020544a04ec564230d5f3585c6a4e`). U3.10 language foundation and full Quiz database/Auth/RPC integration checks passed on that head (runs `49728315899` and `49728316139`). The PR is draft and not merged.
- Supabase CLI `db push --dry-run` remains unverified because no authenticated CLI session was available. No claim is made that a future CLI deployment is now fully cleared. Before the next CLI deployment, run the validator, inspect the exact target ledger, obtain a CLI dry-run, and confirm only intended new migrations would run.

### U3.10 — Japanese target-only translation integration (2026-12-16)

- The owner clarified that U3.10 adds Japanese as a translation/support target for the existing English, Simplified Chinese and Malaysian Standard Malay courses. It does not activate a separate Japanese learning course; reverse Japanese-source pairs remain U4.0 scope.
- The feature branch now separates `learningCourse` from `translationTarget`: Japanese remains inactive as a course and is excluded from course selectors, while the main translation selector and account translation preference offer Japanese.
- The U3.10 schema migrations allow `ja` only as a translation preference/target. Learning-course constraints remain `en/zh/ms`; private Quiz, EducationTile and Flashcard runtime functions accept the registered inactive Japanese target without treating it as an active course.
- The public language-row insert is schema-aware because Production has `name/native_name` columns and Staging does not. A disposable local Supabase CI step applies the seven structural U3.10 migrations plus all 19 Japanese Quiz/EducationTile content batches, then runs SQL contract assertions.
- Source-content preflight found Production has all 345 Quiz and 360 EducationTile source revisions approved with matching option IDs. Staging has 333/345 Quiz source revisions approved (9 retired, 3 missing) and all 360 EducationTile sources are `preview/pending`. No Staging source content was changed. Quiz batches now conditionally insert only exact approved source revisions, skipping the 12 retired/missing rows in Staging. EducationTile uses a schema-guarded helper that permits preview/pending only when the database status CHECK includes `preview` (Staging); Production's status constraint excludes preview. The trigger and runtime use the same helper, so this supports Staging preview without promoting source data.
- Runtime Dictionary translation coverage is partial: English 810/2,414; Chinese 236/1,710; Malay 650/3,848. The 236/1,710 Chinese figure supersedes the earlier incomplete 206/1,680 audit. Do not claim full Dictionary coverage; the README and What's New disclose exact full-runtime coverage and missing-entry counts.
- Exact-head U3.10 language foundation regression passed **383/383 tests** on application commit `a0e6e3af0a2ad90c4f0c1ab7cd70bfe5f5b8c6ae` (run `49747737167`), including full-runtime Dictionary coverage, 345 Quiz source revision references and 309 exact Quiz option-ID parity sets. The overlay validator passed 19 content batch files / 705 rows, and all 26 U3.10 migration files passed content/version validation.
- Exact-head local Supabase/Auth/RPC integration passed on disposable Staging-bootstrap schema (run `49747737296`): it applied all seven structural migrations and 19 content batches locally, passed overlay SQL assertions, and completed authenticated Chromium Quiz, signed-out Flashcards/Preferences, Lessons allowance and Chinese Dictionary regressions. PWA, Premium, Cloudflare build-routing, filename validation, Daily Learning, U3.5/U3.6/U3.7 and existing ACL/browser regressions also passed on the same application head.
- The Japanese support README was refreshed to use the full-runtime counts and current verification evidence. Its docs-only follow-up commit is `01d42a6b5c26acec6d5f273b81ae9f18a908cd8a`; the branch's checks are rerunning on that head.
- No U3.10 migration was applied to Production or Staging; remote source data was not promoted or changed. Cloudflare Pages automatically created a non-production branch preview at `https://u3-10-japanese-preparation-p.swiftdictionary.pages.dev` through the configured branch integration. This is not a manually reviewed Staging release. No merge to `main` or Production deployment occurred. PR #58 remains draft.
- Detailed source comparison, CI evidence, and remaining gates: [U3.10 target-only translation and release audit](conversation-archive/2026-12-16-u3-10-target-only-translation-and-release-audit.md).

### U3.6 English Expansion

- The owner confirmed U3.6 English Expansion live on the main website.
- Application PR #50 was squash-merged to `main` at `009ee170e438ff038f212f181be99e50d9a19063`.
- The required U3.6 Production Supabase migrations were applied before merge. Recorded Production migration versions: `20261212100708` and `20261212100712`; repository SQL filename prefixes: `20261212034002` and `20261212034318`.
- Production content verification recorded English 72 permanent Lessons, 56 Daily Topics, 50 Daily Applications and 186 Daily Discovery; Chinese and Malay Daily Discovery 93 each. EducationTile retained 240 approved questions for each of nine en/zh/ms language pairs. Existing approved Quiz banks were preserved; U3.6 draft packs were not promoted.
- Exact-head U3.6 required feature/content/Auth/RPC checks were recorded passed in the legacy MDR and Phase 8 archive.
- **Migration-history item completed on 2026-12-16:** the two U3.6 Production generated versions were aligned to repository filename versions without replaying SQL; Staging already had the canonical versions. See the U3.10 reconciliation record above.
- **Deployment evidence boundary:** GitHub Actions jobs named `pages build and deployment` are GitHub Pages workflow runs, not proof of Cloudflare Pages deployment. The Cloudflare routing guard passed; the legacy record did not independently verify Cloudflare Pages Production deployment through its available tooling. The owner has confirmed the release is live; retain the distinction between owner-confirmed live status and independently verified Cloudflare deployment evidence.
- Independent native-speaker/editorial certification is not claimed.

### U3.7 Malay Expansion — released 2026-12-13

- Application PR [#51](https://github.com/WhiteWingCat/swiftdictionary/pull/51) was squash-merged to `main` at `238301eec3295f483fa9b5a073291039d78a65c7`. The application feature branch was `u3.7-malay-expansion`; no additional phase branches were created.
- Before merge, both additive Daily Learning migrations were applied to Production project `pzymiesazmpyvnfvsbsc` and verified in its ledger: `20261213020622 / u37_malay_daily_learning_tranche_01` and `20261213020625 / u37_malay_daily_learning_tranche_02`. Repository source files are `20261212100000_u37_malay_daily_learning_tranche_01.sql` and `20261212110000_u37_malay_daily_learning_tranche_02.sql`. Staging had previously recorded the corresponding migrations as `20261213013156` and `20261213013158`.
- Production read-back after migration confirms **120 active Malay Daily Topics** and **120 active Malay Daily Applications**, up from 60 of each. The migrations register catalogue rows only; they preserve existing sessions, allowances, schedules, Discovery records and inactive catalogue rows.
- The released Malay Dictionary contains **867 searchable headwords** across **113 word-family groups**, up from the repository baseline of 650 headwords. The family-detail renderer reuses the English Word Family detail styling and supports selecting related entries with morphology/process labels and translated meanings.
- Lessons, Quiz and Games introductions now share the numbered FAQ-card layout while retaining page-specific palettes and English, Simplified Chinese and Malaysian Malay copy. The signed-out Quiz card matches the Quiz theme. Existing achievement identities, targets, earned progress and eligibility remain unchanged; descriptions clarify the preserved milestones.
- README and in-app `data/release-notes.json` were updated to describe user-visible differences from Update 3.6.0 only, grouped into Added, Changed, Fixed and Removed. They intentionally omit development chronology and test/fix history. The in-app manifest version is `3.7.0`; `release-notes.js`, `index.html` and `build.sh` cache references are aligned to that version.
- The expanded U3.7 Quiz and EducationTile question packs remain unpublished drafts and were not promoted to Production. Newly added Malay Dictionary entries are AI-assisted; independent native-speaker/editorial certification is not claimed.
- Verification evidence: Malay content validation [#48977736926](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48977736926) passed on content-complete head `13978a8e1fa7090a849355407d0ea0f67d95df29`; the navigation-introduction exact-head workflow [#49053677307](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49053677307) passed **28/28** on `16cfc4d082f438b2c24ca4447910defb80ffb911`; the earlier Staging integration [#49051799714](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49051799714) passed **26/26**. Production Supabase critical issue check returned no critical findings. Final release-note JSON parsing and cache-reference consistency were checked. No separate workflow run/status was surfaced for final release-note-only head `778cd87049289d0c5d502b25ed1334a993c3ed5e` or merge commit `238301eec3295f483fa9b5a073291039d78a65c7`; no extra CI pass is claimed for those SHAs.
- **Deployment boundary:** the GitHub merge is confirmed; Cloudflare Pages Production deployment and live-site HTTP smoke verification were not independently verified through the available deployment access. Do not treat merge success or GitHub Actions Pages-labelled workflows as proof of Cloudflare deployment.
- Archive: [U3.7 Production release and merge](conversation-archive/2026-12-13-u3-7-production-release-merge.md).

Detailed release evidence and historical checkpoints remain in the legacy MDR and dated U3.6 archives. Historical entries marked pending/in progress are checkpoints at their recorded time and must not override this current release summary.

### U3.8 Subscription Implementation — first update merged as a quiet technical release (2026-12-13)

- Owner approved continued U3.8 implementation and explicitly deferred real Paddle payment testing to the second U3.8 update. First-update scope is Premium/account UI, server-side billing foundation, regional pricing controls, security, documentation, automated static/unit checks and release preparation. Do not claim real payment testing has passed.
- Application branch: `u3.8-premium-subscription-foundation`, based on U3.7.0 Production merge `238301eec3295f483fa9b5a073291039d78a65c7`. PR [#52](https://github.com/WhiteWingCat/swiftdictionary/pull/52) was merged after explicit owner authorization as Production merge commit `fce0f1f4ebeda235c430c7e3be9bcf36c4d02382`. The owner inspected the Cloudflare Pages preview and approved merge. GitHub confirms the merge; Cloudflare Pages Production deployment is not independently verified in this session.
- Added the full Free/Premium comparison page and linked it from the existing Premium prompt. The page shows the three live courses, unlimited Dictionary search, shared Games allowance and existing 16/40 Collections folder limits. The read-only account panel reads only the signed-in user's own server-authoritative entitlement.
- Monthly purchasing-power pricing catalogue retains unpublished owner references: Malaysia MYR 99.90, USA USD 30.00 and Japan JPY 3,873. All other markets remain unpriced; no automatic conversion, public price display or checkout offer.
- The public Premium config contains no regional reference amounts; those remain only in the internal pricing catalogue, which the Cloudflare Pages build removes from the public artifact. The Premium page accurately states that daily allowances reset at midnight Asia/Kuala_Lumpur time.
- README documents the latest user-facing release as U3.7.0. Per owner direction, the in-app What's New manifest, title, version key and cache references intentionally remain at U3.7.0 for this quiet technical release; no U3.8.0 What's New announcement is to be shown. README also states that the Premium comparison is informational only and not available to purchase. Checkout, payment capture and subscription activation remain disabled.
- Paddle selected for sandbox development only. Four private billing tables exist in Staging with RLS enabled; seven Paddle RPCs deny browser roles and grant execution only to `service_role`. Checkout and portal functions require JWT authentication; webhook verifies Paddle HMAC signatures. Checkout retry reconciliation avoids duplicate pending transactions; unknown provider outcomes remain locked pending reconciliation.
- Staging project `ivatvkfrtifgfheeaelj`: eleven U3.8 migrations applied and repository filenames exactly match the Staging ledger. Staging Edge Functions: checkout v4, portal v3, webhook v3. Database negative checks passed for live-environment rejection and malformed event envelopes; no persistent test records were created.
- Access-state implementation currently follows Paddle guidance: active, trialing and past_due retain access only while the provider billing period is valid; paused/canceled/expired revoke access. Paddle controls payment recovery; no separate SwiftDictionary grace period is added. This policy still requires owner confirmation before Production activation.
- Latest pre-merge U3.8 foundation validation [#49064722475](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49064722475) passed on `d2e6fe895349b0e481d71b0a7ef24e8e9afb7c27`: Deno Edge Function checks, Premium account JS syntax, Cloudflare Pages artifact/environment routing and Premium launch-gate tests. Cloudflare build-routing guard [#49064722526](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49064722526) passed, including the U3.7.0 What's New guard. U3.7 affected browser regression [#49064457691](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49064457691) passed 28/28. The stale U3.6 validator cache expectations were aligned to the U3.7 content-loader version; U3.6 data/runtime validation passed. No real browser checkout/payment tests were run.
- Production project `pzymiesazmpyvnfvsbsc`: all 11 U3.8 migrations are applied and verified in `supabase_migrations.schema_migrations` with exact repository versions `20261213031510`, `20261213031618`, `20261213031825`, `20261213031833`, `20261213031855`, `20261213031916`, `20261213032358`, `20261213032450`, `20261213032504`, `20261213033514` and `20261213033527`. All four private Paddle tables have RLS enabled; all seven Paddle RPCs are executable only by `service_role`; the subscription-event core rejects any non-Sandbox environment. The billing tables contain zero test records. Production Edge Functions remain unchanged (only existing `delete-account` is deployed); no Paddle Edge Function, Paddle secret, checkout, payment capture or subscription activation was deployed/enabled.
- **Second U3.8 update — deferred draft only (not started or authorized):** the owner clarified that the second update is to begin only when they later decide to start it. Until then, keep its proposed work as planning material in this MDR only. Do not create a second-update branch, implement its scope, configure Paddle Sandbox credentials/test prices/webhook destinations, or run payment/lifecycle tests. The detailed draft plan below is not an active task queue. When the owner explicitly starts the second update, revisit the draft and confirm scope/configuration then.

#### Deferred second-update draft — Paddle Sandbox verification (MDR planning only)

**Purpose and start condition:** Complete end-to-end Paddle Sandbox verification of checkout and subscription lifecycle only after the owner explicitly decides to begin the second update and supplies/approves the required Sandbox setup. This draft grants no implementation, configuration, testing, Production, or live-payment authorization.

**Preconditions to revisit at start:**
- Confirm Paddle dashboard is in Sandbox, never Live; create one monthly test price and record its exact ID, currency, amount in minor units and billing cycle.
- At that time, confirm current Staging project and branch, and add API key, notification secret, price ID, amount/currency and public Paddle.js Sandbox token only through the correct Staging secret/configuration controls. Never commit secrets or paste them into chat.
- Configure the Staging webhook destination and only the required subscription lifecycle events; verify signature validation and environment guards before enabling any runtime switch.
- Keep checkout, portal and webhook runtime switches disabled until owner has reviewed the configuration. Production schema, secrets, functions, checkout and sales remain out of scope.
- Confirm owner decisions for refunds, chargebacks, grace-period language and trial availability before testing those cases.

**Draft acceptance areas:**
1. **Checkout and account isolation:** signed-out users cannot access checkout/portal; an authenticated Free account can initiate one Sandbox checkout; duplicate clicks/retries reuse the same pending transaction; refresh/navigation/account switching cannot transfer attempts or entitlements between accounts; browser redirects never grant Premium; only a valid signed webhook grants entitlement to the mapped account; duplicate/invalid/stale/malformed/unknown-price/wrong-currency/wrong-amount/non-monthly events are safely rejected; unknown provider outcomes remain locked for reconciliation; provider-confirmed cancellation releases the attempt safely.
2. **Subscription lifecycle:** verified creation/activation and renewal update the correct entitlement and validity dates; past_due retains access only while the provider period remains valid; successful recovery restores active state; scheduled cancellation retains access until effective cancellation; confirmed immediate cancellation revokes access; pause suspends and confirmed resume restores access; trial access is tested only if deliberately configured; refunds/chargebacks wait for owner-approved policy.
3. **Customer portal:** only the authenticated owner of the mapped Paddle customer can create a portal session; URLs are HTTPS, short-lived, not persisted or logged; only owner-approved portal actions are enabled; resulting lifecycle webhooks produce the intended entitlement state.
4. **Regression and cleanup:** Free/Premium allowances remain Lessons 5/15, Quiz 1/3, Daily Learning 1/3 per category and Games 3/10; Flashcards and EducationTile continue sharing Games allowance; Collections remain 16/40 and existing folders are preserved; Dictionary search remains unlimited; account deletion handles private billing records according to the then-approved retention policy; inspect Staging migrations, RLS and RPC grants; clean up disposable Sandbox test accounts/objects without touching real user data.
5. **Evidence and exit:** record each case as Passed/Failed/Blocked/Not Run with exact commit, Staging migration versions and sanitized evidence. Resolve or owner-disposition failures. Passing Sandbox tests does not authorize live billing, Production activation or first purchase; those require separate explicit approvals.- The first technical update is merged. Remaining before any real subscription launch: owner confirmation of Premium benefits/access-state policy, final consumer/legal subscription wording, any further country pricing decisions, Sandbox credentials/test price and end-to-end verification when the owner explicitly starts the deferred second update. Public What's New intentionally remains at U3.7.0. Live billing, Production Paddle Edge Functions, checkout activation and first purchase require separate explicit approval.
- Archive: [U3.8 first-update implementation checkpoint](conversation-archive/2026-12-13-u3-8-first-update-implementation.md).

**Milestone closure decision (2026-12-13):** The owner marks U3.8 complete for now and authorizes moving the roadmap to U3.9 planning. This closes the current U3.8 milestone after its first technical update was merged. The second U3.8 update remains a dormant, unstarted draft and is not part of active work. This milestone closure does not mean subscription launch is complete: Sandbox payment/lifecycle testing, final subscription/legal wording, remaining country pricing, Production Paddle Functions/secrets, checkout activation and first purchase remain deferred and separately approval-gated. Do not resume those tasks unless the owner explicitly restarts U3.8.



## 5. Current owner-approved roadmap

This is the only authoritative forward roadmap. Older roadmap lists in historical plans/archives are historical, not active scope.

### U3.7 — Malay Expansion (completed; released 2026-12-13)

**Phase A baseline audit recorded (2026-12-12):** [U3.7-A audit archive](conversation-archive/2026-12-12-u3-7-phase-a-baseline-audit.md). Application baseline: `main` at `1a2410506423d5ae5c1a0d6d7f07dce107a0c04c`. Read-only Production inventory confirms 275 Malay Dictionary rows (25 explicitly structured morphology records), 60 Topics, 60 Applications, 93 active Discovery (148 catalogue rows), 366 approved Quiz questions across ms→en/ms→zh, and 720 approved Malay EducationTile questions across three translation pairs. The repository's base Malay Dictionary JavaScript catalogue separately contains 650 headwords; static headwords and Production rows are distinct inventory layers. No numeric expansion quota was fixed; unique-candidate audits precede target setting. No app/DB writes or preview occurred.

**Implementation checkpoint (2026-12-12):** Owner-authorized implementation on the single application branch `u3.7-malay-expansion`, based on the above `main` commit. U3.7-B through U3.7-F are implemented and structurally validated at application head `13978a8e1fa7090a849355407d0ea0f67d95df29`. The static Malay Dictionary now contains 867 searchable headwords and 113 family groups; Daily Learning contains 120 Topics and 120 Applications; a separate Quiz draft batch contains 144 questions per support language and covers all 72 mapped lessons; EducationTile draft packs contain 140 ms→en, 140 ms→zh and 136 ms→ms questions. Navigation guidance now explains the expanded Malay activity/question sets in English, Simplified Chinese and Malay, and a Games help entry is available outside active game sessions. Achievement descriptions now state their preserved milestone targets; all achievement IDs, thresholds, earned-state logic and progress/history records remain unchanged. The lesson catalogue contains 72 Permanent Lessons per course, while legacy achievement milestones remain distinct eligibility targets. Exact-head focused workflow [#48977736926](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/48977736926) passed, including 25 Dictionary/Daily Learning tests, 19 Flashcard support tests, 21 achievement/navigation tests, Quiz validators and EducationTile validators/cross-pack audit. All new content remains draft or branch-only; two Daily Learning SQL migrations are unapplied. No Staging/Production write, preview, main merge or deployment occurred. See [U3.7-B–E checkpoint archive](conversation-archive/2026-12-12-u3-7-phases-b-to-e-progress.md) and [U3.7-F navigation/achievements archive](conversation-archive/2026-12-12-u3-7-phase-f-navigation-achievements.md).

**Navigation introduction UI polish (2026-12-13):** Owner feedback identified inconsistent navigation introduction layouts, an outdated signed-out Quiz card, and a Games introduction that did not match the Games page. On the existing single U3.7 application branch, `index.html` now renders Lessons, Quiz and Games FAQs using the same numbered FAQ-card interface as Quiz while preserving all existing translated copy and dismissal persistence. Lessons retains blue, Quiz retains blue-to-magenta, and Games uses the purple/pink Games palette. The signed-out Quiz card now matches its page treatment and is labelled "Sign in to take a Quiz". Cache revisions were advanced for `ui-polish.css` and `quiz-ui.css`, with the Cloudflare Pages build rewrite updated. Added Playwright coverage for the shared interface, page-specific colors and signed-out Quiz card; the targeted workflow now includes those test names and watches both stylesheets. Archive: [U3.7 navigation introduction UI polish](conversation-archive/2026-12-13-u3-7-navigation-introduction-ui-polish.md). Final exact-head workflow [#49053677307](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49053677307) passed: Cloudflare Pages build-routing guard, runtime JavaScript checks and targeted browser regression **28/28**. The two new UI tests passed, covering shared numbered FAQ cards across Lessons/Quiz/Games, each page's palette, and the signed-out Quiz card. Two earlier test-only assertion mismatches were corrected (Lessons border RGB expectation and the localized Chinese Quiz sign-in heading); no product-code defect was indicated by those failures. Latest application head: `16cfc4d082f438b2c24ca4447910defb80ffb911`. No Staging deployment, Production write, merge or deployment is claimed.

**Staging migration and polish checkpoint (2026-12-13):** Owner approved Staging-only application of the two additive Malay Daily Learning migrations and requested a Staging preview. Both migrations were applied to `ivatvkfrtifgfheeaelj` and verified in its migration ledger as `20261213013156` and `20261213013158`; fresh catalogue queries confirm 120 active Malay Daily Topics and 120 active Malay Daily Applications. Production remains untouched. A stale U3.6 content-loader cache key was found and corrected to `3.7.0-p1` in the HTML shell and Cloudflare Pages build script; the Cloudflare build-routing guard was added to the exact-branch integration workflow. Exact-head run [#49051799714](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49051799714) passed the preview build-routing guard, runtime syntax checks and 26 targeted browser tests. Malay content validation [#49051750258](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49051750258) passed on the preceding head; no Malay content sources changed afterward. Current application head is `ca274a2050792a0b7fd015faaf5ec1e6d3d1c38c`. The expected Cloudflare Pages branch alias is `u3-7-malay-expansion.swiftdictionary.pages.dev`, but the actual deployment record/HTTP reachability is not independently verified; see [U3.7 Staging migration and preview checkpoint](conversation-archive/2026-12-13-u3-7-polishing-staging-preview.md). No Production migration, PR, merge or deployment occurred.


**Four content workstreams, followed by a required navigation/achievement completion pass:**

1. **Malay Dictionary morphology and word families — primary focus.** Audit the complete current Malay searchable catalogue, including entries already related but not categorized. Add meaningful, linguistically valid base-word transformations and derivational families: prefixes, suffixes, infixes, circumfixes and other relevant forms. Owner examples include `ber-`, `per-`, `men-`, `meng-` and `-nya`; these are examples, not an exhaustive or automatically applicable list. Record base form, affix/form, resulting form, part of speech/function, meaning change and usage constraints. Account for morphophonemic/allomorphic spelling changes (including nasal-prefix alternations). Distinguish derivation from inflection, clitics/particles and lookalikes. Do not mechanically attach affixes or create misleading families.
2. **Malay Daily Learning expansion.** Increase the breadth and quantity of Malay Daily Learning activities. Preserve current activity types, language-pair behaviour, schedule/rotation, allowances and user progress unless separately approved.
3. **Malay Quiz bank expansion.** Add substantial validated Malay Quiz content across supported question types, difficulty and course/translation pairs. Preserve approved questions, answer-key privacy, session/resume/history and runtime contracts.
4. **Malay Games bank expansion.** Expand question content for existing Games activities, preserving each game's content contract, difficulty/variety, language-pair support, allowances, gameplay and account isolation.
5. **Required final consistency pass (not a fifth content bank).** Only after all four content workstreams are implemented and validated, review **all existing navigation prompts** and update any wording, descriptions, examples or contextual guidance affected by the added Malay content. Review **existing achievements** and update descriptions, displayed content, progress criteria and related guidance so they accurately reflect the expanded Malay experience. Preserve achievement identities, earned states, account progress and historical records; do not silently reset progress, invent achievements or change reward/eligibility rules without separate owner approval. Derive counts/thresholds from the final approved inventory. Verify course/translation switching, including away from and back to Malay, and test persistence.

**Explicit U3.7 exclusions:** no Malay Permanent Lessons catalogue expansion; the existing catalogue is already substantial. No new Permanent Lessons unlock/benefit system; that is U4.1. Do not divert U3.7 into unrelated Lessons work.

**Implementation sequence and gates:**
- **U3.7-A — Baseline audit and target setting:** inspect current `main`, live/repository content and contracts for all four workstreams; inventory word counts, existing morphology/family links, activity pools, Quiz pairs/types/difficulty, Games banks, prompts and achievements. Identify duplicates, uncategorized valid families, missing coverage and current thresholds. Set numeric targets only from this verified baseline and owner scope.
- **U3.7-B — Dictionary morphology:** expand in large validated batches; run structural/linguistic candidate checks and affected Dictionary detail/search/selector regression.
- **U3.7-C — Daily Learning:** expand pools; validate rotation/scheduling, language-pair completeness, selector refresh, allowances and affected reader/browser tests.
- **U3.7-D — Quiz:** expand banks; validate schema/type/answer-key rules, language pairs, difficulty/coverage, authenticated runtime/RPC, session/resume/history and privacy.
- **U3.7-E — Games:** expand each affected Games bank; validate content contracts, variety, answer/feedback behaviour, allowances, account isolation and focused browser tests.
- **U3.7-F — Navigation and achievements:** after A–E content is final, refresh all affected prompts and achievements using verified inventory values; validate progress persistence and selector refresh without changing earned states.
- **U3.7-G — Integrated release readiness:** run risk-based cross-feature regression for shared contracts and affected learning flows; complete legal/privacy/licensing review, performance checks, README and What's New updates, migration review and rollback plan as applicable. Production migration must precede a main merge when a release requires it. Staging preview is permitted only when the owner explicitly asks and approves it. Obtain explicit approval at Production/merge/deployment gates.

U3.7 is complete and released to `main` via PR #51. Production migration and merge gates were explicitly approved and completed as recorded above. The remaining unpublished Quiz and EducationTile packs are deferred pending their separate content-review/release gate; no Production promotion is authorized by this release record. The next roadmap milestone is U3.8 Subscription Implementation, which requires its own detailed planning and explicit approvals.

### U3.8 — Subscription Implementation

Owner-approved roadmap milestone. Detailed scope, entitlements, pricing, payment provider, legal/privacy, user communication, migration and release plan must be confirmed during its own planning phase. Preserve free unlimited Dictionary search and existing free/global/cost constraints. No payment provider or recurring paid service is pre-approved by the milestone title.

### U3.9 — SwiftDictionary PWA Implementation

**Owner-approved implementation in progress (2026-12-13).** Windows PWA is the primary U3.9 deliverable. Users install SwiftDictionary directly from the existing website through supported browsers; this is a browser-managed installed web application, not a native Windows executable. Microsoft Store distribution, native Windows installers, paid code signing and Android/iOS packaging remain out of scope for this update. Android/iOS remain future considerations.

**Application branch and current head:** exactly one application branch, `u3.9-pwa-implementation`, created from then-current `main` at `fce0f1f4ebeda235c430c7e3be9bcf36c4d02382`. Current exact application head: `4b87bf53ee44eb96496539fa6bfdeb5e2fae54a6`. It is 57 commits ahead of `main`, 0 behind, with 12 changed files. All U3.9 application implementation and QA remain on this branch.

**PWA implementation:** `manifest.webmanifest` defines root app identity, standalone display, theme colours and SVG icon variants including a maskable icon. `index.html` links versioned PWA assets and exposes the Install SwiftDictionary entry. `pwa.js` handles browser install prompts, standalone state, manual Edge/Chrome guidance and user-confirmed updates. `service-worker.js` caches only exact allowlisted public static assets, uses network-only navigation with an offline fallback and removes only obsolete SwiftDictionary PWA caches. The offline page explicitly states that Dictionary content, sign-in, saved-word synchronization and learning activities remain online-dependent.

**Engineering pass (exact head above):**
- Fixed service-worker update detection to observe an already-installing worker and future `updatefound` events, then inspect its state immediately after listener attachment to cover a worker that installed before the listener was attached.
- Removed the duplicate forced `registration.update()` call on every page load; browser registration already performs update checking.
- Kept waiting-worker activation behind the user's Update app action. The notice warns that applying an update reloads the page and asks users to finish or save current activity first.
- Bumped the PWA client URL to `pwa.js?v=3.9.0-p3` and the shell cache to `swiftdictionary-pwa-shell-v4` so immutable caches cannot keep serving the previous client.
- Added baseline Pages response headers `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`. Existing HTML/service-worker/manifest revalidation and generated Supabase config `no-store` rules remain.
- Added an automated check that a simulated Production Pages build refuses to proceed without explicit Production URL/key configuration.

**Automated verification:** exact-head GitHub Actions workflow [#49072632906](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49072632906) passed on `4b87bf53ee44eb96496539fa6bfdeb5e2fae54a6`: PWA client/service-worker JavaScript syntax, `bash -n build.sh`, Production build fail-closed check, focused PWA contract tests **4/4**, and isolated Cloudflare Pages preview-artifact smoke test. The isolated artifact selected the Staging Supabase project, retained PWA runtime assets and icons, and pruned development-only sources, tests, docs and migrations. This artifact was not deployed. Earlier test-only CI failures caused by over-escaped assertions and stale `p2` URL expectations were corrected; the final exact-head workflow is green.

**Owner-reported manual acceptance:** the owner supplied https://u3-9-pwa-implementation.swiftdictionary.pages.dev/ and reported successful Windows installation, standalone-window launch, sign-in and apparently working internal functionality. The owner noticed some performance lag but did not establish its cause. These results apply to the preview checkpoint the owner tested; deployment of the latest exact head to that URL has not been independently verified. The full update lifecycle, offline/reconnection, Edge/Chrome matrix, session refresh/sign-out/account switching and installed-window accessibility checks remain outstanding.

**Performance evidence and limits:** current branch `index.html` is 440,659 bytes versus 437,966 bytes on `main` (+2,693 raw bytes). The added PWA CSS is 2,111 bytes and PWA client is 5,353 bytes; the client is deferred. Service worker is 2,118 bytes and registers asynchronously. These are source sizes, not compressed transfer or runtime timing measurements. The pre-existing HTML shell is approximately 438 KB raw. The reported lag remains unclassified; perform a like-for-like cold/warm Edge and Chrome performance comparison (startup/navigation timing, constrained CPU/network, long tasks, layout shift and memory) before attributing it to PWA. The planned U3.10 performance milestone is the appropriate place for a broader shell/feature-loader investigation.

**Security/privacy:** the worker does not cache the HTML shell, authenticated responses, Supabase API traffic, OAuth/auth callbacks or tokens, profiles, saved words, progress, sessions, entitlements or other account-specific content. It does not queue offline writes. No CSP was added because the existing app has extensive inline script/style content and third-party runtime dependencies; a restrictive CSP requires a separate nonce/hash and dependency compatibility review. Response headers have been checked in the isolated artifact source, not independently read back from the live Pages edge.

**Preview history and deployment boundary:** an earlier draft PR #53 incorrectly triggered a Workers build against the unused `swiftdictionary-testing` target and was closed without merge. The owner later supplied the valid Cloudflare Pages preview URL above and completed the manual installation check. Do not retry the Workers Builds path. No current-head Pages deployment has been independently verified. No Production merge/deployment, Cloudflare Pages configuration change, Supabase schema/data/settings operation or migration has been performed. No database migration is indicated by this PWA work. Before release, re-inspect migration needs and obtain explicit owner approval for the Production merge/deployment.

**Detailed evidence:** [U3.9 PWA foundation implementation checkpoint](conversation-archive/2026-12-13-u3-9-pwa-foundation-implementation.md) and [U3.9 PWA engineering pass](conversation-archive/2026-12-13-u3-9-engineering-pass.md).

### U3.10 — Japanese Translation Integration & Performance Update

**Finalized plan recorded and application implementation authorized 2026-12-14.** The cumulative application branch and draft PR are in active development; this is not a release candidate. The owner confirmed the curriculum, multilingual integration and post-release-only human review policy. The finalized scope, six-phase sequence, acceptance criteria, non-goals and approval gates are recorded in [U3.10 finalized plan](conversation-archive/2026-12-14-u3-10-finalized-plan.md). The earlier read-only baseline and research remain in [U3.10 planning kickoff](conversation-archive/2026-12-14-u3-10-japanese-preparation-planning.md).

**Owner scope clarification (2026-12-14):** U3.10 must implement Japanese translation throughout the existing English, Simplified Chinese and Malaysian Standard Malay courses, not stop at architecture preparation. Coverage includes Dictionary, permanent Lessons, Daily Learning, Quiz, Flashcards, EducationTile, Dashboard, navigation, prompts, account/preferences, loading/error/confirmation messages, help/onboarding and informational interfaces. Japanese remains hidden as a translation target until the U3.10 release gate; Japanese as a learning course remains inactive for U4.0. The scope clarification, read-only Production content inventory, migration constraints and first implementation checkpoint are recorded in [U3.10 scope expansion — Japanese translation integration](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**Verified application checkpoint:** GitHub Actions run 49282422969 passed 94/94 tests (0 failed, 0 skipped) on commit 14573109ae381ee54939d7ab65004807877de339. This run included the Dashboard, UI localization, initial Lesson and Dictionary work. Later Daily Learning changes are not covered by that result and remain pending exact-head regression.

**Second implementation checkpoint (2026-12-15):** Expanded Japanese UI copy across Dictionary, Lessons, Quiz, Dashboard, account settings and installation guidance; expanded Dictionary sample content to six English, six Chinese and four Malay headwords with per-sense examples; and added initial Japanese permanent Lessons for three English lessons, one Chinese lesson and one Malay lesson. Regression tests were extended for these additions. Workflow run 49283075414 completed 95/96 on commit `bab776556df23770462f45ff2473cf588ad5b928`; its sole failure was a stale Daily Learning test assertion expecting a superseded comparison expression. That test was corrected in `7b3632991357932a819dbc228ab801c89927a721`. The later implementation/test head is `bf90d17c93feb1419037a7a89b6d671ae55cdef3`, and exact-head CI is still unverified. Full content coverage remains incomplete; Daily Learning still needs actual Japanese content, and private Quiz/EducationTile translation work remains outstanding. No database writes/migrations, staging preview, merge or deployment occurred. See [U3.10 scope expansion and second implementation checkpoint](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**Follow-up regression correction (2026-12-15):** Run 49439402797 on head `bf90d17c93feb1419037a7a89b6d671ae55cdef3` stopped at `node --check` because the expanded Japanese Dictionary translation object lacked a comma between two records. The separator was fixed in `f3ddc1bfa0c0d7f3f0b3966cc2bb8cf690ab1193`. No run against the corrected head is verified yet; do not claim syntax or test success until CI confirms it. Details are in the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**Third implementation checkpoint (2026-12-15):** Added initial Japanese Daily Learning support packs for English (three Topics, one Application with two questions, one Discovery item), Simplified Chinese (two Topics, one Application with two questions), and Malaysian Standard Malay (two Topics, one Application with one question, one Discovery item). The content loader now routes the Japanese Daily Learning asset for all three existing source courses; the runtime overlays Japanese titles, bodies, examples, question prompts, option support and explanations by stable content ID while preserving source questions and answer indexes. Discovery pools also use the overlay path. GitHub Actions run `49440481352` passed **101/101 tests** (0 failed, 0 skipped) on application head `d8cffe116350d851ecdb8e356afbd528e58ef755`, including the Japanese Daily Learning tests and validator. Daily Learning coverage remains partial; full Chinese/Malay Discovery pools, remaining English content and adaptive Revision are outstanding. No database writes/migrations, staging preview, merge or deployment occurred. See the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**Daily Learning second tranche (2026-12-15):** Expanded Japanese Daily Learning coverage to 17 topics, 7 applications and 4 discovery entries across English, Chinese and Malay. The new application translations preserve the original learning-language prompts/options as the tested content and attach Japanese support text without changing answer identity. GitHub Actions run `49440804936` passed **101/101 tests** (0 failed, 0 skipped) on exact application head `1fd3352e9d8b90ddb71d8515b767d43971c157a4`. Most Daily Learning pools and adaptive Revision remain untranslated. See the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**Dictionary and private question-bank checkpoint (2026-12-15):** Japanese Dictionary content now covers 16 English, 16 Chinese and 14 Malay headwords, including multi-sense definitions/examples and Japanese part-of-speech/sense labels; source `part` values remain unchanged for filtering. Exact-head GitHub Actions run `49441627568` passed **103/103 tests** (0 failed, 0 skipped) on `cd159989ec335862481657d129e082d782f9e396`. A read-only Production inventory found 1,799 unique Quiz source-content units across the three courses and 1,443 unique EducationTile source-content units (2,050 and 2,160 approved rows respectively). Quiz question IDs are target-pair-specific and its bank references `public.languages`; EducationTile also has pair-specific IDs and hard-coded language checks. The eventual additive migration must preserve existing pairs, answer-language codes and server-only answer-key boundaries; Japanese may only be added as an inactive translation target behind the release gate. No DB writes/migrations were made. See the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**Dictionary detail-label refinement (2026-12-15):** Japanese Dictionary records now support explicit Japanese part labels, with source-language fallback mapping where a record does not provide one. The Dictionary detail renderer displays Japanese entry/sense labels while preserving source labels for filtering. Exact-head GitHub Actions run `49441856168` passed **103/103 tests** (0 failed, 0 skipped) on application head `68a52e5b1ea022a93f4fcda0da7e6ede557aedf8`.

**Chinese Dictionary contextual details (2026-12-15):** Japanese support now includes Chinese-course character-structure explanations and related-word lists. Japanese related terms bypass the pinyin renderer, and the detail modal localizes pinyin, structure, related-word, pinyin-family and word-form headings. Original Chinese source fields remain intact. Exact-head GitHub Actions run `49442158770` passed **105/105 tests** (0 failed, 0 skipped) on application head `667d1c095d513bfa5c69635356f025e5b9972844`.

**Permanent Lesson and adaptive Revision expansion (2026-12-15):** The current application branch adds Japanese permanent Lesson coverage for six English, three Chinese and five Malay lesson IDs, with regression assertions for practice structure and answer indexes. Daily Learning now includes four additional Chinese Applications (11 applications total across the three courses) and Japanese adaptive Revision support for five English review topics. The current app head is `72d57061a9eeb0a639aea847fae78d14673c5d6b`; exact-head run `49442727182` is queued, so these newest additions remain unverified until it completes. Earlier verified head `667d1c095d513bfa5c69635356f025e5b9972844` passed 105/105. See the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**Lesson answer-choice regression correction (2026-12-15):** Run `49442727182` on head `72d57061a9eeb0a639aea847fae78d14673c5d6b` failed one test because it required Japanese script in every answer option. This was an invalid contract for language-learning exercises: source-language answer forms (for example Malay `membaca`) must remain unchanged while prompts/explanations are Japanese. The test now verifies Japanese prompts/explanations, non-empty source options, unchanged option counts and answer indexes. Current application head is `23877c8ad9a0ea9f74aa15901fbb4551b668d645`; exact-head run `49443100798` is pending. See the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**U3.10 exact-head regression recovery (2026-12-15):** Run `49443363052` passed **110/110 tests** (0 failed, 0 skipped) on application head `82bb287119c5f9bffc64cdec711180e998e7c074`. The run covered JavaScript/module parsing, focused Japanese UI/Dictionary/Lessons/Daily Learning tests, Japanese content-validator readiness and the test-only contract fixture. The Lesson regression was corrected to preserve source-language answer choices and support the valid explanation field shapes; adaptive Revision Japanese overlays are now tested. Current sample coverage: Dictionary 26 English / 21 Chinese / 19 Malay headwords; permanent Lessons 6 English / 3 Chinese / 5 Malay; Daily Learning 17 topics / 11 applications / 4 discovery entries plus five English adaptive Revision topics. No database writes/migrations, Japanese language activation, staging preview, merge or deployment occurred. See the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**Flashcards and preference-guard inventory (2026-12-15):** Read-only Production inspection found Flashcards target-language checks on `flashcard_cards.translation_language_code` and `flashcard_sessions.translation_language_code`, while source language fields must remain en/zh/ms. Generic `translation_text` already supports Japanese custom-card content; dictionary-backed cards read `definitionJa`/`translationJa`/`headwordTranslations.ja`. EducationTile requires `ja` only in target-language checks, not learning/answer-language checks. Quiz MCQ options already have stable IDs plus learning/translation text. Crucially, `public.user_preferences` currently has no language-value guard; before adding an inactive `ja` registry row, a trigger must reject Japanese as a learning language and block Japanese target selection until the U3.10 release gate. No schema/data writes were made. The full additive migration sequence is documented in the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

**English Daily Learning advanced tranche (2026-12-15):** Added ten more English Daily Topics and ten English Daily Applications covering frequency adverbs, phrasal verbs, word formation, negative prefixes, conditionals, inversion, modals and idioms. Current Daily Learning sample coverage is 27 topics, 21 applications and 4 discovery entries, plus five English adaptive Revision topics. Exact-head GitHub Actions run `49443785809` passed **111/111 tests** (0 failed, 0 skipped) on application head `849c08cc74ff434b6349470a242b164cbd830c34`. No DB writes/migrations, Japanese activation, staging preview, merge or deployment occurred. See the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).


**Daily Learning and backend integration checkpoint (2026-12-15):** Exact-head U3.10 run `49443363052` passed **110/110 tests** on `82bb287119c5f9bffc64cdec711180e998e7c074`; the separate Daily Learning pool regression `49443363005` passed **10/10**. The subsequent content checkpoint `ca529950aa6236976c030f6eb42b5040a0d1c7f9` passed **111/111 tests** in run `49443562510`, and Daily Learning pool run `49443562533` passed **10/10**. This adds a further 10-topic/10-application Malay Daily Learning tranche. A later English tranche adds 10 topics and 10 applications on head `0d1e3829e773185081ade9af4845cc0ca3b4c65c`; exact-head run `49443804386` is queued, so those additions remain unverified until it completes.

Current sample coverage at the last verified content checkpoint: Dictionary 26 English / 21 Chinese / 19 Malay headwords; permanent Lessons 6 English / 3 Chinese / 5 Malay lesson IDs; Daily Learning 13 English topics / 11 English applications, 6 Chinese topics / 7 Chinese applications, 23 Malay topics / 23 Malay applications, plus four Discovery entries and five English adaptive Revision topics. The new English tranche raises English Daily Learning to 23 topics / 21 applications once its run passes. Full Discovery and the remaining Malay Daily Learning pools are still incomplete; do not describe the sample packs as complete coverage.

A read-only Production schema/RPC audit found that public.languages still contains only en/zh/ms. Quiz question-bank rows reference this registry for both learning and translation language codes, and Quiz RPCs hard-code supported translation codes. EducationTile question-bank constraints and its start RPC also hard-code en/zh/ms. The EducationTile review-status/approval trigger currently requires approved review status for active rows, which conflicts with the owner's explicit post-release-only human review policy. Before Japanese EducationTile activation, design an explicit automated-QA pass/provenance state that does not falsely imply human review. Quiz/EducationTile content and answer keys remain private server-side data; preserve question identity, revisions, correct-option IDs, answer-language codes, accepted answers, source provenance and session snapshots. No Production/Staging writes, migrations, language activation, preview, merge or deployment occurred.

**English Daily Learning advanced-tranche regression (2026-12-15):** Added dedicated assertions for the ten advanced English Topics and ten Applications in tranche 04, including Japanese prompts/explanations and preserved source answer choices/options. Exact-head GitHub Actions run `49443804386` passed **112/112 tests** (0 failed, 0 skipped) on application head `0d1e3829e773185081ade9af4845cc0ca3b4c65c`.


**Daily Learning expansion and source-QA checkpoint (2026-12-15):** Exact-head U3.10 run `49444454365` passed **118/118 tests** (0 failed, 0 skipped) on `7737fad08d7004d217be815d109cc2cfd32bfe22`. The separate Daily Learning language-pool run `49444454448` was still queued at this checkpoint. English Daily Learning Japanese coverage now matches the complete static source inventory (**28/28 topics, 25/25 applications**); Chinese covers **6/6 topics, 7/7 applications**; Malay covers **40/60 topics and 40/60 applications**. Five Malay source answer-key mismatches were corrected after checking option semantics and order (advanced clothing, lunch, direction, rainy-day clothing, school tool), with regression assertions. Dictionary sample coverage remains 26 English / 21 Chinese / 19 Malay headwords; permanent Lesson sample coverage remains 6 English / 3 Chinese / 5 Malay IDs. Chinese and Malay Discovery pools (93 active entries each), the remaining Malay Daily Learning pool, complete Dictionary/Lesson coverage, Quiz bank translations and EducationTile bank translations/RPC work remain outstanding. No Production/Staging writes or migrations, Japanese activation, preview, merge or deployment occurred; Japanese remains hidden.

**Expanded Daily Learning coverage and Malay Discovery fallback (2026-12-15):** Japanese coverage now spans all current English Daily Learning topics/applications (28/25), the full current Malay topic/application pools (60/60), and 6 Chinese topics/7 applications. Chinese Daily Discovery has 25/93 Japanese entries. Malay dictionary-derived Daily Discovery now reuses Japanese Dictionary translations; the current 29 translated Malay headwords cover 29/93 approved Discovery words through this fallback. Exact-head GitHub Actions run `49444828850` passed **121/121 tests** (0 failed, 0 skipped) on application head `7a69a07eed2cfe39a995808196e953b3cd077789`. Remaining Chinese/Malay Discovery records are still incomplete. See the [U3.10 scope expansion archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).


**Full Malay Daily Learning/Discovery checkpoint (2026-12-15):** Exact-head U3.10 run `49445848047` passed **127/127 tests** (0 failed, 0 skipped) on `7632a24e818a4693efdd3f5ba77322bff35f6d34`. Daily Learning pool run `49445848068` was queued. English Daily Learning coverage is complete at **28/28 topics and 25/25 applications**; Chinese **6/6 and 7/7**; Malay **60/60 and 60/60**. Malay Daily Discovery now has Japanese Dictionary mappings for **93/93** approved words. Chinese Discovery has **10/93** characters mapped and English Discovery has **10/93** direct Japanese records (plus two Dictionary-backed words). Current Dictionary sample mappings: 26 English, 31 Chinese, 93 Malay headwords; permanent Lesson sample mappings: 6 English, 3 Chinese, 5 Malay IDs. Complete Dictionary/Lesson coverage, remaining English/Chinese Discovery, Quiz/EducationTile banks and RPC support remain outstanding. Five Malay source answer-key fixes remain regression-tested. No Production/Staging writes, migrations, Japanese activation, preview, merge or deployment occurred; Japanese remains hidden.

**Confirmed owner direction:**
- Everyday Japanese organized around JLPT N5–N1.
- Japanese integration with English, Simplified Chinese and Malaysian Standard Malay in all relevant learning/translation directions.
- ChatGPT is responsible for maximizing practical content accuracy during development using reliable research, deterministic validation and AI-assisted screening. Human expert review occurs gradually after the update is live and is never a development, merge or deployment blocker.
- No new paid/recurring service, pre-release human-review gate, or implied Japanese course launch.

**Finalized six phases:**
1. Reconfirm code/backend dependencies and establish comparable Windows Edge/Chrome browser and installed-PWA performance baselines.
2. Improve only measured performance bottlenecks and verify like-for-like results.
3. Generalize multilingual architecture and the Japanese-connected language-pair integration while preserving existing en/zh/ms behaviour.
4. Define and validate Japanese linguistic data, Unicode, IME, search and tokenizer foundations.
5. Implement development-stage content QA/provenance design, source licensing review and complete backend migration impact/rollback design.
6. Run focused cross-language/Japanese fixture regression, PWA/cache/artifact checks and release readiness.

**Key safeguards and acceptance boundaries:**
- Japanese remains hidden/inactive during U3.10; full Japanese content launch belongs to U4.0.
- Use one cumulative U3.10 application branch from then-current `main`, only after explicit implementation authorization. No phase branches.
- No pre-release human-review queue or human-approval status. Deterministic validation applies to every new/changed record; AI screening is not expert certification.
- Performance targets must follow measured baselines; do not claim gains from source-size estimates alone.
- Preserve existing courses, account isolation, saved words, progress, allowances, active sessions and PWA public-only cache boundaries.
- No Staging/Production writes or migrations, preview, Production merge or deployment without the applicable explicit owner approval. No paid recurring service or new personal-data collection/retention without approval.
- Implementation authorization was subsequently given on 2026-12-14. The first implementation checkpoint is recorded in [U3.10 implementation kickoff](conversation-archive/2026-12-14-u3-10-implementation-kickoff.md).
- A single cumulative application branch, `u3.10-japanese-preparation-performance`, remains the implementation branch; latest application checkpoint head: `7a69a07eed2cfe39a995808196e953b3cd077789`; latest diagnostic-only branch head at the previous checkpoint: `19a69f2bbe072be266f7b3fe30c9a33e7229435a`. Draft PR #58: https://github.com/WhiteWingCat/swiftdictionary/pull/58. No phase branches. PR base remains `626328436fb761da271a4dce11d0f78a7bd4840d`, while current main is `e70d974e09da6ab41b473e1c1ec7a6f45081537d`; reconcile the five later main commits before any merge.
- Phase 1 repository and read-only Supabase dependency audit completed. Language registration is generic but selectors, content loaders, Quiz/Games paths and several database constraints/functions remain hard-coded to `en`, `zh`, `ms`. Staging's `public.languages` table is older/different from Production (only `code` and `is_active`, versus Production's additional `name` and `native_name`); schema reconciliation is required before any future Staging migration.
- Completed the read-only Production/Staging backend language migration impact and rollback design: [U3.10 backend language migration impact](conversation-archive/2026-12-14-u3-10-backend-language-migration-impact.md). Critical finding: Production's active-only `languages` SELECT policy does not prevent an authenticated owner from writing an inactive-but-existing language code into `user_preferences`; its foreign keys check code existence and the existing timezone trigger does not check `is_active`. A separate server-side preference write guard is required before any inactive `ja` catalogue row is inserted. The design inventories the language CHECK constraints, FKs, RPC/function routes, triggers, RLS invariants, Staging schema drift, additive rollout and data-preserving deactivation rollback.
- Implemented an internal Japanese registry profile (`ja`) with `status: inactive` and every user-facing feature capability disabled. Existing selectors remain en/zh/ms; the content loader rejects inactive Japanese before requesting assets.
- Added a Japanese mixed-script Dictionary adapter with NFC source preservation, NFKC search-only compatibility folding, kana/kanji/reading/pronunciation/romaji/alias search fields, Japanese locale sorting and browser-native `Intl.Segmenter` word segmentation. It does not claim POS tagging, lemmatization, conjugation analysis or reading extraction; no third-party tokenizer was imported.
- Extended Japanese Dictionary search to include `phonetic`, explicit `searchForms`, authored inflected `forms` and morphology forms. The content-package adapter now preserves Japanese readings, furigana, part-of-speech tags, conjugation class, JLPT metadata, forms and examples instead of dropping these fields. Added a Japanese search-index integration test and package-adaptation assertions.
- Added IME composition-aware Dictionary input handling so intermediate candidates do not filter and composition completion triggers the final render.
- Added behavioral IME event-order regression for compositionend-before-final-input and final-input-before-compositionend. A real Chromium browser spec now also checks actual Japanese NFC/search folding, browser-native `Intl.Segmenter` tokenization and both IME event orders; latest targeted browser workflow [#49267527327](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49267527327) passed 29/29 on the latest application head.
- Generalized content-package translation target enumeration to registered language metadata, retained compatibility fallback for legacy registry mocks, added generic headword translation maps and collision-safe Unicode code-point IDs.
- Added an inactive Japanese content manifest with zero content assets and all six directed planned pairs (ja↔en, ja↔zh, ja↔ms). Added a Japanese content contract and deterministic validator for NFC source text and support translations, kana readings, explicit aligned furigana, estimated JLPT bands, verb/adjective conjugation classes, headword/sense/example translations, unique entry/sense IDs and separate per-target translation provenance. Japanese source→en/zh/ms requires `translationProvenance.{target}`; incoming en/zh/ms→ja requires headword `translationProvenance.ja` and sense-level `senses[].translationProvenance.ja`. The package registry now registers all six directions and rejects missing/generic provenance for Japanese-connected pairs before writing any translation record, while retaining legacy single-record provenance for non-Japanese pairs. Human review is optional and only recorded as post-release follow-up; the test fixture is not shipped.
- Added an AI-led Japanese screening checklist covering readings, okurigana, conjugation, transitivity, particles, register, false friends, translation quality and estimated JLPT rationale. Official JLPT N5–N1 vocabulary/kanji/grammar lists are not published; bands remain estimated curriculum placements.
- Replaced generic supplemental translation-asset fallback with an explicit directed-pair map for currently shipped en→ms and zh→ms assets. Planned Japanese pairs have no asset paths until content exists, preventing speculative requests such as `malay-dictionary-translations-ja.js`.
- Corrected language metadata to match live Production: Malay has 867 Dictionary headwords, 120 Topics, 120 Applications, 93 Discovery entries and 240 approved Quiz questions; Chinese-to-Malay Quiz support has 208 translation records and is available for live community review. Human linguistic review is post-release, not a development gate.
- Refined existing Malay Quiz model provenance: exact Argos en-ms 1.9 and zh-en 1.9 packages are identified by the Argos maintainer's model-origin breakdown as OPUS-MT CC BY 4.0, distinct from Argos Open Tech-trained MIT/CC0 models. Source/manifest record CC-BY-4.0 with attribution review pending; exact package README/NOTICE and upstream corpus terms still require verification. No new model package was imported.
- Added a focused performance optimization in `js/core/content-loader.js`: the English Dictionary base asset loads first, then independent expansion/category/detail/translation assets are requested concurrently using dynamic scripts with `async=false` to preserve ordered execution. Package merge waits for the complete group; the legacy category-filter script remains after package merge.
- The Windows Production baseline using branded Chrome Stable and Edge completed [#49260293542](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49260293542): median cold full-Dictionary readiness was 1,970 ms Chrome / 1,155 ms Edge; median cold transfer ~557 KB and decoded bodies ~3.20 MB. Warm full-Dictionary readiness and search interactions were also recorded. This is hosted-runner normal-browser data, not the owner's PC or installed-PWA mode.
- Controlled main-vs-U3.10 A/B [#49260293326](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49260293326) under the same 50 ms / 10 Mbps down / 5 Mbps up mock profile found the six-request cap reduced median cold full-Dictionary readiness by ~21.3% Chrome and ~20.0% Edge. However, JS heap rose ~15.3% Chrome / ~13.8% Edge, warm reloads were mostly slower and search results were mixed. The six-request setting was not accepted as final.
- Reduced `MAX_CONCURRENT_ASSET_LOADS` from six to four and updated its bounded-concurrency test. Four-cap U3.10 focused regression passed 65/65 on head `1671368b30b7e62c0c1654df4b11b4048e1207ad`. Controlled four-cap A/B [#49267364382](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49267364382) was still installing browser automation at this checkpoint; no four-cap performance conclusion is available.
- Corrected legacy Dictionary package adaptation to preserve top-level examples across all languages and validate translated examples nested under senses. Added a regression proving missing Japanese-pair example provenance is rejected before any sense translation record is registered. Latest focused language/Japanese suite [#49267527156](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49267527156) passed 65/65.
- On latest head, U3.6 English Dictionary/Lessons/Daily Learning and detail, U3.7 Malay content, U3.8 Premium, U3.9 PWA, Cloudflare build routing, U2.7 Chinese filters and U2.9 English QA passed. U3.5 Chinese Dictionary, U3.7 targeted integration and Quiz database foundation were still running; recheck exact-head status. The earlier targeted browser run [#49266992665](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49266992665) passed 29/29 including Japanese IME, but predates the four-cap change.
- PR #58 was already open as a draft. Its connected Cloudflare Pages integration automatically ran and passed a PR check after branch updates; this was not an owner-requested preview and no preview URL was opened or used for acceptance. No Supabase Staging/Production writes, migrations or configuration/data changes occurred. No Production merge/deployment was performed.
- The four-request A/B [#49267364382](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49267364382) completed successfully. In its controlled local mock run, time until Dictionary data arrays existed was 4,397→3,439 ms Chrome and 4,246→3,439 ms Edge (main→U3.10); warm data-array reloads were generally slower. This is not full interactive readiness.
- Measurement methodology correction: the current collector waits only for base/expansion/batch globals, not for content-package merge, search-index build, final grid render or search.enabled. The control metric is visibility, not enabled state. Therefore previous values labelled full Dictionary readiness/search input-to-paint are provisional data-array/control-visibility proxies. Do not claim an end-user speedup or use search/heap comparisons as final. Correct the collector to wait for search.disabled === false and dictionaryPage aria-busy === false (after package merge/render), then repeat cold/warm/search measurements with multiple samples. See [U3.10 follow-up batch 02](conversation-archive/2026-12-14-u3-10-follow-up-batch-02.md).
- Branded Chrome CPU profile [#49259151405](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49259151405) and main-thread trace [#49259160480](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49259160480) remain inconclusive: Chrome trace showed a 466 ms Layout, while Edge showed a 1,220 ms RunTask with only ~74 ms Layout. No stable selector/component was identified; do not refactor inline JS/CSS based on these single-run results.
- Exact-head checks on `1671368b30b7e62c0c1654df4b11b4048e1207ad`: U3.10 foundation 65/65, U3.7 targeted Chromium 29/29, U3.5 Chinese Dictionary, U3.6 English Dictionary/Lessons/Daily Learning and detail, U3.7 Malay content, U3.8 Premium, U3.9 PWA, Cloudflare build routing, U2.7 Chinese filters, U2.9 English QA, and Quiz database foundation including disposable local Supabase Auth/RPC integration all passed. The separate `Workers Builds: swiftdictionary-testing` check is an obsolete/disconnected target and is not the configured Pages deployment path.
- Operational correction: the U3.10 follow-up archive was briefly committed to main by a create-file call that omitted its branch argument (`86c4f248b45362be20a84b1656c041acbc639eee`), then deleted from main (`e70d974e09da6ab41b473e1c1ec7a6f45081537d`). Read-back confirms the archive is absent from main and present on `docs/master-development-record`. The temporary main commits changed only that archive path; no application source, README, What's New, build script or Supabase data was changed.
- Those temporary main commits triggered external build checks. The `86c4` check reported Workers Builds success for `swiftdictionary-testing` and a Cloudflare Pages unique deployment URL; the corrective `e70d` Cloudflare Pages check also reported a successful unique deployment URL. The canonical `swiftdictionary.pages.dev` hostname was not independently verified. These were unintended automated side effects, not owner-requested previews or release approvals. Do not claim the external build effects were harmless or use the unique URLs as Production evidence. No Supabase Staging/Production writes or migrations occurred.
- Corrected Windows Chrome/Edge cold/warm Production baseline [#49246157464](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49246157464): 40 JS resources, 2 stylesheets, about 3.2 MB decoded bodies and about 556 KB cold transfer. Chrome cold useful-control readiness was 4,993 ms and Edge 811 ms; warm readiness was 220–301 ms and 229–273 ms. Largest decoded assets were English base Dictionary (768 KB), English expansion (489 KB), U3.6 tranche 10 (267 KB) and Supabase JS (223 KB). Hosted-runner data is not the owner's physical PC; installed-PWA mode remains unmeasured.
- Controlled local A/B [#49247930987](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49247930987) compared exact main base with U3.10 under identical mock mode and 50 ms / 10 Mbps down / 5 Mbps up. It confirmed concurrent insertion of the independent English expansion group after the base (~1,333–1,336 ms) rather than a sequential insertion waterfall on main (~3,983–6,302 ms). Warm search stayed similar; cold whole-page totals varied in opposite directions between browsers, so no overall startup-speedup claim is made.
- The performance collector is schema v2: it waits for all 17 English Dictionary batches, measures search input-to-paint without a fixed sleep, and records Long Task / Long Animation Frame script attribution where supported. Controlled A/B [#49252716968](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49252716968) completed: cold full Dictionary readiness improved from 7,082→3,208 ms in Chrome (-54.7%) and 4,522→3,759 ms in Edge (-16.9%). Search input-to-paint improved in Chrome (173→96 ms) but regressed in Edge (111→147 ms); warm results were mixed. Chrome long-task total was 2,272 ms on main vs 105 ms on U3.10; Edge recorded none on either. This is one cold sample per browser under a local mock/50 ms synthetic profile, not a general startup-speedup claim. The raw artifact is recorded in the performance archive. The anonymous Windows Production baseline [#49253802396](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49253802396) completed: Chrome cold control/full-Dictionary readiness 4,802/5,796 ms, Edge 776/1,580 ms; warm full-Dictionary readiness 248–325 ms Chrome and 325–428 ms Edge; input-to-paint 180 ms Chrome / 80.6 ms Edge; ~556 KB cold transfer, ~3.2 MB decoded, 40 JS + 2 CSS, CLS 0.0119. Chrome recorded an unattributed 1,683 ms long task; a separate CPU-profile diagnostic is needed before attributing it. The performance archive contains the raw artifact metrics and caveats. Installed-PWA mode remains unmeasured.
- Latest U3.10 language foundation regression [#49257023270](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49257023270) passed: **63 passed, 0 failed, 0 cancelled**. The refreshed legacy content-loader asset contract is back in the focused suite, including explicit directed Lessons lookup (en→zh, en→ms, zh→ms) and rejection of accidental reverse mapping. All content-loader tests pass alongside inactive Japanese gating, Unicode/search, segmentation, all six directed translation registrations, target-specific provenance and rejection of incomplete pairs without partial registry writes, Japanese package metadata preservation, NFC translations, validator CLI fixtures and both IME event orders.
- On the latest head, U3.6 English Dictionary/Lessons/Daily Learning [#49254313460](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313460) and Dictionary detail [#49254313656](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313656), U3.5 Chinese Dictionary [#49254313571](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313571), U3.7 Malay content [#49254313486](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313486) and targeted Chromium regression [#49254313547](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313547), U3.8 Premium [#49254313497](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313497), U3.9 PWA [#49254313551](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313551), Cloudflare build routing [#49254313615](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313615), U2.7 Chinese filters [#49254313503](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313503) and U2.9 English QA [#49254313498](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313498) passed. The targeted Chromium run reports 28 browser tests passed, including the Japanese IME event-order test. Quiz database foundation's validation job [#49254313485](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49254313485) passed; its separate local Supabase Auth/RPC job was cancelled before the authenticated browser tests, so those authenticated Quiz tests remain unverified on this candidate.
- U3.5 Chinese regression, U3.7 targeted integration and Quiz database-foundation runs were cancelled while a newer branch head superseded them; latest-head reruns are pending. Quiz frontend validator and release-acknowledgement test assumptions were refreshed without changing the application Quiz runtime or stylesheet.
- An exploratory U3.10 run exposed stale expectations in legacy `tests/content-loader.test.cjs` (old asset URLs and old three-language load order); it remains excluded from the focused gate and is technical debt. Current loader concurrency and directed-pair routing have dedicated maintained tests.
- Exact-head cross-feature checks on `64dd43527c30f911eaeafb68b6b2be54098b6ce3`: U3.10 language foundation (63/63), U3.7 targeted Chromium browser regression (29/29), U3.5 Chinese Dictionary, U3.6 English Dictionary/Lessons/Daily Learning and detail, U3.7 Malay content, U3.8 Premium, U3.9 PWA, Cloudflare routing, U2.7 Chinese filters and U2.9 English QA all passed. The browser run [#49257549570](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49257549570) includes Japanese IME event-order, NFC/NFKC search folding and native `Intl.Segmenter` assertions. Quiz database foundation [#49257549452](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49257549452) passed both its static job and disposable local Supabase Auth/RPC integration. The initial Production trace [#49257537579](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49257537579) and invalidation trace [#49258279029](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49258279029) used Playwright's bundled Chromium, not branded Google Chrome Stable. That Chromium showed a 1,624 ms document-root `Layout` over 162 dirty objects; Edge showed ~72 ms. The invalidation events were mostly normal initial DOM insertions; no specific expensive selector or component was identified. CPU profile v2 [#49256589546](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49256589546) likewise used bundled Chromium; its ~1,552 ms top-level `program` sample had no script ID and the 251,750-character inline script had only ~7–8 ms sampled self-time. These are preliminary Chromium-vs-Edge observations, not Chrome-vs-Edge conclusions. All baseline, A/B, CPU-profile and trace scripts/workflows now use branded Google Chrome Stable (`channel: chrome`) plus Edge (`channel: msedge`). Correct-channel reruns are in progress: A/B [#49259133155](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49259133155), Production baseline [#49259141513](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49259141513), CPU profile [#49259151405](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49259151405), and main-thread trace [#49259160480](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49259160480).
- Operational correction: a CPU-profile diagnostic file was briefly committed to `main` because a create-file call omitted its branch argument. It was immediately copied to the U3.10 branch and deleted from `main`. Main is restored at `54291ec731aabacec05dd4bbf42e6699d17987dc`; the diagnostic path is absent from main. The two temporary commits changed only the test/diagnostic script; GitHub Actions and combined-status lookups returned no runs/statuses. Cloudflare Pages' external deployment state for those commits was not independently verifiable, so no claim is made about an external build. No application source, build configuration, Supabase data or migration was changed.
- No Supabase writes/migrations, Staging or Production changes, public preview, merge or deployment occurred. Japanese learning-course activation remains reserved for U4.0; Japanese target translations for the existing courses are the U3.10 implementation scope. Human review remains post-release and is not a development gate.

- **2026-12-16 full-runtime Dictionary audit supersedes earlier coverage-complete statements:** English 810/2,414 (1,604 missing), Simplified Chinese 236/1,710 (1,474 missing), Malay 650/3,848 (3,198 missing). Earlier 206/1,680 Chinese count used an incomplete asset set. The missing-entry and source-record scripts now load the same cumulative English U3.6 batches, Chinese U3.5 tranches and Malay U3.7 word-family assets as the runtime audit; regression coverage checks their counts agree. README and in-app release notes disclose the partial coverage.
- Fixed the disposable U3.10 Quiz source fixture: its 345 approved-source references now carry the exact seeded revision numbers instead of JavaScript `undefined` values. Added a regression that verifies all 345 IDs/revisions. U3.10 language foundation run `49747283122` passed **383/383 tests** on feature head `1119f3a1952b7aa74f57b5a15aff771fd788fc40`, including the full-runtime coverage audit, 345 Quiz fixture revision mappings, 309 exact Quiz option-ID parity checks, and overlay validation (19 batch files / 705 rows).
- Refreshed the Cloudflare build-time release-notes cache key to U3.10 (`3.10.0-r1`) and corrected stale regression expectations that still pinned the public What's New version to U3.9. The Premium plan remains non-purchasable and excluded from public What's New.
- **Migration application remains a hard release gate:** exact local version-prefix comparison finds 38 local migration versions absent from the Production ledger (26 U3.10 plus 12 older) and 40 absent from Staging (26 U3.10 plus 14 older). Several older files are U3.3 preview/staging-only migrations; do not run a broad `supabase db push`. When explicitly authorized, apply only the 26 U3.10 migrations in order, Staging first then Production, capture their generated ledger versions and statement hashes, and reconcile only after exact SQL identity is proven. No U3.10 migration has been executed remotely.
- Draft PR #58 remains open; no merge to `main`, preview, or deployment has occurred. See `docs/conversation-archive/2026-12-16-u3-10-target-only-translation-and-release-audit.md` for the controlled application plan and current source-eligibility gates.

- The disposable local Supabase integration test exposed a mismatched learning-language constraint name in the U3.10 Flashcards/translation-target migration. The migration now removes both legacy names and creates the contract name `user_preferences_learning_language_supported_check`. Its full local Supabase rerun is in progress; do not claim that integration gate passed until it completes. Exact-head PWA, Premium and Cloudflare build-routing checks passed in runs `49747283128`, `49747283417` and `49747283493`.

- **Exact-head regression sweep passed on U3.10 commit `a0e6e3af0a2ad90c4f0c1ab7cd70bfe5f5b8c6ae` (2026-12-16):** U3.10 language foundation `49747737167` (383/383); local Supabase/Auth/RPC plus authenticated browser integration `49747737296`; PWA contract `49747737231`; Premium foundation `49747737299`; Cloudflare build routing `49747737297`; migration filename validation `49747737118`; Daily Learning `49747737189`; U3.7 integration/content `49747737227` / `49747737174`; U3.6 English Dictionary/Lessons/Daily Learning and Games `49747737317` / `49747737379`; U3.5 Chinese Dictionary and Phase 5 Games `49747737288` / `49747737284`; U2.6 ACL `49747737226`; U2.7 Chinese filters `49747737175`; U2.9 English Dictionary `49747737217`. All concluded successfully. The local Supabase run used disposable CI infrastructure only; it did not touch either remote environment.

### U4.0 — Japanese Expansion

Japanese language/content expansion. Detailed content and release scope to be planned after the preparation milestone.

### U4.1 — Permanent Lessons Benefits

Permanent Lessons become the route to complete topic-linked knowledge lists (terms, idioms, phrases, quotations and similar material) that may not be fully exposed through Dictionary, Quiz or Games. Completing a relevant topic unlocks its associated list. Apply consistently across courses with course-appropriate content and translations. Owner examples: “Two birds one stone” and “Rolling on the floor”. Taxonomy, completion/unlock rules, progress model and presentation remain to be designed.

### U4.2 — Quiz Add-on

Users submit their own sentence; the system translates it into the selected learning course and presents the translated sentence as randomized words for the learner to arrange. Planning must define translation/segmentation accuracy, punctuation, accepted answers, selector refresh, privacy/retention for submitted text, service cost and accessibility. No external paid translation service or new retention behaviour is pre-approved.

## 6. Documentation authority and recovery

- **Canonical current MDR:** `docs/MASTER-DEVELOPMENT-RECORD-v2.md`.
- **Legacy historical MDR:** `docs/MASTER-DEVELOPMENT-RECORD.md` (large chronological record; retain for evidence only).
- **Current roadmap decision archive:** `docs/conversation-archive/2026-12-12-roadmap-revision.md`.
- **Current U3.7 scope archive:** `docs/conversation-archive/2026-12-12-u3-7-scope-clarification.md`.
- **Archive index:** `docs/conversation-archive/INDEX.md`. `docs/conversation-archive/README.md` is a retained MDR snapshot; use `INDEX.md` for the chronological archive index.
- Historical U3.4/U3.5/U3.6 plans and archives remain reference material for their own implementation details. Do not treat old phase states, old forward roadmap lists, temporary branch names, preview URLs, test checkpoints or release candidates as current without checking this MDR and the latest relevant archive.
- For application work, start from current `main` and inspect the live source contracts; the MDR is not a substitute for repository/code inspection.
- For any release, update the application README and What's New/release notes as required by the standing workflow. Keep internal planning and archives on the MDR branch only.

## U3.9 final acceptance and merge — 2026-12-14

- Owner confirmed that offline navigation does not provide normal application use; this is intentional in the current scope because the PWA caches only allowlisted public static assets, not the app shell or private/account data. Owner also confirmed that the update notification works and that the installed app, standalone window, sign-in and internal functionality were behaving as expected.
- Published the U3.9 release summary in README and the in-app What's New manifest as Update 3.9.0. Bumped the release-notes loader cache key and corrected the Cloudflare Pages build script so it preserves the 3.9.0 release-notes URL rather than rewriting it to the prior 3.7.0 value.
- Updated historical release-version assertions in the Cloudflare build-routing, Malay release-history and Premium safety tests. Premium remains a non-purchasable preview and is not disclosed in What's New.
- Final pre-merge feature-branch head: `0a12c8b1a13c1c9ffa7108cb47a695171634d8d8`. PR #54 was squash-merged to `main` as `8ac7aa4e246f88cddd02c2099e8cdc9e0d94f009`.
- Final relevant checks passed on the release candidate: U3.9 PWA contract, Cloudflare build-routing safeguards and Premium foundation validation. Cloudflare Pages preview deployed successfully for the final pre-merge branch head at https://u3-9-pwa-implementation.swiftdictionary.pages.dev.
- No Supabase migration, production database/configuration change or Workers Builds deployment was performed. The post-merge Cloudflare Pages check (#151402884057) reports a successful deployment for the merge commit at https://7bffc1e8.swiftdictionary.pages.dev. The canonical https://swiftdictionary.pages.dev hostname was not independently verified from this session, so do not treat the unique deployment URL alone as proof that the production hostname is serving the release.
- Follow-up: measure cold/warm startup and navigation performance in Edge and Chrome before attributing the previously reported lag. Broader browser/device acceptance remains separate from this Windows-first release.


### U3.9 Daily Learning language-pool follow-up — 2026-12-14

- Owner reported that Chinese and Malay Daily Learning continued to fail at the Daily Discovery scheduler with the approved-pool 90-entry error after the initial dynamic-size correction. Owner explicitly authorized this as a bugfix and directed direct application to `main` once resolved.
- Root cause: the runtime could trust an incomplete language package snapshot. Chinese captured an empty fallback before its language content asset loaded; Malay's dictionary-derived 93-word Discovery pool could be frozen partially during initialization.
- Corrected the resolver to prefer complete live language-owned catalogues, read the live Chinese Discovery global, and rebuild Malay's approved dictionary-derived pool when scheduling. Kept the 90-entry and divisible-by-three safeguards. Bumped the lazy Daily Learning runtime cache key to `3.6.0-p21`.
- Added runtime resolver regression tests and updated the language-pool workflow and legacy Lessons UI contract test.
- Application branch `fix/daily-discovery-runtime-pool-resolution`; PR #56 squash-merged to main as `6b6e33ee78823583df56badbe11cecff9c6c187f`. Focused pool regression [#49234743857](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49234743857), Chinese Lessons/allowance checks [#49234743861](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49234743861), and U3.6 English Daily Learning validation [#49234743787](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49234743787) passed on the final PR head.
- Unrelated broad legacy workflows also failed: Quiz database-foundation's existing `index.html` inline-stylesheet-boundary assertion; its local Supabase Auth/RPC browser run's stale `release:3.6.0` acknowledgement expectation after the release advanced to `3.9.0`; and two U2.9 Premium browser assertions about an unexpected dialog/button count (30 other tests in that job passed). The changed files did not include `index.html`, Quiz, Premium or those tests. Focused language-pool, Chinese Lessons and U3.6 Daily Learning validations passed.
- No Supabase migration, Production database/RPC/configuration change or service-worker cache-policy change was needed. README and in-app release notes now describe the more precise fix.
- Latest main head including release-note documentation: `f82f350dbd84b1325c853160d25e965be0e14f39`. GitHub Actions dynamic workflow [#49235008729](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49235008729) completed successfully, but it is the GitHub Pages Jekyll build/deploy workflow, not the configured Cloudflare Pages deployment. Cloudflare Pages Production deployment was not independently verified; do not claim that the canonical Cloudflare hostname is serving the fix.
- Detailed chronology: [U3.9 Daily Learning language-pool follow-up archive](conversation-archive/2026-12-14-u3-9-daily-learning-pool-follow-up.md).


### U3.9 Cloudflare build-time Daily Learning cache override — 2026-12-14

- Owner reported that Cloudflare Pages was live but the Chinese/Malay Daily Learning fix was still absent. Root cause was confirmed in `build.sh`: its Cloudflare build rewrite changed the corrected `daily-learning.js?v=3.6.0-p21` URL back to `p20`, so production kept loading the old runtime.
- Updated the build rewrite to `p21`. Extended `tests/cloudflare-build-routing.sh` to reject the stale `p20` rewrite and verify the final feature-loader URL after both preview and production build execution.
- PR #57 [Fix Cloudflare Pages Daily Learning cache version](https://github.com/WhiteWingCat/swiftdictionary/pull/57) passed the Cloudflare build-routing regression (run [#49236190271](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49236190271)) and Cloudflare Pages preview check; it was squash-merged to main as `39a82f2ce58bbf93115589776dfe034d14cb60ac`.
- The Cloudflare Pages Production check for that merge commit subsequently completed successfully (`Cloudflare Pages: success`). This is the deployment confirmation; the separate GitHub Pages Jekyll workflow is not used as evidence for Cloudflare hosting.
- No Supabase migration or production database/configuration change was needed. Full details are appended to the [U3.9 Daily Learning follow-up archive](conversation-archive/2026-12-14-u3-9-daily-learning-pool-follow-up.md).


### U3.9 Daily Learning cache-chain follow-up — 2026-12-14

- After the `p21` runtime fix and Cloudflare rewrite, the owner reported that the browser still showed the original Daily Discovery pool error.
- Source inspection found a second stale cache layer: `index.html` and the Cloudflare build rewrite still pinned `js/core/feature-loader.js?v=3.2.1-p87`. A cached old feature loader could therefore continue requesting the old Daily Learning runtime.
- Direct-main bugfix commits (under the owner's prior explicit authorization): `0fd73215f1c1712999cef22e61a8a7769ec7d011` updates the HTML shell to `p88`; `c660372951437211c2feac68737aa58e5de88e80` updates the Cloudflare routing regression expectation; `626328436fb761da271a4dce11d0f78a7bd4840d` updates the Cloudflare build rewrite to preserve `p88`. Daily Learning itself remains `p21` in the feature-loader source.
- Read-back confirms no `p87` reference remains in `index.html`, `build.sh` or `tests/cloudflare-build-routing.sh`, and each now uses `p88` where applicable.
- GitHub push-run lookup and combined commit status returned no runs/statuses for the final direct-main commit at inspection time. Cloudflare Production deployment and authenticated browser regression remain **unverified**; do not claim the user's live-site failure is resolved until the new shell and runtime are confirmed in the live browser.
- No Supabase migration, data write, approval change or service-worker cache-policy change was made. Detailed evidence: [U3.9 Daily Learning language-pool follow-up archive](conversation-archive/2026-12-14-u3-9-daily-learning-pool-follow-up.md).


### U3.10 Japanese translation checkpoint — English Lessons and Daily Discovery (2026-12-15)

- Added Japanese translations for two further English permanent Lessons (`b-verb-combinations`, `i-perfect`) and ten English Daily Discovery vocabulary records. The direct English Discovery tranche is now 40 records.
- Added targeted tests for lesson source/practice identity and Discovery field coverage. The latest files were read back and syntax-compiled; targeted in-memory checks passed. The last full Actions pass (121/121) predates these commits; no full CI pass is claimed for the latest application head.
- Detailed files, commits and evidence: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#ninth-implementation-checkpoint--english-permanent-lessons-and-discovery-expansion-2026-12-15).
- No database writes/migrations, staging preview, Japanese activation, merge or deployment.


### U3.10 Japanese translation checkpoint — English Discovery expanded to 50 records (2026-12-15)

- Added ten Japanese English Daily Discovery vocabulary records, bringing direct English Discovery coverage to 50. The new entries include definitions, explanations, examples and usage notes, with dedicated regression assertions.
- Read-back syntax and targeted field checks passed. Latest-head U3.10 Actions run 49447658870 was queued on application commit d47087185d455e1b29b111e648c824bc81407cc1; await its result before claiming full regression for this head.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#tenth-implementation-checkpoint--english-daily-discovery-expansion-2026-12-15).
- No database writes/migrations, staging preview, Japanese activation, merge or deployment.


### U3.10 Japanese translation checkpoint — Malay Dictionary and Discovery bridge (2026-12-15)

- Added ten Japanese Malay Dictionary records, increasing reusable Malay Daily Discovery coverage from 29 to 39 of 93 words. Added regression checks for Japanese headwords, senses, definitions and examples.
- Read-back syntax and targeted runtime checks passed. Latest-head U3.10 Actions run 49447890108 is queued on application commit 2e0fd43280a91f2b953e16d1a098bee25c56a02c; no full latest-head pass is claimed yet.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#eleventh-implementation-checkpoint--malay-dictionary--daily-discovery-bridge-2026-12-15).
- No database writes/migrations, staging preview, Japanese activation, merge or deployment.


### U3.10 Japanese translation checkpoint — Malay source-sense parity correction (2026-12-15)

- U3.10 Actions run 49447890108 reported two source-sense parity failures: Malay `bahasa` and `boleh` each had two source senses but only one Japanese translation. Both entries were corrected against the actual source definitions/examples.
- Correction commit: 6a8ac0d6f84a67bb58a3bba31d8e59d163377c8d. Exact-head U3.10 Actions run 49448088419 is in progress; no latest-head pass is claimed until it completes.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twelfth-implementation-checkpoint--source-sense-parity-correction-2026-12-15).


### U3.10 Japanese translation checkpoint — full Malay Discovery coverage verified (2026-12-15)

- Corrected the prior estimate: the Japanese Malay Dictionary pack already covers all 93 approved Malay Daily Discovery source words. The five hyphenated slugs map to source headwords containing spaces; runtime Discovery uses the actual source headword for lookup.
- Removed a temporary duplicate override block that would have replaced existing multi-sense records. Expanded the regression to resolve all 93 source slugs against the real Malay Dictionary and verify Japanese headwords, exact sense counts, definitions and examples.
- Targeted in-memory audit: 93/93 source matches and Japanese records, zero missing and zero sense-count mismatches. Latest exact-head U3.10 Actions run 49448404165 is in progress on application commit 4fff3eec43c7304d925f555d6ef04205656802df.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirteenth-implementation-checkpoint--full-malay-discovery-coverage-verified-2026-12-15).


### U3.10 Japanese translation checkpoint — Malay Discovery test normalizer correction (2026-12-15)

- The first all-93 Malay Discovery Actions test failed because its test-only Unicode normalization regex was over-escaped and removed the letter `u` from ASCII words such as `bantu`. This was a test harness defect, not a missing dictionary record.
- Simplified the test helper to the runtime's actual ASCII slug normalization. Correction commit: c864796eb43b4dd15502776c6e3013be634c16a5.
- The independent source-to-pack audit remains 93/93 with exact sense parity. Await the new exact-head Actions run before marking the test complete.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#fourteenth-implementation-checkpoint--full-catalogue-test-harness-correction-2026-12-15).


### U3.10 Japanese translation checkpoint — exact-head regression passed (2026-12-15)

- Exact-head U3.10 Actions run 49448663961 passed **133/133 tests**, 0 failed, 0 skipped, on application commit c864796eb43b4dd15502776c6e3013be634c16a5.
- The run includes the full 93-word Malay Daily Discovery Japanese Dictionary bridge and exact source-sense parity assertions. The Japanese content validator's empty-corpus readiness and test fixture checks also passed; no shipped corpus was validated by that validator.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#fifteenth-implementation-checkpoint--exact-head-regression-green-2026-12-15).
- No database writes/migrations, staging preview, Japanese activation, merge or deployment.


### U3.10 Japanese translation checkpoint — Chinese Daily Discovery 60/93 (2026-12-15)

- Added ten Japanese Chinese Daily Discovery character translations, increasing coverage from 50/93 to 60/93. The new records include Japanese meanings, examples, tips and related-word notes.
- Exact-head U3.10 Actions run 49448911905 passed **134/134 tests**, 0 failed, 0 skipped, on application commit 1c86f75f7fceef70d5e142ab45776ddaf33051a0.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#sixteenth-implementation-checkpoint--chinese-daily-discovery-expanded-to-6093-2026-12-15).
- No database writes/migrations, staging preview, Japanese activation, merge or deployment.


### U3.10 Japanese translation checkpoint — Chinese Daily Discovery 70/93 (2026-12-15)

- Added ten further Japanese Chinese Daily Discovery character records, increasing coverage to 70/93 with source example counts preserved and polyphonic readings explained where relevant.
- Exact-head U3.10 Actions run 49449099421 passed **135/135 tests**, 0 failed, 0 skipped, on application commit 417d18ef1ee534dd7d9064a85c3791c61313a762.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#seventeenth-implementation-checkpoint--chinese-daily-discovery-expanded-to-7093-2026-12-15).
- No database writes/migrations, staging preview, Japanese activation, merge or deployment.


### U3.10 Japanese translation checkpoint — Chinese Daily Discovery 80/93 (2026-12-15)

- Added ten further Japanese Chinese Daily Discovery records, bringing coverage to 80/93. Thirteen source characters remain.
- Syntax and targeted in-memory checks passed. Exact-head U3.10 Actions run 49449305673 is queued on application commit e969e0b69f3b13024c7bd1665317a1bb30c8261c; await completion before claiming the 80/93 checkpoint's full regression.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#eighteenth-implementation-checkpoint--chinese-daily-discovery-expanded-to-8093-2026-12-15).


### U3.10 Japanese translation checkpoint — Chinese Discovery 80/93 regression passed (2026-12-15)

- Exact-head U3.10 Actions run 49449305673 passed **136/136 tests**, 0 failed, 0 skipped, on application commit e969e0b69f3b13024c7bd1665317a1bb30c8261c.
- The run includes source-linked checks for the 80/93 Chinese Daily Discovery tranche.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#nineteenth-implementation-checkpoint--8093-chinese-discovery-regression-passed-2026-12-15).


### U3.10 Japanese translation checkpoint — Chinese Daily Discovery complete (2026-12-15)

- Added the final thirteen Japanese Chinese Daily Discovery records, completing **93/93** approved source characters. The full-catalogue test verifies Japanese text and source example-count parity for all 93 entries.
- Exact-head U3.10 Actions run 49449622647 passed **138/138 tests**, 0 failed, 0 skipped, on application commit 97f4018a1aee44a74feadb1a8956445a2b7481e9.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twentieth-implementation-checkpoint--chinese-daily-discovery-completed-2026-12-15).
- No database writes/migrations, staging preview, Japanese activation, merge or deployment.


### U3.10 Japanese translation checkpoint — English Daily Discovery 60 records (2026-12-15)

- Added ten Japanese English Daily Discovery entries, increasing direct English Discovery coverage to 60 records.
- Syntax and targeted content checks passed. Exact-head U3.10 Actions run 49449855527 is queued on application commit 28627732988c7388074ba87a2db7bee9e3d05c0b; await completion before claiming full regression for this checkpoint.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-first-implementation-checkpoint--english-daily-discovery-expanded-to-60-2026-12-15).


### U3.10 Japanese translation checkpoint — English Discovery 60-record regression passed (2026-12-15)

- Exact-head U3.10 Actions run 49449855527 passed **139/139 tests**, 0 failed, 0 skipped, on application commit 28627732988c7388074ba87a2db7bee9e3d05c0b.
- The run covers the new English Discovery tranche. Chinese and Malay Discovery each remain at 93/93 Japanese coverage.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-second-implementation-checkpoint--english-discovery-60-record-regression-passed-2026-12-15).


### U3.10 Japanese translation checkpoint — English Daily Discovery 70 records (2026-12-15)

- Added ten Japanese English Daily Discovery records, increasing direct English coverage to 70.
- Syntax and targeted content checks passed. Exact-head U3.10 Actions run 49450114474 is pending on application commit eb4d061779eed71c5a4733b4ffb26810b868e2c9; await completion before claiming full regression for this checkpoint.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-third-implementation-checkpoint--english-daily-discovery-expanded-to-70-2026-12-15).


### U3.10 Japanese translation checkpoint — English Discovery 70-record regression passed (2026-12-15)

- Exact-head U3.10 Actions run 49450114474 passed **140/140 tests**, 0 failed, 0 skipped, on application commit eb4d061779eed71c5a4733b4ffb26810b868e2c9.
- Direct English Daily Discovery Japanese coverage is 70 records; Chinese and Malay Discovery each remain at 93/93.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-fourth-implementation-checkpoint--english-discovery-70-record-regression-passed-2026-12-15).


### U3.10 Japanese translation checkpoint — English Discovery 80-record regression passed (2026-12-15)

- Exact-head U3.10 Actions run 49450361863 passed **141/141 tests**, 0 failed, 0 skipped, on application commit f164d63f47a7aaa37567809c87b898d0a445a6dc.
- Direct English Daily Discovery Japanese coverage is 80 records; Chinese and Malay Discovery each remain at 93/93.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-fifth-implementation-checkpoint--english-discovery-80-record-regression-passed-2026-12-15).


### U3.10 Japanese translation checkpoint — English Daily Discovery complete at 95/95 (2026-12-15)

- Added the final five Japanese English Daily Discovery records, including the suffix and collocation usage insights. Direct English coverage is now 95/95; Chinese and Malay remain 93/93 each.
- Added an all-95 source-linked regression for Japanese titles, bodies, definitions/examples/tips and usage-insight examples. Read-back syntax and targeted coverage checks passed.
- Exact-head U3.10 Actions run 49450719518 is queued on application commit a1926b18b7ff371c45cdda00ecfe488f4460bada; await completion before claiming full regression.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-sixth-implementation-checkpoint--english-daily-discovery-completed-at-9595-2026-12-15).


### U3.10 Japanese translation checkpoint — all Daily Discovery catalogues complete

- English 95/95, Simplified Chinese 93/93 and Malaysian Standard Malay 93/93 Daily Discovery catalogues now have Japanese translation coverage.
- Exact-head U3.10 Actions run 49450719518 passed **143/143 tests**, 0 failed, 0 skipped, on application commit a1926b18b7ff371c45cdda00ecfe488f4460bada.
- This milestone covers Daily Discovery only; full Dictionary headword, permanent Lesson, Quiz, EducationTile and UI localization coverage remain open.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-seventh-implementation-checkpoint--all-three-daily-discovery-catalogues-regression-green-2026-12-15).


### U3.10 Japanese translation checkpoint — English permanent Lessons complete (2026-12-15)

- Added Japanese translations for the remaining nine English permanent Lessons. English permanent Lesson coverage is now **17/17**.
- The new source-linked regression checks all lesson fields and every practice prompt/option, preserving source practice counts, option counts and answer indexes.
- Exact-head U3.10 Actions run 49451272743 passed **144/144 tests**, 0 failed, 0 skipped, on application commit 0dc107ee0edf8aeb83168f40aea0dd5295ac4d3f.
- Daily Discovery remains complete across English (95/95), Chinese (93/93) and Malay (93/93).
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-eighth-implementation-checkpoint--english-permanent-lessons-completed-2026-12-15).


### U3.10 Japanese translation checkpoint — Simplified Chinese permanent Lessons 8/72

- Added Japanese translations for five additional Simplified Chinese permanent Lessons. Coverage increased from 3/72 to 8/72.
- Each lesson preserves its six practice items, four options and answer indexes. Syntax and source-linked checks passed.
- Exact-head U3.10 Actions run 49451660694 is pending on application commit ec4f81a4d35e89df7ba523c5754b4f3b20a09e09; await completion before claiming full regression.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#twenty-ninth-implementation-checkpoint--simplified-chinese-permanent-lessons-872-2026-12-15).

### U3.10 Japanese translation checkpoint — Simplified Chinese permanent Lessons 13/72

- Added five Japanese Chinese beginner Lesson translations and source-linked regression coverage; coverage is 13/72.
- The first run exposed an immutable-registry extension bug. The implementation now clones the existing frozen Chinese map and publishes a new frozen registry; an explicit immutability assertion was added.
- Corrective application commits: `805c01f68a5d88e1a9c811f7b3164509c8d10212` and `b65af88fca541f57c4938a7610fd144af7f5423d`. Exact-head regression is still required; do not claim the failed run 49453258988 as a pass.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirtieth-implementation-checkpoint--five-more-chinese-permanent-lessons-added-2026-12-15).

# SwiftDictionary — Master Development Record v2

**Status:** Canonical, current development reference  
**Established:** 2026-12-12  
**Supersedes:** `MASTER-DEVELOPMENT-RECORD.md` (retained as the unedited historical record; not authoritative for current status or forward scope).

This version intentionally contains only durable development instructions, verified current project facts, active risks and the owner-approved roadmap. Detailed implementation chronology, old checkpoints, superseded plans and historical test logs remain in the legacy MDR and dated conversation archives. When they conflict with this file or a later explicit owner decision, this file and the latest owner decision govern.

## 1. Project identity and operating principles

- Repository: `WhiteWingCat/swiftdictionary`.
- SwiftDictionary is a personally operated vocabulary-learning project intended to be free and globally accessible, with an intended audience of 16+.
- Supported learning courses include English, Simplified Chinese and Malaysian Standard Malay. U3.10 adds Japanese as a hidden target translation language for all three existing courses; the Japanese learning course remains a future roadmap course.
- Core principles: useful language learning, privacy-first/minimal data collection, accessibility, accurate language content, account isolation, low operating cost and no unnecessary tracking.
- Dictionary word-grid search remains free and unlimited. It must never be restricted by subscription allowances.
- Prefer free/current infrastructure. Do not introduce recurring paid services, paid Supabase database backups, paid Supabase development branches or TinyFish without explicit owner approval.
- Do not collect raw practice answers or word-level activity unless a separately approved feature genuinely requires it and its privacy/retention design is approved.
- AI-assisted content is not native-speaker certified unless independent editorial review is explicitly completed and recorded.

## 2. Standing development rules — highest priority

Read and apply this section before other project documents. A newer explicit owner decision supersedes an older decision only to the extent stated.

1. **Legal, privacy and licensing review.** For each new feature or expansion, assess Malaysia-specific and general legal/privacy risks, including PDPA applicability, international users, age-related obligations, cross-border processing, content licensing and consumer/payment rules as relevant. This is a risk review, not legal advice or a compliance certification.
2. **Preserve existing functionality.** Protect authentication, sign-out, account switching, account-isolated saved words, cross-device synchronisation, language preferences, Dictionary search and Chinese stroke-order functionality. Preserve existing user progress and sessions unless a separately approved change requires otherwise.
3. **Unlimited Dictionary.** Never put Dictionary word-grid search behind subscription limits.
4. **Sequential analysis.** Break large audits and content work into manageable, validated steps. Prefer meaningful batches over repeated tiny batches.
5. **Consolidated deliverables.** Do not produce intermediate ZIPs for small batches. Accumulate a phase's work, validate the consolidated result and provide one final package only when requested.
6. **Cost constraints.** Prefer safe, low-cost/free approaches. Do not assume paid infrastructure, Supabase branching or paid third-party services are available or approved.
7. **Production gates.** No Production deployment, Production database write/migration, destructive database action or merge to `main` without explicit owner approval for that action. Inspect migration history and live schema first. Never expose service-role credentials or OAuth client secrets.
8. **Evidence-led claims.** Distinguish static checks, unit/content validation, mocked browser tests, real browser tests, live Staging/Production validation, migration application and deployment. One does not imply another. Never claim completion without verifiable evidence.
9. **Release naming.** After v19, release ZIP names follow `SwiftDictionary Update X.Y.Z` (X major feature, Y additions, Z emergency quick patch).
10. **Documentation and branch separation.** For every meaningful development session, update this canonical MDR, create a dated structured archive in `docs/conversation-archive/`, and update that directory's README index, all on `docs/master-development-record`. Record owner decisions, scope, implementation, exact branch/commit/PR, evidence including failures/corrections, risks and recovery point. Archive only relevant user-visible project information; never include hidden reasoning, credentials, secrets or unrelated personal data. Treat repository documentation as potentially public. `main` contains production website/source only: never merge MDRs, archives or internal plans into it. Documentation-only commits stay on `docs/master-development-record`. Application work for one update/release must use exactly **one application feature branch**, created from the current `main`. Keep every phase, workstream, subtask, feedback pass, polish change, fix and QA correction belonging to that update on this same branch. **Never create a separate branch per phase or subtask.** Before creating a branch, inspect the branch inventory and reuse the existing active branch for that update if one already exists. Create another application branch only for a genuinely separate, independently authorized update after the prior update's branch is closed/merged, or when the owner explicitly directs otherwise. The historical U3.4 cumulative branch was an owner-approved exception to the older workflow; the one-branch-per-update rule is now the default. Close/delete obsolete branches or PRs only after confirming no unmerged work will be lost.
11. **Course/translation refresh and QA.** When either learning-course language or translation language changes, verify affected pages and dependent content refresh without unrelated navigation or stale labels, explanations, feedback or cached content. Test both controls, switching in both directions and returning to prior selections. Verify complete, context-appropriate translations for the selected language pair; a changed label alone is not proof. Include these checks in affected feature regression.
12. **Performance and scalability.** Keep the initial shell and Dictionary path lean. Lazy-load feature-specific JS/CSS and only the selected language package and active feature content. Keep language datasets independently packaged; do not download unused languages. Use indexed/partitioned/sharded retrieval for large dictionaries. Reuse immutable versioned public assets safely; keep HTML revalidating; never put private account data in shared public caches. For major feature/language expansions, compare cold and warm desktop/mobile behaviour under constrained CPU/network where tooling permits: HTML and compressed transfer size, JS/CSS/data bytes, requests, startup/navigation timing, long tasks, layout shift, DOM growth and heap/memory. Compare like-for-like baselines and state synthetic-lab limitations. Do not claim performance gains from source inspection or raw file-size estimates alone. No new recurring paid service without explicit approval.
13. **Production artifact hygiene.** Keep the deployed Pages artifact limited to live runtime assets, required public pages and legal notices. Tests, fixtures, draft content, internal docs and migration sources may remain in Git for maintenance but must not be shipped/downloaded by users unless runtime use is proven. Retire dead runtime code only after dependency review. Keep QA/mock tooling out of production downloads. Revisit asset inventory when the build pipeline or asset graph changes.
14. **Page lifecycle and loading.** Do not allow interaction until destination feature assets/content are ready. Block input while route work is pending and show accessible localized loading UI when perceptible, without flashing on fast cached transitions. Release page-owned observers, subscriptions and timers safely when inactive. Preserve unfinished lessons, Quiz sessions, timed-game state and account isolation. Do not claim DOM/resources are unloaded unless actually released. Server-authoritative timers require backend enforcement and explicit migration approval; browser-only pause/resume is insufficient.
15. **Risk-based regression.** Focused regression is the default for the changed feature, modified scripts/components, direct dependencies and critical flows. Cross-feature regression is required when shared components, data contracts, selectors, auth or common workflows are affected. Full regression is reserved for credible application-wide impact (major architecture/auth/account/database changes or a risk-justified release gate). Before testing, map changed files, dependencies, behaviours, existing coverage and smallest useful manual checks. Run targeted tests first. Do not rerun a failing broad suite without inspecting logs and establishing why another attempt may differ. Classify failures as application, test, infrastructure/environment or inconclusive. Record each relevant check as Passed, Failed, Blocked, Not Applicable or Not Run, with scope, exact head and evidence. Infrastructure failure is not automatically an application defect; focused success is not full-suite success.
16. **Historical test suites are not default gates.** Keep historical tests/migrations as evidence, but do not run them for unrelated changes. Scope CI to actual file/dependency paths. Historical broad browser suites and expensive performance baselines are manual/on-demand unless a current change requires them. Do not delete historical tests or migrations merely to avoid execution. Before adding a test to a broad gate, document its purpose, runtime cost, trigger scope and dependencies.

## 3. Current architecture and environment facts

### U3.10 implementation note — nested Chinese Lesson map immutability

- The first corrective pass still referenced the frozen nested Chinese map. The final implementation clones `current.zh` before adding records and then freezes the replacement map and registry.
- Added assertions for both immutable layers. Corrective commits: `791a9bd3b40ce82ee932480f5650f11ed9f16ef0` and `460f83aea5bb2a33706b6298969915db95d33c92`.
- Exact-head regression is still outstanding; no pass is claimed.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#follow-up-correction-to-the-chinese-lesson-registry-extension).

### U3.10 regression correction — Chinese Lesson source IDs

- Exact-head run 49453682795 confirmed the new five-lesson test passed, but the older eight-lesson test used two IDs absent from the actual Chinese Lesson source catalogue.
- Replaced the stale IDs with `zh-b-greetings-introductions` and `zh-b-pronouns-basic-sentences`. The corrected test is in application commit `31e1a097d6b223413d636367fb145f67d2d80efd`.
- A successful exact-head run for the corrected fixture is still outstanding; do not claim regression green.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-first-implementation-checkpoint--chinese-lesson-regression-fixture-corrected-2026-12-15).

### U3.10 Japanese translation checkpoint — Simplified Chinese permanent Lessons 18/72

- Added five Japanese Chinese beginner Lesson translations with source-linked tests; Chinese permanent Lesson coverage is now 18/72.
- The latest exact-head regression run 49453952362 is queued on application commit `8f40da9b691c9f89d2564ea4658374ba706e4238`; await its conclusion before claiming a pass.
- English permanent Lessons remain 17/17; Malay permanent Lessons remain 5/72.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-second-implementation-checkpoint--simplified-chinese-permanent-lessons-1872-2026-12-15).

### U3.10 regression result — Chinese permanent Lessons 18/72

- Exact-head Actions run 49453952362 passed **147/147 tests**, 0 failed, 0 skipped, on application commit `8f40da9b691c9f89d2564ea4658374ba706e4238`.
- Includes Chinese permanent Lesson Japanese translation coverage through 18/72, immutable registry checks, corrected source-ID fixtures and the Japanese validator fixture.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#regression-result--simplified-chinese-permanent-lessons-1872).

### U3.10 Japanese translation checkpoint — local Malay permanent Lessons 9/9

- Added Japanese translations for the four remaining full lesson objects in `data/malay-lessons.js`; the local static Malay lesson asset is now covered 9/9.
- Exact-head run 49454228105 passed **148/148 tests**, 0 failed, 0 skipped, on application commit `309d64b0c343dd02e9ccc5ae52465f419daa2456`.
- Production's read-only `private.learning_content_catalog` contains 72 active Malay permanent-lesson IDs, but it stores only IDs/topic mappings, not lesson content. The other 63 registered IDs' source text must be located before translation; do not invent lessons from catalog IDs.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-third-implementation-checkpoint--all-local-malay-permanent-lesson-assets-translated-2026-12-15).

### U3.10 Japanese translation checkpoint — Malay permanent Lessons 18/72

- Added Japanese translations for the nine permanent Lessons in Malay expansion batch 02; Malay Lesson coverage is 18/72.
- Exact-head run 49454865279 passed **149/149 tests**, 0 failed, 0 skipped, on application commit `94dca91897dd330a2abb2cb9ffc29c40802bac16`.
- Expansion batch 03's next nine Malay Lesson translations are implemented; run 49454988454 is pending and not counted as verified.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-fourth-implementation-checkpoint--malay-permanent-lesson-expansion-02-translated-2026-12-15).

### U3.10 Japanese translation checkpoint — Malay permanent Lessons 27/72

- Added Japanese translations for all nine lessons in Malay expansion batch 03; Malay Lesson coverage is 27/72.
- Exact-head run 49455119198 passed **150/150 tests**, 0 failed, 0 skipped, on application commit `a569d12a5dfdb41e95de8769b0271c7fefef2aa6`.
- Expansion batch 04 is implemented; run 49455267006 is queued and its results are pending.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-fifth-implementation-checkpoint--malay-permanent-lessons-2772-verified-2026-12-15).

### U3.10 Japanese translation checkpoint — Malay permanent Lessons 36/72

- Added Japanese translations for all nine Malay permanent Lessons in expansion batch 04; Malay coverage is now 36/72.
- Exact-head run 49455374758 passed **151/151 tests**, 0 failed, 0 skipped, on application commit `ba24b4d576c1ffd9a01340abec256eeededb2177`.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-sixth-implementation-checkpoint--malay-permanent-lessons-3672-verified-2026-12-15).

### U3.10 regression result — Malay permanent Lessons 36/72

- Exact-head run 49455374758 passed **151/151 tests**, 0 failed, 0 skipped, on application commit `ba24b4d576c1ffd9a01340abec256eeededb2177`.
- Expansion batch 05's next nine Malay translations are implemented; run 49455597732 is queued.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#regression-result--malay-permanent-lessons-3672).

### U3.10 Japanese translation checkpoint — Malay permanent Lessons 45/72

- Added Japanese translations for all nine Malay permanent Lessons in expansion batch 05; coverage is 45/72.
- Exact-head run 49455741190 passed **152/152 tests**, 0 failed, 0 skipped, on application commit `fcf89b24fa4c72a646d50957938b2293a1d5ef0f`.
- Expansion batch 06's next nine translations are implemented; run 49455859517 is in progress.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-seventh-implementation-checkpoint--malay-permanent-lessons-4572-verified-2026-12-15).

### U3.10 Japanese translation checkpoint — Malay permanent Lessons 63/72

- Added Japanese translations for all nine Malay permanent Lessons in expansion batches 06 and 07; coverage is now 63/72.
- Exact-head run 49456310520 passed **154/154 tests**, 0 failed, 0 skipped, on application commit `4765d1e520c36aa26aec29c6216488f957453a20`.
- Only the nine records in expansion batch 08 remain in the local Malay permanent Lesson source set.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-eighth-implementation-checkpoint--malay-permanent-lessons-6372-verified-2026-12-15).

### U3.10 Japanese translation checkpoint — Malaysian Standard Malay permanent Lessons 72/72

- Added Japanese translations for the final nine lessons in Malay expansion batch 08. All **72/72** Malay permanent Lessons are now translated across the foundation asset and expansion batches 02–08.
- Exact-head run 49456614645 passed **155/155 tests**, 0 failed, 0 skipped, on application commit `431ae3cb30021c818e4e85bf98ed8743fe007803`.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#thirty-ninth-implementation-checkpoint--all-malay-permanent-lessons-translated-7272-2026-12-15).

### U3.10 Japanese translation checkpoint — Simplified Chinese permanent Lessons 27/72

- Added Japanese translations for nine additional Chinese permanent Lessons (weather, directions, requests, people, town locations, phone/messages, measure words, grammar particles and time expressions). Chinese coverage is 27/72.
- Malay permanent Lessons are complete at 72/72; English permanent Lessons are 17/17.
- Exact-head run 49456901504 passed **156/156 tests**, 0 failed, 0 skipped, on application commit `3eea3c1daab81e0454576e87c5f4c10ee7e4115b`.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#fortieth-implementation-checkpoint--simplified-chinese-permanent-lessons-2772-verified-2026-12-15).

### U3.10 Japanese translation checkpoint — Simplified Chinese permanent Lessons 36/72

- Added nine intermediate Chinese permanent Lesson Japanese translations; coverage is now 36/72.
- Exact-head run 49457155310 passed **157/157 tests**, 0 failed, 0 skipped, on application commit `b89c1f87f281ad5feccdd98b84e857c619d5db35`.
- Malay permanent Lessons remain complete at 72/72; English permanent Lessons remain 17/17.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-first-implementation-checkpoint--simplified-chinese-permanent-lessons-3672-verified-2026-12-15).

### U3.10 Japanese translation checkpoint — Simplified Chinese permanent Lessons 45/72

- Added nine further intermediate Chinese permanent Lesson Japanese translations; coverage is now 45/72.
- Exact-head run 49457553627 passed **159/159 tests**, 0 failed, 0 skipped, on application commit `5ddc1a230aa13b0debcb8709f59d654c959f3067`.
- Malay permanent Lessons remain complete at 72/72; English permanent Lessons remain 17/17.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-second-implementation-checkpoint--simplified-chinese-permanent-lessons-4572-verified-2026-12-15).






### U3.10 Japanese translation checkpoint — Dictionary expansion tranche 06

- Added 20 English and 20 Simplified Chinese Japanese Dictionary records, preserving source sense and example parity. Dictionary cache token advanced to `3.10.0-ja6`.
- Unique source-backed Japanese Dictionary coverage is now **125/810 English**, **121/206 Simplified Chinese**, and **103/103 Malay**; remaining English/Chinese source gaps are 685 and 85 respectively.
- Exact-head U3.10 run 49465297325 passed **180/180 tests**, 0 failed, 0 skipped, on application commit `f5b1cbc8c4709461c561ef5881d1b2c178cdea9f`.
- Windows Chrome/Edge UI-readiness and browser comparison runs 49464432082 and 49464432123 passed without interaction failures on earlier head `eed46d198cd9f09eab1e07d7afbdaa3288a8f041`; this is local mock-network browser evidence, not a production performance claim or verification of the latest dictionary batches.
- No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-eighth-implementation-checkpoint--englishchinese-dictionary-tranche-06-and-windows-browser-checks-2026-12-15).

### U3.10 Japanese translation checkpoint — Dictionary expansion tranche 05 and coverage accounting

- Added 20 source-missing English and 20 source-missing Simplified Chinese Japanese Dictionary records, preserving multi-sense and example counts. Dictionary cache token advanced to `3.10.0-ja5`.
- De-duplicated source inventory now reports **105/810 English** and **101/206 Simplified Chinese** Japanese Dictionary headwords; Malay remains **103/103**. This accounting does not count duplicate record overrides as new source coverage.
- Exact-head U3.10 run 49465050116 passed **179/179 tests**, 0 failed, 0 skipped, on application commit `59361f8eb6fb4182b847096596f1ee4810c0bc8a`.
- No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-seventh-implementation-checkpoint--englishchinese-dictionary-tranche-05-and-coverage-accounting-2026-12-15).

### U3.10 Japanese translation checkpoint — Dictionary expansion tranche 04

- Added 20 English and 20 Simplified Chinese Japanese Dictionary entries, preserving multi-sense/example parity. Across tranches 02–04 after checkpoint 43, 43 additional English and 48 additional Chinese records were added.
- Japanese Dictionary cache token advanced to `3.10.0-ja4`.
- Exact-head U3.10 run 49464440552 passed **177/177 tests**, 0 failed, 0 skipped, on application commit `d49a01684adea0981a3257d6dc9ee4d451f0fed6`.
- No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-sixth-implementation-checkpoint--japanese-dictionary-expansion-tranche-04-2026-12-15).

### U3.10 Japanese translation checkpoint — Flashcards and EducationTile integration

- Added Flashcards resolver tests for Japanese Dictionary support across English, Chinese and Malay learning courses, including custom-card translation fallback; verified EducationTile Japanese labels and translation markup.
- Exact-head U3.10 run 49464147275 passed **176/176 tests**, 0 failed, 0 skipped, on application commit `83999671039f364c3876e53f230dac28ddb3ac79`.
- This verifies Flashcards translation plumbing, not Japanese EducationTile/Quiz question-bank content; those content snapshots remain outstanding.
- No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-fifth-implementation-checkpoint--flashcards-and-educationtile-japanese-integration-regression-2026-12-15).

### U3.10 Japanese translation checkpoint — Dictionary tranche 03 and Quiz interface

- Added 13 English and 18 Simplified Chinese Japanese Dictionary records with source-linked sense/example parity tests.
- Expanded Japanese Quiz interface copy and corrected the Japanese unavailable-snapshot notice. Quiz question content still needs a Japanese snapshot/import path; no claim of question-content translation is made.
- Exact-head U3.10 run 49463911829 passed **173/173 tests**, 0 failed, 0 skipped, on application commit `fee131e94674e9bf8cb1d61758a1369250359c08`.
- No Production/Staging migration or write, staging preview, Japanese activation, merge or deployment occurred.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-fourth-implementation-checkpoint--dictionary-tranche-03-and-quiz-interface-localization-2026-12-15).

### U3.10 Japanese translation checkpoint — all permanent Lessons and Dictionary expansion

- Japanese coverage is complete for permanent Lessons: English 17/17, Simplified Chinese 72/72, Malaysian Standard Malay 72/72.
- Current Japanese Dictionary source-headword coverage: English 76/810, Chinese 71/206, Malay 103/103. Malay headword coverage is complete; sense-level and entry-level example parity remains separately tested.
- Expanded the dictionary overlay to map entry-level Japanese examples independently from sense-level examples.
- Exact-head regression for application commit 9f2c64a5094bb87caf21714f02995ab4d783d71d passed as run 49461242903: 169/169 tests, 0 failed, 0 skipped. It includes the final 72/72 Chinese permanent Lessons and the latest Dictionary overlay/example-parity changes.
- No Supabase migration/write, staging preview, Japanese activation, merge or deployment has occurred.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-third-implementation-checkpoint--japanese-dictionary-expansion-and-all-permanent-lessons-translated-2026-12-15).

### U3.10 Japanese translation checkpoint — existing-course coverage and private RPC design

- Confirmed the owner’s scope clarification: U3.10 translates the existing English, Simplified Chinese and Malaysian Standard Malay courses into Japanese; it does not expand source-language vocabulary or activate a Japanese learning course.
- Current permanent Lesson coverage: English **17/17**, Chinese **72/72**, Malay **72/72**. Current approved Daily Learning coverage: English **28 topics/25 applications**, Chinese **6/7**, Malay **60/60**; five English adaptive Revision topics are translated. Daily Discovery: English **95/95**, Chinese **93/93**, Malay **93/93**.
- Japanese Dictionary overlay coverage is **125/810 English**, **121/206 Chinese**, **103/103 Malay** existing source headwords. Remaining Dictionary work is translation coverage only.
- A read-only Production schema/RPC audit confirmed the registry and language-code constraints remain en/zh/ms across Quiz, EducationTile, Flashcards and the private learning-content catalogue. The feature branch now contains an additive private translation-overlay design; no schema change or database write was made.
- Exact-head application regression run **49465297325** passed **180/180 tests** on code commit f5b1cbc8c4709461c561ef5881d1b2c178cdea9f. Design note commit e668019e65d045a1c9c091bffb20fc854b264c14 changes documentation only.
- PR #58 remains a draft. No Production/Staging writes or migrations, staging preview, Japanese activation, merge or deployment occurred.
- Details: [U3.10 course translation scope and private RPC audit](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#forty-ninth-implementation-checkpoint--course-translation-scope-confirmation-and-private-rpc-audit-2026-12-15).


### U3.10 Japanese translation checkpoint — private Quiz, EducationTile and Flashcards integration

- Japanese remains a translation language for existing English, Simplified Chinese and Malaysian Standard Malay courses only; no source vocabulary expansion and no Japanese learning-course activation.
- Implemented private Quiz/EducationTile Japanese translation overlays, course-specific RPC selection/availability, EducationTile readiness, Flashcards custom-card and session target support, and stable translation-revision snapshots for already-started Quiz and EducationTile sessions.
- Added automated QA provenance fields to private translation overlays. AI-generated/automated-QA-passed content is not labelled as human-reviewed.
- Current private content seed: Quiz **48 rows** (English 18, Chinese 18, Malay 12); EducationTile **144 rows** (48 per course). EducationTile has 12 rows per Q/T/L/B type per course against a 30-per-type readiness threshold; Quiz content remains below the full availability thresholds. More translation batches are required before those features can be enabled for Japanese.
- Four EducationTile batches screened approved source prompts; several malformed source prompts were excluded in favour of valid approved alternatives.
- Exact-head run **49472054532** passed **240/240 tests** on feature head bd31cbd611f0908c926a40f2a8cfdd3a0607d085.
- Thirteen additive migration files are prepared on the feature branch only; no Production/Staging migration or write, staging preview, Japanese activation, merge or deployment occurred.
- Details: [Fiftieth implementation checkpoint — private Quiz, EducationTile and Flashcards Japanese integration](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#fiftieth-implementation-checkpoint--private-quiz-educationtile-and-flashcards-japanese-integration-2026-12-15).


### U3.10 Japanese translation checkpoint — Quiz and EducationTile content tranches

- Added the third private Quiz translation batch: **72 unique Japanese overlays** total (English 27, Chinese 27, Malay 18). Content remains below the existing availability thresholds.
- Added the fifth EducationTile translation batch: **180 unique Japanese overlays** total (60 per existing course), with 15 translations per Q/T/L/B type per course against the 30-per-type readiness threshold.
- Cross-batch tests verify unique canonical source question IDs and preserve source option IDs. Quiz/EducationTile translation-revision snapshots preserve the selected translation for existing sessions.
- English Dictionary tranche 02 refines ten existing Japanese translations (abundant, accept, access, accurate, achieve, active, actually, adapt, add, advice); all ten were already covered by earlier tranches, so unique coverage remains **125/810 English, 121/206 Chinese, 103/103 Malay**. Required Japanese breakdown/related fields were completed after regression caught their absence.
- Exact-head regression run **49473215583** passed **253/253 tests** on feature head 0b17ecfea4e0ebca8189d04551f8a94cc6f2f31f.
- PR #58 remains draft; no Production/Staging writes or migrations, preview, Japanese activation, merge or deployment occurred.
- Details: [Fifty-first implementation checkpoint — Quiz batch 03, EducationTile batch 05 and English Dictionary refinement](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#fifty-first-implementation-checkpoint--quiz-batch-03-educationtile-batch-05-and-english-dictionary-refinement-2026-12-15).


### U3.10 Japanese translation checkpoint — EducationTile batch 06 and coverage correction

- EducationTile now has **216 unique Japanese overlays** (72 per existing course), with 18 per Q/T/L/B type per course against a 30-per-type readiness threshold. Six-batch regression checks all 216 canonical question IDs are unique.
- Quiz remains at **72 unique overlays** (English 27, Chinese 27, Malay 18), below the availability thresholds.
- Corrected runtime-backed Dictionary unique coverage: **128/810 English, 121/206 Chinese, 103/103 Malay**. English tranche 02's ten headwords are refinements of existing entries; tranche 07's 20 records include 17 overrides and three net-new unique headwords (colleague, comfort, communicate). No duplicate overrides are counted as new coverage.
- Japanese breakdown/related fields were completed for all ten tranche 02 refinements after regression identified missing detail fields.
- Exact-head run **49473765552** passed **258/258 tests** on feature head 61426682117825915b69cdeaae03f1366fe779ec.
- PR #58 remains draft. No Production/Staging writes or migrations, preview, Japanese activation, merge or deployment occurred.
- Details: [Fifty-second implementation checkpoint — EducationTile batch 06 and corrected Dictionary coverage](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#fifty-second-implementation-checkpoint--educationtile-batch-06-and-corrected-dictionary-coverage-2026-12-15).



### U3.10 Japanese translation checkpoint — complete Simplified Chinese Dictionary coverage (2026-12-15)

- Completed all remaining Simplified Chinese Dictionary translations in four source-backed tranches (85 additional unique headwords). Runtime-backed coverage is now **206/206 Chinese**, with zero missing records. All added records preserve source sense counts and sense-level example counts, include Japanese headwords/structure/related-word details, and separately preserve entry-level examples. The polyphonic character 背 has two reading-specific senses.
- Current unique Japanese Dictionary coverage: **148/810 English**, **206/206 Chinese**, **147/650 Malaysian Standard Malay**. Remaining source headwords: 662 English and 503 Malay.
- Private content overlay validation covers 19 migration files and 705 rows: 345 Quiz overlays and 360 EducationTile overlays. The 360 EducationTile overlays comprise 120 per course and 30 per Q/T/L/B type per course, meeting the prepared numerical readiness threshold. Quiz has 345 unique overlays (117 English, 120 Chinese, 108 Malay); per-difficulty availability still requires separate verification.
- Exact-head U3.10 run **49480443814** passed **299/299 tests**, 0 failed, 0 skipped, on application head 73cef626e729f35a4d8a8759bff307a0ab83842c. The run includes all four Chinese Dictionary tranche tests, 206/206 coverage, sense/example parity, migration validation, and existing UI, Lessons, Daily Learning, Quiz, EducationTile, Flashcards and inactive-language safeguards.
- Earlier failure on this batch caught two stale test assumptions (Chinese coverage was no longer partial; entry-level examples were not separately populated). Both were corrected and included in the passing exact-head run.
- No Production/Staging writes or migrations, Japanese activation, staging preview, merge or deployment occurred. PR #58 remains draft and is not a release candidate. Continue English/Malay Dictionary coverage, content/UI audit, Quiz availability analysis and final performance/PWA checks.
- Details: [Fifty-third implementation checkpoint — full Chinese Dictionary Japanese coverage and expanded private question banks](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#fifty-third-implementation-checkpoint--full-chinese-dictionary-japanese-coverage-and-expanded-private-question-banks-2026-12-15).


### U3.10 Japanese translation checkpoint — expanded Dictionary and standalone UI coverage (2026-12-15)

- Current Japanese Dictionary coverage is **188/810 English**, **206/206 Simplified Chinese**, and **187/650 Malaysian Standard Malay**. The latest expansion added 40 English and 40 Malay source headwords since the previous checkpoint. Remaining source-backed gaps: 622 English and 463 Malay.
- English additions include multi-sense and specialist terms; Malay additions include common function words, directions, weather, family, transport, daily actions and household vocabulary. Regression checks preserve source sense counts, entry-level examples and sense-level examples.
- Japanese UI localization now covers the standalone Terms, Dictionary Data Sources, Feedback, Premium Plan and Offline pages. Each page reads only the saved translation-language preference through a shared bridge and loads the shared localization module. This does not activate Japanese as a learning course. Browser titles are localized; third-party licence text remains verbatim.
- Regression coverage now verifies all 115 unique keyed static interface references in index.html have Japanese translations, plus standalone page wiring, title localization and preference isolation.
- Exact-head U3.10 run **49482363191** passed **309/309 tests**, 0 failed, 0 skipped, on feature head 519bd69eff9a54e6ff61984b5974b9872b182b33. Private migration validation: 19 files / 705 rows, 345 Quiz overlays and 360 EducationTile overlays, valid with no errors.
- EducationTile prepared overlays provide 120 rows per existing course and 30 per Q/T/L/B type per course. Quiz prepared overlays total 345 rows (117 English, 120 Chinese, 108 Malay); per-difficulty availability remains to be verified.
- No Production/Staging writes or migrations, Japanese activation, staging preview, merge or deployment occurred. PR #58 remains draft and is not a release candidate.
- Details: [Fifty-fourth implementation checkpoint — expanded English/Malay Dictionary coverage and standalone-page localization](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md#fifty-fourth-implementation-checkpoint--expanded-englishmalay-dictionary-coverage-and-standalone-page-localization-2026-12-15).


### U3.10 Japanese translation checkpoint — complete existing-course coverage and Quiz readiness audit (2026-12-16)

- **Dictionary Japanese support is complete against the current feature-branch source inventories:** English **810/810**, Simplified Chinese **206/206**, and Malaysian Standard Malay **650/650** unique headwords. The exact-head workflow's runtime inventory reports zero missing entries in all three courses. This is translation support for existing courses, not Japanese source vocabulary or a Japanese learning-course launch.
- **Permanent Lessons:** all **72/72** English, **72/72** Chinese and **72/72** Malay source lessons have Japanese support. English learning examples/answer targets remain available; translated prompts preserve source practice counts and answer identity.
- **Daily Learning:** Japanese support covers English **28 topics / 25 applications**, Chinese **6 / 7**, and Malay **60 / 60**. Daily Discovery support covers all approved English **95/95**, Chinese **93/93**, and Malay **93/93** source records. Five English adaptive Revision topics are translated.
- **Quiz:** 345 private Japanese overlays (English **117**, Chinese **120**, Malay **108**). A read-only Production audit joined all 345 exact overlay `(question_id, revision)` pairs to canonical `private.quiz_question_bank` rows; all source revisions matched and were approved. Approved knowledge-question counts by difficulty (beginner/intermediate/advanced) are English **28/28/34**, Chinese **34/28/34**, and Malay **34/28/34**, meeting the existing course-specific readiness minima. Canonical question identity, answer-language rules and answer keys remain outside the translation overlays.
- **EducationTile:** 360 private Japanese overlays, **120 per existing course** and **30 per Q/T/L/B type per course**, meeting the current readiness threshold.
- **UI/Flashcards:** the dynamic Japanese UI catalogue contains **527 unique English-copy keys**. Focused regression covers catalogue resolution, keyed HTML/JavaScript attributes, static shell references, standalone Terms/Sources/Feedback/Premium/Offline pages, placeholders, accessibility labels and Games/EducationTile copy. Flashcards supports Japanese Dictionary-derived and custom-card/session snapshots.
- Exact-head GitHub Actions run **49705809859** passed **368/368 tests**, 0 failed and 0 skipped, on application commit **54094468877e8e56a6cc1104402da5d0fa044ef7**. The private overlay validator reported **19 migration files / 705 rows**, valid with zero errors. The Japanese content-contract fixture passed (2 entries, zero errors); the no-corpus check correctly reports that no Japanese source-course corpus is being authored in U3.10.
- A read-only Production source audit was performed only to verify Quiz overlay source revisions and course inventory. **No Production or Staging writes, migrations, activation, preview, merge or deployment occurred.** All 26 U3.10 migration files remain feature-branch preparation artifacts. Japanese remains hidden/inactive; PR #58 remains draft.
- Documentation checkpoint: `content/languages/ja/README.md` now distinguishes the inactive Japanese source-course package from Japanese support overlays for existing courses; `docs/engineering/u3-10-private-japanese-translation-design.md` records the updated counts and audit evidence.
- **Remaining U3.10 work is now integration/release-readiness rather than missing dictionary/lesson/daily content:** run the current-head Windows Chrome/Edge performance and PWA checks; complete any final source-to-UI content audit; verify migration ledger/schema constraints and exact Staging integration only after the applicable owner approval; then obtain explicit preview/merge/Production release approvals. Earlier browser comparisons were run on older feature heads and do not establish current-head performance gains. Human linguistic review remains post-release follow-up and is not claimed as passed.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).


### U3.10 release-readiness follow-through — Windows A/B, PWA offline fix and migration-ledger audit (2026-12-16)

- **Windows Chrome/Edge current-main A/B completed** on Microsoft Windows Server 2025, Google Chrome Stable 159.0.8154.108 and Microsoft Edge 159.0.4402.55. The browser workflow used an isolated local mock with 50 ms network latency, 10 Mbps download and 5 Mbps upload; three cold runs, nine warm reloads and three first-search interactions per browser. On the tested application head `f5bc58f131d69c011a224434a9c80c176c8ad861`, cold interactive-readiness median improved from **4,106 to 3,322 ms (Chrome, 19.1%)** and **4,095 to 3,331 ms (Edge, 18.7%)**. Warm reload and first-search medians were slightly slower on the branch: Chrome 133→172 ms / 63.9→91.4 ms; Edge 139→150 ms / 79.8→88.4 ms. Branch cold samples had zero long tasks, zero failed requests and no page errors. These are synthetic local-mock results, not Production or a user's physical-PC benchmark; the cold gain is demonstrated, but no blanket warm/search performance improvement is claimed. The application files affecting Dictionary readiness have not changed since this run; subsequent commits addressed PWA, migration naming and test coverage.
- **PWA offline fallback defect fixed:** the browser regression exposed a stale application shell being returned on offline navigation instead of the offline page. The service worker now uses a no-store navigation fetch and serves the precached fallback immediately when `WorkerNavigator.onLine` is false, retaining the catch fallback for failed network requests. The PWA browser regression passed with Japanese offline heading `現在オフラインです`, retry label `再試行`, document language `ja`, and localized title `オフラインです — SwiftDictionary`. Run **49715749234** passed on the latest branch head; run **49715249714** also passed the stronger isolated-server-stopped offline check. The PWA workflow runner is pinned to Ubuntu 24.04 because the prior `ubuntu-latest` image was not compatible with the pinned Playwright browser build.
- **U3.10 migration-version collision fixed:** two U3.10 batch files had shared version `20261215260000`. Quiz translation batch 04 is now `20261215261000_u310_japanese_quiz_translation_batch_04.sql`; the corresponding batch test and migration references were updated. The overlay validator now checks unique 14-digit versions across all 26 U3.10 migration files, and a regression test deliberately supplies duplicate versions to ensure the validator rejects them.
- Exact-head U3.10 language foundation workflow **49715749301** passed **373/373 tests**, 0 failures. The overlay validator passed **19 content batch files / 705 rows**, with **26 U3.10 migration files checked** and zero duplicate-version or content errors. Runtime Dictionary inventory remains English **810/810**, Chinese **206/206**, Malay **650/650**.
- **Read-only database integration audit:** Production project `pzymiesazmpyvnfvsbsc` (ap-northeast-1) and Staging project `ivatvkfrtifgfheeaelj` (ap-southeast-1) are both active. Neither migration ledger contains a U3.10 migration; neither `public.languages` table has a `ja` course row. Inspected `private.quiz_question_bank`, `private.educationtile_question_bank` and `private.learning_content_catalog` columns/constraints are aligned except for the pre-existing EducationTile status constraint: Staging permits `preview`, Production does not. U3.10's prepared records use `approved`, so this difference does not invalidate the prepared overlay rows. No Staging or Production writes/migrations were made.
- **Separate historical migration-ledger blocker found and deliberately not altered:** the repository still has two legacy U3.5 SQL files sharing local version `20261209150000` (Chinese Quiz selected-translation RPC and Chinese Lessons batch 01). Neither database ledger records that version; Staging and Production record the historical U3.5 effects under different version IDs. Renaming/replaying these historical files without a dedicated cross-environment reconciliation could reapply already deployed SQL, so do not run a broad `supabase db push` or alter these files as part of U3.10. This legacy U3.5 migration-history reconciliation requires its own reviewed plan and explicit owner approval.
- PR #58 remains **draft** and Japanese remains hidden/inactive. No preview, merge, deployment, Production or Staging writes/migrations were performed. The remaining release gate is the separate legacy migration-history reconciliation, final integration review, and explicit owner authorization for any Staging/Production migration and subsequent preview/merge/deployment. Human linguistic review remains post-release follow-up.
- Details: [U3.10 Japanese translation scope and progress archive](conversation-archive/2026-12-14-u3-10-scope-expansion-japanese-translation.md).

- **Final PR-head verification:** documentation-only PR head `710595902d215014d28bfef139b492caa96cd71e` reran the targeted workflows successfully: U3.10 language foundation **49716152717** passed **373/373**, and PWA contract **49716152523** passed with Japanese offline state verified. No application-code changes were made after the tested feature head `759f308c1bf093b72eb2bcbd11378a84317813ae`.


### U3.10 legacy U3.5 migration filename reconciliation — canonical mapping prepared (2026-12-16)

- Re-inspected the complete feature-branch migration directory and corrected the prior checkpoint's filename description: **only two** U3.5 files shared local version `20261209150000`; Chinese Lessons batch 02 already had the distinct version `20261209153000`.
- Resolved the local collision on `u3.10-japanese-preparation-performance` by moving only the Chinese Quiz selected-translation migration to `20261209154000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql`. Lessons batch 01 remains `20261209150000`; Lessons batch 02 remains `20261209153000`. The rename was applied atomically in Git. The SQL content was preserved byte-for-byte (same Git blob SHA); no SQL statements or behavior changed.
- Full recursive scan of all **164** `supabase/migrations/*.sql` filenames on feature head `b83082603bbbade78ffb9374f0fd1df6f4acae6c` found no duplicate 14-digit versions. The old duplicate Quiz filename is absent and the canonical new filename is present. Exact-head language-foundation push workflow [49718943497](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49718943497) passed.
- The canonical local U3.5 mapping is now: Lessons batch 01 → `20261209150000`; Lessons batch 02 → `20261209153000`; Chinese Quiz selected-translation RPC → `20261209154000`.
- Remote ledgers remain untouched and divergent. Production historical versions: `20261210093259` (Lessons 01), `20261210093424` (Lessons 02), `20261210093428` (Quiz). Staging historical versions: `20261209105043` (Lessons 01), `20261209105045` (Lessons 02), `20261209105034` (Quiz). Both environments currently have 72 Chinese permanent Lesson catalogue rows with matching checksum `ea32f2fd08b947ae5b88628f1157fa00`; the selected Chinese Quiz function set has matching checksum `723f7b83c4007759e9d9756d80b36278` and matching authenticated-only ACLs. These checks support equivalent deployed effects but do not by themselves authorize history repair.
- **Proposed ledger-only repair, not executed:** for each environment, mark its three historical version IDs reverted and the three canonical versions applied with the Supabase CLI migration-repair operation. Then inspect `supabase migration list` and `supabase db push --dry-run` independently for Production and Staging; the dry run must propose no replay of U3.5 SQL and must show only intentionally pending U3.10 migrations. Do not run a real `db push`, apply U3.10, or perform remote repair until explicit owner approval. The exact CLI command sequence should be checked against the installed/pinned CLI version before execution.
- PR #58 remains draft; Japanese remains inactive/hidden. No database writes, migration repairs, preview, merge or deployment occurred.
