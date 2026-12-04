-- STAGING ONLY: include the server-evaluated correct answer in EducationTile feedback.
-- Apply only to SwiftDictionary Indie Staging (ivatvkfrtifgfheeaelj).
create or replace function private.submit_my_educationtile_answer_impl(
 p_session_id uuid,p_position smallint,p_attempt_token uuid,p_answer jsonb
) returns jsonb
language plpgsql security definer set search_path to ''
as $function$
declare
 v_user uuid:=auth.uid(); v_session private.educationtile_sessions%rowtype;
 v_tile private.educationtile_tiles%rowtype; v_q private.educationtile_question_bank%rowtype;
 v_existing private.educationtile_attempts%rowtype; v_answer text; v_correct boolean;
 v_rounds integer; v_mistakes integer; v_status text; v_type text; v_correct_answer text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_session_id is null or p_position not between 1 and 9 or p_attempt_token is null
  or pg_catalog.jsonb_typeof(p_answer)<>'object' then
  raise exception 'Invalid EducationTile answer submission' using errcode='22023';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
 select * into v_session from private.educationtile_sessions
 where id=p_session_id and user_id=v_user for update;
 if not found then raise exception 'EducationTile session not found' using errcode='P0002'; end if;
 select * into v_existing from private.educationtile_attempts
 where session_id=p_session_id and user_id=v_user and attempt_token=p_attempt_token;
 if found then
  select * into v_q from private.educationtile_question_bank
  where question_id=v_existing.question_id and revision=v_existing.question_revision;
  v_correct_answer:=case when v_q.question_type='Q' then
    (select opt->>'text' from pg_catalog.jsonb_array_elements(v_q.options) opt
     where opt->>'id'=v_q.correct_option_id limit 1)
   when v_q.question_type='T' then case v_q.answer_language_code when 'zh' then case when v_q.expected_boolean then '正确' else '错误' end when 'ms' then case when v_q.expected_boolean then 'Benar' else 'Salah' end else case when v_q.expected_boolean then 'True' else 'False' end end
   else v_q.accepted_answers[1] end;
  return pg_catalog.jsonb_build_object('accepted',true,'is_correct',v_existing.is_correct,
   'position',v_existing.tile_position,'already_submitted',true,
   'status',v_session.status,'successful_rounds',v_session.successful_rounds,
   'mistake_count',v_session.mistake_count,'correct_answer',v_correct_answer);
 end if;
 if v_session.status<>'active' then raise exception 'EducationTile session is no longer active' using errcode='P0001'; end if;
 select * into v_tile from private.educationtile_tiles
 where session_id=p_session_id and user_id=v_user and position=p_position for update;
 if not found or v_tile.state<>'question_open' or v_tile.attempt_token<>p_attempt_token then
  raise exception 'This question attempt is stale or already answered' using errcode='P0001';
 end if;
 select * into v_q from private.educationtile_question_bank
 where question_id=v_tile.current_question_id and revision=v_tile.current_question_revision;
 if not found or v_q.status not in ('approved','preview') then
  raise exception 'The active question is no longer eligible' using errcode='P0001';
 end if;
 v_type:=v_q.question_type;
 v_correct_answer:=case when v_q.question_type='Q' then
   (select opt->>'text' from pg_catalog.jsonb_array_elements(v_q.options) opt
    where opt->>'id'=v_q.correct_option_id limit 1)
  when v_q.question_type='T' then case v_q.answer_language_code when 'zh' then case when v_q.expected_boolean then '正确' else '错误' end when 'ms' then case when v_q.expected_boolean then 'Benar' else 'Salah' end else case when v_q.expected_boolean then 'True' else 'False' end end
  else v_q.accepted_answers[1] end;
 if v_type='Q' then
  if pg_catalog.jsonb_typeof(p_answer->'option_id')<>'string' then
   raise exception 'A multiple-choice option is required' using errcode='22023';
  end if;
  v_answer:=p_answer->>'option_id'; v_correct:=v_answer=v_q.correct_option_id;
 elsif v_type='T' then
  if pg_catalog.jsonb_typeof(p_answer->'value')<>'boolean' then
   raise exception 'A true/false value is required' using errcode='22023';
  end if;
  v_correct:=(p_answer->>'value')::boolean=v_q.expected_boolean;
 else
  if pg_catalog.jsonb_typeof(p_answer->'text')<>'string'
   or pg_catalog.char_length(pg_catalog.btrim(p_answer->>'text')) not between 1 and 300 then
   raise exception 'A text answer is required' using errcode='22023';
  end if;
  v_answer:=private.normalize_quiz_typed_answer(p_answer->>'text',v_q.answer_language_code);
  v_correct:=exists(select 1 from pg_catalog.unnest(v_q.accepted_answers) accepted(value)
   where private.normalize_quiz_typed_answer(accepted.value,v_q.answer_language_code)=v_answer);
 end if;
 insert into private.educationtile_attempts(session_id,user_id,tile_position,question_id,
  question_revision,question_type,attempt_token,is_correct)
 values(p_session_id,v_user,p_position,v_q.question_id,v_q.revision,v_type,p_attempt_token,v_correct);
 update private.educationtile_tiles set state=case when v_correct
   then 'correct_waiting_replacement' else 'incorrect_locked' end,
  answered_at=pg_catalog.now(),updated_at=pg_catalog.now()
 where session_id=p_session_id and user_id=v_user and position=p_position;
 v_rounds:=v_session.successful_rounds+case when v_correct then 1 else 0 end;
 v_mistakes:=v_session.mistake_count+case when v_correct then 0 else 1 end;
 v_status:=case when v_mistakes>=5 then 'lost' when v_rounds>=v_session.target_rounds then 'won' else 'active' end;
 update private.educationtile_sessions set successful_rounds=v_rounds,mistake_count=v_mistakes,
  status=v_status,completed_at=case when v_status in ('won','lost') then pg_catalog.now() else null end,
  ended_at=case when v_status in ('won','lost') then pg_catalog.now() else null end,
  elapsed_seconds=case when v_status in ('won','lost') then greatest(0,extract(epoch from (pg_catalog.now()-started_at))::integer) else null end,
  updated_at=pg_catalog.now() where id=p_session_id and user_id=v_user;
 if v_status in ('won','lost') then
  insert into public.learning_activity_log(user_id,activity_type,language_code,event_type)
  values(v_user,'educationtile',v_session.learning_language_code,'completed');
 end if;
 return pg_catalog.jsonb_build_object('accepted',true,'is_correct',v_correct,
  'position',p_position,'successful_rounds',v_rounds,'mistake_count',v_mistakes,
  'target_rounds',v_session.target_rounds,'status',v_status,
  'settled',v_status in ('won','lost'),'correct_answer',v_correct_answer);
end;
$function$;