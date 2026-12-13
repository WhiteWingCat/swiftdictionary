# SwiftDictionary — Master Development Record v2

**Status:** Canonical, current development reference  
**Established:** 2026-12-12  
**Supersedes:** `MASTER-DEVELOPMENT-RECORD.md` (retained as the unedited historical record; not authoritative for current status or forward scope).

This version intentionally contains only durable development instructions, verified current project facts, active risks and the owner-approved roadmap. Detailed implementation chronology, old checkpoints, superseded plans and historical test logs remain in the legacy MDR and dated conversation archives. When they conflict with this file or a later explicit owner decision, this file and the latest owner decision govern.

## 1. Project identity and operating principles

- Repository: `WhiteWingCat/swiftdictionary`.
- SwiftDictionary is a personally operated vocabulary-learning project intended to be free and globally accessible, with an intended audience of 16+.
- Supported learning courses include English, Simplified Chinese and Malaysian Standard Malay. Japanese is a future roadmap course, not current scope.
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

## 4. Current release position and open operational follow-ups

### U3.6 English Expansion

- The owner confirmed U3.6 English Expansion live on the main website.
- Application PR #50 was squash-merged to `main` at `009ee170e438ff038f212f181be99e50d9a19063`.
- The required U3.6 Production Supabase migrations were applied before merge. Recorded Production migration versions: `20261212100708` and `20261212100712`; repository SQL filename prefixes: `20261212034002` and `20261212034318`.
- Production content verification recorded English 72 permanent Lessons, 56 Daily Topics, 50 Daily Applications and 186 Daily Discovery; Chinese and Malay Daily Discovery 93 each. EducationTile retained 240 approved questions for each of nine en/zh/ms language pairs. Existing approved Quiz banks were preserved; U3.6 draft packs were not promoted.
- Exact-head U3.6 required feature/content/Auth/RPC checks were recorded passed in the legacy MDR and Phase 8 archive.
- **Open operational item:** reconcile the two Production Supabase generated migration versions with repository migration filenames using the documented Supabase migration-repair workflow before the next CLI-based migration deployment. Do not reapply either migration. Verify Staging and Production ledgers after repair.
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

### U3.8 Subscription Implementation — first update in progress (2026-12-13)

- Owner approved continued U3.8 implementation and explicitly deferred real Paddle payment testing to the second U3.8 update. First-update scope is Premium/account UI, server-side billing foundation, regional pricing controls, security, documentation, automated static/unit checks and release preparation. Do not claim real payment testing has passed.
- Application branch: `u3.8-premium-subscription-foundation`, based on U3.7.0 Production merge `238301eec3295f483fa9b5a073291039d78a65c7`. Latest recorded head: `0d585d70bc299b4068ed7cbc5808746655b618c7`. No PR, merge, Production migration, Production Edge Function deployment or Staging website preview has occurred.
- Added the full Free/Premium comparison page and linked it from the existing Premium prompt. The page shows the three live courses, unlimited Dictionary search, shared Games allowance and existing 16/40 Collections folder limits. The read-only account panel reads only the signed-in user's own server-authoritative entitlement.
- Monthly purchasing-power pricing catalogue retains unpublished owner references: Malaysia MYR 99.90, USA USD 30.00 and Japan JPY 3,873. All other markets remain unpriced; no automatic conversion, public price display or checkout offer.
- The public Premium config contains no regional reference amounts; those remain only in the internal pricing catalogue, which the Cloudflare Pages build removes from the public artifact. The Premium page accurately states that daily allowances reset at midnight Asia/Kuala_Lumpur time.
- README and in-app What's New are prepared as a 3.8.0 release candidate, grouped into Added/Changed/Fixed/Removed and describing only user-visible differences from Update 3.7.0. The release candidate is not merged or published.
- Paddle selected for sandbox development only. Four private billing tables exist in Staging with RLS enabled; seven Paddle RPCs deny browser roles and grant execution only to `service_role`. Checkout and portal functions require JWT authentication; webhook verifies Paddle HMAC signatures. Checkout retry reconciliation avoids duplicate pending transactions; unknown provider outcomes remain locked pending reconciliation.
- Staging project `ivatvkfrtifgfheeaelj`: eleven U3.8 migrations applied and repository filenames exactly match the Staging ledger. Staging Edge Functions: checkout v4, portal v3, webhook v3. Database negative checks passed for live-environment rejection and malformed event envelopes; no persistent test records were created.
- Access-state implementation currently follows Paddle guidance: active, trialing and past_due retain access only while the provider billing period is valid; paused/canceled/expired revoke access. Paddle controls payment recovery; no separate SwiftDictionary grace period is added. This policy still requires owner confirmation before Production activation.
- Exact-head CI [#49062990423](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49062990423) passed on `0d585d70bc299b4068ed7cbc5808746655b618c7`: Deno Edge Function checks, Premium account JS syntax, Cloudflare Pages artifact/environment routing, and 14/14 Node tests. No real browser/payment tests were run, by owner direction.
- Production project `pzymiesazmpyvnfvsbsc` was inspected read-only: zero Paddle tables and zero Paddle RPC functions. Production remains untouched.
- Deferred to second U3.8 update: configure Paddle Sandbox credentials/test price/webhook destination and manually verify checkout, renewals, cancellations, failed payments, portal and other lifecycle cases. The manual test checklist is `docs/U3.8-SECOND-UPDATE-MANUAL-TEST-CHECKLIST.md` on the application branch.
- Remaining first-update release gates: owner confirmation of benefits/access-state policy, final consumer/legal subscription wording, complete pricing decisions where desired, README/What's New delta from Update 3.7.0, explicit Production migration approval before merge, and separate merge/release approval. Live billing and first purchase require separate explicit approval.
- Archive: [U3.8 first-update implementation checkpoint](conversation-archive/2026-12-13-u3-8-first-update-implementation.md).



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

### U3.9 — SwiftDictionary Application Implementation

New owner-approved roadmap milestone. Platform, architecture, distribution, account/session handling, offline behaviour, privacy, cost and release scope are undecided until a dedicated planning phase. No platform choice is implied.

### U3.10 — Japanese Preparation & Performance Update

Moved from the former U3.9 position. Retains Japanese readiness, multilingual architecture, performance and scalability preparation ahead of Japanese content expansion.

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
