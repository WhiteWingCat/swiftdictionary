-- U3.10: EducationTile readiness counts only source questions with approved Japanese target copy.
begin;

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
 v_bank_translation text;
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
 v_bank_translation:=case when v_translation='ja' and exists(
  select 1 from public.languages l where l.code='ja'
 ) then v_learning when v_translation='ja' then null else v_translation end;

 select pg_catalog.max(content_version) into v_version
 from private.educationtile_question_bank
 where learning_language_code=v_learning
  and translation_language_code=v_bank_translation
  and private.is_educationtile_source_eligible(educationtile_question_bank.status,educationtile_question_bank.review_status)
  and (v_translation<>'ja' or exists(select 1 from private.educationtile_question_translation_overlays ja
   where ja.question_id=educationtile_question_bank.question_id
    and ja.question_revision=educationtile_question_bank.revision
    and ja.target_language_code='ja' and ja.status='approved'));

 if v_version is not null then
  select coalesce(pg_catalog.jsonb_object_agg(q.question_type,q.question_count),'{}'::jsonb)
  into v_counts
  from (
   select question_type,pg_catalog.count(distinct question_id) as question_count
   from private.educationtile_question_bank q
   where q.learning_language_code=v_learning
    and q.translation_language_code=v_bank_translation
    and q.content_version=v_version
    and private.is_educationtile_source_eligible(q.status,q.review_status)
    and (v_translation<>'ja' or exists(select 1 from private.educationtile_question_translation_overlays ja
     where ja.question_id=q.question_id and ja.question_revision=q.revision
      and ja.target_language_code='ja' and ja.status='approved'))
    and q.question_type in ('Q','T','L','B')
   group by q.question_type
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
     and q.translation_language_code=v_bank_translation
     and (v_translation<>'ja' or exists(select 1 from private.educationtile_question_translation_overlays ja
      where ja.question_id=q.question_id and ja.question_revision=q.revision
       and ja.target_language_code='ja' and ja.status='approved'))
     and q.content_version=v_version and private.is_educationtile_source_eligible(q.status,q.review_status)
     and q.question_type=required.question_type and q.difficulty='beginner'
   )
  ) into v_beginner;
  select not exists(
   select 1 from (values ('Q'),('T'),('L'),('B')) required(question_type)
   where not exists(
    select 1 from private.educationtile_question_bank q
    where q.learning_language_code=v_learning
     and q.translation_language_code=v_bank_translation
     and (v_translation<>'ja' or exists(select 1 from private.educationtile_question_translation_overlays ja
      where ja.question_id=q.question_id and ja.question_revision=q.revision
       and ja.target_language_code='ja' and ja.status='approved'))
     and q.content_version=v_version and private.is_educationtile_source_eligible(q.status,q.review_status)
     and q.question_type=required.question_type and q.difficulty='intermediate'
   )
  ) into v_intermediate;
  select not exists(
   select 1 from (values ('Q'),('T'),('L'),('B')) required(question_type)
   where not exists(
    select 1 from private.educationtile_question_bank q
    where q.learning_language_code=v_learning
     and q.translation_language_code=v_bank_translation
     and (v_translation<>'ja' or exists(select 1 from private.educationtile_question_translation_overlays ja
      where ja.question_id=q.question_id and ja.question_revision=q.revision
       and ja.target_language_code='ja' and ja.status='approved'))
     and q.content_version=v_version and private.is_educationtile_source_eligible(q.status,q.review_status)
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
$function$;


commit;
