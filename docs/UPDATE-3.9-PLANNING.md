# U3.9 — SwiftDictionary PWA Implementation: Planning

**Status:** Implementation in progress; PWA foundation and automated contract checks complete, real-Windows acceptance pending  
**Date:** 2026-12-13  
**Baseline:** `main` at `fce0f1f4ebeda235c430c7e3be9bcf36c4d02382`

## Purpose and owner decision

U3.9 will focus on making SwiftDictionary installable and reliable as a Progressive Web App (PWA), with Windows desktop use as the first validation target. The owner wants a convenient application-like way to access SwiftDictionary without requiring Microsoft Store distribution or a paid Windows installer/signing certificate.

Keep the existing Cloudflare Pages website fully available and treat it as the shared application. A PWA installation is an installed web application that runs in a browser-managed runtime; it is not a separate native Windows executable. Users should be able to install it from a supported browser such as Microsoft Edge or Chrome, launch it from the Windows Start Menu/desktop shortcut where supported, and receive updates through the existing website deployment.

**Future consideration only:** Android and iOS app-store packaging remain possible future directions. They are not U3.9 deliverables and must not delay PWA implementation. The owner currently uses Windows and does not own a Mac. Do not introduce Capacitor, Tauri, Electron, React Native, Flutter, native project scaffolding, Microsoft Store publishing or Apple/Google developer-account work as part of this PWA-first scope unless separately requested.

## Verified starting point

- Current product is a browser-based HTML/CSS/JavaScript application on Cloudflare Pages.
- Feature code is modularized and loaded through `js/core/feature-loader.js`; language/content registration and loading are separated through `js/core/language-registry.js`, `js/core/content-loader.js`, `js/core/content-packages.js` and language adapters.
- The browser uses Supabase JS for Google OAuth and account-backed functionality. Account/session handling, local preference storage and anonymous saved-word continuity already exist and must be preserved.
- Cloudflare Pages `build.sh` routes `main` to Production Supabase and non-main branches to isolated Staging, then removes development-only sources from published artifacts.
- U3.8 entitlement view is read-only. Billing and first-purchase runtime switches remain disabled.
- The baseline source/root audit at main commit fce0f1f4ebeda235c430c7e3be9bcf36c4d02382 found no PWA manifest, service-worker registration, Capacitor, Electron or React Native integration. No package-manager manifest was found at the repository root. The audit was reconfirmed before the owner authorized implementation.

## U3.9 scope

### Workstream 1 — PWA foundations

- Add a valid web app manifest with stable app identity, name/short name, start URL, scope, standalone display mode, theme/background colours and correctly sized application icons (including standard and maskable variants where appropriate).
- Establish an intentional service-worker strategy only where it provides measurable value. Register it safely and ensure its scope matches the production application.
- Verify HTTPS, correct MIME types, manifest/icon delivery, cache headers and Cloudflare Pages build output.
- Provide install affordances that work with browser-supported install prompts, with clear manual installation instructions when a browser does not expose a programmatic prompt.
- Add an offline fallback and cache only the minimum public app shell/static resources needed for a safe launch. Do not claim the entire application works offline.

### Workstream 2 — Windows installation and lifecycle

- Validate installation using current supported Microsoft Edge and Google Chrome on Windows.
- Confirm standalone launch, app identity/icon, Start Menu entry and shortcut behaviour where the browser/OS provides them.
- Verify repeat visits, already-installed state, install cancellation, uninstall/reinstall and browser fallback.
- Ensure website navigation and direct URL access continue working when the PWA is not installed.
- Define a safe service-worker update lifecycle: new deployments must become available predictably, without trapping users on stale code or abruptly interrupting active lessons, quizzes or games.

### Workstream 3 — Existing application compatibility

- Preserve Google sign-in, OAuth return handling, session persistence, sign-out and account switching.
- Preserve account isolation, saved words, learning progress, active lessons/Quiz sessions, language preferences, allowances and all existing feature behaviour.
- Ensure Supabase-backed and account-private data are never placed in shared Cache Storage or public CDN caches.
- Keep online as the explicit requirement for account-backed operations unless a separately designed and approved offline data/synchronization model is later adopted.
- Check keyboard navigation, responsive layouts, accessible install instructions and standalone-window behaviour.
- Keep Dictionary, Lessons, Quiz, Games (including Flashcards and EducationTile), Dashboard and account flows usable in the installed window.

### Workstream 4 — release and support

- Add a clearly labelled Windows-oriented Install SwiftDictionary / Install App entry point on the website, with browser-specific fallback instructions.
- Explain that PWA installation is free and does not require Microsoft Store registration or a code-signing certificate; avoid implying it is a native .exe installer.
- Document supported browsers, installation/uninstallation, update behaviour, offline limitations and troubleshooting.
- Keep website and PWA on the same release and backend; no separate app release channel is required for this phase.

## Explicit exclusions

- No Microsoft Store submission.
- No standalone Windows `.exe`/`.msi` installer or code-signing certificate purchase.
- No separate Windows desktop shell (Tauri/Electron).
- No Android/iOS native wrapper, app-store submission, Apple Developer membership, Google Play enrollment or Mac build service.
- No authentication redesign; the owner's email/password-primary preference remains a future planning preference, not authorization to change sign-in.
- No Supabase schema/data changes, billing activation, Paddle configuration or subscription purchase testing unless independently required, justified and explicitly approved.
- No Production deployment or Staging preview without the applicable explicit approval.

## Security, privacy and caching requirements

- Treat the service worker and Cache Storage as a security boundary, not just a performance feature.
- Never cache authenticated HTML responses, Supabase API responses, account profiles, saved words, progress, sessions, entitlement data or other user-specific/private content.
- Prefer a minimal allowlist of immutable, versioned public assets. Use network-first/revalidation for navigational HTML where appropriate; avoid stale-first strategies that can pin an old application shell after deployment.
- Do not cache OAuth callback URLs, tokens, authorization codes, Supabase requests, POST responses or sensitive query strings.
- Do not implement offline writes, queued mutations or account-data synchronization in this milestone.
- Verify service-worker update, cache cleanup and logout/account-switch behaviour. A cached public shell must never expose one account's information to another.
- Review Cloudflare Pages `_headers`, `build.sh`, asset paths and CSP/security headers before selecting cache policy. Do not weaken existing security headers for PWA convenience.
- Perform Malaysia PDPA and international privacy risk review for any newly introduced browser storage, install analytics or permissions. Avoid install tracking unless separately justified and approved.

## Acceptance criteria

U3.9 PWA is ready for owner acceptance when all applicable checks pass on the exact release candidate:

1. Manifest is valid and fetched from the production-equivalent build; icons resolve and meet install requirements.
2. Windows Edge and Chrome can install SwiftDictionary through their supported browser UI; the website also provides accurate manual instructions when no install prompt is available.
3. Installed app launches in standalone mode with correct name, icon, start URL and navigation; normal website access remains intact.
4. Installation state, cancellation, uninstall/reinstall and repeated launch behave correctly.
5. New deployments update the installed PWA reliably; no persistent stale shell, broken asset references or destructive cache migration.
6. Offline behaviour is honest and bounded: a useful fallback is available where designed, while online-only features explain or recover from loss of connectivity. No private data is served from shared caches.
7. Google OAuth sign-in/return, refresh, sign-out, account switching and account isolation work in the installed window.
8. Dictionary, Lessons, Quiz, Games, Dashboard and account-critical flows pass focused installed-window regression, including preservation of existing sessions/progress.
9. Responsive layout, keyboard accessibility, install help and error/recovery states are checked.
10. Cloudflare Pages build artifact contains required manifest/icons/service worker and excludes tests, internal documentation, credentials and development-only files.
11. Cache/security/privacy review and legal risk review are recorded. Performance is measured against a like-for-like web baseline where the service worker or cache strategy changes startup/navigation behaviour.
12. README and What's New follow the normal release rules. Do not announce functionality that is not actually delivered.

## Suggested work sequence

1. Reconfirm current `main` source and deployment/build contracts; inventory manifest, service-worker, headers, CSP, asset versioning and OAuth redirect URLs.
2. Write a PWA threat/data-flow and cache allowlist before implementing a service worker.
3. Select the smallest standards-based implementation; avoid adding a framework or package manager without demonstrated need.
4. Implement manifest, icons, install guidance and conservative service-worker/offline fallback.
5. Validate Cloudflare Pages preview only after checks and only when the owner requests it.
6. Run targeted automated checks and real Windows Edge/Chrome installed-app acceptance tests.
7. Fix all discovered issues on the same U3.9 application branch; do not create phase branches.
8. Present evidence and request explicit approval for Production deployment/merge. No Production changes are pre-authorized by this plan.

## Owner involvement

Expected owner involvement is lower than a multi-store native release: no developer-account enrollment, store fees, Mac, Xcode or app-store review are needed for the PWA. The key manual checkpoint is Windows acceptance testing in Edge and Chrome, followed by approval of the final release. Engineering, packaging, documentation and automated checks can be handled within the development workflow.

## Constraints and release controls

- Preserve the existing Cloudflare Pages website and Supabase contracts.
- Prefer free, standards-based browser capabilities; no recurring paid service or certificate purchase without explicit approval.
- Exactly one application feature branch is used for U3.9. The owner explicitly authorized implementation on 2026-12-13; branch u3.9-pwa-implementation was created from then-current main. All PWA phases, fixes and QA remain on that branch.
- The owner's implementation authorization does not authorize a Staging preview, Supabase operation, Production deployment or merge. Those remain separate approval gates.
- Before any future Production merge, follow the MDR's migration inspection and explicit approval rules; if no database migration is needed, record that fact rather than inventing one.

## Current implementation checkpoint — 2026-12-13

Implementation is in progress on application branch u3.9-pwa-implementation, currently at 4c5bc381397251c505efe68462b9d4d32a509071. The first PWA foundation is implemented: standalone web manifest and SVG icon variants; install affordance with browser-prompt/manual Edge and Chrome guidance; a minimal service worker with an exact public-static-asset allowlist, network-only navigation and honest offline fallback; user-confirmed service-worker updates; manifest/service-worker cache and MIME headers; and focused Node contract tests.

Exact-head GitHub Actions workflow [#49068945161](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49068945161) passed JavaScript syntax checks, bash -n build.sh, all 4 focused contract tests, and an isolated Cloudflare Pages preview-artifact smoke test. The smoke test selected Staging Supabase and confirmed that PWA assets survive the production-artifact pruning process. It did not deploy the artifact.

The service worker does not cache index.html, Supabase traffic, OAuth callbacks/tokens, account data, saved words, progress, sessions or entitlements. After the owner approved preview preparation, draft PR #53 was opened to trigger Cloudflare preview automation. Cloudflare's GitHub bot instead reported a failed Workers build for `swiftdictionary-testing` (`Not deployed`, no preview URL); this is not the approved Pages project. PR #53 was immediately closed without merging. Do not retry this Workers Builds path. A Staging Cloudflare Pages preview remains uncreated/unverified and must be arranged through the existing `swiftdictionary` Pages project path. No Worker/Pages deployment, Supabase operation, migration, main merge or Production deployment occurred.

**Still unverified:** real Windows Edge/Chrome installation and standalone launch, install/uninstall/reinstall, Google OAuth and account lifecycle in the installed window, actual browser update lifecycle, offline/reconnection behaviour, full responsive/accessibility/performance review and final icon installability. These require real-browser testing and, where applicable, an owner-requested Staging preview. Do not create a preview by inference.

See [PWA foundation implementation checkpoint](conversation-archive/2026-12-13-u3-9-pwa-foundation-implementation.md), [PWA-priority decision archive](conversation-archive/2026-12-13-u3-9-pwa-priority-decision.md) and [initial U3.9 planning archive](conversation-archive/2026-12-13-u3-9-planning-start.md).
