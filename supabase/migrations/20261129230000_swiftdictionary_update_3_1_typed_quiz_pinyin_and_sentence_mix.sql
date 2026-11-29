-- Preserve pinyin in typed Quiz snapshots and guarantee three full-sentence Chinese Beginner items when available.
create or replace function private.apply_typed_quiz_questions(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid:=auth.uid();
  v_session private.quiz_sessions%rowtype;
  v_difficulty record;
  v_slot private.quiz_session_questions%rowtype;
  v_candidate private.quiz_question_bank%rowtype;
  v_bank_count integer;
  v_target integer;
  v_added integer;
  v_reserved integer;
  v_topic_cap integer;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;

  select s.* into v_session
  from private.quiz_sessions s
  where s.id=p_session_id and s.user_id=v_user
  for update;
  if not found then
    raise exception 'Quiz session not found' using errcode='P0002';
  end if;
  if v_session.status<>'in_progress' then
    return;
  end if;
  if exists (
    select 1 from private.quiz_session_questions existing
    where existing.session_id=v_session.id
      and existing.question_type_snapshot='fill_blank'
  ) then
    return;
  end if;

  for v_difficulty in
    select q.source_difficulty,count(*)::integer as slot_count
    from private.quiz_session_questions q
    where q.session_id=v_session.id
      and q.user_id=v_user
      and q.question_type_snapshot='knowledge'
    group by q.source_difficulty
    order by q.source_difficulty
  loop
    select count(distinct b.question_id)::integer into v_bank_count
    from private.quiz_question_bank b
    join private.learning_content_catalog c
      on c.activity_type='permanent_lesson'
     and c.content_id=b.source_lesson_id
     and c.language_code=b.learning_language_code
     and c.is_active
     and c.topic_id=b.topic_id
    where b.status='approved'
      and b.question_type='fill_blank'
      and b.learning_language_code=v_session.learning_language_code
      and b.translation_language_code=v_session.translation_language_code
      and b.answer_language_code=v_session.learning_language_code
      and b.difficulty=v_difficulty.source_difficulty
      and b.learning_objective_id is not null;

    -- A language/difficulty combination is not rolled out until the approved
    -- bank can independently fill a full 20-question session without repeats.
    if v_bank_count<20 then
      continue;
    end if;

    v_topic_cap:=ceil(v_session.question_count*0.40)::integer;
    v_target:=case
      when v_difficulty.source_difficulty='beginner' then 3
      else greatest(1,floor(v_difficulty.slot_count*0.20)::integer)
    end;
    v_added:=0;

    for v_slot in
      select q.*
      from private.quiz_session_questions q
      where q.session_id=v_session.id
        and q.user_id=v_user
        and q.question_type_snapshot='knowledge'
        and q.source_difficulty=v_difficulty.source_difficulty
      order by q.position
      for update
    loop
      exit when v_added>=v_target;

      select b.* into v_candidate
      from private.quiz_question_bank b
      join private.learning_content_catalog c
        on c.activity_type='permanent_lesson'
       and c.content_id=b.source_lesson_id
       and c.language_code=b.learning_language_code
       and c.is_active
       and c.topic_id=b.topic_id
      where b.status='approved'
        and b.question_type='fill_blank'
        and b.learning_language_code=v_session.learning_language_code
        and b.translation_language_code=v_session.translation_language_code
        and b.answer_language_code=v_session.learning_language_code
        and b.difficulty=v_slot.source_difficulty
        and b.learning_objective_id is not null
        and (v_slot.source_difficulty<>'beginner'
          or (v_session.learning_language_code='zh' and b.prompt_learning like '请完整写出这句话：%')
          or (v_session.learning_language_code='en' and b.prompt_learning like 'Write the complete English sentence:%')
          or (v_session.learning_language_code='ms' and b.prompt_learning like 'Tulis keseluruhan ayat bahasa Melayu:%'))
        and (select count(*) from private.quiz_session_questions existing
          where existing.session_id=v_session.id and existing.user_id=v_user
            and existing.topic_id=b.topic_id and existing.id<>v_slot.id)<v_topic_cap
        and not exists (
          select 1 from private.quiz_daily_question_reservations r
          where r.user_id=v_user
            and r.local_date=v_session.local_date
            and r.question_id=b.question_id
        )
        and not exists (
          select 1 from private.quiz_session_questions prior
          where prior.user_id=v_user
            and prior.local_date=v_session.local_date
            and prior.question_id=b.question_id
        )
      order by pg_catalog.random()
      limit 1;

      if not found then
        continue;
      end if;

      insert into private.quiz_daily_question_reservations(user_id,local_date,question_id)
      values(v_user,v_session.local_date,v_candidate.question_id)
      on conflict(user_id,local_date,question_id) do nothing;
      get diagnostics v_reserved=row_count;
      if v_reserved=0 then
        continue;
      end if;

      delete from private.quiz_daily_question_reservations
      where user_id=v_user
        and local_date=v_session.local_date
        and question_id=v_slot.question_id;

      delete from private.quiz_session_questions
      where id=v_slot.id and session_id=v_session.id and user_id=v_user;

      insert into private.quiz_session_questions(
        session_id,user_id,local_date,question_id,question_revision,position,
        option_order,prompt_learning_snapshot,prompt_translation_snapshot,
        prompt_pinyin_snapshot,options_snapshot,correct_option_id_snapshot,
        explanation_learning_snapshot,explanation_translation_snapshot,
        explanation_pinyin_snapshot,source_lesson_id,topic_id,source_difficulty,
        question_type_snapshot,answer_language_code_snapshot,
        learning_language_code_snapshot,learning_objective_id_snapshot,
        selected_option_id,answered_at,typed_is_correct
      ) values (
        v_session.id,v_user,v_session.local_date,v_candidate.question_id,
        v_candidate.revision,v_slot.position,null,
        v_candidate.prompt_learning,v_candidate.prompt_translation,
        v_candidate.prompt_pinyin,null,null,
        v_candidate.explanation_learning,v_candidate.explanation_translation,
        v_candidate.explanation_pinyin,v_candidate.source_lesson_id,v_candidate.topic_id,
        v_candidate.difficulty,'fill_blank',v_candidate.answer_language_code,
        v_session.learning_language_code,v_candidate.learning_objective_id,
        null,null,null
      );

      v_added:=v_added+1;
    end loop;
  end loop;
end;
$function$;
revoke all on function private.apply_typed_quiz_questions(uuid) from public,anon;
grant execute on function private.apply_typed_quiz_questions(uuid) to authenticated;

-- Both legacy and current Quiz start RPCs now pass newly created sessions
-- through the threshold-gated selector. An already-active session is returned
-- unchanged, and the session payload remains answer-key redacted.
create or replace function public.start_my_quiz(p_difficulty text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_learning text;
  v_translation text;
  v_result jsonb;
  v_session uuid;
begin
  select p.learning_language,p.translation_language
    into v_learning,v_translation
  from public.user_preferences p
  where p.user_id=auth.uid();

  if v_learning='zh' then
    v_result:=private.start_my_chinese_quiz_impl(p_difficulty,'zh',v_translation);
  elsif v_learning='ms' then
    v_result:=private.start_my_malay_quiz_impl(p_difficulty,'ms',v_translation);
  else
    v_result:=private.start_my_quiz_impl(p_difficulty,'en',v_translation);
  end if;

  v_session:=nullif(v_result->>'session_id','')::uuid;
  if v_session is not null then
    perform private.apply_typed_quiz_questions(v_session);
    return private.quiz_session_payload(v_session,false);
  end if;
  return v_result;
end;
$function$;
