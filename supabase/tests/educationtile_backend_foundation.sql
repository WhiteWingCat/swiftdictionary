-- U3.3 Phase 2 backend foundation structural/security assertions.
-- Run against SwiftDictionary Indie Staging after the U3.3 Phase 2 migrations.
-- This script is read-only and does not require an authenticated test user.

do $$
declare
  v_count integer;
  v_def text;
  v_free_limit integer;
  v_premium_limit integer;
begin
  select count(*) into v_count
  from information_schema.tables
  where table_schema='private'
    and table_name in (
      'educationtile_question_bank','educationtile_sessions','educationtile_tiles',
      'educationtile_question_uses','educationtile_attempts','educationtile_question_exposure'
    );
  if v_count <> 6 then
    raise exception 'Expected six EducationTile private tables; found %', v_count;
  end if;

  if exists (
    select 1
    from pg_class c
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='private'
      and c.relkind='r'
      and c.relname like 'educationtile%'
      and (
        not c.relrowsecurity
        or has_table_privilege('anon',c.oid,'SELECT')
        or has_table_privilege('authenticated',c.oid,'SELECT')
      )
  ) then
    raise exception 'EducationTile table RLS/privilege check failed';
  end if;

  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public'
      and (p.proname like '%educationtile%' or p.proname like 'get_my_games%')
      and (
        p.prosecdef
        or has_function_privilege('anon',p.oid,'EXECUTE')
        or not has_function_privilege('authenticated',p.oid,'EXECUTE')
      )
  ) then
    raise exception 'EducationTile public RPC privilege/security check failed';
  end if;

  select pg_get_functiondef(
    'private.present_my_educationtile_question_impl(uuid,smallint)'::regprocedure
  ) into v_def;
  if position('correct_option_id' in v_def)>0
    or position('expected_boolean' in v_def)>0
    or position('accepted_answers' in v_def)>0 then
    raise exception 'Question presentation RPC source contains an answer-key field';
  end if;

  select daily_limit into v_free_limit
  from public.learning_plan_limits
  where plan_code='free' and activity_type='games' and is_enabled;
  select daily_limit into v_premium_limit
  from public.learning_plan_limits
  where plan_code='premium' and activity_type='games' and is_enabled;
  if v_free_limit<3 or v_premium_limit<10 then
    raise exception 'Games allowance limits are below the required minimums';
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid='public.learning_activity_log'::regclass
      and conname='learning_activity_log_activity_type_check'
      and pg_get_constraintdef(oid) like '%educationtile%'
  ) then
    raise exception 'EducationTile activity log type is not allowed';
  end if;

  if not exists (
    select 1 from pg_trigger
    where tgrelid='private.flashcard_sessions'::regclass
      and tgname='abandon_educationtile_on_flashcard_start'
      and not tgisinternal
  ) or not exists (
    select 1 from pg_trigger
    where tgrelid='private.educationtile_sessions'::regclass
      and tgname='abandon_flashcard_on_educationtile_start'
      and not tgisinternal
  ) then
    raise exception 'Single-active shared Games guard triggers are missing';
  end if;

  if position(
    'then ''games''' in pg_get_functiondef(
      'private.current_learning_allowance_usage(uuid,text,text)'::regprocedure
    )
  )=0 then
    raise exception 'Flashcard allowance alias does not resolve to Games';
  end if;
end $$;

select 'PASS' as educationtile_backend_foundation_assertions;
