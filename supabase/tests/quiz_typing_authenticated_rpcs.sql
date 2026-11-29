-- U3.1 typed Quiz authenticated staging integration.
-- Run after the U3.1 runtime and content migrations on an isolated staging database.
-- Every fixture and Quiz session is rolled back at the end.
begin;

insert into auth.users(id) values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),
 ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'),
 ('11111111-1111-4111-8111-111111111111')
on conflict(id) do nothing;

insert into public.user_preferences(user_id,learning_language,translation_language,timezone) values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','zh','en','Asia/Kuala_Lumpur'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','ms','en','Asia/Kuala_Lumpur'),
 ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','en','ms','Asia/Kuala_Lumpur'),
 ('11111111-1111-4111-8111-111111111111','ms','zh','Asia/Kuala_Lumpur')
on conflict(user_id) do update set
 learning_language=excluded.learning_language,
 translation_language=excluded.translation_language,
 timezone=excluded.timezone;

insert into public.user_entitlements(user_id,plan_code,status) values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','premium','active'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','premium','active'),
 ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','premium','active'),
 ('11111111-1111-4111-8111-111111111111','premium','active')
on conflict(user_id) do update set
 plan_code='premium',status='active',valid_from=null,valid_until=null;

insert into auth.sessions(id,user_id,created_at,not_after) values
 ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',now(),now()+interval '1 hour'),
 ('dddddddd-dddd-4ddd-8ddd-dddddddddddd','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',now(),now()+interval '1 hour'),
 ('ffffffff-ffff-4fff-8fff-ffffffffffff','eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',now(),now()+interval '1 hour'),
 ('22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111',now(),now()+interval '1 hour')
on conflict(id) do update set
 user_id=excluded.user_id,created_at=excluded.created_at,not_after=excluded.not_after;

create temporary table u31_quiz_test_payload(user_id uuid,auth_session uuid,payload jsonb);
grant insert,select on u31_quiz_test_payload to authenticated;

set local role authenticated;
select set_config('request.jwt.claim.sub','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',true);
select set_config('request.jwt.claims','{"sub":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa","session_id":"cccccccc-cccc-4ccc-8ccc-cccccccccccc"}',true);
insert into u31_quiz_test_payload
select 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','cccccccc-cccc-4ccc-8ccc-cccccccccccc',public.start_my_quiz('beginner','zh','en');

select set_config('request.jwt.claim.sub','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',true);
select set_config('request.jwt.claims','{"sub":"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb","session_id":"dddddddd-dddd-4ddd-8ddd-dddddddddddd"}',true);
insert into u31_quiz_test_payload
select 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','dddddddd-dddd-4ddd-8ddd-dddddddddddd',public.start_my_quiz('beginner','ms','en');

select set_config('request.jwt.claim.sub','eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',true);
select set_config('request.jwt.claims','{"sub":"eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee","session_id":"ffffffff-ffff-4fff-8fff-ffffffffffff"}',true);
insert into u31_quiz_test_payload
select 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee','ffffffff-ffff-4fff-8fff-ffffffffffff',public.start_my_quiz('beginner','en','en');

select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
select set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"22222222-2222-4222-8222-222222222222"}',true);
insert into u31_quiz_test_payload
select '11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222',public.start_my_quiz('beginner','ms','zh');
reset role;

do $test$
declare
 r record;
 v_payload jsonb;
 v_session uuid;
 v_question jsonb;
 v_question_id text;
 v_answer text;
 v_saved jsonb;
 v_review jsonb;
 v_typed_count integer;
 v_count integer;
 v_review_question jsonb;
begin
 for r in select * from u31_quiz_test_payload loop
  perform set_config('request.jwt.claim.sub',r.user_id::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',r.user_id::text,'session_id',r.auth_session::text)::text,true);
  v_payload:=r.payload;
  v_session:=(v_payload->>'session_id')::uuid;
  if v_session is null then
    raise exception 'Quiz start returned no session for %: %',r.user_id,v_payload;
  end if;

  v_typed_count:=0;
  for v_question in
    select value from jsonb_array_elements(v_payload->'questions')
    where value->>'question_type'='fill_blank'
  loop
   v_typed_count:=v_typed_count+1;
   if v_question ? 'typed_expected_answer'
      or v_question ? 'accepted_alternatives'
      or v_question ? 'is_correct' then
     raise exception 'Active payload leaked typed answer data for %',r.user_id;
   end if;

   v_question_id:=v_question->>'question_id';
   select expected_answer into v_answer
   from private.quiz_typed_answer_keys
   where question_id=v_question_id and revision=1;
   if v_answer is null then
     raise exception 'Private answer key missing for %',v_question_id;
   end if;

   v_saved:=public.save_my_quiz_typed_answer(v_session,v_question_id,v_answer,1);
   if not exists(
     select 1 from jsonb_array_elements(v_saved->'questions') q
     where q->>'question_id'=v_question_id and (q->>'is_answered')::boolean
   ) then
     raise exception 'Typed answer save failed for %',v_question_id;
   end if;
   if exists(
     select 1 from jsonb_array_elements(v_saved->'questions') q
     where q->>'question_id'=v_question_id
       and (q ? 'typed_expected_answer' or q ? 'is_correct')
   ) then
     raise exception 'Active save payload leaked key/correctness for %',v_question_id;
   end if;
  end loop;

  if v_typed_count<1 then
    raise exception 'No typed question selected for %',r.user_id;
  end if;

  -- Complete the existing multiple-choice questions with their correct
  -- options so submission can verify the mixed question scoring path.
  update private.quiz_session_questions
  set selected_option_id=correct_option_id_snapshot,answered_at=now()
  where session_id=v_session and question_type_snapshot<>'fill_blank';

  v_review:=public.submit_my_quiz(v_session);
  if v_review->>'status'<>'completed' then
    raise exception 'Quiz submission failed for %',r.user_id;
  end if;

  for v_review_question in
    select value from jsonb_array_elements(v_review->'questions')
    where value->>'question_type'='fill_blank'
  loop
   select expected_answer into v_answer
   from private.quiz_typed_answer_keys
   where question_id=v_review_question->>'question_id' and revision=1;
   if v_review_question->>'typed_expected_answer' is distinct from v_answer
      or (v_review_question->>'is_correct')::boolean is distinct from true then
     raise exception 'Typed completed review failed for %',v_review_question->>'question_id';
   end if;
  end loop;

  select count(*) into v_count from jsonb_array_elements(v_review->'questions');
  if v_count<>(v_review->>'question_count')::integer then
    raise exception 'Question count mismatch for %',r.user_id;
  end if;

  raise notice 'U3.1 typed Quiz passed for learning language %, typed %, total %',
    v_payload->>'learning_language_code',v_typed_count,v_count;
 end loop;
end;
$test$;

rollback;
