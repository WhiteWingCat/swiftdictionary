# U3.9 PWA foundation implementation checkpoint

**Date:** 2026-12-13  
**Repository:** WhiteWingCat/swiftdictionary  
**Application branch:** u3.9-pwa-implementation  
**Status:** Owner-authorized implementation in progress; initial PWA foundation and focused CI complete.

## Owner-approved direction

The owner confirmed Windows as the only current desktop target and selected PWA as the primary U3.9 deliverable. SwiftDictionary should install directly from its existing website through supported browsers such as Microsoft Edge and Google Chrome. It is a browser-managed installed web application, not a native Windows executable. Microsoft Store distribution, paid code signing and native desktop wrappers are excluded. Android/iOS packaging remains future consideration only.

The owner asked to begin implementation on 2026-12-13. Exactly one application branch was created from then-current main; all U3.9 application changes remain on this branch.

## Baseline and branch evidence

- Baseline main: fce0f1f4ebeda235c430c7e3be9bcf36c4d02382
- Application branch: u3.9-pwa-implementation
- Checkpoint branch head: 4c5bc381397251c505efe68462b9d4d32a509071
- Branch comparison: 43 commits ahead of main, 0 behind; 12 changed application/test/workflow files.
- No PR was opened. No Cloudflare preview was intentionally requested or triggered by this work; automatic branch-preview status has not been verified. No Production merge or deployment was initiated.

## Implemented foundation

1. **Web app manifest** — manifest.webmanifest defines the stable / app identity, SwiftDictionary name/short name, root start URL/scope, standalone display, theme/background colours, standard SVG icons and a maskable icon.
2. **Install UI** — the account menu now contains an Install SwiftDictionary entry. pwa.js handles the beforeinstallprompt event where available, detects installed standalone mode, handles appinstalled, and supplies manual Edge/Chrome instructions when a programmatic prompt is unavailable.
3. **Service worker** — service-worker.js precaches only an explicit allowlist of public support assets, uses network-only navigation with a cached offline fallback, excludes API/auth/account data and POST requests, removes only obsolete SwiftDictionary PWA caches, and waits for the user to request activation of a waiting update.
4. **Offline fallback** — offline.html clearly states that Dictionary content, sign-in, saved-word synchronization and learning activities remain online-dependent. No claim of full offline application support is made.
5. **UI and HTTP headers** — pwa.css styles install/help/update affordances. index.html links the manifest and versioned assets, and _headers configures a revalidated service-worker script and manifest MIME type/cache policy.
6. **Focused QA** — tests/pwa-contract.test.mjs verifies manifest identity/icons, shell wiring, JavaScript syntax, public-only cache allowlisting, private-request exclusion, cache cleanup, update activation and offline navigation fallback. .github/workflows/u39-pwa-contract.yml runs focused checks and an isolated Cloudflare Pages preview-artifact smoke test.

## Verification evidence

Exact application head 4c5bc381397251c505efe68462b9d4d32a509071 passed GitHub Actions workflow [#49068945161](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49068945161):

- node --check pwa.js and node --check service-worker.js — passed.
- bash -n build.sh — passed.
- Focused PWA contract tests — 4/4 passed.
- Isolated Cloudflare Pages preview-artifact smoke test — passed. The build selected the Staging Supabase project, retained the manifest/service worker/offline page/PWA assets/icons and pruned development-only sources. The temporary artifact was not deployed.
- Workflow conclusion: success.

The workflow uses actions/checkout@v5 and actions/setup-node@v5. A non-failing punycode dependency deprecation warning remains in the action logs.

## Security and release boundary

The current service worker does not cache the application HTML shell, authenticated responses, Supabase traffic, OAuth callback/token URLs, user profiles, saved words, learning progress, active sessions, entitlements or other private/account-specific content. Only exact same-origin static asset URLs are intercepted. Navigation is network-first without caching the response and falls back to the cached offline explanation when the network is unavailable.

No Supabase schema/data/settings operation, migration, credential change, billing action, Production write, Cloudflare Pages configuration change, main merge or Production deployment was initiated. No preview was intentionally requested or opened; automatic Cloudflare branch-preview status remains unverified. The isolated build-artifact test uses the branch's Staging build path only and is not a deployment.

## Remaining acceptance work

- Validate actual installation, icon/name, standalone launch, install cancellation, repeat launch, uninstall/reinstall and browser fallback in Windows Edge and Chrome.
- Validate Google OAuth return, session persistence/refresh, sign-out, account switching and account isolation from the installed window.
- Validate update availability and user-confirmed activation against a real deployed preview; confirm no active lesson/Quiz/game is interrupted.
- Test offline navigation, reconnection and online-only feature recovery in actual browsers.
- Complete responsive/keyboard/accessibility checks and a like-for-like performance review.
- Confirm icon rendering/installability in current Edge/Chrome; add raster fallback only if real browser validation requires it.
- Review CSP/security headers and privacy implications on the actual Pages-served build.
- Owner-requested Staging preview and owner Windows acceptance remain separate gates. No preview is to be created by inference.
- Before any Production merge, re-check migrations and require explicit Production approval. No database migration is currently indicated by this PWA foundation.

This checkpoint records the implemented source and automated evidence only; it does not certify real Windows installation, OAuth compatibility in standalone mode, offline functionality beyond the fallback, or a deployment.


## Owner-approved preview attempt — 2026-12-13

The owner approved preparing the Staging preview for real Windows Edge/Chrome acceptance. A draft PR [#53](https://github.com/WhiteWingCat/swiftdictionary/pull/53) was opened solely to trigger Cloudflare's GitHub preview automation. The Cloudflare bot reported a failed **Workers** build against `swiftdictionary-testing`, status **Not deployed**, and an empty preview URL. This was the wrong deployment target: the approved architecture uses Cloudflare Pages project `swiftdictionary`; Workers Builds and `swiftdictionary-testing` are not used for this product.

The draft PR was immediately closed without merging and annotated with the mismatch. Do not retry PR-triggered Workers Builds. No Worker deployment, Cloudflare Pages deployment/configuration change, Supabase operation/migration, Production write or main merge occurred. The Staging Pages preview remains uncreated and unverified. Next, arrange preview through the existing Cloudflare Pages project/deployment mechanism only; confirm the actual Pages deployment URL and Staging Supabase configuration before asking the owner to test authentication.

Evidence: [PR #53 and Cloudflare bot status](https://github.com/WhiteWingCat/swiftdictionary/pull/53).