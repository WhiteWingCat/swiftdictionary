# SwiftDictionary — Legacy Regression and CI Trigger Audit

**Date:** 2026-12-06  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Application baseline inspected:** `main` at `d80ff6f9fc160dee832704590596346be6c10cd7`  
**CI optimization branch:** `chore/regression-scope-pruning`

## Owner request

Inspect old or unused code/scripts and recurring checks that unnecessarily slow development. Mark historical checks so unrelated development does not repeatedly run them.

## Findings

The application tree contains 498 entries. Historical release tests, migration fixtures and browser specs remain in the repository. Their age alone does not prove that they are unused: several still document or verify live functionality, account security, allowance behaviour, language support or database contracts. No production runtime source or historical migration was deleted during this audit.

The main avoidable delay was CI trigger scope, not a single unused application script:

- `u3-phase1-validation.yml` automatically ran the complete Playwright/Chromium suite for qualifying PRs and repeated one Flashcards styling test ten times. The entire historical U3 Phase 1 workflow (including its broad architecture/content suite and Full Chromium job) is now manual-dispatch/on-demand only; it is not a generic PR gate.
- `u3-2-performance-baseline.yml` ran a Lighthouse comparison on every PR to main despite being a U3.2 performance-branch comparison. Its PR trigger was removed; its historical performance-branch push and manual trigger remain.
- `u3-2-targeted-browser-regression.yml` ran legacy U3.2 browser checks on every PR to main. Its broad PR trigger was removed; historical branch and manual triggers remain.
- `update-2-3-0-allowance-test.yml` ran a large historical local-Supabase/PostgreSQL migration suite for every PR. Its broad PR trigger was removed; its original branch and manual triggers remain.
- `update-2-5-0-flashcards-test.yml` ran historical Flashcards browser checks on every PR. Its broad PR trigger was removed; its original feature-branch and manual triggers remain.
- `quiz-db-foundation.yml` replayed a large local Supabase schema and integration suite on every PR. It now triggers only when database, staging schema, Quiz content/import or directly related test files change.
- `update-2-7-0-chinese-dictionary.yml` ran Chinese Dictionary/Lessons browser and PostgreSQL suites on every PR. It now triggers only when relevant Chinese language content/runtime, lesson runtime, related migrations/tests or the workflow itself change.
- `cloudflare-build-routing.yml` ran account-deletion and environment-routing checks on every PR. It now triggers only for relevant account/security/routing files.

Existing workflows already scoped with relevant path filters (such as EducationTile content validation, U3 Malay translation generation and U2.6 ACL checks) were retained.

## Explicit “do not run by default” register

These remain in the repository but are not generic PR gates:
- U3.2 targeted browser regression — manual/on-demand and original historical branch only.
- U3.2 Lighthouse performance comparison — manual/on-demand and original historical branch only.
- U2.3.0 allowance migration suite — original feature branch and manual/on-demand only.
- U2.5.0 Flashcards suite — original feature branch and manual/on-demand only.
- Full Chromium job in U3 Phase 1 validation — manual workflow dispatch only.

This does not mean the associated product features are exempt from testing. If a current change touches the relevant behaviour, select the smallest current targeted tests or deliberately run the historical suite when it provides unique coverage. Full regression remains available when risk justifies it.

## Preservation and safety

- Historical test scripts, SQL fixtures, migrations and production application code were not deleted.
- The broadest legacy workflow triggers were narrowed or removed; relevant DB/security/language workflows remain available with path scopes.
- Full Chromium was not disabled; it remains manually runnable.
- Production source, Supabase projects/data and Cloudflare Pages were not changed.
- Workflow trigger changes are isolated on `chore/regression-scope-pruning` for PR review and verification before merge.

## Documentation

The standing MDR now contains Rule 16, **Historical regression suites must not run for unrelated changes**, following Rule 15, **Risk-based regression and efficient verification**.


## CI optimization closeout

- CI workflow trigger changes were reviewed in PR [#32](https://github.com/WhiteWingCat/swiftdictionary/pull/32).
- PR #32 was merged into `main` as `87a8b864350001a6a5ecad364b4f9e715fc3a402`.
- The Cloudflare Pages preview check for the workflow-only PR completed successfully. The Full Chromium job was observed as **Skipped** for the PR event, as intended.
- No runtime application source, Supabase schema/data, production secrets or application features were changed.
- Historical suites remain available manually or on their original feature branches; they are no longer generic checks for unrelated PRs.


## Additional platform finding — GitHub Pages

The merge commit also triggered GitHub's built-in **pages build and deployment** workflow (`dynamic/pages/pages-build-deployment`). Its build and deploy jobs completed successfully. This is separate from the Cloudflare Pages check, which also completed successfully.

The repository's GitHub Pages publishing setting therefore appears to remain enabled, despite the standing project rule that Cloudflare Pages is the only production hosting platform. The available GitHub connection does not expose a Pages settings/unpublish action, so this setting could not be disabled in this session. Owner follow-up is required in repository **Settings → Pages** to unpublish/disable the GitHub Pages site. No GitHub Pages content or configuration was intentionally changed by this audit.
