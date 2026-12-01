-- Reconstructed from the staging catalog for migration-ledger parity.
-- The applied migration version is 20261201082220 (u33_phase3_games_overview_educationtile_readiness).
-- The original migration source was not present on the feature branch; this records the resulting function definition.
CREATE OR REPLACE FUNCTION private.get_my_games_overview_impl()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid();
 v_allowance jsonb;
 v_recent jsonb;
 v_learning text;
 v_translation text;
 v_version text;
 v_counts jsonb;
 v_available boolean:=false;
 v_beginner boolean:=false;
 v_intermediate boolean:=false;
 v_advanced boolean:=false;
 v_difficulty_ready jsonb;
begin
 if v_user is null then
  raise exception 'Authentication required' using errcode='42501';
 end if;
 v_allowance:=private.get_my_flashcard_allowance_impl();
 v_recent:=private.get_my_games_recent_impl(8);

 select coalesce(learning_language,'en'),coalesce(translation_language,'zh')
 into v_learning,v_translation
 from public.user_preferences where user_id=v_user;
 v_learning:=coalesce(v_learning,'en');
 v_translation:=coalesce(v_translation,'zh');

 select pg_catalog.max(content_version) into v_version
 from private.educationtile_question_bank
 where learning_language_code=v_learning
  and translation_language_code=v_translation
  and status='approved';

 if v_version is not null then
  select coalesce(pg_catalog.jsonb_object_agg(q.question_type,q.question_count),'{}'::jsonb)
  into v_counts
  from (
   select question_type,pg_catalog.count(distinct question_id) as question_count
   from private.educationtile_question_bank
   where learning_language_code=v_learning
    and translation_language_code=v_translation
    and content_version=v_version
    and status='approved'
    and question_type in ('Q','T','L','B')
   group by question_type
  ) q;
 end if;
 v_counts:=coalesce(v_counts,'{}'::jsonb);
 v_available:=coalesce((v_counts->>'Q')::integer,0)>=30
  and coalesce((v_counts->>'T')::integer,0)>=30
  and coalesce((v_counts->>'L')::integer,0)>=30
  and coalesce((v_counts->>'B')::integer,0)>=30;

 if v_available then
  select not exists(
   select 1 from (values ('Q'),('T'),('L'),('B')) required(question_type)
   where not exists(
    select 1 from private.educationtile_question_bank q
    where q.learning_language_code=v_learning
     and q.translation_language_code=v_translation
     and q.content_version=v_version and q.status='approved'
     and q.question_type=required.question_type and q.difficulty='beginner'
   )
  ) into v_beginner;
  select not exists(
   select 1 from (values ('Q'),('T'),('L'),('B')) required(question_type)
   where not exists(
    select 1 from private.educationtile_question_bank q
    where q.learning_language_code=v_learning
     and q.translation_language_code=v_translation
     and q.content_version=v_version and q.status='approved'
     and q.question_type=required.question_type and q.difficulty='intermediate'
   )
  ) into v_intermediate;
  select not exists(
   select 1 from (values ('Q'),('T'),('L'),('B')) required(question_type)
   where not exists(
    select 1 from private.educationtile_question_bank q
    where q.learning_language_code=v_learning
     and q.translation_language_code=v_translation
     and q.content_version=v_version and q.status='approved'
     and q.question_type=required.question_type and q.difficulty='advanced'
   )
  ) into v_advanced;
 end if;

 v_difficulty_ready:=pg_catalog.jsonb_build_object(
  'beginner',v_available and v_beginner,
  'intermediate',v_available and v_intermediate,
  'advanced',v_available and v_advanced,
  'endless',v_available
 );

 return pg_catalog.jsonb_build_object(
  'allowance',v_allowance,
  'recent',v_recent->'items',
  'educationtile',pg_catalog.jsonb_build_object(
   'available',v_available,
   'difficulty_ready',v_difficulty_ready,
   'question_counts',v_counts,
   'content_version',v_version
  )
 );
end;
$function$
;
