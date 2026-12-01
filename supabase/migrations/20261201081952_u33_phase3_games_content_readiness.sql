-- U3.3 Phase 3: expose per-account EducationTile content readiness in the Games overview.
-- This lets the client keep EducationTile unavailable until the selected course/translation
-- has the required approved inventory, rather than inviting a start that must fail.
create or replace function private.get_my_games_overview_impl()
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_allowance jsonb;
  v_recent jsonb;
  v_learning text;
  v_translation text;
  v_version text;
  v_counts jsonb := '{}'::jsonb;
  v_difficulty_ready jsonb := '{}'::jsonb;
  v_available boolean := false;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;

  v_allowance := private.get_my_flashcard_allowance_impl();
  v_recent := private.get_my_games_recent_impl(8);

  select coalesce(p.learning_language,'en'), coalesce(p.translation_language,'zh')
    into v_learning, v_translation
    from public.user_preferences p
   where p.user_id = v_user;
  v_learning := coalesce(v_learning,'en');
  v_translation := coalesce(v_translation,'zh');

  select pg_catalog.max(q.content_version)
    into v_version
    from private.educationtile_question_bank q
   where q.learning_language_code = v_learning
     and q.translation_language_code = v_translation
     and q.status = 'approved';

  if v_version is not null then
    select pg_catalog.jsonb_object_agg(c.question_type,c.question_count)
      into v_counts
      from (
        select q.question_type,pg_catalog.count(distinct q.question_id)::integer as question_count
          from private.educationtile_question_bank q
         where q.learning_language_code = v_learning
           and q.translation_language_code = v_translation
           and q.content_version = v_version
           and q.status = 'approved'
           and q.question_type in ('Q','T','L','B')
         group by q.question_type
      ) c;

    select pg_catalog.jsonb_object_agg(d.difficulty,d.ready)
      into v_difficulty_ready
      from (
        select required.difficulty,
               (pg_catalog.count(distinct q.question_type) = 4) as ready
          from (values ('beginner'),('intermediate'),('advanced')) required(difficulty)
          left join private.educationtile_question_bank q
            on q.learning_language_code = v_learning
           and q.translation_language_code = v_translation
           and q.content_version = v_version
           and q.status = 'approved'
           and q.difficulty = required.difficulty
           and q.question_type in ('Q','T','L','B')
         group by required.difficulty
      ) d;

    v_available :=
      coalesce((v_counts->>'Q')::integer,0) >= 30
      and coalesce((v_counts->>'T')::integer,0) >= 30
      and coalesce((v_counts->>'L')::integer,0) >= 30
      and coalesce((v_counts->>'B')::integer,0) >= 30;
  end if;

  return pg_catalog.jsonb_build_object(
    'allowance',v_allowance,
    'recent',coalesce(v_recent->'items','[]'::jsonb),
    'educationtile',pg_catalog.jsonb_build_object(
      'available',v_available,
      'minimum_per_type',30,
      'question_counts',coalesce(v_counts,'{}'::jsonb),
      'difficulty_ready',coalesce(v_difficulty_ready,'{}'::jsonb),
      'learning_language_code',v_learning,
      'translation_language_code',v_translation
    )
  );
end;
$function$;