# SwiftDictionary — Full Data Protection Impact Assessment (DPIA) Draft

**Assessment date:** 29 November 2026  
**Status:** Working technical assessment; NOT approved, not a legal determination, and not a completed statutory DPIA.  
**Controller/operator:** Individual operator; public legal identity/capacity still to be confirmed.  
**Assessment lead:** [Assign accountable person / DPO if required]  
**Scope:** Current U3.0 production service plus U3.1 multilingual typing release candidate.  
**Related records:** Legal Approval Register, DPIA Screening, Privacy Notice, Terms, Data Retention Schedule and Personal Data Incident Response Playbook.

> This draft is a structured risk assessment for the project. It does not establish that Act 709 applies or does not apply, does not select a lawful basis, and does not replace qualified Malaysian legal advice or a formal assessment under the current JPDP DPIA Guideline.

## 1. Executive summary

SwiftDictionary is an individually operated, free vocabulary and language-learning service with an intended 16+ audience and a global reach. It uses Google sign-in through Supabase for account-linked features, Cloudflare Pages for website delivery, and a Supabase database for saved words, profile/preferences and learning records.

The service processes longitudinal learning information, including progress, quiz sessions and selected multiple-choice responses, adaptive weak-topic/weak-card recommendations, private user-created Flashcard text and allowance records. Update 3.1 adds typed-answer processing:

- Lesson typing is evaluated in the browser; raw text is not sent to Supabase.
- Quiz typing is sent to an authenticated Supabase RPC for server-side evaluation. The database stores a correctness flag and answer timestamp, not the raw typed text or accepted-answer list. The browser retains the typed response temporarily in page memory for the immediate completed-Quiz comparison and does not restore it after reload.
- Supabase processes the raw Quiz response transiently to grade it. Account-specific API/request logging behaviour remains unverified.

**Preliminary outcome:** several high-priority risks remain unresolved. A full DPIA is recommended before broader public onboarding as a precaution. The service is not ready for a privacy/compliance sign-off or publication of its working legal documents.

## 2. Processing context and scope

### 2.1 Purpose of processing

- Authenticate account holders and maintain account security.
- Synchronise saved words, profile/preferences and learning progress.
- Provide dictionary, Lessons, Daily Learning, Quiz and Flashcard functionality.
- Calculate and display progress, completion, scores and practice outcomes.
- Identify weak topics/cards for educational revision.
- Apply learning allowances and preserve session/history behaviour.
- Troubleshoot, protect and operate the service.
- Handle user privacy requests and meet legal obligations once the applicable process is approved.

No advertising, behavioural advertising, sale of personal data, third-party analytics, speech recognition or AI grading is intended in the current scope.

### 2.2 Data subjects

- Account holders using Google sign-in.
- Users aged 16–17 within the intended audience; the lawful consent/guardian approach is unresolved.
- Anonymous dictionary visitors whose ordinary network/request metadata may be processed by hosting/CDN providers.
- People whose personal information a user might voluntarily place into private custom Flashcard content; the service should discourage this and does not intend to support sensitive-data storage.

### 2.3 Personal data categories

| Category | Examples | Application location |
|---|---|---|
| Identity/authentication | Supabase user ID, email, Google identity/provider metadata | Supabase Auth |
| Profile/preferences | Display name, avatar, learning/translation language, timezone, activity settings | Public user-owned tables and browser local storage |
| Saved vocabulary | Saved word/character, course | Supabase and signed-out browser local storage |
| Learning history | Lesson progress, completion, aggregate practice results, Daily Learning sessions and counts | Public user-owned tables and private RPC-managed tables |
| Quiz records | Session settings, question snapshots, selected option IDs, score/correctness, typed-answer correctness and timestamps | Private Quiz tables via authenticated RPCs |
| Flashcard content | Collection names, card text/examples/translations, order | Private account-scoped tables |
| Flashcard performance | Mastery, review history, weak-card and session summaries | Private account-scoped tables |
| Allowance/entitlement | Plan state, completion counts, timezone/window records | User-owned and private tables |
| Browser state | Preferences, avatar, signed-out words, auth session; transient typed Quiz response in page memory | Browser local storage/runtime memory |
| Provider/network metadata | IP address, browser/device/request details, URL, timestamps, security/diagnostic logs | Provider-controlled systems; exact categories/retention vary by provider |

The service does not intentionally request government identity numbers, precise GPS location, health, biometric, financial or other sensitive personal data. User-created Flashcard fields could nevertheless be misused to enter personal or sensitive information about the user or another person; product guidance and acceptable-use rules should discourage that.

## 3. Data flow and recipients

| System/provider | Function | Known location / processing caveat |
|---|---|---|
| Cloudflare Pages | Hosts and delivers the static website | Global edge network; account-specific request/build/security log scope and retention are not fully verified |
| Supabase production | Auth and primary application database | Primary database region Tokyo, Japan (ap-northeast-1); Supabase documentation describes certain global support, account, telemetry and operational-log processing outside the selected region |
| Supabase staging | Isolated development/test Auth and database | Singapore (ap-southeast-1); synthetic test data only; no production learner data should be copied |
| Google | OAuth identity provider | Actual scopes and project consent settings were owner-reported as reviewed for the staging preview; production project verification remains outstanding |
| jsDelivr | Delivers browser libraries and Hanzi Writer/stroke data | Distributed CDN request metadata may include IP, browser/referrer, requested asset path and time |
| GitHub | Public source repository and CI | Public issue submissions may expose their content; not a private privacy-request channel |

Provider contract status, current subprocessors, support access, account-specific logs, backup retention and transfer safeguards remain incomplete. Selecting a Supabase database region does not mean all processing is confined to that region.

## 4. Necessity and proportionality

### 4.1 Account and synchronisation

Google sign-in and an account identifier are needed for cross-device saved-word and learning synchronisation. The public dictionary word grid remains usable without an account. The project should not require an account for unrelated public dictionary lookup.

### 4.2 Learning progress and adaptive revision

Learning history supports progress displays, daily completion rules and weak-topic/weak-card recommendations. The application should retain only the minimum information required for these functions, explain the adaptive logic in plain language and avoid using learning records for advertising or consequential decisions.

The DPO screening criterion for regular and systematic monitoring needs specific legal assessment. The fact that the feature is educational and rule-based does not by itself decide whether the statutory criterion applies.

### 4.3 Quiz and Lesson typing

- Lesson responses are evaluated in the browser and raw text is not transmitted to the backend.
- Quiz responses require server-side grading to keep answer keys private. The RPC derives the account from auth.uid(), checks the active session/question ownership, evaluates the response against private immutable answer-key snapshots, and stores only typed_is_correct and answered_at.
- Raw Quiz response text is retained in browser page memory for the immediate review comparison only. It is not persisted in the database and is not restored after reload.
- The raw Quiz response is nevertheless transiently processed by the Supabase API/function. The account-specific request logging behaviour is not yet verified.

The U3.1 design reduces persistent response data, but does not remove the need to disclose transient server processing and confirm provider log behaviour.

## 5. Legal and governance questions

The following are open and must be resolved by qualified counsel / the responsible operator:

1. Whether Act 709 applies to this free, individually operated public service and whether any exemption is available.
2. The legal identity/capacity of the controller and an appropriate public contact route that does not unnecessarily expose a private home address.
3. The lawful basis/purpose for each processing activity and whether consent under Regulation 3 is relied upon.
4. The Regulation 3(3) issue for 16–17-year-old users if Regulation 3 consent is the relevant basis; a 16+ self-declaration is not parental consent.
5. Whether the regular/systematic-monitoring DPO criterion is met by longitudinal adaptive learning; numeric DPO thresholds must also be monitored.
6. Whether controller registration under current prescribed classes is required.
7. Section 129 cross-border transfer conditions and transfer impact assessments/due diligence for each actual recipient/location.
8. The extent of privacy rights, data portability, access/correction and deletion processes applicable to this service and how they will be fulfilled.
9. Terms enforceability, content licences and any international law obligations arising from deliberate market targeting.

## 6. Security controls and evidence

### 6.1 Current controls

- Google sign-in via Supabase Auth.
- Browser code uses a Supabase publishable key; no service-role key is intended to be shipped to the browser.
- Public application tables have RLS enabled and owner-scoped policies for account data.
- Private tables are accessed through controlled RPC functions; direct SELECT privilege for anon/authenticated is absent in the current production/staging checks.
- Quiz expected answers and accepted alternatives remain server-side.
- U3.1 Quiz implementation uses SECURITY DEFINER private implementations with empty search_path, identity derived from auth.uid(), and session ownership/status checks.
- Answer-revealing staging QA RPCs are revoked from anon/authenticated.
- No analytics or advertising tracker was found in the reviewed application source; recheck the final production asset bundle and provider settings.

### 6.2 Current read-only database checks

| Check | Production Tokyo | Staging Singapore |
|---|---:|---:|
| Public tables with RLS enabled | 13/13 | 13/13 |
| Private tables directly SELECTable by anon/authenticated | 0/14 | 0/16 |
| Anon USAGE on private schema | No | No |
| Authenticated USAGE on private schema | Yes | Yes |
| Health advisor findings | 0 | 0 |
| Security advisor INFO findings | 10 private-schema RLS/no-policy notices | 12 private-schema RLS/no-policy notices |
| Security advisor WARN | Leaked-password protection disabled | Leaked-password protection disabled |

Authenticated USAGE on the private schema supports the current public invoker-wrapper/private implementation design. The PostgREST/Data API exposed-schema configuration was not independently verified; confirm that private is excluded before release. Do not infer API exposure from grants alone.

The leaked-password-protection warning is a previously owner-deferred item and was not changed. It remains visible in the advisor and is not represented as fixed.

### 6.3 Important operational gaps

- Production Supabase currently has no deployed Edge Functions. The delete-account Edge Function is active as version 3 in staging only. The source includes a Delete account UI, but production self-service deletion is not operational until separately approved and deployed.
- Provider-specific retention, contracts and subprocessors remain unverified.
- A full external penetration test and independent security assessment have not been performed.
- The age gate, final legal pages and acceptance flow are not implemented.
- The privacy request/export process and numeric retention schedule are not approved.
- The incident response playbook remains a draft and has not been rehearsed.

## 7. Risk assessment and treatment plan

| Risk | Inherent risk | Existing mitigation | Residual risk / action |
|---|---|---|---|
| Under-18 users and 16–17 consent | High | Intended 16+ product rule; no gate | High until counsel determines Regulation 3(3), lawful basis and proportionate gate/guardian process |
| DPO requirement | High | No advertising analytics; data minimisation | High until counsel assesses regular/systematic monitoring and actual/forecast thresholds |
| Cross-border processing | High | Region separation; provider map; staging synthetic-only | High until Section 129 transfer assessment, current DPAs/subprocessors and safeguards are documented |
| Account deletion and privacy requests | High | Learning-history deletion; staging deletion function | High: production delete function absent; access/correction/portability workflow incomplete |
| Retention and provider logs/backups | High | Minimise raw typed response; Free-plan log-history evidence | High: application retention periods and exact provider backup/log scope unresolved |
| Adaptive learning history | Moderate–High | Educational, rule-based recommendations; no consequential decision use | Moderate until DPO/DPIA assessment and transparent explanation are complete |
| Quiz answer confidentiality | Moderate | Private answer keys, server-side grading, ownership checks, no raw-answer DB storage | Moderate until private schema API exposure and provider request logging are confirmed |
| User-created Flashcard content | Moderate | Private account-scoped storage and acceptable-use terms draft | Moderate; warn users not to enter sensitive or third-party data; verify stored-XSS safeguards |
| Provider security/logging | Moderate | Provider infrastructure controls and restricted account data | Moderate until account settings, support routes, contracts and log retention are verified |
| Public feedback route | Moderate | Copy-first feedback, public visibility warning in draft | Moderate until private contact route is verified and public GitHub issues are clearly distinguished |

## 8. Data-subject rights and user controls

Before broader onboarding, the operator should provide a practical, monitored process for:
- access requests;
- correction requests;
- deletion requests and account closure;
- consent withdrawal where consent is the applicable basis;
- data portability where required and technically feasible;
- requests made by parents/guardians or authorised representatives where the law requires.

The current application has a Delete Learning History control. This is not the same as account deletion. Production account deletion is not operational because the Edge Function is absent. No public privacy contact route is approved or externally verified.

## 9. Retention

No numeric operator-controlled retention period is approved. Define an event-based schedule for:
- Auth identity and profile/preferences;
- saved words and collections;
- Lesson progress/practice aggregates;
- Daily Learning history;
- Quiz sessions, selected options, correctness results and timestamps;
- Flashcard content/mastery/session history;
- allowance and entitlement records;
- provider security/API logs, CDN requests and build logs;
- backups and residual provider copies;
- legal acceptance records if implemented.

Do not promise immediate erasure from provider logs/backups. Account deletion, once production-ready, must be tested against all application tables and residual provider retention.

## 10. Incident response

The draft incident playbook must be approved and rehearsed. Under the current JPDP Data Breach Notification Guideline, Commissioner notification is required when a breach causes/likely causes significant harm or is of significant scale (more than 1,000 affected data subjects); notification to the Commissioner is due as soon as practicable and no later than 72 hours when the threshold is met. Affected data subjects must be notified when significant harm applies, without unnecessary delay and no later than seven days after the initial Commissioner notification. Reassess the criteria and current legal requirements at the time of an incident.

Assign an incident owner and backup, establish provider escalation routes, preserve evidence safely, contain promptly and maintain a breach register.

## 11. Decisions and release gates

- [ ] Malaysian counsel determines Act 709 applicability/exemption and processing bases.
- [ ] Malaysian counsel addresses Regulation 3(3) and the 16–17-year-old flow.
- [ ] DPO appointment/registration screening is completed, including systematic monitoring.
- [ ] Controller identity and monitored public contact route are approved.
- [ ] Full Section 129 transfer assessment/TIA and provider due diligence are completed.
- [ ] Full DPIA is reviewed and approved by the responsible controller and counsel.
- [ ] Numeric/event-based application retention schedule is approved.
- [ ] Production account deletion endpoint is separately authorised, deployed and tested.
- [ ] Access/correction/portability request process is documented and operational.
- [ ] PostgREST/Data API exposed schemas are checked; private is excluded.
- [ ] Privacy Notice and Terms are finalised in Bahasa Malaysia and English, reviewed and published with versioned acceptance/acknowledgement as appropriate.
- [ ] Age/Terms/Privacy flow passes accessibility, account-switching and cross-device tests.
- [ ] Incident playbook is approved and a synthetic-data tabletop exercise is completed.
- [ ] Owner completes browser/device/Chinese IME and assistive-technology acceptance.

**Assessment outcome:** Not approved for release. High-priority legal, governance and operational gaps remain. This draft is a structured working assessment only.
