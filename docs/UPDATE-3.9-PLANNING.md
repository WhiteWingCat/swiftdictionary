# U3.9 — SwiftDictionary Application Implementation: Planning

**Status:** Planning started; owner confirmed mobile + desktop distribution goals; technical stack and detailed scope remain under evaluation  
**Date:** 2026-12-13  
**Baseline:** `main` at `fce0f1f4ebeda235c430c7e3be9bcf36c4d02382`

## Purpose

Plan the intended SwiftDictionary application experience as a distinct milestone. The owner confirmed that U3.9 should target both mobile and desktop applications, retain the website, prioritize publication on mobile app stores, and make SwiftDictionary easier to access. The owner’s primary motivation is app-store availability and convenient installation. This confirms target outcomes, not a framework choice or implementation authorization.

## Verified starting point

- Current product is a browser-based HTML/CSS/JavaScript application on Cloudflare Pages.
- Feature code is modularized and loaded through `js/core/feature-loader.js`; language/content registration and loading are separated into `js/core/language-registry.js`, `js/core/content-loader.js`, `js/core/content-packages.js` and language adapters.
- The browser uses Supabase JS for Google OAuth and account-backed functionality. Account/session handling, local preference storage and anonymous saved-word continuity already exist and must be preserved.
- Cloudflare Pages `build.sh` routes `main` to Production Supabase and non-main branches to isolated Staging, then removes development-only sources from published artifacts.
- U3.8 added a read-only entitlement view. Billing and first-purchase runtime switches remain disabled.
- No PWA manifest, service-worker registration, Capacitor, Electron or React Native integration was found in the initial `main` source search. No package-manager manifest was found at the repository root.

## Owner-confirmed product direction

- **Mobile:** Android and iOS application distribution, with Google Play and Apple App Store as the intended public channels.
- **Desktop:** a separately installable desktop application is also desired; supported desktop operating systems and distribution channel remain to be confirmed.
- **Web:** keep the existing Cloudflare Pages website available and maintained.
- **Primary value:** easier access/installability and app-store discovery, not a full product rewrite.
- **Architecture preference to investigate:** share the existing HTML/CSS/JavaScript application and backend contracts wherever practical; avoid separate feature implementations unless platform limitations require them.

## Preliminary technical direction (not yet selected)

Investigate a split packaging strategy around one shared web application:
- **Mobile:** Capacitor is a strong candidate because its official documentation describes adding it to an existing modern web project and targeting iOS, Android and web. It still requires native project setup, platform-specific testing and native integration work. See [Capacitor documentation](https://capacitorjs.com/docs) and [existing-project setup](https://capacitorjs.com/docs/getting-started).
- **Desktop:** compare Tauri and Electron for Windows/macOS (and optionally Linux) packaging. Tauri supports HTML/CSS/JS frontends and multiple desktop/mobile targets, but using it for desktop does not mean it should also replace the mobile candidate. See [Tauri documentation](https://tauri.app/start/).
- **Shared application core:** retain the current web app as the common UI and backend-connected product. Define platform adapters for authentication redirects, secure storage, notifications, file access and lifecycle events only where required.
- **PWA:** treat as a useful web-installation enhancement, not a substitute for the requested store-distributed native packages.

A likely efficient architecture is therefore a shared web core with a mobile wrapper and a separately selected desktop shell. This is a hypothesis for feasibility testing, not a committed design.

## App-store acceptance risk

A thin website-in-a-WebView package may be rejected. Apple's App Review Guideline 4.2 expects functionality, content and UI that elevate an app beyond a repackaged website; Google Play also rejects apps with limited functionality or inadequate app-specific utility. SwiftDictionary's existing dictionary, lessons, quizzes, games and learning content provide substantive utility, but we must still design and demonstrate a polished, stable, app-appropriate experience. Native conveniences such as reliable deep links, platform navigation, secure session handling, share/open behaviour and carefully scoped offline access may improve the experience; no single feature guarantees approval. Sources: [Apple Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) and [Google Play functionality policy](https://support.google.com/googleplay/android-developer/answer/9898783).

## Candidate approaches — not yet selected

### 1. Installable web application / PWA
Reuse the current web application and add the standards-based install/offline capabilities that are actually needed. Likely the lowest-cost route if browser installation and web distribution satisfy the product goal. Offline support must be scoped carefully; service-worker caching alone does not solve authenticated data synchronization or safe offline writes.

### 2. Mobile application wrapper
Evaluate a wrapper such as Capacitor if the goal is Android/iOS distribution while preserving most of the existing UI. Validate WebView lifecycle, OAuth redirect/deep links, secure token storage, keyboard/safe-area behaviour, file handling, native APIs and store review requirements before committing.

### 3. Native mobile implementation
Evaluate React Native, Flutter or platform-native development only if the required experience depends on native interaction, background execution, performance or platform capabilities that cannot be delivered acceptably by a PWA/wrapper. Account for the cost of rebuilding and maintaining feature parity with the website.

### 4. Desktop application
Treat desktop packaging as a separate target only if there is a real distribution/use case beyond the current responsive website. Compare packaging and update mechanisms against simply improving browser installation.

## Owner's manual involvement and likely costs\n\nMost engineering, integration, automated testing, build configuration, release packaging and documentation can be handled within the development workflow. The owner should expect a small number of essential hands-on checkpoints rather than needing to code or manage the repository. These cannot be delegated safely because they involve legal identity, account ownership, device acceptance or store decisions:\n\n1. Create/verify developer accounts and complete identity/contact/tax/banking details requested by each store. Google Play currently lists a US$25 one-time registration fee; Apple Developer Program membership is US$99 per year (regional local-currency pricing may apply). Sources: [Google Play Console enrollment](https://support.google.com/googleplay/android-developer/answer/6112435) and [Apple Developer membership](https://developer.apple.com/help/account/membership/program-enrollment/).\n2. Approve app name, seller identity, age/content rating, privacy disclosures, support contact, screenshots, descriptions, icon and store listing text. I can prepare drafts and assets for owner review.\n3. Provide access to physical devices for acceptance testing where possible, especially Android and iPhone/iPad. Report real-world defects and confirm the release candidate.\n4. Complete any store-specific verification prompts and personally submit/approve the final listings; respond to any reviewer questions or requests that require owner/legal decisions.\n5. Supply a Mac/Xcode build environment or approve a suitable Mac CI/build arrangement for iOS. Capacitor's iOS toolchain requires macOS and Xcode; a Windows-only local setup cannot independently produce the final iOS build. See [Capacitor environment setup](https://capacitorjs.com/docs/getting-started/environment-setup).\n\n**Practical estimate:** expect roughly 3–5 meaningful owner checkpoints across the milestone (account enrollment, identity/legal/store details, design/listing approval, device acceptance, final submission/review). This is a planning estimate, not a guarantee; account verification and store review may introduce extra rounds. You should not need to write code, run database migrations or manually package builds.\n\n## Decisions required before implementation

- Target platform(s) and priority order.
- Primary user problem and must-have application-specific capabilities.
- Distribution channel and supported OS/device versions.
- Offline scope and synchronization/conflict model.
- Authentication/session persistence, account switching and secure storage behaviour.
- Deep-link/OAuth return handling and account deletion.
- Notification/background requirements, if any.
- Accessibility and device-specific interaction requirements.
- Privacy, PDPA/international compliance risks, licensing and platform-store policies.
- One-time development effort and ongoing service/maintenance cost.
- Website/app release relationship, backend compatibility and rollback strategy.
- Measurable acceptance criteria and focused regression plan.

## Non-negotiable constraints

- Preserve the existing Cloudflare Pages website unless a replacement is explicitly approved.
- Preserve Google sign-in and account isolation unless an approved migration is designed; the owner's email/password-primary preference is a future planning consideration, not authorization to change authentication now.
- Preserve saved words, learning progress, active sessions, language selectors, allowances and unlimited free Dictionary search.
- Prefer free/low-cost infrastructure; no new recurring paid services without approval.
- Keep private account data out of shared caches. Do not promise full offline capability until data ownership and synchronization semantics are tested.
- Apply the MDR's legal/privacy/licensing, evidence-led, one-branch-per-update and production approval rules.

## Work sequence

1. Confirm target and user experience with the owner.
2. Complete platform feasibility comparison and identify a preferred architecture with explicit trade-offs.
3. Audit all affected browser contracts, authentication flows, content loading, storage, routing, accessibility and release/deployment paths.
4. Build a threat/privacy model and data-flow map for each platform.
5. Prototype only the highest-risk integration questions in an isolated, non-production context after approval.
6. Define architecture, milestones, acceptance criteria, testing, distribution, cost and rollback.
7. Obtain explicit implementation approval before creating the single U3.9 application branch or changing application/backend infrastructure.

## Current status

Planning only. The owner has confirmed mobile + desktop targets, public mobile app-store distribution, and easier installation/access as the main motivation. The mobile wrapper and desktop shell technologies remain undecided. No application branch, source change, database operation, preview or deployment has been made. Next checkpoint: confirm desktop OS/distribution priorities and complete the framework feasibility recommendation.

See [U3.9 planning-start archive](conversation-archive/2026-12-13-u3-9-planning-start.md).
