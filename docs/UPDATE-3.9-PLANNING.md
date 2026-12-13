# U3.9 — SwiftDictionary Application Implementation: Planning

**Status:** Planning started; platform and implementation scope undecided  
**Date:** 2026-12-13  
**Baseline:** `main` at `fce0f1f4ebeda235c430c7e3be9bcf36c4d02382`

## Purpose

Plan the intended SwiftDictionary application experience as a distinct milestone. The roadmap explicitly leaves platform, architecture, distribution, account/session handling, offline behaviour, privacy, cost and release scope open. This document is discovery and decision preparation only; it does not authorize implementation or select a platform.

## Verified starting point

- Current product is a browser-based HTML/CSS/JavaScript application on Cloudflare Pages.
- Feature code is modularized and loaded through `js/core/feature-loader.js`; language/content registration and loading are separated into `js/core/language-registry.js`, `js/core/content-loader.js`, `js/core/content-packages.js` and language adapters.
- The browser uses Supabase JS for Google OAuth and account-backed functionality. Account/session handling, local preference storage and anonymous saved-word continuity already exist and must be preserved.
- Cloudflare Pages `build.sh` routes `main` to Production Supabase and non-main branches to isolated Staging, then removes development-only sources from published artifacts.
- U3.8 added a read-only entitlement view. Billing and first-purchase runtime switches remain disabled.
- No PWA manifest, service-worker registration, Capacitor, Electron or React Native integration was found in the initial `main` source search. No package-manager manifest was found at the repository root.

## Candidate approaches — not yet selected

### 1. Installable web application / PWA
Reuse the current web application and add the standards-based install/offline capabilities that are actually needed. Likely the lowest-cost route if browser installation and web distribution satisfy the product goal. Offline support must be scoped carefully; service-worker caching alone does not solve authenticated data synchronization or safe offline writes.

### 2. Mobile application wrapper
Evaluate a wrapper such as Capacitor if the goal is Android/iOS distribution while preserving most of the existing UI. Validate WebView lifecycle, OAuth redirect/deep links, secure token storage, keyboard/safe-area behaviour, file handling, native APIs and store review requirements before committing.

### 3. Native mobile implementation
Evaluate React Native, Flutter or platform-native development only if the required experience depends on native interaction, background execution, performance or platform capabilities that cannot be delivered acceptably by a PWA/wrapper. Account for the cost of rebuilding and maintaining feature parity with the website.

### 4. Desktop application
Treat desktop packaging as a separate target only if there is a real distribution/use case beyond the current responsive website. Compare packaging and update mechanisms against simply improving browser installation.

## Decisions required before implementation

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

Planning only. No platform decision, application branch, source change, database operation, preview or deployment has been made. The next checkpoint depends on the owner's intended target platform and primary use case.

See [U3.9 planning-start archive](conversation-archive/2026-12-13-u3-9-planning-start.md).
