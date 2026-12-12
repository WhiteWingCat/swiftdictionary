-- U3.3 Phase 3: behavioural regression for Delete Learning History.
-- Run only on staging/disposable DB with a privileged runner. Everything is rolled back.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values('88888888-8888-4888-8888-888888888888','authenticated','authenticated','u33-history-delete@example.invalid',pg_catalog.now(),'{"provider":"email","providers":["email"]}'::jsonb,'{}'::jsonb,pg_catalog.now(),pg_catalog.now(),false,false);
insert into auth.sessions(id,user_id,created_at,updated_at,not_after)
values('99999999-9999-4999-8999-999999999999','88888888-8888-4888-8888-888888888888',pg_catalog.now(),pg_catalog.now(),pg_catalog.now()+interval '1 day');
insert into private.educationtile_question_bank(question_id,learning_language_code,translation_language_code,answer_language_code,question_type,difficulty,prompt_learning,options,correct_option_id,source_kind,content_version)
values('u33_history_delete_test','en','zh','en','Q','beginner','Temporary deletion test','[{"id":"a","text":"A"},{"id":"b","text":"B"},{"id":"c","text":"C"},{"id":"d","text":"D"}]'::jsonb,'a','educationtile_original','u33-history-delete-test');
insert into private.educationtile_sessions(id,user_id,mode,learning_language_code,translation_language_code,content_version,target_rounds)
values('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','88888888-8888-4888-8888-888888888888','beginner','en','zh','u33-history-delete-test',10);
insert into private.educationtile_question_exposure(user_id,question_id,question_revision,served_count)
values('88888888-8888-4888-8888-888888888888','u33_history_delete_test',1,3);
select pg_catalog.set_config('request.jwt.claim.sub','88888888-8888-4888-8888-888888888888',true);
select pg_catalog.set_config('request.jwt.claims','{"sub":"88888888-8888-4888-8888-888888888888","session_id":"99999999-9999-4999-8999-999999999999"}',true);
do $$
declare v_result jsonb;
begin
 v_result:=public.delete_my_learning_history();
 if v_result->>'deleted'<>'true' then raise exception 'Unexpected delete result: %',v_result; end if;
 if exists(select 1 from private.educationtile_sessions where user_id='88888888-8888-4888-8888-888888888888') then raise exception 'EducationTile sessions remain'; end if;
 if exists(select 1 from private.educationtile_question_exposure where user_id='88888888-8888-4888-8888-888888888888') then raise exception 'EducationTile exposure remains'; end if;
 if not exists(select 1 from auth.sessions where id='99999999-9999-4999-8999-999999999999') then raise exception 'Authentication session should remain'; end if;
 if not exists(select 1 from private.educationtile_question_bank where question_id='u33_history_delete_test') then raise exception 'Shared question bank content must remain'; end if;
end $$;
rollback;
