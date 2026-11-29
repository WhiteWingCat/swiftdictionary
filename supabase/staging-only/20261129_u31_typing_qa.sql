-- STAGING-ONLY U3.1 typing QA support.
-- This file is intentionally outside supabase/migrations and must never be applied to production.
-- Access is restricted to the existing private.learning_limit_exemptions allowlist.

create or replace function private.quiz_request_context()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid := auth.uid();
  v_timezone text;
  v_plan text := 'free';
  v_limit integer;
  v_enabled boolean;
  v_used integer;
  v_local_date date;
  v_test_access boolean := false;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select coalesce(
           case when p.allowance_timezone is not null
                     and p.allowance_timezone_until > pg_catalog.now()
                then p.allowance_timezone else p.timezone end,
           'UTC'
         )
    into v_timezone
  from public.user_preferences p
  where p.user_id = v_user;

  if v_timezone is null
     or not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = v_timezone) then
    raise exception 'A valid saved IANA timezone is required' using errcode = '22023';
  end if;

  select e.plan_code
    into v_plan
  from public.user_entitlements e
  where e.user_id = v_user
    and e.status = 'active'
    and (e.valid_from is null or e.valid_from <= pg_catalog.now())
    and (e.valid_until is null or e.valid_until > pg_catalog.now());

  v_plan := coalesce(v_plan, 'free');

  select l.daily_limit, l.is_enabled
    into v_limit, v_enabled
  from public.learning_plan_limits l
  where l.plan_code = v_plan
    and l.activity_type = 'quiz';

  if not found then
    v_limit := 0;
    v_enabled := false;
  end if;
  v_limit := coalesce(v_limit,0);
  v_enabled := coalesce(v_enabled,false);

  v_local_date := (pg_catalog.now() at time zone v_timezone)::date;
  v_test_access := private.is_learning_limit_exempt();

  if v_test_access then
    -- Only the explicitly allowlisted staging test account receives unlimited Quiz starts.
    v_limit := 2147483647;
    v_enabled := true;
    v_used := 0;
  else
    delete from private.quiz_daily_question_reservations
    where reserved_at < pg_catalog.now() - interval '36 hours';
    v_used := private.current_learning_allowance_usage(v_user, 'quiz', v_timezone);
  end if;

  return pg_catalog.jsonb_build_object(
    'user_id', v_user,
    'timezone', v_timezone,
    'local_date', v_local_date,
    'plan_code', v_plan,
    'daily_limit', v_limit,
    'plan_enabled', v_enabled and v_limit > 0,
    'used_count', v_used,
    'remaining_count', greatest(v_limit - v_used, 0),
    'personal_test_access', v_test_access
  );
end;
$function$;

create or replace function public.get_my_quiz_typing_qa_questions(
  p_learning_language text,
  p_translation_language text,
  p_difficulty text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_rows jsonb;
begin
  if auth.uid() is null or not private.is_learning_limit_exempt() then
    raise exception 'Staging typing QA access is required' using errcode = '42501';
  end if;
  if p_learning_language not in ('en','zh','ms')
     or p_translation_language not in ('en','zh','ms')
     or p_difficulty not in ('beginner','intermediate','advanced') then
    raise exception 'Unsupported typing QA selection' using errcode = '22023';
  end if;
  if (p_learning_language='en' and p_translation_language not in ('en','zh','ms'))
     or (p_learning_language='zh' and p_translation_language not in ('en','ms'))
     or (p_learning_language='ms' and p_translation_language not in ('en','zh')) then
    raise exception 'Unsupported language pair' using errcode = '22023';
  end if;

  select coalesce(jsonb_agg(to_jsonb(items) order by items.question_id),'[]'::jsonb)
    into v_rows
  from (
    select q.question_id,q.learning_language_code,q.translation_language_code,
           q.answer_language_code,q.difficulty,q.prompt_learning,q.prompt_translation,
           q.explanation_learning,q.explanation_translation,q.source_lesson_id,q.topic_id
    from private.quiz_question_bank q
    join private.learning_content_catalog c
      on c.activity_type='permanent_lesson'
     and c.content_id=q.source_lesson_id
     and c.language_code=q.learning_language_code
     and c.is_active
     and c.topic_id=q.topic_id
    where q.status='approved'
      and q.question_type='fill_blank'
      and q.learning_language_code=p_learning_language
      and q.translation_language_code=p_translation_language
      and q.answer_language_code=p_learning_language
      and q.difficulty=p_difficulty
      and q.learning_objective_id is not null
    order by q.question_id
    limit 20
  ) items;
  return v_rows;
end;
$function$;

create or replace function public.check_my_quiz_typing_qa_answer(
  p_question_id text,
  p_answer text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_key private.quiz_typed_answer_keys%rowtype;
  v_input text;
  v_expected text;
  v_alt text;
  v_correct boolean := false;
begin
  if auth.uid() is null or not private.is_learning_limit_exempt() then
    raise exception 'Staging typing QA access is required' using errcode = '42501';
  end if;
  if p_question_id is null or p_answer is null
     or pg_catalog.char_length(p_answer)>128 then
    raise exception 'A question and answer of at most 128 characters are required' using errcode = '22023';
  end if;

  select k.* into v_key
  from private.quiz_typed_answer_keys k
  join private.quiz_question_bank q
    on q.question_id=k.question_id and q.revision=k.revision
  join private.learning_content_catalog c
    on c.activity_type='permanent_lesson'
   and c.content_id=q.source_lesson_id
   and c.language_code=q.learning_language_code
   and c.is_active and c.topic_id=q.topic_id
  where k.question_id=p_question_id
    and q.status='approved'
    and q.question_type='fill_blank'
    and q.learning_objective_id is not null;
  if not found then
    raise exception 'Approved typed question not found' using errcode = 'P0002';
  end if;

  v_input:=private.normalize_quiz_typed_answer(p_answer,v_key.answer_language_code);
  v_expected:=private.normalize_quiz_typed_answer(v_key.expected_answer,v_key.answer_language_code);
  v_correct:=v_input=v_expected;
  foreach v_alt in array v_key.accepted_alternatives loop
    if v_input=private.normalize_quiz_typed_answer(v_alt,v_key.answer_language_code) then
      v_correct:=true;
      exit;
    end if;
  end loop;

  return pg_catalog.jsonb_build_object(
    'is_correct',v_correct,
    'expected_answer',v_key.expected_answer,
    'accepted_alternatives',to_jsonb(v_key.accepted_alternatives),
    'answer_language_code',v_key.answer_language_code
  );
end;
$function$;

revoke all on function public.get_my_quiz_typing_qa_questions(text,text,text) from public,anon;
revoke all on function public.check_my_quiz_typing_qa_answer(text,text) from public,anon;
grant execute on function public.get_my_quiz_typing_qa_questions(text,text,text) to authenticated;
grant execute on function public.check_my_quiz_typing_qa_answer(text,text) to authenticated;
