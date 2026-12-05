# SwiftDictionary U3.3.2 — Flashcards manual Next round and About disclaimer

**Date:** 2026-12-05  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Feature branch:** `u3.3.2-flashcards-disclaimer`  
**Draft PR:** [#31 — U3.3.2 Flashcards manual Next round & About disclaimer](https://github.com/WhiteWingCat/swiftdictionary/pull/31)  
**Latest PR head before merge:** `82a6277f89c217e21791e81a4ef1b198b6c5bcf3`

## Owner approval and scope

The owner approved the revised About SwiftDictionary disclaimer and explicitly required every existing registered user to see and acknowledge it once. Work covers two focused tasks:

1. Fix the Flashcards Recall **Next round** action, which did not respond during answer feedback.
2. Add the owner-approved AI transparency/About notice, require one account-scoped acknowledgement, and keep the notice reopenable after acknowledgement.

Production `main`, Production Supabase and Production Pages remain unchanged.

## Approved About wording

### About SwiftDictionary

SwiftDictionary is an independently operated dictionary and language-learning platform developed through a combination of human direction and AI-assisted tools.

AI tools have been used to support various aspects of the platform's development, including feature implementation, interface design, and language-course content. They also assist in reviewing linguistic accuracy and improving the quality of learning materials.

However, AI-generated information and suggestions are not guaranteed to be entirely accurate. Despite ongoing efforts to review and improve the content, occasional errors, inaccuracies, or inconsistencies may remain. Users are encouraged to exercise their own judgement when using the information provided.

SwiftDictionary was originally created by its owner as a personal project, guided by individual interests and creative direction. It is also made available to the wider public for anyone who finds value in its dictionary, language-learning resources, and interactive features.

As an independently developed project, SwiftDictionary will continue to evolve through ongoing improvements, new features, and user feedback. Your suggestions and feedback are greatly appreciated and will help improve the platform's reliability, content quality, and overall experience.

Our long-term vision is to make SwiftDictionary a convenient and flexible learning environment where users can explore languages and gradually personalise their experience.

SwiftDictionary · Independently developed and continuously improving.

## Flashcards investigation and focused fix

**Root cause:** the feedback-phase renderer explicitly set the visible phase-action button to disabled. The delegated click handler already contained a feedback-phase branch, but the disabled button meant the handler could not receive the user's click.

**Correction:**
- Enable the visible Next round action during feedback.
- On click, guard against a transition already in progress, clear the pending automatic feedback timer, disable the button while transitioning, and call the existing next-round transition path.
- Retain automatic advancement when the user does not press the button.
- Preserve the five-second feedback period and separate two-second transition, scoring, question uniqueness, allowance accounting, round selection and completion behavior.

The focused browser regression was added to the existing Flashcards suite. Existing expectations were updated to reflect the now-enabled manual action.

## About acknowledgement implementation

- The current acknowledgement key is `about:2026-12-05`.
- During account refresh/session bootstrap, the app checks the signed-in user's row in `public.learning_page_introduction_preferences`.
- If no row exists, the About dialog appears before account hydration can proceed. Existing registered users are included; the check is not limited to new sign-ups.
- The required dialog has no skip, close, backdrop-dismiss or Escape-dismiss path. The user must press **I understand and continue**.
- The acknowledgement is upserted against `user_id + page_key` in the existing account-scoped table. It is not stored in local storage, so it follows the same account to other devices.
- Query/save failures fail closed: the user remains at the required notice and can retry.
- The footer contains an About SwiftDictionary link so users can reopen the notice after acknowledgement.
- The mock adapter and browser fixtures were updated to simulate the acknowledgement flow. Authenticated local-Supabase and legacy custom fixtures also dismiss the notice through the explicit acknowledgement action when their test purpose is unrelated to About.

## Database and staging

Staging project: **SwiftDictionary Indie Staging** (`ivatvkfrtifgfheeaelj`).

Applied staging migrations:
- `20261205130000_u332_about_acknowledgement.sql`
- `20261205130100_u332_about_acknowledgement_regex_fix.sql`

The migrations extend the existing page-key check constraint to allow the About key and release keys. The final SQL uses literal-dot character classes for the release-version pattern. Existing user rows are not pre-populated or modified; each account records acceptance only after explicit acknowledgement. Existing RLS policies are reused; no new policy or production data operation was performed.

The final staging constraint was inspected and the release/About patterns were checked. No Production migration was applied.

## Files and implementation boundaries

Focused changes:
- `index.html`: About dialog, dark styling, footer entry point, account-refresh gate and acknowledgement handling.
- `flashcards.js`: feedback-phase manual Next round action and duplicate-transition guard.
- `js/core/feature-loader.js`, `build.sh`, `index.html`: cache revision updates for the modified runtime scripts.
- `mock-testing.js`: mock acknowledgement inspection.
- `supabase/migrations/20261205130000_u332_about_acknowledgement.sql`
- `supabase/migrations/20261205130100_u332_about_acknowledgement_regex_fix.sql`
- Browser fixtures for Games hub, U3.2 feature loading, Flashcards, Daily Learning and authenticated Quiz.
- Runtime contract tests, Cloudflare build-routing guard, workflow paths and README.

The change reconstructs only the affected scripts and tests. It does not rebuild the website or change unrelated feature behavior.

## Verification checkpoint

**U3.3 targeted workflow run:** `47514938252` — completed successfully.

Passed:
- EducationTile runtime syntax.
- Flashcards runtime syntax.
- Mock adapter syntax.
- Cloudflare Pages routing and artifact-pruning guard.
- Games integration contract tests.
- Games hub browser smoke regression.
- U3.2 feature lifecycle browser regression.
- Existing Flashcards browser regression: **48 passed**.

**Cloudflare Pages:** latest PR head `662796e` deployed successfully. Branch preview:

https://u3-3-2-flashcards-disclaimer.swiftdictionary.pages.dev

**PR #31:** marked ready for review after owner approved production promotion. The final full-Chromium run passed before merge.

## Promotion boundary — completed

- The owner reviewed the staging preview and explicitly approved merging PR #31 to `main`.
- The two About acknowledgement migrations were applied and verified in Production before merge.
- PR #31 was squash-merged as `256a707f0c7121e36ec47d4b0b4097b7f0966c2e`.
- Cloudflare Pages production deployment passed in run `47523308825`. A README-only release-status follow-up commit `d80ff6f9fc160dee832704590596346be6c10cd7` was pushed to `main`; its Cloudflare Pages deployment also passed in run `47523430761`.
- No Production allowance was reset or bypassed. EducationTile remains enabled, subject to the shared daily Games allowance.


## Final verification update — 2026-12-05

- Latest PR head: `662796e1cde311564ab9cfd74294ef3b406c7001`; draft PR #31 remains unmerged.
- Full Chromium browser regression and the ten-repeat Flashcards styling stability check passed in run `47516016346` on app-code head `595d4f7`. Subsequent commits through `662796e` were limited to tests and CI wiring; application runtime and browser fixtures were unchanged after the successful full run.
- The full browser job is now gated while the PR is draft and will run again when the PR is marked ready for review. This prevents repeat full-Chromium runs for draft-only test/CI corrections. The current draft's browser job is intentionally skipped; the previous successful run remains the authoritative result for the unchanged app code.
- Local Supabase Quiz DB foundation run `47517981272` passed after the workflow applied both U3.3.2 migrations and `supabase/tests/about_acknowledgement.sql`. Authenticated Quiz browser tests passed, verifying one account's About acknowledgement and the absence of a row for a separate account. Signed-out Flashcards/Preferences, Lessons allowance, Chinese course switching, security advisors and cleanup passed.
- The local DB workflow now applies both About migrations in its disposable database, runs the About SQL contract test, and cancels superseded Quiz DB runs. The authenticated Quiz runtime fixture explicitly expects the About and release acknowledgement records separately from the three learning-page introduction records.
- All applicable PR checks passed: 267 architecture/content tests, U2.3 allowance/dashboard, U2.5 Flashcards, U2.6 ACL, U2.7 Chinese filters, U2.9 English QA, U3.2 targeted browser and Lighthouse preview comparison, Cloudflare build-routing guard and staging Pages deployment. U3.0 Malay translation workflow skipped as unrelated.
- Latest Cloudflare Pages preview: https://u3-3-2-flashcards-disclaimer.swiftdictionary.pages.dev
- No Production/main, Production Supabase or Production Pages changes. Owner promotion approval is still required before merge and production migration.


## Production promotion closeout — 2026-12-05

- PR #31 merged successfully as `256a707f0c7121e36ec47d4b0b4097b7f0966c2e`; `main` was updated. The README release banner was then corrected in commit `d80ff6f9fc160dee832704590596346be6c10cd7` and is now the current main head.
- Live Supabase About migrations `20261205125007` and `20261205125014` were applied before merge. Constraint verification passed. There were five registered accounts and zero `about:2026-12-05` acknowledgement rows at the check; existing users will see the notice on their next signed-in session.
- Production Cloudflare Pages app deployment passed in run `47523308825`; the README follow-up deployment passed in run `47523430761`.
- The fresh PR-ready full Chromium run `47521862368` passed, including ten repeated Flashcards home-styling runs. Other applicable PR checks passed; retired Workers Builds failure is obsolete and unrelated to the active Cloudflare Pages deployment path.
- Production readiness check: all eight Free/Premium allowance rows for Lessons, Quiz, Flashcards and Games are enabled. EducationTile has 2,160 approved questions across nine course/translation pairs and the authenticated RPCs are present. One account had exhausted the 3/3 Free daily Games allowance at check time; EducationTile and Flashcards intentionally share this allowance, and no bypass/reset was applied.
- The owner confirmed the staging preview looked good before authorizing merge. No staging-only preview content or preview-playability migration was applied to Production.
