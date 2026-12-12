-- U3.3 language-pair readiness smoke test.
-- All synthetic question rows, user preferences and sessions are rolled back.
-- Covers the three supported learning languages and all six directional pairs.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','authenticated','authenticated',
 'u33-phase2-language-pairs@example.invalid',now(),
 '{"provider":"email","providers":["email"]}'::jsonb,'{}'::jsonb,now(),now(),false,false);
insert into public.user_preferences(user_id,learning_language,translation_language,timezone)
values('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','en','zh','Asia/Kuala_Lumpur');

insert into private.educationtile_question_bank(
 question_id,revision,learning_language_code,translation_language_code,answer_language_code,
 question_type,difficulty,prompt_learning,prompt_translation,options,correct_option_id,
 expected_boolean,accepted_answers,source_kind,content_version,status,review_status,approved_at
)
select 'u33lang_'||pair.learning||'_'||pair.translation||'_'||types.qt||'_'||g.n,
 1,pair.learning,pair.translation,pair.learning,types.qt,'beginner',
 'Temporary multilingual test prompt','Temporary multilingual test translation',
 case when types.qt='Q' then '[{"id":"a","text":"A"},{"id":"b","text":"B"},{"id":"c","text":"C"},{"id":"d","text":"D"}]'::jsonb else null end,
 case when types.qt='Q' then 'a' else null end,
 case when types.qt='T' then true else null end,
 case when types.qt in ('L','B') then array['answer']::text[] else null end,
 'educationtile_original','u33-language-pairs-tx','approved','approved',now()
from (values ('en','zh'),('zh','en'),('ms','en'),('en','ms'),('zh','ms'),('ms','zh')) pair(learning,translation)
cross join generate_series(1,30) g(n)
cross join (values('Q'),('T'),('L'),('B')) types(qt);

select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',true);
do $$
declare pair record; v_payload jsonb; v_overview jsonb; v_id uuid; v_count integer:=0; v_used integer;
begin
 for pair in select * from (values
  ('en','zh'),('zh','en'),('ms','en'),('en','ms'),('zh','ms'),('ms','zh')
 ) as pairs(learning,translation)
 loop
  update public.user_preferences set learning_language=pair.learning,translation_language=pair.translation
  where user_id=auth.uid();
  v_overview:=public.get_my_games_overview();
  if v_overview->'educationtile'->>'available'<>'true'
   or v_overview->'educationtile'->'difficulty_ready'->>'beginner'<>'true'
   or v_overview->'educationtile'->'difficulty_ready'->>'endless'<>'true'
   or v_overview->'educationtile'->'difficulty_ready'->>'intermediate'<>'false'
   or v_overview->'educationtile'->'difficulty_ready'->>'advanced'<>'false' then
   raise exception 'Incorrect readiness response for language pair %/%: %',pair.learning,pair.translation,v_overview->'educationtile';
  end if;
  v_payload:=public.start_my_educationtile_game('beginner');
  if v_payload->>'learning_language_code'<>pair.learning
   or v_payload->>'translation_language_code'<>pair.translation then
   raise exception 'Language pair mismatch: requested %/% returned %',pair.learning,pair.translation,v_payload;
  end if;
  v_id:=(v_payload->>'session_id')::uuid;
  perform public.abandon_my_educationtile_game(v_id);
  v_count:=v_count+1;
 end loop;
 if v_count<>6 then raise exception 'Not all language pairs were tested'; end if;
 v_used:=private.current_learning_allowance_usage(auth.uid(),'games','Asia/Kuala_Lumpur');
 if v_used<>0 then raise exception 'Starting/abandoning language-pair sessions charged allowance: %',v_used; end if;
end $$;
select 'PASS: all six en/zh/ms directional language pairs start and abandon without allowance charge' as language_pair_test_result;
rollback;
