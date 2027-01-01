# U4.0 Japanese Lessons staging-preview hardening — 2027-01-01

## Scope

Refined the 76-record Japanese permanent Lessons source package and prepared a branch-gated, signed-out, read-only preview on `u4.0-japanese-expansion`. This checkpoint covers Japanese Lessons only; it does not complete the wider U4.0 Dictionary/Quiz/Games roadmap.

## Inventory and preview contract

- Permanent lessons preserved: 76 total.
- JLPT inventory: N5 15, N4 15, N3 16, N2 20, N1 10.
- The branch preview is activated only by `?swiftJapaneseLessonsPreview=1` on the non-production branch. Production/main remains disabled.
- Preview users can browse the Japanese source course and answer practice questions while signed out. Completion is local preview state only; no account progress, allowance consumption or practice record is written.
- The preview does not include English, Simplified Chinese or Malay target-language lesson overlays. Manifest and README explicitly record those targets as pending.

## Browser-discovered fixes

1. The permanent-lesson confirmation module used a document-capture handler that stopped the first lesson-card click before the reader handler. It now bypasses that allowance confirmation only when both `SWIFT_JAPANESE_LESSONS_PREVIEW === true` and the active course is `ja`. Normal allowance-controlled courses retain the existing confirmation.
2. Bumped `permanent-lesson-confirmation.js` to cache version `2.8.0-r5` in the feature loader and Cloudflare build rewrite; updated the build-routing regression assertion.
3. The preview browser test now checks practice-pass/completion state because the final correct answer triggers the preview completion rerender, which replaces the per-question feedback node.
4. The preview uses a read-only `u311_get_published_translations` RPC lookup. Its SQL definition is `STABLE` and SELECT-only. The browser test classifies this exact RPC as read-only and aborts all Supabase requests before they reach either database.

## Verification evidence

- Japanese Lessons source validation run `53122465155`: passed, 15/15 tests. Includes source schema/inventory checks, generated asset consistency, preview gating, and the confirmation-bypass regression.
- Chrome signed-out preview smoke run `53123151638`: passed. Verified signed-out browsing, all five JLPT bands and exact lesson counts, opening a lesson, practice completion, absence of the allowance-confirmation dialog, zero Supabase write requests, one read-only translation lookup intercepted before network access, and zero uncaught JavaScript errors.
- Cloudflare build-routing guard run `53123175678`: passed on the latest branch head `ad9b56fe`.
- The browser smoke ran against the actual built frontend served locally in Windows Chrome; it is not a substitute for verifying Cloudflare's hosted branch deployment.

## Outstanding work and safety boundary

- The earlier read-only Staging audit found 228 Japanese Lessons translation jobs queued (76 each for English, Simplified Chinese and Malay). This checkpoint did not claim, process, retry, publish or modify those jobs. The owner has directed that remaining translations be authored directly outside the Translation Bus; those three target overlays remain outstanding.
- Japanese Dictionary, Quiz and Games work is not completed by this Lessons checkpoint.
- Cloudflare Pages branch deployment could not be independently reached from the execution environment (the `pages.dev` hosts were inaccessible to its network tools). Expected branch preview address, not verified: `https://u4.0-japanese-expansion.swiftdictionary.pages.dev/?swiftJapaneseLessonsPreview=1#lessons`.
- No Supabase Staging or Production writes/migrations, Translation Bus actions, main merge, Production deployment or production activation were performed.
