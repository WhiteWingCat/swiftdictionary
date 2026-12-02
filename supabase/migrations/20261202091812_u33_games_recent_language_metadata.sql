-- U3.3 follow-up: expose the language pair on each completed Games session.
-- The Dashboard derives EducationTile performance analytics from this same
-- account-scoped, completed-only history. No raw answer text is exposed.
create or replace function private.get_my_games_recent_impl(p_limit integer default 10)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
 v_user uuid:=auth.uid();
 v_items jsonb;
begin
 if v_user is null then
  raise exception 'Authentication required' using errcode='42501';
 end if;
 if p_limit is null or p_limit not between 1 and 50 then
  raise exception 'Invalid recent Games limit' using errcode='22023';
 end if;

 with all_games as (
  select s.id,'flashcard'::text as game_type,s.mode,s.difficulty,s.status,
   s.started_at,s.completed_at,s.words_seen as rounds,s.correct_count,
   s.incorrect_count,null::integer as target_rounds,
   s.learning_language_code,s.translation_language_code
  from private.flashcard_sessions s
  where s.user_id=v_user and s.status='completed'
  union all
  select e.id,'educationtile'::text as game_type,e.mode,e.mode,e.status,
   e.started_at,e.completed_at,e.successful_rounds,e.successful_rounds,
   e.mistake_count,e.target_rounds,
   e.learning_language_code,e.translation_language_code
  from private.educationtile_sessions e
  where e.user_id=v_user and e.status in ('won','lost')
 )
 select coalesce(
  pg_catalog.jsonb_agg(
   pg_catalog.jsonb_build_object(
    'session_id',id,
    'game',game_type,
    'mode',mode,
    'difficulty',difficulty,
    'status',status,
    'started_at',started_at,
    'completed_at',completed_at,
    'rounds',rounds,
    'correct_count',correct_count,
    'incorrect_count',incorrect_count,
    'target_rounds',target_rounds,
    'learning_language_code',learning_language_code,
    'translation_language_code',translation_language_code
   ) order by started_at desc
  ),'[]'::jsonb
 )
 into v_items
 from (select * from all_games order by started_at desc limit p_limit) recent;

 return pg_catalog.jsonb_build_object('items',v_items);
end;
$function$;
