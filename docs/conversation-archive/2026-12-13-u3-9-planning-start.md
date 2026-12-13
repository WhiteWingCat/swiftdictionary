# U3.9 planning start and U3.8 milestone closure

**Date:** 2026-12-13  
**Repository:** `WhiteWingCat/swiftdictionary`

## Owner decision

The owner marks U3.8 complete for now and starts U3.9 planning. U3.8's first technical update is merged to `main` as PR #52, commit `fce0f1f4ebeda235c430c7e3be9bcf36c4d02382`. The second U3.8 update remains dormant and unstarted. No Sandbox payment testing, credentials, prices, webhook configuration, live checkout or first purchase is authorized by this closure. Subscription launch remains a separate future decision.

## Canonical references reviewed

- `docs/MASTER-DEVELOPMENT-RECORD-v2.md` — current standing rules and roadmap.
- `docs/conversation-archive/2026-12-12-roadmap-revision.md` — owner-approved U3.9 milestone insertion and U3.10 Japanese preparation move.
- `docs/conversation-archive/2026-12-13-u3-8-first-update-implementation.md` — U3.8 technical implementation evidence.
- `docs/conversation-archive/2026-12-13-u3-8-second-update-deferral-and-staging-preview-request.md` — quiet-release decision, Production migration/merge and second-update deferral.

## Repository baseline inspected

- Current Production `main` head: `fce0f1f4ebeda235c430c7e3be9bcf36c4d02382` (U3.8 merge).
- Application shell: `index.html`, HTML/CSS/JavaScript, browser-based client application.
- Feature architecture: `js/core/feature-loader.js`, `js/core/language-registry.js`, `js/core/content-loader.js`, `js/core/content-packages.js`, language adapters and separately loaded feature/content assets.
- Backend integration: browser Supabase JS client; Google OAuth; account-backed data; local storage for selected preferences and anonymous saved-word continuity.
- Hosting/build: Cloudflare Pages; `build.sh` pins `main` to Production Supabase and non-main builds to Staging, and prunes internal docs, tests, migrations, draft content and operations from published artifacts.
- U3.8 adds an informational Premium comparison and read-only server-owned entitlement display. Payment runtime switches remain disabled; this does not change the current account model.
- Initial source/root inspection found no PWA manifest, service-worker registration, Capacitor, Electron or React Native integration. No package-manager manifest was found at the repository root. Search findings are limited to the inspected default-branch source and are not a final architecture audit.

## Preliminary implementation-path comparison

| Path | Reuse of current product | Main trade-off to investigate |
|---|---|---|
| Installable web/PWA | Highest; continues the current browser application | Offline caching, install experience and device integration need deliberate design |
| Mobile wrapper (for example, Capacitor) | High; reuses most existing web UI and backend contracts | WebView lifecycle, native plugins, secure storage, push/deep links and store requirements need validation |
| Native mobile rewrite | Low; existing UI/runtime would need substantial reimplementation | Highest cost and ongoing parity/maintenance burden; may be justified by native UX/performance requirements |
| Desktop application | Depends on whether desktop distribution is actually required | Packaging, updates, signing and platform support add a separate release surface |

No option is selected. A platform must not be chosen from the milestone title alone.

## U3.9 planning questions and work areas

1. Confirm the intended target: installable web app, Android/iOS app, desktop app, or a combination.
2. Identify the user experience that must be materially better than the current website and any required device capabilities.
3. Define distribution expectations (browser install, app stores, direct desktop distribution) and supported OS/device versions.
4. Decide what offline means: app shell only, downloaded language/content packs, saved words, learning sessions, or full feature use. Define conflict/synchronization behaviour before promising offline writes.
5. Audit authentication/session persistence, account switching, sign-out, secure token storage, account deletion and deep-link/OAuth return flows on each target.
6. Assess accessibility, responsive layouts, keyboard/screen-reader support, notifications, background behaviour and lifecycle recovery.
7. Review PDPA/international privacy, platform-store policies, licensing, child/age-related obligations and data-retention implications.
8. Compare total implementation and ongoing cost; avoid recurring paid services without explicit approval.
9. Define how the existing Cloudflare Pages website remains supported and how app/web versions share releases and backend compatibility.
10. Set acceptance criteria and a risk-based test matrix before implementation.

## Guardrails and current status

- U3.9 planning only; no implementation authorization is inferred.
- No U3.9 feature branch created. When implementation is authorized, use exactly one application branch for the whole update, based on the then-current `main`.
- No Supabase schema/data/settings, Production, Cloudflare Pages configuration or deployment changes.
- No Staging preview created; previews remain owner-request-only.
- Preserve current website functionality, Google sign-in, account isolation, learning progress, selectors, allowances, free unlimited Dictionary search and low-cost/privacy-first principles.
- Next planning checkpoint: owner clarification of the intended application target and primary use case.

## Evidence boundary

This is a repository/source inspection and planning record. It does not certify native-device compatibility, offline readiness, app-store compliance, current Cloudflare deployment status or a final platform recommendation.


## Follow-up owner direction — mobile and desktop applications

The owner confirmed that U3.9 should pursue both mobile and desktop applications while retaining the current website. The primary motivations are public app-store publication and easier installation/access. Intended mobile channels are Apple App Store and Google Play; desktop operating systems and desktop distribution channel remain open. The architecture should reuse the existing web application and backend where practical rather than rewrite product features.

Preliminary candidate to evaluate: Capacitor for mobile packaging and Tauri or Electron for desktop packaging, sharing the existing web core. No framework is selected and no implementation is authorized yet. App-store acceptance is a material design constraint: Apple's Guideline 4.2 expects more than a repackaged website, and Google Play requires meaningful app utility and functionality. Existing Dictionary, Lessons, Quiz and Games content provide substantive product functionality, but app-specific experience and stability still need review.

Owner involvement is expected to be limited to essential checkpoints: developer-account enrollment/identity, store/legal/listing approvals, access to physical devices for acceptance testing, final submission/reviewer decisions, and arranging macOS/Xcode access or an approved Mac build environment for iOS. Planning estimate: approximately 3–5 meaningful owner checkpoints, subject to store verification/review. Current published fees: Google Play US$25 one-time registration; Apple Developer Program US$99 annually (local pricing may apply). Sources and details are recorded in `docs/UPDATE-3.9-PLANNING.md`.

No app framework, desktop OS target, distribution channel, app branch or implementation scope has been approved. No code, database, preview or deployment changes have occurred.