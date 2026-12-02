-- U3.3 staging-only Games test allowance.
-- Intentionally stored outside supabase/migrations: never apply to Production.
-- Staging account rows are managed separately in private.games_test_allowances.

create table if not exists private.games_test_allowances (
 user_id uuid primary key references auth.users(id) on delete cascade,
 reason text not null,
 created_at timestamptz not null default pg_catalog.now()
);
alter table private.games_test_allowances enable row level security;
revoke all on private.games_test_allowances from public, anon, authenticated;

create or replace function private.is_games_test_exempt()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
 select auth.uid() is not null and exists (
  select 1 from private.games_test_allowances e where e.user_id=auth.uid()
 );
$function$;
revoke all on function private.is_games_test_exempt() from public, anon, authenticated;
grant execute on function private.is_games_test_exempt() to authenticated;

-- Preserve the normal Lesson/Quiz exemption mechanism. Games uses its own
-- staging-only allowlist and does not broaden exemptions for other activities.
delete from private.learning_limit_exemptions
where user_id in (select user_id from private.games_test_allowances);

do $block$
declare
 r record;
 v_definition text;
begin
 for r in
  select p.oid,p.proname
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='private'
   and p.proname in (
    'get_my_flashcard_allowance_impl',
    'start_my_educationtile_game_impl',
    'start_my_flashcard_game_impl'
   )
 loop
  v_definition:=pg_catalog.pg_get_functiondef(r.oid);
  -- Also support clean application immediately after the U3.3 backend base
  -- migrations, before any manual allowance overlay has been installed.
  if r.proname='get_my_flashcard_allowance_impl'
     and v_definition not like '%private.is_games_test_exempt()%' then
   v_definition:=pg_catalog.replace(
    v_definition,
    'return jsonb_build_object(''plan'',v_plan,''daily_limit'',v_limit,',
    'if private.is_games_test_exempt() then return jsonb_build_object(''plan'',v_plan,''daily_limit'',2147483647,''used_count'',v_used,''remaining'',2147483647-v_used,''staging_test_exempt'',true); end if; return jsonb_build_object(''plan'',v_plan,''daily_limit'',v_limit,'
   );
  elsif r.proname<>'get_my_flashcard_allowance_impl'
     and v_definition not like '%private.is_games_test_exempt()%' then
   v_definition:=pg_catalog.replace(
    v_definition,
    'if v_used>=v_limit then',
    'if not private.is_games_test_exempt() and v_used>=v_limit then'
   );
  end if;
  v_definition:=pg_catalog.replace(v_definition,
    'private.is_learning_limit_exempt()','private.is_games_test_exempt()');
  execute v_definition;
 end loop;
end;
$block$;
