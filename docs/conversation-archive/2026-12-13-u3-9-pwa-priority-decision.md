# U3.9 planning decision — PWA first

**Date:** 2026-12-13  
**Milestone:** U3.9 — SwiftDictionary Application Implementation  
**Status:** Owner-approved planning direction; implementation not yet authorized

## Owner decisions

The owner confirmed that Windows is the only desktop target for now and that they do not own a Mac. The owner then chose to prioritize a Progressive Web App (PWA) as the first and primary U3.9 deliverable.

The agreed direction is to make SwiftDictionary installable directly from its existing website through supported browsers such as Microsoft Edge and Google Chrome. This avoids requiring Microsoft Store distribution, a separate signed Windows installer, or a paid code-signing certificate. The PWA remains a browser-managed installed web application, not a native Windows executable.

Android and iOS application packaging and app-store publication remain future considerations only. They may inform standards-based architecture choices but are not active U3.9 work and must not delay the PWA. iOS would require access to macOS/Xcode or an approved Mac build service if native packaging is later resumed.

## Planning scope

The updated U3.9 plan prioritizes:
- Standards-based web manifest, application identity/icons and standalone display.
- A conservative service-worker/cache strategy with public app-shell resources only.
- Honest offline fallback and explicit online requirements for Supabase/account-backed operations.
- Install instructions and an install affordance with browser-specific fallback behaviour.
- Windows Edge and Chrome installation, launch, update, uninstall/reinstall and website fallback testing.
- Preservation of Google OAuth, account isolation, saved words, learning progress, active sessions, course/translation preferences, allowances and all existing learning/game features.
- Security review of service-worker scope, Cache Storage, Cloudflare headers, CSP and release artifact contents.
- Focused automated and real-browser acceptance checks before any release approval.

## Explicit non-goals

No Microsoft Store submission, native Windows executable/installer, Tauri/Electron shell, Capacitor/native mobile wrapper, Apple/Google developer-account enrollment, Mac build service, authentication redesign, billing activation or Supabase schema/data change is included by this decision.

## Release and authorization boundaries

This is a planning decision only. No application branch, source code, Supabase schema/data, Cloudflare configuration, preview or deployment has been changed. The owner has not yet authorized implementation. When implementation is approved, create exactly one U3.9 application branch from then-current `main` and keep all phases and corrections on it. Staging preview and Production deployment/merge remain separately gated by explicit owner approval.

## Owner effort

The PWA path avoids Apple/Google store enrollment fees, Microsoft Store registration and Mac/Xcode requirements. Owner participation is expected mainly for real Windows acceptance testing in Edge/Chrome and final release approval. This is an estimate, not a promise that no additional issue or decision will arise.
