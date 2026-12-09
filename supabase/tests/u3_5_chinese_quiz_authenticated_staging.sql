-- U3.5 Phase 4 authenticated Chinese Quiz integration test.
-- Staging-only manual test. It temporarily enables the draft Phase 4 banks inside
-- this transaction, exercises authenticated RPCs, then rolls all changes back.
-- NEVER run this test against Production.
begin;

-- Activate only for this transaction. Existing higher approved revisions win.
update private.quiz_question_bank d
set status='approved',approved_at=now()
where d.question_id like 'zh-en-%' and d.status='draft'
  and not exists (
    select 1 from private.quiz_question_bank a
    where a.question_id=d.question_id and a.status='approved'
  );
update private.quiz_question_bank
set status='approved',approved_at=now()
where question_id like 'zh-ms-%' and status='draft';

insert into auth.users(id) values
 ('a7500000-0000-4000-8000-000000000001'),
 ('a7500000-0000-4000-8000-000000000002'),
 ('a7500000-0000-4000-8000-000000000003'),
 ('a7500000-0000-4000-8000-000000000004'),
 ('a7500000-0000-4000-8000-000000000005'),
 ('a7500000-0000-4000-8000-000000000006')
on conflict(id) do nothing;

insert into public.user_preferences(user_id,learning_language,translation_language,timezone) values
 ('a7500000-0000-4000-8000-000000000001','zh','en','Asia/Kuala_Lumpur'),
 ('a7500000-0000-4000-8000-000000000002','zh','en','Asia/Kuala_Lumpur'),
 ('a7500000-0000-4000-8000-000000000003','zh','en','Asia/Kuala_Lumpur'),
 ('a7500000-0000-4000-8000-000000000004','zh','ms','Asia/Kuala_Lumpur'),
 ('a7500000-0000-4000-8000-000000000005','zh','ms','Asia/Kuala_Lumpur'),
 ('a7500000-0000-4000-8000-000000000006','zh','ms','Asia/Kuala_Lumpur')
on conflict(user_id) do update set
 learning_language=excluded.learning_language,
 translation_language=excluded.translation_language,
 timezone=excluded.timezone;

insert into public.user_entitlements(user_id,plan_code,status) values
 ('a7500000-0000-4000-8000-000000000001','premium','active'),
 ('a7500000-0000-4000-8000-000000000002','premium','active'),
 ('a7500000-0000-4000-8000-000000000003','premium','active'),
 ('a7500000-0000-4000-8000-000000000004','premium','active'),
 ('a7500000-0000-4000-8000-000000000005','premium','active'),
 ('a7500000-0000-4000-8000-000000000006','premium','active')
on conflict(user_id) do update set
 plan_code='premium',status='active',valid_from=null,valid_until=null;

insert into auth.sessions(id,user_id,created_at,not_after) values
 ('b7500000-0000-4000-8000-000000000001','a7500000-0000-4000-8000-000000000001',now(),now()+interval '1 hour'),
 ('b7500000-0000-4000-8000-000000000002','a7500000-0000-4000-8000-000000000002',now(),now()+interval '1 hour'),
 ('b7500000-0000-4000-8000-000000000003','a7500000-0000-4000-8000-000000000003',now(),now()+interval '1 hour'),
 ('b7500000-0000-4000-8000-000000000004','a7500000-0000-4000-8000-000000000004',now(),now()+interval '1 hour'),
 ('b7500000-0000-4000-8000-000000000005','a7500000-0000-4000-8000-000000000005',now(),now()+interval '1 hour'),
 ('b7500000-0000-4000-8000-000000000006','a7500000-0000-4000-8000-000000000006',now(),now()+interval '1 hour')
on conflict(id) do update set
 user_id=excluded.user_id,created_at=excluded.created_at,not_after=excluded.not_after;

create temporary table u35_chinese_quiz_expected_answers(
 question_id text primary key,
 correct_option_id text,
 expected_answer text
);
insert into u35_chinese_quiz_expected_answers
select q.question_id,q.correct_option_id,k.expected_answer
from private.quiz_question_bank q
left join private.quiz_typed_answer_keys k
 on k.question_id=q.question_id and k.revision=q.revision
where q.learning_language_code='zh'
  and q.translation_language_code in ('en','ms')
  and q.status='approved';
grant select on u35_chinese_quiz_expected_answers to authenticated;

set local role authenticated;
do $authenticated_sessions$
declare
 t record;
 v_availability jsonb;
 v_difficulty jsonb;
 v_payload jsonb;
 v_resumed jsonb;
 v_review jsonb;
 v_session uuid;
 v_question jsonb;
 v_saved jsonb;
 v_correct text;
 v_typed text;
 v_count integer;
 v_translation_count integer;
begin
 for t in select * from (values
  ('a7500000-0000-4000-8000-000000000001'::uuid,'b7500000-0000-4000-8000-000000000001'::uuid,'en','beginner',10),
  ('a7500000-0000-4000-8000-000000000002'::uuid,'b7500000-0000-4000-8000-000000000002'::uuid,'en','intermediate',15),
  ('a7500000-0000-4000-8000-000000000003'::uuid,'b7500000-0000-4000-8000-000000000003'::uuid,'en','advanced',20),
  ('a7500000-0000-4000-8000-000000000004'::uuid,'b7500000-0000-4000-8000-000000000004'::uuid,'ms','beginner',10),
  ('a7500000-0000-4000-8000-000000000005'::uuid,'b7500000-0000-4000-8000-000000000005'::uuid,'ms','intermediate',15),
  ('a7500000-0000-4000-8000-000000000006'::uuid,'b7500000-0000-4000-8000-000000000006'::uuid,'ms','advanced',20)
 ) as cases(user_id,auth_session,translation,difficulty,question_count)
 loop
  perform set_config('request.jwt.claim.sub',t.user_id::text,true);
  perform set_config('request.jwt.claims',
   jsonb_build_object('sub',t.user_id::text,'session_id',t.auth_session::text)::text,true);

  v_availability:=public.get_my_quiz_availability();
  if v_availability->>'learning_language_code'<>'zh'
     or v_availability->>'translation_language_code'<>t.translation then
   raise exception 'Selected language routing failed for zh→%: %',t.translation,v_availability;
  end if;
  select value into v_difficulty
  from jsonb_array_elements(v_availability->'difficulties')
  where value->>'difficulty'=t.difficulty;
  if v_difficulty is null or not coalesce((v_difficulty->>'available')::boolean,false) then
   raise exception 'Difficulty % unavailable for zh→%: %',t.difficulty,t.translation,v_availability;
  end if;

  v_payload:=public.start_my_quiz(t.difficulty,'zh',t.translation);
  v_session:=(v_payload->>'session_id')::uuid;
  if v_payload->>'status'<>'in_progress' or v_session is null
     or jsonb_array_length(v_payload->'questions')<>t.question_count
     or v_payload->>'learning_language_code'<>'zh'
     or v_payload->>'translation_language_code'<>t.translation then
   raise exception 'Authenticated start failed for zh→% %: %',t.translation,t.difficulty,v_payload;
  end if;
  if exists(
   select 1 from jsonb_array_elements(v_payload->'questions') q
   where q ? 'correct_option_id' or q ? 'explanation_learning'
  ) then
   raise exception 'Active session leaked answer keys for zh→% %',t.translation,t.difficulty;
  end if;
  select count(*) into v_translation_count
  from jsonb_array_elements(v_payload->'questions') q
  where q->>'question_type'='chinese_translation';
  if v_translation_count<1 then
   raise exception 'Session omitted the selected support-language translation item for zh→%',t.translation;
  end if;
  if exists(
   select 1 from jsonb_array_elements(v_payload->'questions') q
   where coalesce(q->>'prompt_learning','')=''
      or coalesce(q->>'prompt_translation','')=''
  ) then
   raise exception 'Session has missing Chinese or support-language prompts for zh→%',t.translation;
  end if;

  v_resumed:=public.get_my_active_quiz();
  if v_resumed->>'session_id'<>v_payload->>'session_id' then
   raise exception 'Session resume failed for zh→% %',t.translation,t.difficulty;
  end if;

  for v_question in select value from jsonb_array_elements(v_payload->'questions') loop
   select correct_option_id,expected_answer
   into v_correct,v_typed
   from u35_chinese_quiz_expected_answers
   where question_id=v_question->>'question_id';
   if v_question->>'question_type'='fill_blank' then
    if v_typed is null then
     raise exception 'Typed answer key missing for %',v_question->>'question_id';
    end if;
    v_saved:=public.save_my_quiz_typed_answer(v_session,v_question->>'question_id',v_typed,1);
   else
    if v_correct is null then
     raise exception 'Option answer key missing for %',v_question->>'question_id';
    end if;
    v_saved:=public.save_my_quiz_answer(
     v_session,v_question->>'question_id',v_correct,(v_question->>'position')::integer
    );
   end if;
  end loop;

  v_review:=public.submit_my_quiz(v_session);
  if v_review->>'status'<>'completed' then
   raise exception 'Submission failed for zh→% %: %',t.translation,t.difficulty,v_review;
  end if;
  select count(*) into v_count from jsonb_array_elements(v_review->'questions');
  if v_count<>t.question_count then
   raise exception 'Review count mismatch for zh→% %',t.translation,t.difficulty;
  end if;
  if exists(
   select 1 from jsonb_array_elements(v_review->'questions') q
   where coalesce((q->>'is_correct')::boolean,false) is not true
  ) then
   raise exception 'Correct-answer review mismatch for zh→% %',t.translation,t.difficulty;
  end if;
 end loop;
end;
$authenticated_sessions$;
rollback;
