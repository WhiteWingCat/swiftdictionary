-- U3.3 shared Games single-active-session guard integration test.
-- All synthetic rows are transaction-scoped and rolled back.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values('ffffffff-ffff-4fff-8fff-ffffffffffff','authenticated','authenticated',
 'u33-phase2-guard@example.invalid',pg_catalog.now(),
 '{"provider":"email","providers":["email"]}'::jsonb,'{}'::jsonb,
 pg_catalog.now(),pg_catalog.now(),false,false);
insert into public.user_preferences(user_id,learning_language,translation_language,timezone)
values('ffffffff-ffff-4fff-8fff-ffffffffffff','en','zh','Asia/Kuala_Lumpur');
insert into private.educationtile_question_bank(
 question_id,revision,learning_language_code,translation_language_code,answer_language_code,
 question_type,difficulty,prompt_learning,source_kind,content_version,status,review_status,approved_at,
 options,correct_option_id,expected_boolean,accepted_answers,review_status
)
select 'u33guard_'||types.qt||'_'||g.n,1,'en','zh','en',types.qt,'beginner',
 'Temporary guard test prompt','educationtile_original','u33-guard-tx','approved','approved',pg_catalog.now(),
 case when types.qt='Q' then '[{"id":"a","text":"A"},{"id":"b","text":"B"},{"id":"c","text":"C"},{"id":"d","text":"D"}]'::jsonb else null end,
 case when types.qt='Q' then 'a' else null end,
 case when types.qt='T' then true else null end,
 case when types.qt in ('L','B') then array['answer']::text[] else null end,
 'approved'
from generate_series(1,30) g(n) cross join (values('Q'),('T'),('L'),('B')) types(qt);
select set_config('request.jwt.claim.sub','ffffffff-ffff-4fff-8fff-ffffffffffff',true);
do $$
declare v_payload jsonb; v_educationtile uuid; v_flashcard uuid; v_status text; v_used integer;
begin
 -- EducationTile active -> Flashcards start must abandon EducationTile, uncharged.
 v_payload:=public.start_my_educationtile_game('beginner');
 v_educationtile:=(v_payload->>'session_id')::uuid;
 insert into private.flashcard_sessions(user_id,mode,difficulty,status,duration_seconds,learning_language_code,translation_language_code)
 values(auth.uid(),'mixed','beginner','in_progress',60,'en','zh') returning id into v_flashcard;
 select status into v_status from private.educationtile_sessions where id=v_educationtile;
 if v_status<>'abandoned' then raise exception 'Flashcards start did not abandon EducationTile: %',v_status; end if;

 -- Flashcards active -> EducationTile start must abandon Flashcards, uncharged.
 v_payload:=public.start_my_educationtile_game('beginner');
 select status into v_status from private.flashcard_sessions where id=v_flashcard;
 if v_status<>'abandoned' then raise exception 'EducationTile start did not abandon Flashcards: %',v_status; end if;
 if (v_payload->>'status')<>'active' then raise exception 'New EducationTile session did not become active: %',v_payload; end if;

 select count(*) into v_used from private.educationtile_sessions
 where user_id=auth.uid() and status='active';
 if v_used<>1 then raise exception 'Expected exactly one active game session, got %',v_used; end if;
 if exists(select 1 from public.learning_activity_log where user_id=auth.uid()
  and activity_type in ('flashcard','educationtile') and event_type='completed') then
  raise exception 'Switching games unexpectedly generated a completion/charge';
 end if;
 if private.current_learning_allowance_usage(auth.uid(),'games','Asia/Kuala_Lumpur')<>0 then
  raise exception 'Switching games unexpectedly consumed shared Games allowance';
 end if;
end $$;
select 'PASS: reciprocal Flashcards/EducationTile active-session guards and uncharged switching' as guard_test_result;
rollback;
