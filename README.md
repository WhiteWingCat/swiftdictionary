# SwiftDictionary — Update 3.10.0 Release Candidate

> **Update 3.10.0 — Japanese translation support:** Adds Japanese as an optional translation target for the existing English, Simplified Chinese and Malaysian Standard Malay courses. It does not activate a separate Japanese learning course or add reverse Japanese-source translation pairs.

## What's New in Update 3.10.0

### Added
- Added Japanese as a translation target in the main translation selector and account translation preference for existing English, Simplified Chinese and Malaysian Standard Malay courses.
- Added Japanese translations for existing Lessons, Daily Learning, Quiz, Flashcards and EducationTile content.
- Added Japanese Dictionary translation overlays for existing dictionary entries.
- Expanded the source-linked Japanese Dictionary overlays through successive batches, completing Japanese translation coverage for all **2,414 English runtime entries** and adding 700 Chinese entries (732 senses) across the latest seven tranches, while preserving every source sense and example count.

### Changed
- Kept the selected learning course unchanged when switching the translation target to Japanese.
- Kept Quiz answer language, canonical question identity and source answer keys unchanged while Japanese translations are displayed.
- Kept Japanese inactive as a learning course; Japanese-source learning and reverse translation pairs remain outside this update.

### Fixed
- Improved translation-target loading and source-revision checks so Japanese overlays are used only with the exact supported source content.

### Removed
- No existing course, approved source question, answer key or learner progress was removed.

### Coverage and limitations
- Dictionary translation coverage is complete for English and remains partial for the other two courses. English has **2,414 fully translated entries / 2,414** (3,029/3,029 senses); Simplified Chinese has **1390 fully translated entries plus 11 partially translated entries / 1,710** (1529/1,849 senses); Malaysian Standard Malay has **1,190 fully translated entries / 3,848** (1,212/3,870 senses). Missing sense counts are 0 English, 320 Chinese and 2,658 Malay. Chinese and Malay still have 309 and 2,658 entries without any Japanese sense respectively; these figures come from the full-runtime audit of 43 source assets.
- Japanese translations are AI-assisted. Learner feedback and corrections are welcome; independent editorial review remains a post-release follow-up.
- The standalone Japanese learning course and Japanese-to-English/Chinese/Malay translation pairs remain planned for Update 4.0.

### Release-candidate status
- This README and the What's New copy are prepared on the U3.10 feature branch. PR #58 remains a draft; no main merge, Production/Staging migration execution or deployment has occurred.

---

## Previous live update — Update 3.9.0

### Update 3.9.0 — Windows PWA (2026-12-14)

> **Update 3.9.0 — Windows PWA:** Adds installable Progressive Web App support for Windows through the SwiftDictionary website. Users can install SwiftDictionary as a standalone app window without Microsoft Store distribution. The service worker caches a limited set of public static assets; offline use of the application and private/account data is not supported. Updates are detected and presented for user-confirmed application. No Supabase migration or database change is required.

## What's New in Update 3.9.0

### Added
- Added Windows-installable Progressive Web App support with a web app manifest, application icons and standalone window presentation.
- Added a limited service-worker cache for allowlisted public static assets and a basic offline fallback page.

### Changed
- Added update discovery with a visible notification and explicit user confirmation before activating an update and reloading the app.
- Kept private account data, authentication, Supabase traffic and learning progress outside the service-worker cache.

### Fixed
- Fixed Chinese and Malay Daily Learning to resolve the complete live, language-specific Discovery catalogue even when a content package initializes partially; Malay's 93-word pool is rebuilt from its approved dictionary-backed entries before scheduling.
- Closed a service-worker installation-state race so update notices are not missed when a worker reaches its installed state before the listener is attached.
- Removed duplicate forced service-worker update polling on every page load.
- Added baseline response security headers and regression checks for the production build's required Supabase configuration.

### Removed
- No existing learning feature, account data, or user progress was removed.

### Offline and compatibility note
- This release does **not** provide offline application use. When disconnected, normal SwiftDictionary functionality is unavailable; only the limited cached static assets and offline fallback can be served.
- Windows PWA installation was manually confirmed by the owner. Broader browser/device compatibility and real-user performance measurements remain separate follow-up checks.

---

# SwiftDictionary — Update 3.7.0 Release

> **Current main release (2026-12-13):** Update 3.7.0 was squash-merged to `main` as `238301eec3295f483fa9b5a073291039d78a65c7` via [PR #51](https://github.com/WhiteWingCat/swiftdictionary/pull/51). The two additive Production Supabase migrations were applied and verified before merge: `20261213020622` and `20261213020625`. Production now has 120 active Malay Daily Topics and 120 active Malay Daily Applications. The Cloudflare Pages Production deployment is not independently verified here; a successful GitHub merge is not evidence of deployment. AI-assisted Malay Dictionary additions await independent editorial review. This release is not linguistic certification or legal/privacy certification.


> **Current availability:** The Premium comparison page is an informational preview only. Premium is not available to purchase; checkout, payment capture and subscription activation remain disabled.

> **Update 3.7.0 — Malay Expansion (2026-12-13):** The Production Daily Learning catalogue now contains 120 active Malay Topics and 120 active Malay Applications, up from 60 of each in Update 3.6.0. The two additive Production migrations were applied and verified before the application merge: `20261213020622` and `20261213020625`. The Malay Dictionary expands from 650 to 867 searchable headwords across 113 word families. AI-assisted Malay dictionary additions are awaiting independent editorial review; this is not a linguistic certification or legal/privacy certification.

## What's New in Update 3.7.0

### Added
- Expanded the searchable Malay Dictionary from **650 to 867 headwords**, organised into **113 word families**.
- Doubled Malay Daily Learning from **60 to 120 Topics** and **60 to 120 Applications**.
- Added clearer multilingual guidance for the expanded Malay learning activities and a Games Guide.

### Changed
- Malay Dictionary word details now show selectable related family members, their word-formation processes and meanings in a layout consistent with the English Word Family details.
- Lessons, Quiz and Games introductions now use the same numbered FAQ-card layout while keeping each page's own colours and English, Chinese and Malay text.
- Achievement descriptions now explain the existing milestone targets more clearly; earned progress and eligibility requirements are unchanged.

### Fixed
- Restyled the signed-out Quiz sign-in prompt to match the Quiz page and clarified its **“Sign in to take a Quiz”** heading.
- Aligned the Games introduction colours and appearance with the Games page.

### Removed
- No previously available learning activity, approved question bank or existing user progress was removed.

### Content review
- Newly added Malay dictionary entries are AI-assisted and await independent editorial review. Learner feedback and corrections remain welcome.
- The U3.7 Quiz and EducationTile expansion packs are not included in this live-content update; they remain unpublished pending their separate content-review/release gate.

---

## Previous live update — Update 3.6.0

## Update 3.6.0 — English Expansion

### Added
- Expanded the searchable English Dictionary to **2,414 headwords**, with English, Simplified Chinese and Malaysian Standard Malay support.
- Expanded the English Word Family catalogue to **258 curated families / 699 unique members**, with inflectional forms kept in Word Forms rather than misclassified as derivations.
- Expanded the English permanent Lessons library to **72 lessons** across Beginner, Intermediate and Advanced.
- Expanded English Daily Learning to **56 Topics, 50 Applications and 186 rotating Discovery records**.
- Added clearer localized guidance for the English `-ing` present-participle and gerund forms.

### Changed
- Improved noun singular/plural handling for irregular and plural-only forms, including algae, quanta, axis and x-axis/y-axis compounds.
- Localized Word Family morphology labels and explanations for Simplified Chinese and Malaysian Malay.
- Kept the English course and translation selectors working for same-language and cross-language selections.

### Fixed
- Hid the global site header, navigation, course/translation selectors, account controls and Premium controls during active EducationTile and Flashcards gameplay and active Quiz tests; the header returns when the activity ends or exits.
- Added focused desktop/browser regression coverage for the affected activity runtimes and kept Pages cache versions aligned.

### Release notes
- The 128 en→en and 134 en→ms Quiz expansion packs remain draft-only; they are not promoted to the live Quiz bank in this release.
- The 36 English Flashcard phrase records and the English EducationTile preview packs remain draft/preview content; no unapproved question or card content is promoted.
- AI-assisted English, Chinese and Malay content remains pending independent native-speaker/editorial certification. That review is deferred until after Production release as directed.

---

## Update 3.5.0 — Chinese Expansion

### Added
- Expanded the Chinese Dictionary to **1,710 unique characters**, including enriched readings, contextual meanings, related vocabulary and Pinyin Family discovery.
- Added a translated Related Words lexicon with **2,116 complete records** (2,115 CC-CEDICT and 1 FMLD source records), each with pinyin and English, Chinese and Malaysian Malay values. The full catalogue resolves **3,119 of 3,506 legacy rows (89.0%)**; 387 unresolved or ambiguous rows remain hidden rather than showing guessed or incomplete metadata.
- Expanded the permanent Chinese Lessons library to **72 lessons** (24 Beginner, 24 Intermediate, 24 Advanced), with **442 practice questions** and Malaysian Standard Malay support across all 72 lessons.
- Expanded the approved Chinese Quiz bank across the 72-lesson curriculum. The authoring pack contains 585 zh→en questions (145 preserved baseline items plus 440 new questions) and 585 zh→ms questions; Production now has **648 approved questions per support language**, including the existing baseline. Answer keys remain server-side.
- Expanded the Chinese Flashcards runtime bank to **1,483 cards**: 519 characters, 904 vocabulary and 60 phrases. Eligible modes: Word 1,483; Definition 201; English Translation 1,451; Chinese Translation 227; Sentence 697.
- Added **180 additive EducationTile draft questions** for Chinese→English, Chinese→Malay and Chinese→Chinese (60 per pair). These remain preview/pending-review content in isolated Staging, not Production-approved content.

### Changed
- Chinese Quiz follows the selected support language (English, Malay or Chinese) while Chinese remains the learning and answer language.
- Chinese Lessons and Quiz refresh correctly across English, Chinese and Malaysian Malay support-language selections, including same-language selections.
- U3.5 Chinese content remains feature/language-loaded on demand; the initial Dictionary path does not eagerly download every learning feature or content bank.

### Fixed
- Restored Malay→Malay course/translation selection and immediate content refresh.
- Corrected the Chinese Lessons legacy-catalogue fallback.
- Fixed the lesson-detail accessible-name relationship and Flashcards setup-modal keyboard focus lifecycle.
- Reworked the first-route loading cover so stale/unhydrated UI is concealed until destination assets are ready.
- Completed a full-catalogue Chinese example-Pinyin audit: all **1,676/1,676** examples now render complete pinyin or safely suppress incomplete readings.
- Added regression checks for all nine English/Chinese/Malay course/translation pairs, responsive layouts, lazy loading, EducationTile viewport preservation and accessibility.

### Review and release boundaries
- Linguistic content is AI-assisted and owner-approved for live community review; it is not independently human/native-speaker certified. Corrections are expected during review.
- Chinese Flashcard Malay examples: 639 translations exist, but only 42 are marked reviewed/eligible for Malay Sentence Recall. Unreviewed examples remain excluded.
- The 36 new Malay phrase examples remain unreviewed and excluded from Malay Sentence Recall.
- The Argos upstream corpus/component attribution risk remains under the Phase 6 owner-approved non-blocking disposition. Argos model binaries and training datasets are not redistributed.
- The internal Privacy Notice remains unpublished with owner-supplied operator/contact placeholders. Legal/privacy publication readiness is not cleared.
- The candidate was tested against isolated SwiftDictionary Indie Staging. Before the application merge, Production received the three U3.5 migrations: selected-translation Quiz RPC support and both additive Chinese Lessons catalogue batches. The approved Quiz bank promotion was then verified in Production. The 180 EducationTile supplements remain pending in Staging and were not promoted; Production retains its existing 2,160 approved EducationTile questions.

---

## Previous production release — Update 3.3.2



## Update 3.3.1 — Cross-device visual, animation and Flashcards responsiveness

- Keeps the EducationTile board frame, grid and all nine tile buttons mounted across same-session question renders. Opening and closing the question panel changes the layout without replacing the live board or replaying tile entrance motion.
- Preserves the full 5,000 ms Flashcards Recall answer-feedback period, followed by a separate 2,000 ms transition. Normal motion: 240 ms entrance + 1,300 ms fully opaque hold + 460 ms exit. Reduced motion: 160 ms entrance + 1,680 ms hold + 160 ms exit.
- Gives transition phases an owned lifecycle and cancellation path; game end and abandon cancel active work.
- Reduces Flashcards Next Round latency by prebuilding/shuffling eligible per-mode candidate pools once per game, advancing cursors rather than rescanning the full deck each round, and sampling three distractors without copying/filtering/shuffling the full answer pool each round.
- Preserves the shared used-question guard across Mixed Recall modes, reuses pools after cursor rewind, and rebuilds pools if the server-returned language pair changes.
- Waits for two animation frames after preparing the next question under the opaque overlay before revealing it, preventing stale-question handoff; releases cached pools when the game ends or is abandoned.
- Aligns Flashcards runtime cache revision `3.2.1-p56` across the feature loader, Pages build script and static expectations.
- Removes the duplicate full Chromium invocation from the U3.2 targeted browser workflow. The complete Chromium suite remains in the architecture workflow; targeted lazy-loading still runs three times and nine targeted Malay/Chinese/allowance browser cases remain consolidated in one Playwright run.
- Verification passed before merge: full Chromium browser regression; ten consecutive Flashcards home styling regressions; targeted browser, dedicated Flashcards, signed-out smoke, PostgreSQL 17 allowance/migration, Supabase Auth compatibility and local Auth/RPC integration, Quiz database/content/security, Lighthouse preview comparison, Cloudflare Pages preview/build routing, Dictionary/Chinese, and architecture/content regression.
- The retired `swiftdictionary-testing` Workers Builds integration is not an active deployment path. Cloudflare Pages is the active deployment platform.

No Production Supabase migration, schema change, or data change was required for Update 3.3.1.

## Update 3.3 — EducationTile Games (2026-12-04)

- EducationTile's approved Production question bank now includes **2,160 questions** across nine English, Malay and Chinese course/translation pairs.
- Each pair contains 60 questions of each type (Q/T/L/B), balanced across Beginner, Intermediate and Advanced.
- The content was released with the owner's explicit approval following hands-on staging tests. Question content, answer keys, explanations, difficulty and source provenance are preserved.
- The complete, replay-safe Supabase content migrations are versioned in `supabase/migrations/`:
  - `20261204053154_u33_educationtile_approved_content_en.sql`
  - `20261204053200_u33_educationtile_approved_content_ms.sql`
  - `20261204053205_u33_educationtile_approved_content_zh.sql`
- The migrations validate existing rows before skipping conflicts, refuse mismatched content, and assert the expected per-pair/type distribution. They are safe to re-run against the already-imported Production bank.
- The Supabase Production ledger records all three content migration versions. Database-level readiness is confirmed; authenticated browser gameplay and Cloudflare Pages Production deployment are separate verification gates.

---

> **Current production release (2026-12-01):** Update 3.2.1 was squash-merged to `main` as commit `aa17d09c8fcf0fdac492246420460b5a8120efda` via [PR #28](https://github.com/WhiteWingCat/swiftdictionary/pull/28). The merge-triggered Cloudflare Pages production deployment succeeded for the final application/release-loader commit `ec494254927e9e38b67e8981d8717364b6ec2e13` (project `swiftdictionary`). No Supabase migration was required.

- Adds an accessible full-screen loading treatment with a blurred background, spinner and localized English, Simplified Chinese and Malay status text.
- Blocks page and navigation interaction while destination feature assets/content are pending, but avoids flashing the overlay during fast or cached transitions.
- Adds page activation/deactivation lifecycle hooks for Lessons, Quiz, Daily Learning, Flashcards and Dashboard/Favorite Collections.
- Releases safe generated page DOM and suspends inactive observers/realtime subscriptions while preserving unfinished lessons, Quiz sessions, Daily Learning reader answers and active game state.
- Keeps shared feature scripts and content caches reusable. Flashcards' server-authoritative countdown is not paused by browser-only logic.
- Validation passed: targeted current-head architecture/content and Chromium regression, full architecture/browser suite, repeated Flashcards smoke tests, and Cloudflare build-routing guard. Older pre-U3.2 static workflow assumptions and a disposable local Supabase port collision remain recorded as CI debt; see the U3.2.1 plan/archive on the MDR branch.
- Frontend-only release. No Supabase migration or production database operation was required.

---

# SwiftDictionary Update 3.2.0 — Performance and Scalability

> **Release:** Update 3.2.0 was squash-merged to `main` as commit `70d0a0c42a85f7356beade86329c23db9c399386` via [PR #27](https://github.com/WhiteWingCat/swiftdictionary/pull/27). No Supabase migration was required.

- Splits feature runtimes so Lessons, Daily Learning, Quiz, Flashcards and other non-default experiences load when needed instead of being eagerly initialized on the Dictionary path.
- Loads language/content packages on demand for the active course and feature, preserving English, Simplified Chinese and Malaysian Standard Malay behaviour.
- Adds an indexed Dictionary search path and keeps dictionary lookup free and unlimited.
- Applies differentiated Cloudflare Pages caching: HTML revalidates, versioned public assets/content are immutable, and generated Supabase configuration is `no-store`.
- Reduces the measured preview cold resource transfer from about 1.81 MB / 57 requests at the U3.2 production baseline to about 376 KB / 23 resources in the synthetic preview capture. Warm reload transfer was about 909 bytes.
- Full regression passed: 204 Node tests, 118 Chromium browser tests and 10 repeated Flashcards smoke tests. Runtime/layout diagnostics completed successfully.
- These are controlled synthetic lab measurements, not real-user performance guarantees. See the U3.2 Master Development Record and performance plan for test conditions and limitations.

---

## Production build hygiene (2026-11-29)

- The production Cloudflare Pages artifact excludes development/test tooling, authoring and draft content, internal documentation, migration sources and test fixtures. These remain in the Git repository for maintenance, CI and future approved work.
- The local/preview mock-account adapter remains available to development and regression tests but is not downloaded or published by the production build.
- Retired the one-off Update 3.1 staging typing QA panel and its application bridge.

---

# SwiftDictionary Update 3.1.2 — Cross-language Daily Session Hotfix

> **Current production release (2026-11-29):** Update 3.1.2 was squash-merged to `main` as commit `adfb776296965404d85e2b2a591136cae5a791f0`; the merge-triggered Cloudflare Pages production check succeeded. Fixes Daily Learning session recovery after switching learning courses. If the server resumes an unfinished activity from another language, the client safely abandons that answer-free session and requests a session for the active course. No database migration was required.

## Update 3.1.2 — Daily Learning course-switch reliability

- Fixes Chinese Daily Application failing to start when an unfinished activity session from another learning language is resumed by the server.
- Detects a resumed in-progress session whose `language_code` differs from the currently selected course, abandons that unfinished session through the existing trusted RPC, and retries session creation for the selected course.
- Verifies the returned session language before resolving local content, preventing mismatched course content from reaching the reader.
- Adds regression coverage for cross-language session detection, safe abandonment and retry ordering.
- No Supabase schema migration, allowance changes, or personal-data changes are required.

---

# SwiftDictionary Update 3.1.1 — Daily Application Reader Hotfix

> **Current main release (2026-11-29):** Update 3.1.1 was squash-merged to `main` as commit `f5c663823d5ffe2c89c09ccc49f7aedc918adda7`. The Cloudflare Pages production check completed successfully for the main release-status commit. No Supabase migration was required.

## Update 3.1.1 — Daily Application reliability

- Prevents the `Cannot read properties of null (reading 'questions')` failure when a Daily Application session cannot be resolved to its current content record.
- Recovers a valid question set from the active course and matching topic when the original content ID is unavailable after a content-package refresh.
- Validates Daily Application content before opening the reader; unavailable content now produces a recoverable refresh message rather than a runtime exception.
- Ensures failed reader startup clears stale modal state and restores page scrolling.
- Adds regression coverage for content recovery, pre-open question validation and scroll-lock cleanup.
- No Supabase schema, migration, allowance, account, or personal-data changes are introduced.

---

# SwiftDictionary Update 3.1.0 — Multilingual Typing

> **Current main release (2026-11-29):** Update 3.1.0 has been squash-merged to `main` as commit `aa93b15bbb0f39189504b3dd7cc21c0aeef7f063`. Cloudflare Pages is the production deployment platform; the merge-triggered deployment is expected, but its completion has not yet been independently confirmed.

## Update 3.1.0 — Multilingual typing

> **Release status:** Update 3.1.0 is merged into `main` as commit `aa93b15bbb0f39189504b3dd7cc21c0aeef7f063`. All 23 U3.1 Quiz-typing migrations and the 16+ age-attestation migration are applied to Live Supabase and verified. The 16+ UI is included in the main release and becomes active with the Cloudflare Pages production deployment.

- Adds one-blank typing practice to permanent Lessons and Quiz for English, Simplified Chinese and Malaysian Standard Malay.
- Supports complete words, multi-word phrases and full-sentence responses, including Chinese expressions and sentence typing.
- Adds contextual hints, save/edit behaviour and post-Quiz review that compares the learner's submitted response with the expected answer.
- Keeps Quiz answer keys and grading server-side. Raw typed Quiz responses are not retained in database records; the browser keeps the submitted text temporarily for the immediate review screen. If the page/session is reloaded, the raw text is not restored, although the saved correctness result remains.
- Adds a direct regression for full Chinese expressions such as `十二个月` and `星期二`, rejecting incomplete `二` responses for those prompts.
- Replaces the repeated English example name Maya with Isabella in the affected English typing examples and support translations.
- Adds accessibility regression checks for input names, question grouping, live feedback, keyboard focus visibility, reduced motion and the absence of implicit form submission.
- No dictionary search restrictions, new subscription/allowance categories, analytics or advertising trackers are introduced by this update.

- Adds a first-sign-in **16+ age confirmation** for signed-in accounts. The confirmation is stored per account and re-requested when the policy version changes; no date of birth or identity document is collected. Users who indicate they are under 16 are signed out before account data is hydrated. This is a self-attestation prompt, not independent age verification or legal certification.
- Applies the additive `user_age_verifications` table, RLS policy and restricted confirmation RPC to Live Supabase as a pre-release prerequisite. No age confirmations have been recorded; the UI remains on the unmerged feature branch until release.
- Deploys the existing hardened `delete-account` Edge Function to production with JWT verification enabled. Production endpoint/lifecycle verification remains in progress; do not infer that the complete deletion lifecycle has passed end-to-end testing.

**Operational follow-up:** the age prompt is an account-level self-attestation, not independent age verification or legal certification. Malaysian PDPA/privacy obligations, controller/contact details, retention and incident-response documentation should continue to receive owner/legal review. The production account-deletion function is deployed and source-reviewed, but its end-to-end deletion lifecycle has not yet been exercised with a disposable production account. PostgREST's configured exposed-schema list could not be read through the connected project tools; no private-schema grants were changed. No real account has been deleted and no age confirmations are stored.

---
> **Current main release (2026-11-29):** Update 3.0.1 has been merged to `main` as commit `34a62af35440cfc4399016eb3583f8da56c7b3a3`. Cloudflare Pages production deployment should follow the main-branch update; deployment completion has not yet been independently confirmed. This focused reliability hotfix introduces no new tracking or paid features and does not change English/Chinese learning allowances.

## Update 3.0.1 — Malay course reliability

- Fixes signed-in preference hydration replacing the selected Malay dictionary with the English dictionary when the website opens or account preferences finish loading.
- Extends account-owned saved-word storage to accept Malay (`ms`) entries. Malay words now remain synchronised across devices and appear in Dashboard **Favorite Words** under the Malay collection.
- Preserves saved Malay words when navigating between Dictionary and Dashboard. Dashboard favourites resolve against the Malay dictionary catalogue so saved entries can be opened.
- Enables Malay permanent lessons across the complete lifecycle: start, resume, complete, replay-practice summary and per-attempt statistics.
- Updates database validation functions and constraints to accept Malay without changing existing English/Chinese records or deleting learner data.
- Adds static, SQL and authenticated Chromium end-to-end regression coverage for Malay dictionary hydration, saving a word, Dashboard Favorite Words, returning to Dictionary with the saved marker intact, and starting a permanent Malay lesson.
- No new personal-data categories are collected. Saved words remain account-scoped under existing Row Level Security policies; dictionary search remains free and unlimited.

## Update 3.0.0 — Three-language learning expansion

- Adds Malaysian Standard Malay as a learning and translation course, with a dedicated dictionary and expanded permanent lesson library.
- Adds Malay support across Daily Learning, Quiz and Flashcards, alongside English and Simplified Chinese.
- Adds 240 approved Malay Quiz questions to the Live question bank: 120 with English support and 120 with Simplified Chinese support.
- Expands Daily Topic, Daily Application and Daily Discovery content, with adaptive Daily Revision.
- Improves Flashcard per-card review persistence, support-language snapshots and recovery of older incomplete review sessions.
- Malay dictionary and lesson content remain machine-assisted drafts pending independent human Malaysian Standard Malay editorial review.

---
# SwiftDictionary Update 2.9.1 — Dashboard Collections Loading Fix

> **Current production release (2026-11-26):** Update 2.9.1 is merged to `main` and deployed successfully through Cloudflare Pages. Update 2.9.0 is also merged, with all eight Live Supabase migrations applied and verified. Cloudflare Workers Builds is retired and no longer in operation; Cloudflare Pages is the sole active build/deployment platform.

## Update 2.9.1 — Dashboard “Your Collections” loading fix

- Fixes the missing Dashboard **Your Collections** feature after the U2.9.0 production release.
- Loads `favorite-collections.js` explicitly from `index.html` after the main application scripts, so Cloudflare Pages build-time replacement of `supabase-config.js` cannot discard the Collections loader.
- Removes the dynamic Collections loader from `supabase-config.js` and adds build-routing regression checks to ensure the script survives both preview and production build transformations.
- No database migration was required. The U2.9.0 Live Supabase schema, RLS, Realtime, RPCs, saved words, entitlements and Premium limits remain unchanged.
- PR #19 was merged as commit `4ab30af1c9c1ef7eb2fe35cdf015755a5e87e16d`; the merge-triggered Cloudflare Pages production deployment succeeded.

## Update 2.9.0 — English dictionary and Collections expansion

- Expands the English dictionary from 810 to **1,316 unique headwords**, including 506 new entries, richer multi-sense definitions, POS-specific senses, contextual examples and Simplified Chinese translations.
- Adds ten English topic filters that compose with headword search, part-of-speech filters, alphabet selection, saved-word filtering and pagination. Existing Chinese character and pinyin filtering remains separate and intact.
- Adds **Your Collections** to Dashboard: account-owned folders for saved words, persistent ordering, drag-to-reorder, keyboard reordering, and animated expand/collapse behaviour.
- Aligns collection card geometry with Favorite Words, including responsive desktop/mobile layouts and Chinese square-card geometry.
- Expands the English permanent Lessons catalogue to **20 lessons** (8 Beginner, 6 Intermediate, 6 Advanced), with Simplified Chinese reader and practice translations.
- Adds 25 original English multiword Flashcard expressions with Simplified Chinese meanings and contextual examples.
- Adds a visual-only Premium information page/dialog. Premium remains a future proposal: no checkout, payment, subscription activation or entitlement mutation is available. Dictionary search remains free and unlimited.
- Preserves the previously approved Quiz release set of 199 questions. The 30 additional Quiz questions remain draft-only and are not part of the approved release bank.
- Applies and verifies all eight U2.9.0 migrations in Live Supabase. Free/Premium collection capacities remain 16/40; existing allowance values are unchanged.
- PR #18 was squash-merged as commit `64dc4406f96cf4b5a7644d802f936ff5ffd97289`. Cloudflare Pages is the active production deployment path.

## Previous release baseline

> **Historical baseline:** Update 2.7.0 was merged into `main` on 2026-11-22. Its features remain part of the current application, with later releases adding further language and learning support. The historical migration note below is superseded by later production schema rollouts; use the current Live Supabase migration ledger, not this historical section, to determine database state.

SwiftDictionary is a vocabulary and language-learning web application supporting English, Simplified Chinese and Malaysian Standard Malay. It includes a searchable dictionary, structured lessons, daily learning activities, quizzes, flashcards, saved words, account-based synchronisation, learner progress and Dashboard Collections.

The dictionary remains free and unlimited. Daily learning allowances apply to learning activities, not dictionary searches.

## What Update 2.7.0 adds

### Chinese dictionary expansion

- Adds **519 new single-character Chinese dictionary records**, bringing the combined Chinese character catalogue to **700+ unique characters**.
- Keeps the one-character-per-card grid design. Multi-character vocabulary appears in related words and detail content.
- Adds Chinese category filters and pinyin-initial filters. Pinyin search works without tone marks, and polyphonic characters can appear under each applicable initial.
- Expands character definitions with contextual senses, examples, related words and pronunciation information.
- Adds separate-sense examples with pinyin support, including coverage checks to prevent missing pinyin in Chinese example sentences.
- Keeps dictionary grid cards character-only; pinyin search and the character detail view provide pronunciation information without adding pinyin lines to the word cards.
- Adds a public [Chinese dictionary data sources and attribution page](data-sources.html), with the source registry also documented in `data/CHINESE-DICTIONARY-SOURCES.md`.

### Chinese learning course

- Adds **17 Chinese lessons** across the three difficulty levels:
  - Beginner: 7 lessons and 44 practice questions.
  - Intermediate: 5 lessons and 34 practice questions.
  - Advanced: 5 lessons and 34 practice questions.
- Provides **112 practice questions** in total, with four answer choices per question.
- Presents Chinese learning text with pinyin and English support, including explanations, examples, sentence breakdowns, questions and answer choices.
- Covers pronunciation and pinyin, tones, word order, measure words, negation, question particles and other foundational topics.
- Gives English and Chinese courses independent permanent-lesson progress and practice-result records. Switching the learning course does not mix the two courses' lesson history.
- Keeps lesson content expandable, with a focused reader and interactive practice.

### Chinese Daily Learning content

- Adds Chinese Daily Topic, Daily Application and Daily Discovery content pools: 6 topics, 7 application activities and 93 Discovery entries.
- Integrates the Chinese course with the existing four Daily Learning categories: Daily Topic, Daily Application, Daily Discovery and Daily Revision.
- Keeps the shared daily schedule and adaptive revision behaviour.
- Adds a clear explanation beneath Daily Learning: each activity category has one allowance shared across English and Chinese. Switching courses does not create a second allowance.
- Keeps a scheduled Discovery item visible in an exhausted course as a disabled **Daily limit reached** card, rather than leaving the category empty when the other course has used the shared allowance.
- Allows completed content to be reopened in review mode without starting another activity or consuming another allowance.

### Lessons and Daily Learning interface improvements

- Redesigns the Lessons experience for both learning courses, including expandable lesson content, updated practice-question and answer layouts, and responsive difficulty navigation.
- Refines the Daily Learning activity drawer and its responsive activity tabs and allowance display.
- Uses horizontal slide-in/slide-out motion for the Daily Learning drawer under normal motion settings. The backdrop has its own fade, and users who request reduced motion receive a brief fade instead of the slide.
- Restricts lesson emphasis to useful learning content: explanations, examples in context and sentence-breakdown content. Titles, headings, descriptions, questions, choices and answers are not highlighted.
- Removes the previous subject/verb/object role-based emphasis. Bilingual Chinese, pinyin and English sentence content remains intact.

### Lesson allowance and course-aware progress safeguards

- A new permanent lesson consumes one lesson-start allowance only after the learner confirms the first start. The database enforces the charge atomically with the first progress record.
- Resuming an unfinished lesson and reviewing a completed lesson remain free.
- Daily activities continue to consume their allowance only after successful completion. Starting, resuming or abandoning a daily activity does not consume a completion allowance.
- Daily allowances reset at midnight in the user's configured IANA timezone.
- Daily activity allowances are shared by activity category across English and Chinese; they are not separate per-course quotas.
- Completed Daily Learning content resolves against the language of the loaded activity/session, not merely the currently visible course selector. This prevents the wrong course's content from appearing during review.

## What changed or was fixed

- Corrected missing pinyin in Chinese Dictionary examples for separate meanings.
- Improved Chinese character discovery through category and pinyin-initial filters, including polyphonic readings.
- Corrected course-aware lesson progress and completed-content review so English and Chinese histories remain independent.
- Fixed the Daily Learning drawer's conflicting modal animation and hidden-state behaviour; normal-motion panel movement is now slide-only.
- Fixed the English Daily Discovery empty state when the shared category allowance has already been used in Chinese.
- Added translated allowance guidance so users understand why changing courses does not reset daily usage.
- Corrected Chinese lesson example details, including the year example `二零二六年` with matching `líng` pinyin and the Chinese example name 李明 / Lǐ Míng.
- Refreshed the relevant frontend asset cache versions to ensure browsers load the updated Daily Learning and Lessons interface.

No existing dictionary, Google sign-in, account switching, saved-word synchronisation, stroke-order lesson or unlimited dictionary-search functionality was intentionally removed.

## Current application features

The application has five main pages: **Dictionary**, **Lessons**, **Quiz**, **Flashcards** and **Profile**. Dashboard includes Favorite Words and Your Collections. Dashboard includes Favorite Words and Your Collections.

- **Dictionary:** English word search (1,316 headwords with ten topic filters) and Simplified Chinese character search, detailed definitions and examples, translation-language switching, saved words and Chinese stroke-order learning.
- **Lessons:** English permanent lesson library (20 lessons) with Simplified Chinese support, Beginner/Intermediate/Advanced difficulty levels, interactive practice, course-specific progress and completed-lesson review.
- **Daily Learning:** Daily Topic, Daily Application, Daily Discovery and adaptive Daily Revision, with account-synchronised preferences and daily allowances.
- **Quiz:** English Quiz (199-question bank) and Chinese Quiz (145 approved staging questions), with course-aware sessions, progress, answer review and allowance integration.
- **Flashcards:** English Flashcards with course-specific recall modes, review snapshots, progress and allowance integration; U2.9.0 adds 25 curated multiword expressions.
- **Profile:** Learning progress, preferences, timezone, account information and account/data-management controls.

Quiz and Flashcards are available features delivered in Updates 2.4.0 and 2.5.0. They are not Coming Soon placeholders.

## Daily allowance reference

The configured allowance model is:

| Activity | Free | Premium entitlement |
|---|---:|---:|
| New permanent lesson starts | 5 per local day | 15 per local day |
| Daily Topic completions | 1 per local day | 3 per local day |
| Daily Application completions | 1 per local day | 3 per local day |
| Daily Discovery completions | 1 per local day | 3 per local day |
| Daily Revision completions | 1 per local day | 3 per local day |
| Dictionary searches | Unlimited | Unlimited |

The daily activity limits are shared across English and Chinese for the same activity category. For example, completing English Daily Topic uses that day's Daily Topic allowance for Chinese as well.

Premium entitlement infrastructure exists, but this project does not currently include a payment, checkout or subscription-purchase flow. Premium values in this table describe the configured entitlement limits, not an available purchase offer.

## Supabase migration history

The authoritative migration files are under `supabase/migrations/`. Live Production (`pzymiesazmpyvnfvsbsc`) contains all 24 U3.1 migration entries: the 16+ age-attestation migration plus 23 Quiz-typing migrations. The release rollout verified 441 approved `fill_blank` Quiz questions and 441 matching private answer keys, with zero session answer snapshots and zero age-confirmation rows at rollout. Both private typed-answer key tables retain RLS, no direct policies and no direct SELECT grants to `anon` or `authenticated`. U3.1 required no further schema replay at merge time because all migrations were already recorded in Production. U2.9.1 was frontend/build-only and required no migration. Always inspect the actual Live Supabase migration history and schema before preparing or applying future migrations.

## Build, hosting and configuration

- Hosting is through Cloudflare Pages connected to this GitHub repository. `main` is the production branch; feature branches create preview deployments.
- `build.sh` selects the expected Supabase environment based on the Cloudflare Pages branch and refuses to build if the configured project URL or publishable key does not match that environment.
- Cloudflare Pages must provide `SWIFT_SUPABASE_URL` and `SWIFT_SUPABASE_PUBLISHABLE_KEY` for the appropriate environment. The build generates `supabase-config.js` in the deployment output; do not commit service-role keys or OAuth client secrets.
- Keep the project's existing `banner.svg` and local `supabase-config.js` intact when working locally unless a separately reviewed change requires otherwise.
- Do not copy only `index.html` when deploying this update. The application also depends on its JavaScript, stylesheet, data, source-attribution, migration and other repository assets.
- The U2.7.0 application has been merged and deployed. Do not apply the three U2.7.0 Supabase migrations to production without separate explicit owner approval and a production migration preflight.

## Verification performed

The latest pre-polish application head passed the following automated workflows:

- U2.7.0 Chinese dictionary static/data checks, Chinese Lessons content and pinyin checks, Lessons/Daily Learning UI checks, full Lessons/Daily Learning Chromium regressions, Chinese filter browser checks and Chinese bilingual-layout browser checks.
- PostgreSQL 17 permanent lesson-start allowance regression, including concurrent first-start and test-exemption coverage.
- Update 2.3.x PostgreSQL, Supabase Auth and Chromium regressions.
- Update 2.5.0 Flashcards database and Chromium regressions.
- Update 2.6.0 ACL drift regression.
- Quiz database foundation and local Supabase Auth/RPC integration.
- Cloudflare build-routing guard.

The owner reviewed and accepted the U2.7.0 staging preview before approving the merge. After merge commit `1d74e4925456c23b96223a94e64827b42c9cb869`, both the GitHub Pages `pages build and deployment` workflow and the Cloudflare Pages check completed successfully. The main-commit Cloudflare Workers build check also completed successfully.

## Data sources, licensing and learning accuracy

- New Chinese dictionary records use adapted CC-CEDICT-derived glosses and pronunciation cross-checks. CC-CEDICT is licensed under **CC BY-SA 4.0**; attribution and share-alike conditions are documented in `THIRD_PARTY_NOTICES.md` and `data-sources.html`.
- Unihan pronunciation references are covered by the Unicode License v3. HSK candidate-level metadata uses the attributed HSK 3.0 character-list source. The pinyin-data extraction source and its MIT attribution are also documented.
- Hanzi Writer is MIT-licensed. Its character stroke data has a separate Arphic Public License lineage; see `THIRD_PARTY_NOTICES.md` and `ARPHICPL.TXT`.
- Chinese Lessons are separately authored learning content; the dictionary's CC-CEDICT wording is not copied into the lesson curriculum.
- Definitions, glosses, pinyin, examples and learning explanations are educational references, not certified translations or specialist advice. Context-sensitive and polyphonic readings should continue to receive linguistic review.

Do not add access restrictions to CC BY-SA-derived dictionary content that conflict with its licence. Dictionary search remains free and unlimited.

## Privacy, security and legal preparation

SwiftDictionary is intended as a free personal learning project for a global audience aged 16+. Account-linked profile, preference, entitlement, saved-word and learning-activity data may be personal data. The project aims to minimise tracking and does not need raw practice answers for its progress summaries.

- Keep Row Level Security enabled and owner-scoped for user-owned Supabase data.
- Never expose a Supabase service-role key or Google OAuth client secret in browser code or repository files.
- Account switching and sign-out must continue to isolate saved words and user data on shared devices.
- Account deletion and learning-history deletion are distinct operations; describe their effects accurately.
- Review retention, privacy notice, processor and cross-border arrangements, age-related requirements and data-subject rights before public launch or broader onboarding.

This README is a product and engineering summary, not a legal compliance certification. Formal Malaysia PDPA and general international legal/privacy review remain outstanding; no statement here should be interpreted as legal clearance.

## Release history

- **SwiftDictionary Update 3.2.0:** Adds feature-level and language/content lazy loading, indexed Dictionary search, differentiated cache policy and runtime/memory performance safeguards. Full regression: 204 Node, 118 Chromium and 10 Flashcards smoke tests passed. Squash-merged to `main` as `70d0a0c42a85f7356beade86329c23db9c399386`; no Live Supabase migration required.

- **SwiftDictionary Update 2.9.1:** Restores Dashboard Your Collections on Cloudflare Pages by loading the versioned Collections module explicitly from index.html. Merged and deployed successfully on 2026-11-26; no database migration required.
- **SwiftDictionary Update 2.9.0:** Expands the English dictionary to 1,316 headwords, adds ten topic filters, Dashboard Your Collections with persistent ordering and drag/keyboard reordering, expands English Lessons to 20, adds 25 English multiword Flashcards, and introduces a visual-only future Premium information page. Eight Live Supabase migrations applied and verified; merged to main on 2026-11-26. The 30 additional Quiz questions remain draft-only.
- **SwiftDictionary Update 2.8.0:** Chinese Quiz and Flashcards expansion, Quiz interface redesign, Dashboard/Daily History/Practice Insights improvements, full-game review snapshots and Pinyin answer-leak safeguards. Staging and Production migration sequences applied and verified; application merged to `main`; Cloudflare Pages deployment succeeded on 2026-11-24.\n- **SwiftDictionary Update 2.7.0:** Adds 519 Chinese dictionary characters, the Chinese permanent Lessons course, Chinese Daily Learning content, language-specific lesson progress, shared cross-course allowance guidance and redesigned Lessons/Daily Learning UI. Merged into `main` on 2026-11-22; subsequent production migrations supersede the original staging-era migration notes.
- **SwiftDictionary Update 2.6.1:** Authentication and learning-data initialisation hotfix.
- **SwiftDictionary Update 2.6.0:** Account deletion, learning-history management, authentication UI and account/data-management improvements.
- **SwiftDictionary Update 2.5.0:** English Flashcards experience, review progress and allowance integration.
- **SwiftDictionary Update 2.4.0:** English Quiz experience, question bank, progress and allowance integration.
- **SwiftDictionary Update 2.3.0:** Daily Topic, Daily Application, Daily Discovery and adaptive Daily Revision, completion-based daily activity allowances and expanded learning progress.
- **SwiftDictionary Update 2.2.0:** English Lessons foundation with three difficulty levels, permanent lesson library and interactive practice.
- **SwiftDictionary Update 2.1.0:** Five-page navigation, signed-in Profile, preferences, progress overview and learning-data foundation.
- **SwiftDictionary Update 1.1.0:** Common English vocabulary and Chinese character expansion.
- **v19:** Consolidated Chinese linguistic review and interactive stroke-order learning.

---

*Release note: Update 2.9.1 is merged and deployed through Cloudflare Pages. Update 2.9.0's eight Live Supabase migrations are applied and verified. Cloudflare Workers Builds is retired; Cloudflare Pages is the only active deployment platform. Formal Malaysia PDPA/international legal review remains outstanding.*


## U3.3 EducationTile presentation polish

The EducationTile runtime uses the original responsive interaction choreography: the 3×3 board begins centered at its original 420px desktop size, then moves left as a wide question panel fades/slides in from behind it. On mobile, the board moves upward and the question panel enters downward. The nine tiles sit inside a dedicated pink-to-purple gradient frame. Tile hover/press, answer feedback, board entry, question entrance/exit, Game Over and result presentation use motion transitions while respecting reduced-motion preferences.

After either a correct or incorrect answer, the question and explanation panel remains visible for five seconds before its exit transition. Correct tiles remain green for at least five seconds after the board has returned. Game completion uses the animated Flashcards-style Game Over treatment, followed by a detailed result summary and round-by-round answer review.

These are frontend-only changes on the U3.3 feature branch. No Supabase schema/data, Production, `main`, or production deployment changes are part of this polish.


## U3.3 Games hub owner-feedback refinement

The latest staging-feedback pass improves EducationTile interaction, Games navigation, Flashcards presentation and Dashboard analytics:

- Flashcards and EducationTile are arranged as a **vertical stack** of full-width cards, with each title beside its game illustration. Recent Games sits below both.
- Selecting **Play Flashcards** opens a focused mode-picker prompt containing all supported recall modes and Weak Memory, with a visible title and description. Choosing a mode opens its setup prompt; starting the challenge closes the prompts and moves gameplay onto a dedicated page with a Back to Games control.
- Flashcards setup and Weak Memory prompts include clear titles and descriptions. The Flashcards game page, review list, review-detail description panel, result UI and Dashboard Weak Memory entry use the same dark-purple/pink Games palette.
- Both game illustrations are keyboard-accessible help controls that open matching **How to play** dialogs.
- EducationTile difficulty selection remains a larger, centered carousel-style prompt. Previous/next arrows change the selected difficulty; selecting the difficulty starts the game.
- Q and T selected answers receive a persistent selected state. L questions use one input for the **complete word**, including letters already visible in the prompt.
- EducationTile's nine-tile board has a separate staggered entrance, with each tile rising in sequence. On question open/close, the board's layout slide is handled by one FLIP/CSS transition while the nine tiles animate in the same direction; a competing panel transform that previously obscured the slide has been removed. Tiles pop when they turn green, shake when they turn red, and pop again when a green tile is replaced. Q/T selections also show a strong outline and visible checkmark. Question-panel fades, five-second answer reveals and reduced-motion support are retained.
- Recent Games uses a darker, muted ten-step pink-to-dark-purple gradient, repeated for each group of ten entries. Each entry identifies both the course and translation language played.
- Dashboard Analytics now includes EducationTile completed games, successful rounds, mistakes, answer accuracy, win rate and recent course-pair breakdown. This is a performance summary over the latest 50 completed Games sessions, distinct from Daily History's chronological activity log.
- The daily allowance display remains visual-only, with a dark-purple surface and pink outline.

A staging-only Supabase migration adds the course and translation language pair to account-scoped completed Games history. It does not expose answer text or modify Production. The migration has been applied to the approved staging project only.

Games runtime cache revision: `3.3.0-p54`; Flashcards runtime: `3.2.1-p27`; feature-loader revision: `3.2.1-p59`. These changes remain on the U3.3 feature branch. No Production Supabase operation, `main` merge or production deployment is authorised by this work.

### Final Recall timing and animation polish (2026-12-04)

- Initial Flash Recall timing used a fixed 2,000 ms combined feedback/transition interval. This was superseded by the U3.3.1 owner-feedback correction below: feedback is now a full 5,000 ms, followed by a separate 2,000 ms transition.
- Reduced-motion preferences are respected with opacity-only transitions; deterministic timing keeps the round interval consistent.
- Animation regression covers Dictionary filter expansion, Lessons and Daily Learning reader/drawer motion, Quiz home and question transitions, Dashboard tab panels, EducationTile/Games board and question feedback, and Flashcards round transitions.
- Follow-up regression polish aligns Dashboard Games allowance usage with the existing Flashcards allowance ledger and displays zero usage when no activity row exists.
- Latest validation on feature head `76ecca451523e8e02f3ccb27ac263a8788e4cedb`: 264/264 runtime tests; 139 Chromium tests passed, with 26 authenticated Quiz browser cases conditionally skipped because disposable local Supabase credentials were not present in that browser job; the separate local Supabase Auth/RPC integration passed. Additional targeted browser checks and all U3.3 timing/animation tests passed. The obsolete `swiftdictionary-testing` Workers Builds check is not an active deployment path; Cloudflare Pages passed.

The owner has completed staging-preview testing; no further preview is required. The owner approved the U3.3 merge on 2026-12-04. The production-safe EducationTile/Games foundation migration `20261204050443_u33_educationtile_games_production_foundation` has been applied to Live Supabase project `pzymiesazmpyvnfvsbsc` before merge. It creates the six EducationTile tables, review metadata/constraints, account-scoped RPCs and Games allowance integration without seeding preview content. Production question presentation is restricted to `status='approved'`; pending EducationTile packs remain excluded until human review. PR #29 was merged into `main` on 2026-12-04 (merge commit `43af157ebcf0ea53ecaa252430037d678f0715ed`). Production Pages deployment and live-site smoke verification are being completed separately.


## U3.3.1 owner-feedback animation fixes (2026-12-04)

- EducationTile no longer replays the nine-tile entrance animation when the question panel closes; the board layout still returns with its FLIP transition, avoiding the brief tile-board disappearance reported between rounds.
- Flashcards Recall now gives answer feedback a full 5 seconds, then runs the separate 2-second transition. The transition no longer reduces the feedback display time.
- The Recall transition now resolves the active `.flash-game` through the mounted `#flashcardsApp`, so the overlay is attached to the visible game in the Games modal as well as the standalone page.
- Dictionary detail-panel cleanup now derives its fallback close timeout from the computed exit animation duration (including delays), rather than hiding the backdrop after a fixed 320 ms while a longer exit is still running. Reopening during the exit cancels that cleanup.
- Dictionary expanded word details now slide out on close, matching the existing slide-in entrance. The closing backdrop remains mounted until the exit animation completes, and reopening cancels the pending cleanup.
- Updated lazy-loaded asset revisions for the changed Games and Flashcards scripts.
- Source changes committed to `fix/u3.3.1-cross-device-animation-audit`. Runtime/browser verification and Cloudflare Pages preview are still pending; no cross-device pass is claimed.


### U3.3.1 owner follow-up — EducationTile board visibility and Recall timing

- Corrected the EducationTile tile entrance class so it is applied only when the question panel opens. Closing the panel leaves every tile visible and animates only the board's layout return; the nine-tile entrance is not replayed during question close.
- Flash Recall now completes the full 5,000 ms feedback phase first. Only after that timer fires does the transition overlay enter and begin its separate 2,000 ms transition. The transition deadline starts when the transition begins, not when the answer is submitted, so delayed timers cannot consume the transition period.
- Updated lazy-loaded asset revisions to Games `3.3.0-p56` and Flashcards `3.2.1-p37`; aligned the Cloudflare Pages build script and regression expectations so the build does not overwrite those revisions with stale cache keys.
- Regression checks now sample all nine EducationTile tiles throughout the question-close interval (not only after it ends), checking their effective visibility on every captured frame. The opacity threshold respects the intended 0.96 disabled-tile styling. The Recall transition assertion now targets the shared overlay class so it works in both standalone Flashcards and the Games modal; the standalone test was previously using a modal-only selector.
- The latest head is `b8b072e22d1ac7f3c94cb1cdbee78f2763c9746e`. The Cloudflare Pages build and fresh architecture/browser regression workflows for this head are still in progress. The prior failed run's two findings were addressed in the tests; no passing result for this latest head, release readiness or cross-device pass is claimed.


## U3.3.1 correction after owner retest — 2026-12-04

The owner reported that both requested animation issues remained in the c926e34 preview. A source re-audit identified defects that the previous assertions did not catch:

- EducationTile's `renderGame()` replaced the entire `#gamesHub` subtree on every state render. Even though the close path no longer replayed tile entrance motion, it still destroyed and recreated the live board DOM. The renderer now reuses the current board frame and all nine tile button nodes when the same session is re-rendered, syncing their state/labels/disabled state from the new markup. Tile click handlers are assigned through `onclick` so persistent nodes do not accumulate listeners.
- Flashcards Recall's 2,000 ms overlay was inserted for the full two seconds, but the 240 ms entrance and 460 ms exit were run back-to-back. The overlay was therefore transparent for the remaining 1,300 ms, while the next round's memory phase had already started. The sequence is now 240 ms entrance + 1,300 ms fully visible hold + 460 ms exit. The next round is prepared only after the complete transition finishes.
- EducationTile browser coverage now captures the nine actual button node references during feedback and asserts those exact nodes remain mounted after question close, with visible nonzero geometry and no new tile entrance animations.
- Flashcards fake-clock coverage now checks transition opacity during the hold and confirms feedback remains visible until the transition finishes. Static runtime checks were updated to assert the sequential timing implementation.

Current feature head: `bff707f328d8f5d7d111af40790f14c2aee4f4e8`. Cloudflare Pages preview: https://d12f5f17.swiftdictionary.pages.dev/ (branch preview: https://fix-u3-3-1-cross-device-anim.swiftdictionary.pages.dev/). Cloudflare build-routing guard and architecture/content static checks passed. Full Chromium and targeted browser workflows are still running at the time of this note. No merge, Production Supabase operation, or Production Pages deployment has occurred.


## U3.3.1 follow-up after failed Chromium verification — 2026-12-04

- The current PR head's browser logs showed that the single offset-based Recall animation could reach the supposed hold with computed opacity below 1, and exact-time DOM-detachment assertions raced the animation completion callback. Replaced that offset timeline with explicit sequential entrance, forced-opaque hold, and exit segments. The 5,000 ms feedback timer remains separate; the transition is 240 + 1,300 + 460 ms in normal motion and opacity-only 160 ms entrance/exit with the remaining hold in reduced motion. The next memory round is still prepared only after exit completion.
- The narrow mobile regression showed the original tile nodes were retained, but the test detected reduced-motion feedback opacity below 0.9. Removed opacity fades from EducationTile tile feedback under reduced motion and from the board's question-close return keyframes. The board and every tile should remain fully visible while the board moves back into place.
- Strengthened browser assertions to sample effective opacity through the tile's ancestor chain, verify the Recall overlay is fully opaque during the hold, and wait for actual overlay detachment rather than checking on the exact 2,000 ms boundary. The hold itself is now a separate constant-opacity Web Animation rather than a JavaScript timeout, so it advances on the browser animation timeline. Updated static checks and cache revisions (Flashcards p39, Games p58) in the feature loader and Pages build scripts.
- These changes are now committed on the feature branch. The resulting full and targeted Chromium workflows must pass before a new preview is offered as fixed. No production changes or merge are part of this work.


## U3.3.1 verification follow-up — 2026-12-04

- Reworked Flashcards Recall again after Chromium showed the WAAPI hold promise could remain in the holding phase. The current implementation uses explicit sequential CSS transition phases with cancellable timers: 5,000 ms answer feedback, then 240 ms entrance + 1,300 ms fully opaque hold + 460 ms exit (reduced motion: 160 + 1,680 + 160 ms). The next round is not prepared until the exit completes.
- Browser tests now compare the transition's actual start timestamp against the feedback start timestamp and assert phase durations and opacity, rather than depending on exact-boundary sleeps or animation internals. Flashcards cache revision is 3.2.1-p42.
- The mobile EducationTile close test still needs diagnosis: the prior run retained all nine exact tile nodes and the board frame, but the effective visibility check failed during the close interval. Added per-tile/ancestor computed-style and geometry diagnostics; no EducationTile fix or cross-device pass is claimed until those diagnostics are inspected.
- Cloudflare build-routing validation passed on feature head c68d771d75889127e0dd38753760f8d3421a3b29. Full Chromium, targeted browser, and dedicated Flashcards checks remain pending/in progress. PR #30 remains open and unmerged; Production Supabase, main, and Production Pages remain untouched.


## U3.3.1 Recall exit follow-up — 2026-12-04

- Chromium confirmed the CSS-phase transition reached its hold but could remain mounted after entering exit because the exit style application depended on a requestAnimationFrame callback. Replaced that boundary with a short 16 ms task boundary before applying the exit styles. The exit itself still has its own configured duration; browser verification is pending.
- Bumped the Flashcards runtime cache key to 3.2.1-p43 and aligned the feature loader, Pages build script, Cloudflare routing guard, and static test expectations.
- The last dedicated Flashcards browser run failed five tests at overlay removal; this is being treated as an unresolved runtime defect. The mobile EducationTile visibility diagnostics are also still pending. No fix is being called complete until the next real-browser run passes.

## U3.3.1 follow-up — animation phase rework (2026-12-04)

- After the latest Chromium run, the Recall transition was still failing: the overlay remained in its holding phase and did not reliably reach/remove the exit phase. Replaced the timer-driven phase chain with sequential CSS animations observed through `animationend` / `animationcancel` events. The phases remain strictly separate: 5,000 ms feedback, then 240 ms entrance + 1,300 ms fully opaque hold + 460 ms exit (reduced motion: 160 ms opacity entrance + 1,680 ms opacity hold + 160 ms opacity exit). The next memory round is prepared only after the exit animation completes.
- The EducationTile mobile diagnostics showed the board frame and nine tile nodes remained mounted, but the question-open motion itself faded the board frame to 65% and faded tiles from low opacity. Removed those opacity fades and removed the per-tile question-open fade; the board retains its layout slide while the tiles remain visible. This also eliminates the false expectation that tiles stay above 0.9 opacity during the intentional opening fade.
- Updated runtime asset revisions to Games `3.3.0-p59` and Flashcards `3.2.1-p44`, with aligned feature loader, Pages build script, and static assertions.
- Latest feature head at this note: `e583035050cffd1ab733960ef59fa5f2edc62630`. The full Chromium, targeted browser, dedicated Flashcards, and build-routing workflows have been queued for this exact head. No pass is claimed until their logs are inspected and the desktop/mobile regressions pass.
- PR #30 remains draft/open and unmerged. Production Supabase, `main`, and Production Pages remain untouched.


## U3.3.1 implementation correction — 2026-12-05

- Flashcards Recall no longer uses `requestAnimationFrame` or a separate JavaScript timer as the phase clock. Each transition segment now awaits its Web Animations API `finished` promise, with explicit cancellation when a game ends or is abandoned. The full 5,000 ms feedback completes first, followed by 240 ms entrance + 1,300 ms opaque hold + 460 ms exit (reduced motion: 160 + 1,680 + 160 ms). The next memory round starts only after the exit animation itself finishes.
- EducationTile now updates the existing live shell in place. During same-session renders, the board frame and nine tile button nodes remain attached in their original DOM positions; only the changing header, notice, question panel, and tile state are updated. Board layout motion remains, while frame/tile opacity is forced to remain visible during question open/close.
- Desktop and mobile browser coverage now samples the actual question-close interval, checks all nine original node identities, effective ancestor opacity, and nonzero tile/frame geometry. The desktop test also verifies that question opening does not start another tile fade.
- Runtime cache revisions: Games `3.3.0-p62`; Flashcards `3.2.1-p50`. The feature loader, Cloudflare Pages build script, routing guard, and static assertions are aligned.
- Verification for this correction is in progress on PR #30. No successful desktop/mobile pass or fixed preview is claimed until the latest Chromium and dedicated Flashcards logs are inspected. Production, `main`, and Production Supabase remain untouched.


## U3.3.2 — Flashcards manual advance and About transparency

- Flashcards Recall feedback now offers a working **Next round** action. Pressing it cancels the pending automatic feedback timer and begins the existing round-transition sequence immediately; leaving it untouched retains the automatic five-second feedback and separate two-second transition. Scoring, question uniqueness, allowance handling and automatic progression remain intact.
- The About SwiftDictionary notice explains the project's independent ownership, AI-assisted feature/interface/language-content development and linguistic review, and the possibility of linguistic or informational inaccuracies.
- Every registered account without acknowledgement key `about:2026-12-05` must acknowledge the notice once before account data is hydrated. The acknowledgement is saved in the existing account-scoped `learning_page_introduction_preferences` table and follows the account across devices. Returning users can reopen the notice from the website footer.
- The additive production migration widens the existing page-key constraint only; it does not insert or modify user acknowledgement rows. Existing users therefore see the notice on their next signed-in session.
- Production activity status was checked before promotion: Lessons, Quiz and Games allowance entries are enabled for Free and Premium; the approved EducationTile bank contains **2,160 questions** across all nine English, Malay and Chinese course/translation pairs (60 of each Q/T/L/B type per pair). EducationTile shares the daily Games allowance with Flashcards.
- The staging preview and all applicable PR checks passed, including 48/48 dedicated Flashcards browser tests, the full Chromium regression, authenticated local-Supabase acknowledgement tests, and the disposable database/RLS checks. See PR #31 and the U3.3.2 MDR archive for detailed run references.



## U3.10 Japanese Dictionary translation coverage — tranche 54

The Japanese translation-target Dictionary coverage has been expanded by another 75 source-linked entries: 35 Simplified Chinese headwords and 40 Malaysian Standard Malay headwords. Every source sense and example is retained in the Japanese overlay, including both senses of 划 (huà). Japanese part-of-speech labels and Chinese/Malay entry-detail notes are included. Current verified coverage is English 1,111/2,414 fully translated; Simplified Chinese 520/1,710 fully translated plus 11 partially translated (609/1,849 senses); and Malaysian Standard Malay 1,090/3,848 fully translated (1,112/3,870 senses). Japanese remains a translation target only, not an active learning course. Human linguistic review remains a post-release follow-up.
