-- U3.3 EducationTile authenticated RPC integration tests.
-- Run only on a disposable/staging database as a privileged test runner.
-- Every synthetic auth user, question fixture, session, attempt, exposure row and allowance
-- event is enclosed in a transaction and rolled back. No persistent test content is created.
-- The fixtures are intentionally artificial and are never approved/released outside this test.
begin;

insert into auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values('cccccccc-cccc-4ccc-8ccc-cccccccccccc','authenticated','authenticated',
 'u33-phase2-integration@example.invalid',pg_catalog.now(),
 '{"provider":"email","providers":["email"]}'::jsonb,'{}'::jsonb,
 pg_catalog.now(),pg_catalog.now(),false,false);

insert into auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values('dddddddd-dddd-4ddd-8ddd-dddddddddddd','authenticated','authenticated',
 'u33-phase2-integration-other@example.invalid',pg_catalog.now(),
 '{"provider":"email","providers":["email"]}'::jsonb,'{}'::jsonb,
 pg_catalog.now(),pg_catalog.now(),false,false);

insert into public.user_preferences(user_id,learning_language,translation_language,timezone)
values('cccccccc-cccc-4ccc-8ccc-cccccccccccc','en','zh','Asia/Kuala_Lumpur');

insert into private.educationtile_question_bank(
 question_id,revision,learning_language_code,translation_language_code,answer_language_code,
 question_type,difficulty,prompt_learning,prompt_translation,options,correct_option_id,
 expected_boolean,accepted_answers,explanation_learning,explanation_translation,
 source_kind,content_version,status,review_status,approved_at
)
select 'u33tx_'||types.qt||'_'||g.n,1,'en','zh','en',types.qt,'beginner',
 'Temporary transactional test prompt '||types.qt||' '||g.n,
 'Temporary transactional test translation '||types.qt||' '||g.n,
 case when types.qt='Q' then '[{"id":"a","text":"A"},{"id":"b","text":"B"},{"id":"c","text":"C"},{"id":"d","text":"D"}]'::jsonb else null end,
 case when types.qt='Q' then 'a' else null end,
 case when types.qt='T' then true else null end,
 case when types.qt in ('L','B') then array['answer']::text[] else null end,
 'Temporary test explanation','Temporary test translation explanation',
 'educationtile_original','u33-test-tx','approved','approved',pg_catalog.now()
from generate_series(1,30) g(n) cross join (values('Q'),('T'),('L'),('B')) types(qt);

select set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-cccccccccccc',true);

do $$
declare
 v_session uuid; v_second uuid; v_win_session uuid; v_loss_session uuid;
 v_payload jsonb; v_result jsonb; v_replay jsonb; v_review jsonb; v_recent jsonb; v_overview jsonb;
 v_active jsonb; v_restored_question jsonb;
 v_token uuid; v_type text; v_answer jsonb; v_ids text[]:='{}'; v_status text;
 v_before integer; v_after integer; v_logs integer; v_used integer;
begin
 -- Unauthenticated request is rejected.
 perform pg_catalog.set_config('request.jwt.claim.sub','',true);
 begin
  perform public.start_my_educationtile_game('beginner');
  raise exception 'Unexpected: unauthenticated start was accepted';
 exception when others then
  if sqlerrm like 'Unexpected:%' then raise; end if;
  if sqlerrm not like 'Authentication required%' then raise exception 'Wrong unauthenticated response: %',sqlerrm; end if;
 end;
 perform pg_catalog.set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-cccccccccccc',true);

 -- Read RPCs work for a signed-in user with no active games.
 if public.get_my_active_educationtile_game() is not null then raise exception 'Expected no active game'; end if;
 if jsonb_array_length(public.get_my_games_recent(5)->'items')<>0 then raise exception 'Expected empty recent Games history'; end if;

 -- Start readiness rejects an incomplete approved pool, without charging.
 update private.educationtile_question_bank set status='retired',approved_at=null where question_type='Q' and content_version='u33-test-tx';
 begin
  perform public.start_my_educationtile_game('beginner');
  raise exception 'Unexpected: incomplete pool passed readiness gate';
 exception when others then
  if sqlerrm like 'Unexpected:%' then raise; end if;
  if sqlerrm not like 'EducationTile requires at least 30 available questions per type%' then
   raise exception 'Wrong content-readiness response: %',sqlerrm;
  end if;
 end;
 update private.educationtile_question_bank set status='approved',approved_at=pg_catalog.now()
 where question_type='Q' and content_version='u33-test-tx';

 v_before:=private.current_learning_allowance_usage(auth.uid(),'games','Asia/Kuala_Lumpur');

 -- Q/T/L/B and R presentation, deterministic answer checking, replay, stale token,
 -- five-second replacement guard, no-repeat and exposure accounting.
 v_payload:=public.start_my_educationtile_game('beginner');
 v_session:=(v_payload->>'session_id')::uuid;
 if v_payload->>'status'<>'active' or v_payload->>'target_rounds'<>'10' then
  raise exception 'Beginner start payload did not match contract: %',v_payload;
 end if;
 update private.educationtile_tiles set tile_type=case position
  when 1 then 'Q' when 2 then 'T' when 3 then 'L' when 4 then 'B' else 'R' end
 where session_id=v_session;

 for i in 1..5 loop
  v_payload:=public.present_my_educationtile_question(v_session,i::smallint);
  v_type:=v_payload->>'question_type'; v_token:=(v_payload->>'attempt_token')::uuid;
  if i=1 then
   -- Simulate a page refresh: the active-session RPC must restore the same preview
   -- question ID and both explanations, without exposing any correct-answer key.
   v_active:=public.get_my_active_educationtile_game();
   select tile->'question' into v_restored_question
     from pg_catalog.jsonb_array_elements(v_active->'tiles') tile
    where (tile->>'position')::integer=i;
   if v_restored_question->>'question_id' is distinct from v_payload->>'question_id'
      or v_restored_question->>'explanation_learning' is distinct from 'Temporary test explanation'
      or v_restored_question->>'explanation_translation' is distinct from 'Temporary test translation explanation' then
    raise exception 'Active-game restore lost question ID/explanation metadata: %',v_restored_question;
   end if;
   if v_restored_question ? 'correct_option_id' or v_restored_question ? 'expected_boolean'
      or v_restored_question ? 'accepted_answers' then
    raise exception 'Active-game restore exposed a correct-answer key: %',v_restored_question;
   end if;
  end if;
  v_ids:=array_append(v_ids,v_payload->>'question_id');
  if v_type not in ('Q','T','L','B') then raise exception 'Unexpected resolved question type: %',v_type; end if;
  v_answer:=case when v_type='Q' then '{"option_id":"a"}'::jsonb
   when v_type='T' then '{"value":true}'::jsonb else '{"text":"answer"}'::jsonb end;
  v_result:=public.submit_my_educationtile_answer(v_session,i::smallint,v_token,v_answer);
  if coalesce((v_result->>'is_correct')::boolean,false) is not true then
   raise exception 'Expected correct % answer, got %',v_type,v_result;
  end if;
  v_replay:=public.submit_my_educationtile_answer(v_session,i::smallint,v_token,v_answer);
  if coalesce((v_replay->>'already_submitted')::boolean,false) is not true then
   raise exception 'Duplicate attempt was not idempotent: %',v_replay;
  end if;
  if i=1 then
   begin
    perform public.submit_my_educationtile_answer(v_session,1::smallint,'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'::uuid,v_answer);
    raise exception 'Unexpected: stale attempt token was accepted';
   exception when others then
    if sqlerrm like 'Unexpected:%' then raise; end if;
    if sqlerrm not like 'This question attempt is stale or already answered%' then
     raise exception 'Wrong stale-token response: %',sqlerrm;
    end if;
   end;
   begin
    perform public.replace_my_educationtile_tile(v_session,1::smallint);
    raise exception 'Unexpected: tile replaced before five-second wait';
   exception when others then
    if sqlerrm like 'Unexpected:%' then raise; end if;
    if sqlerrm not like 'This tile is not ready for replacement%' then
     raise exception 'Wrong replacement-wait response: %',sqlerrm;
    end if;
   end;
   update private.educationtile_tiles set answered_at=pg_catalog.now()-interval '6 seconds'
   where session_id=v_session and position=1;
   v_result:=public.replace_my_educationtile_tile(v_session,1::smallint);
   if v_result->>'state'<>'available' then raise exception 'Tile replacement failed: %',v_result; end if;
  end if;
 end loop;
 if cardinality(v_ids)<>5 or (select count(distinct x) from unnest(v_ids) x)<>5 then
  raise exception 'Question identity repeated within one session: %',v_ids;
 end if;
 if (select count(*) from private.educationtile_question_exposure where user_id=auth.uid())<>5 then
  raise exception 'Per-user exposure was not recorded for all five served questions';
 end if;
 if exists(select 1 from information_schema.columns where table_schema='private'
  and table_name='educationtile_attempts' and column_name in ('answer','raw_answer','submitted_answer')) then
  raise exception 'Raw answer material is stored in the attempts table';
 end if;

 -- Starting another game abandons the previous active one without charging.
 v_payload:=public.start_my_educationtile_game('beginner');
 v_second:=(v_payload->>'session_id')::uuid;
 select status into v_status from private.educationtile_sessions where id=v_session and user_id=auth.uid();
 if v_status<>'abandoned' then raise exception 'Previous active game was not abandoned: %',v_status; end if;

 -- Exhausting an already-started pool yields a technical stop, not a loss or charge.
 update private.educationtile_question_bank set status='retired',approved_at=null
 where question_type='Q' and content_version='u33-test-tx';
 update private.educationtile_tiles set tile_type='Q' where session_id=v_second and position=1;
 v_result:=public.present_my_educationtile_question(v_second,1::smallint);
 if v_result->>'status'<>'technical_stop' or v_result->>'settled'<>'false' then
  raise exception 'Question-pool exhaustion did not return uncharged technical stop: %',v_result;
 end if;
 select status into v_status from private.educationtile_sessions where id=v_second;
 if v_status<>'technical_stop' then raise exception 'Technical stop status not persisted: %',v_status; end if;
 update private.educationtile_question_bank set status='approved',approved_at=pg_catalog.now()
 where question_type='Q' and content_version='u33-test-tx';

 -- Ten correct rounds settle one win; replay of terminal token does not settle again.
 v_payload:=public.start_my_educationtile_game('beginner');
 v_win_session:=(v_payload->>'session_id')::uuid;
 update private.educationtile_tiles set tile_type='Q' where session_id=v_win_session and position=1;
 for round_no in 1..10 loop
  v_payload:=public.present_my_educationtile_question(v_win_session,1::smallint);
  v_type:=v_payload->>'question_type'; v_token:=(v_payload->>'attempt_token')::uuid;
  v_answer:=case when v_type='Q' then '{"option_id":"a"}'::jsonb
   when v_type='T' then '{"value":true}'::jsonb else '{"text":"answer"}'::jsonb end;
  v_result:=public.submit_my_educationtile_answer(v_win_session,1::smallint,v_token,v_answer);
  if coalesce((v_result->>'is_correct')::boolean,false) is not true then
   raise exception 'Win path got incorrect % response: %',v_type,v_result;
  end if;
  if round_no<10 then
   update private.educationtile_tiles set answered_at=pg_catalog.now()-interval '6 seconds'
   where session_id=v_win_session and position=1;
   perform public.replace_my_educationtile_tile(v_win_session,1::smallint);
  else
   if v_result->>'status'<>'won' or v_result->>'settled'<>'true' then
    raise exception 'Ten correct answers did not settle as win: %',v_result;
   end if;
   v_replay:=public.submit_my_educationtile_answer(v_win_session,1::smallint,v_token,v_answer);
   if v_replay->>'already_submitted'<>'true' then raise exception 'Terminal replay was not idempotent: %',v_replay; end if;
  end if;
 end loop;

 -- Five incorrect answers settle one loss.
 v_payload:=public.start_my_educationtile_game('beginner');
 v_loss_session:=(v_payload->>'session_id')::uuid;
 update private.educationtile_tiles set tile_type=case position
  when 1 then 'Q' when 2 then 'T' when 3 then 'L' when 4 then 'B' else 'R' end
 where session_id=v_loss_session;
 for pos in 1..5 loop
  v_payload:=public.present_my_educationtile_question(v_loss_session,pos::smallint);
  v_type:=v_payload->>'question_type'; v_token:=(v_payload->>'attempt_token')::uuid;
  v_answer:=case when v_type='Q' then '{"option_id":"b"}'::jsonb
   when v_type='T' then '{"value":false}'::jsonb else '{"text":"wrong"}'::jsonb end;
  v_result:=public.submit_my_educationtile_answer(v_loss_session,pos::smallint,v_token,v_answer);
  if coalesce((v_result->>'is_correct')::boolean,true) is not false then
   raise exception 'Loss path unexpectedly accepted % answer: %',v_type,v_result;
  end if;
  if pos=5 and (v_result->>'status'<>'lost' or v_result->>'settled'<>'true') then
   raise exception 'Five mistakes did not settle as loss: %',v_result;
  end if;
 end loop;

 select count(*) into v_logs from public.learning_activity_log
 where user_id=auth.uid() and activity_type='educationtile' and event_type='completed';
 v_used:=private.current_learning_allowance_usage(auth.uid(),'games','Asia/Kuala_Lumpur');
 if v_logs<>2 or v_used<>2 then
  raise exception 'Expected exactly two terminal events and two Games charges; events %, usage %',v_logs,v_used;
 end if;
 if private.current_learning_allowance_usage(auth.uid(),'flashcard','Asia/Kuala_Lumpur')<>2 then
  raise exception 'Legacy Flashcards allowance alias does not read the shared Games bucket';
 end if;
 if (select count(*) from private.educationtile_attempts where user_id=auth.uid())<>20 then
  raise exception 'Expected 20 persisted attempts across the tested games';
 end if;

 v_review:=public.get_my_educationtile_game_review(v_win_session);
 if v_review is null then raise exception 'Winner review payload is missing'; end if;
 v_recent:=public.get_my_games_recent(10);
 if jsonb_array_length(v_recent->'items')<>2 then
  raise exception 'Recent Games should contain only the two completed outcomes: %',v_recent;
 end if;
 v_overview:=public.get_my_games_overview();
 if (v_overview->'allowance'->>'used_count')::integer<>2
  or (v_overview->'allowance'->>'remaining')::integer<>1 then
  raise exception 'Games overview allowance payload is incorrect: %',v_overview;
 end if;

 -- A different authenticated account cannot retrieve the first account's review.
 perform pg_catalog.set_config('request.jwt.claim.sub','dddddddd-dddd-4ddd-8ddd-dddddddddddd',true);
 begin
  perform public.get_my_educationtile_game_review(v_win_session);
  raise exception 'Unexpected: another account read the winner review';
 exception when others then
  if sqlerrm like 'Unexpected:%' then raise; end if;
  if sqlerrm not like 'Completed EducationTile review not found%' then
   raise exception 'Wrong cross-account review response: %',sqlerrm;
  end if;
 end;
 if jsonb_array_length(public.get_my_games_recent(10)->'items')<>0 then
  raise exception 'Another account can see the first account Games history';
 end if;

 -- Quota exhaustion is checked before a new session is created.
 perform pg_catalog.set_config('request.jwt.claim.sub','cccccccc-cccc-4ccc-8ccc-cccccccccccc',true);
 update private.learning_allowance_usage set used_count=3
 where user_id=auth.uid() and activity_type='games';
 begin
  perform public.start_my_educationtile_game('beginner');
  raise exception 'Unexpected: start passed after shared Games allowance was exhausted';
 exception when others then
  if sqlerrm like 'Unexpected:%' then raise; end if;
  if sqlerrm not like 'Daily Games allowance exhausted%' then
   raise exception 'Wrong exhausted-allowance response: %',sqlerrm;
  end if;
 end;
end $$;

select 'PASS: EducationTile authenticated RPC integration suite (all data rolled back)' as integration_test_result;
rollback;
