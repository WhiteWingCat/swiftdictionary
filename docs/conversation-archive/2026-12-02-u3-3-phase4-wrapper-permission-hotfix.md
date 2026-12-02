# 2026-12-02 — U3.3 Phase 4 active-game RPC permission hotfix

## Owner report
The owner opened the Cloudflare Pages staging preview and received: `permission denied for function get_my_active_educationtile_game_impl` on entering Games.

## Root cause
The previous restore-metadata migration revoked EXECUTE on the private implementation from `authenticated`. The public `get_my_active_educationtile_game()` wrapper is SECURITY INVOKER, so its authenticated caller also needed EXECUTE on the implementation. This was an over-restrictive grant removal, not a frontend or content-bank issue.

The private implementation remains SECURITY DEFINER with an empty search_path and checks `auth.uid()` before reading only the caller's active session. The `private` schema is not exposed through the Data API. Anonymous and PUBLIC execution remain revoked.

## Fix
Applied staging-only migration `20261202011906_u33_phase4_fix_active_game_wrapper_execute_grant` to Supabase project `ivatvkfrtifgfheeaelj`:

```sql
revoke all on function private.get_my_active_educationtile_game_impl() from public, anon, authenticated;
grant execute on function private.get_my_active_educationtile_game_impl() to authenticated;
```

Committed the matching migration to `u3.3-phase-4-content-pipeline`:
`supabase/migrations/20261202011906_u33_phase4_fix_active_game_wrapper_execute_grant.sql`.

## Verification
- Staging migration applied successfully; ledger version: `20261202011906`.
- `has_function_privilege`: authenticated can execute the private implementation; anon cannot; authenticated can execute the public wrapper.
- Executed the public wrapper under the `authenticated` role with a synthetic JWT subject and no active session; it returned `null` without a permission error. Transaction rolled back.
- No Production Supabase, `main`, or production Pages changes.
- Owner should refresh the staging preview and re-enter Games to confirm the full browser path. Further live gameplay checks remain separate from this permission smoke test.

## Recovery point
Feature branch: `u3.3-phase-4-content-pipeline`.
Migration commit: `504821ef53c240cdc2566fc8cebf0667fb6c6994`.
Staging migration: `20261202011906`.
