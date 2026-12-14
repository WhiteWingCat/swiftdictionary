# U3.9 engineering pass — PWA lifecycle, caching, security and build verification

**Date:** 2026-12-13  
**Repository:** WhiteWingCat/swiftdictionary  
**Application branch:** `u3.9-pwa-implementation`  
**Exact application head:** `4b87bf53ee44eb96496539fa6bfdeb5e2fae54a6`  
**Status:** Engineering pass committed; focused exact-head CI passed; real-browser acceptance and release approval remain open.

## Owner decisions and manual evidence

- Windows PWA remains the current desktop target. Native Windows packaging, Microsoft Store distribution and Android/iOS packaging remain out of scope for this update.
- The owner supplied the Cloudflare Pages preview URL: https://u3-9-pwa-implementation.swiftdictionary.pages.dev/.
- The owner reported that installation succeeded, the app opened in its own window, sign-in worked, and the app's internal functionality appeared to work as intended. The owner also noticed some performance lag but did not establish that it was caused by the PWA.
- These are owner-reported manual results from the supplied preview checkpoint. They do not prove that the latest application head in this archive has been deployed to that URL or independently verify every Edge/Chrome lifecycle scenario.

## Engineering changes

1. **Service-worker update race:** the client now watches an already-installing worker immediately after registration resolves and continues to watch future `updatefound` events. It also inspects the worker immediately after attaching the state listener, covering a worker that reached `installed` before the listener was attached.
2. **Avoid duplicate update polling:** removed the additional forced `registration.update()` call on every page load. Browser registration already performs update checking.
3. **Explicit activation retained:** a waiting worker is not activated automatically. The existing update notice warns that applying an update reloads the page and asks the user to finish or save current activity first. Activation remains tied to the user's Update app action.
4. **Immutable asset cache busting:** bumped the PWA client URL from `pwa.js?v=3.9.0-p2` to `pwa.js?v=3.9.0-p3` and the PWA shell cache from `swiftdictionary-pwa-shell-v3` to `swiftdictionary-pwa-shell-v4`. The index, service-worker precache and contract tests now agree.
5. **Response headers:** added `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` as baseline headers in Pages `_headers`. Existing no-cache/revalidation behaviour for HTML, service worker and manifest remains; the generated Supabase config remains `no-store`.
6. **Production build guard:** extended the focused workflow to verify that a simulated Pages Production build refuses to proceed when Production URL/key configuration is absent. No Production credentials are used by this check.

## Exact-head verification

GitHub Actions workflow [#49072632906](https://github.com/WhiteWingCat/swiftdictionary/actions/runs/49072632906) completed successfully on exact head `4b87bf53ee44eb96496539fa6bfdeb5e2fae54a6`.

- `node --check pwa.js` — Passed.
- `node --check service-worker.js` — Passed.
- `bash -n build.sh` — Passed.
- Production build fail-closed check — Passed; missing Production configuration caused the simulated Production build to stop as expected.
- Focused PWA contract suite — Passed, **4/4**.
- Isolated Cloudflare Pages preview-artifact smoke test — Passed. The temporary build selected the Staging Supabase project, retained the manifest, service worker, offline page, PWA JS/CSS and icons, and pruned development-only sources, tests, docs and migrations.
- The isolated artifact was not deployed. The successful build test is not a Cloudflare Pages deployment confirmation.

Earlier CI attempts failed because regression assertions retained over-escaped patterns and old `p2` asset expectations after the cache revision. Those test defects were corrected; the final exact-head workflow above is green. No application runtime failure was established by those test-only failures.

## Source-level performance review

The branch's `index.html` is 440,659 bytes versus 437,966 bytes on current `main`, a raw increase of 2,693 bytes. The added PWA stylesheet is 2,111 bytes and the PWA client is 5,353 bytes; the client script is deferred. The service worker is 2,118 bytes and registers asynchronously. These figures are source sizes, not compressed transfer measurements or runtime timing benchmarks.

The existing HTML shell is already approximately 438 KB raw. The PWA changes add a relatively small amount of shell markup/assets by comparison, but this does not prove that PWA has no performance impact. The owner's reported lag remains unclassified. A proper cold/warm Edge and Chrome performance comparison with CPU/network conditions, navigation timing, long tasks and memory remains unperformed; the existing application shell and feature-loading path should be investigated in the planned performance milestone rather than attributing lag to PWA without evidence.

## Security and privacy review

- The worker continues to intercept only exact same-origin allowlisted public static assets.
- HTML navigations remain network-first and are not cached; the offline fallback is used only when navigation fetch fails.
- Supabase API requests, OAuth/auth traffic, profiles, saved words, learning progress, active sessions, entitlements, POST requests and external origins are not added to the cache allowlist.
- No offline write queue or private-data synchronization was introduced.
- No Content Security Policy was added. The current application contains extensive inline script/style content and third-party runtime dependencies; adding a restrictive CSP without a nonce/hash and dependency review could break authentication or application startup. CSP needs a separate compatibility-focused refactor and Pages response verification.
- Headers are verified in the isolated artifact source, not independently read back from the live Pages edge.

## Current scope and remaining acceptance

The implementation remains on one application branch. At this checkpoint it is 57 commits ahead of `main`, 0 behind, with 12 changed files. The changed files are limited to PWA runtime/manifest/icons/offline UI, Pages headers, the focused workflow and its tests.

Still requiring real browser/owner acceptance:
- Confirm the latest branch head is the build served at the supplied Pages preview URL.
- Test update discovery, the visible update notice, user-confirmed activation and reload behaviour in a real installed window; verify an unfinished Lesson, Quiz or game is not unexpectedly lost.
- Test offline navigation and online-only feature recovery after reconnection.
- Test sign-in return, session persistence/refresh, sign-out, account switching and account isolation in the installed app. The owner has confirmed sign-in works, but the full lifecycle matrix has not been independently exercised.
- Check Edge and Chrome separately, including install cancellation, repeat launch and uninstall/reinstall where practical.
- Complete keyboard/focus and responsive checks in the actual installed window.
- Measure cold/warm startup and navigation performance before deciding whether the reported lag is PWA-related.

## Release boundary

No PR was opened for release, no merge to `main` was performed, no Cloudflare Pages Production deployment/configuration change was made, and no Supabase schema/data/settings operation or migration was run. The simulated Production build check does not access Production. Before a future merge, inspect migration needs again and obtain the owner's explicit approval for the Production merge/deployment. No database migration is indicated by the current PWA changes.


## U3.9 final acceptance and merge — 2026-12-14

- Owner confirmed that offline navigation does not provide normal application use; this is intentional in the current scope because the PWA caches only allowlisted public static assets, not the app shell or private/account data. Owner also confirmed that the update notification works and that the installed app, standalone window, sign-in and internal functionality were behaving as expected.
- Published the U3.9 release summary in README and the in-app What's New manifest as Update 3.9.0. Bumped the release-notes loader cache key and corrected the Cloudflare Pages build script so it preserves the 3.9.0 release-notes URL rather than rewriting it to the prior 3.7.0 value.
- Updated historical release-version assertions in the Cloudflare build-routing, Malay release-history and Premium safety tests. Premium remains a non-purchasable preview and is not disclosed in What's New.
- Final pre-merge feature-branch head: `0a12c8b1a13c1c9ffa7108cb47a695171634d8d8`. PR #54 was squash-merged to `main` as `8ac7aa4e246f88cddd02c2099e8cdc9e0d94f009`.
- Final relevant checks passed on the release candidate: U3.9 PWA contract, Cloudflare build-routing safeguards and Premium foundation validation. Cloudflare Pages preview deployed successfully for the final pre-merge branch head at https://u3-9-pwa-implementation.swiftdictionary.pages.dev.
- No Supabase migration, production database/configuration change or Workers Builds deployment was performed. The post-merge Cloudflare Pages check (#151402884057) reports a successful deployment for the merge commit at https://7bffc1e8.swiftdictionary.pages.dev. The canonical https://swiftdictionary.pages.dev hostname was not independently verified from this session, so do not treat the unique deployment URL alone as proof that the production hostname is serving the release.
- Follow-up: measure cold/warm startup and navigation performance in Edge and Chrome before attributing the previously reported lag. Broader browser/device acceptance remains separate from this Windows-first release.
