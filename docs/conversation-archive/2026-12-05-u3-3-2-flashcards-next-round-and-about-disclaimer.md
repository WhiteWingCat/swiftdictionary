# SwiftDictionary U3.3.2 — Flashcards manual Next round and About disclaimer

**Date:** 2026-12-05  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Feature branch:** `u3.3.2-flashcards-disclaimer`  
**Draft PR:** [#31 — U3.3.2 Flashcards manual Next round & About disclaimer](https://github.com/WhiteWingCat/swiftdictionary/pull/31)  
**Latest PR head at this checkpoint:** `609a96e5e9d0f58fc8d34b4a35be945ce7c092f7`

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

**Cloudflare Pages:** latest PR head `609a96e` deployed successfully. Branch preview:

https://u3-3-2-flashcards-disclaimer.swiftdictionary.pages.dev

**PR #31:** opened as draft. The single authoritative full Chromium workflow and additional pull-request checks were triggered; they remain pending/in progress at this archive checkpoint. Do not claim full Chromium passed until its run reports successful completion and its result is inspected.

## Promotion boundary and remaining work

- Continue monitoring the existing PR #31 full Chromium run and relevant checks. Do not launch duplicate full Chromium runs; diagnose and rerun only failed jobs when possible.
- Inspect the final staging preview and verify the existing-account acknowledgement, footer reopening, and manual Next round behavior.
- Update this archive and MDR with the final full Chromium result and any corrections.
- Do not merge PR #31, change `main`, apply the Production migration, or deploy Production Pages without explicit owner approval.
