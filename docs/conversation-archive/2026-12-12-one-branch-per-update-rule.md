# Development rule clarification — one branch per update

**Date:** 2026-12-12  
**Repository:** `WhiteWingCat/swiftdictionary`  
**Documentation branch:** `docs/master-development-record`

## Owner decision

The owner requested a standing rule after repeated unnecessary branch creation caused duplicated cleanup work:

> Create only one application branch per update, not one branch per update-phase.

## Canonical MDR change

Updated `docs/MASTER-DEVELOPMENT-RECORD-v2.md`, Standing Development Rule 10 (Documentation and branch separation), to require exactly one application feature branch for the entire update/release. All phases, workstreams, subtasks, feedback passes, polish changes, fixes and QA corrections for that update stay on that branch.

Before creating a branch, inspect the branch inventory and reuse the active branch for the update. A new application branch is permitted only for a genuinely separate, independently authorized update after the prior update branch is closed/merged, or when the owner explicitly directs otherwise.

This replaces the previous ambiguous “per active task” wording. It does not authorize implementation, merge, deployment or Production database changes.

## Scope of this change

Documentation-only change on `docs/master-development-record`. No application source, application branches, Supabase, Cloudflare configuration or deployment was changed.
