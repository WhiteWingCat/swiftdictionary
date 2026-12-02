-- U3.3 Phase 4 hotfix: allow the authenticated public RPC wrapper to invoke
-- the private implementation while keeping anonymous/public execution revoked.
-- The implementation is SECURITY DEFINER, has an empty search_path, and checks
-- auth.uid() before reading only the caller's own active session.
revoke all on function private.get_my_active_educationtile_game_impl() from public, anon, authenticated;
grant execute on function private.get_my_active_educationtile_game_impl() to authenticated;
