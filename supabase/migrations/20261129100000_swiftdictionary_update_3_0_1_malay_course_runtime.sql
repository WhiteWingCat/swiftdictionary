-- SwiftDictionary Update 3.0.1 — Malay course persistence and permanent lesson runtime.
-- Adds Malay to existing account-owned saved-word and lesson-practice paths.
-- No learner rows are deleted or rewritten by this migration.

begin;

alter table public.saved_words
  drop constraint if exists saved_words_course_check;
alter table public.saved_words
  add constraint saved_words_course_check
  check (course = any (array['en'::text,'zh'::text,'ms'::text])) not valid;
alter table public.saved_words
  validate constraint saved_words_course_check;

alter table private.lesson_practice_attempts
  drop constraint if exists lesson_practice_attempts_learning_language_check;
alter table private.lesson_practice_attempts
  add constraint lesson_practice_attempts_learning_language_check
  check (learning_language = any (array['en'::text,'zh'::text,'ms'::text])) not valid;
alter table private.lesson_practice_attempts
  validate constraint lesson_practice_attempts_learning_language_check;

create or replace function private.guard_lesson_progress_insert()
 returns trigger
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if auth.uid() is null or auth.uid() <> new.user_id then
    raise exception 'Authentication required for own lesson progress'
      using errcode = '42501';
  end if;

  if new.learning_language is null
     or new.learning_language not in ('en','zh','ms')
     or not private.is_approved_learning_content(
       'permanent_lesson', new.lesson_id, null, new.difficulty,
       new.learning_language, 'daily'
     ) then
    raise exception 'Lesson is not part of the approved learning catalogue for this course'
      using errcode = '22023';
  end if;

  return new;
end;
$function$;

create or replace function public.complete_permanent_lesson_for_language(
  p_learning_language text,
  p_difficulty text,
  p_lesson_id text,
  p_topic_id text,
  p_correct_count integer,
  p_question_count integer
)
returns public.lesson_progress
language plpgsql
set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_progress public.lesson_progress%rowtype;
begin
  if v_user is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  if p_learning_language is null
     or p_learning_language not in ('en','zh','ms')
     or p_difficulty is null
     or p_difficulty not in ('beginner','intermediate','advanced')
     or p_lesson_id is null
     or p_lesson_id <> pg_catalog.btrim(p_lesson_id)
     or pg_catalog.char_length(p_lesson_id) < 1
     or pg_catalog.char_length(p_lesson_id) > 120
     or p_topic_id is null
     or p_topic_id <> pg_catalog.btrim(p_topic_id)
     or pg_catalog.char_length(p_topic_id) < 1
     or pg_catalog.char_length(p_topic_id) > 120
     or p_correct_count is null or p_question_count is null
     or p_question_count <= 0 or p_correct_count < 0
     or p_correct_count > p_question_count then
    raise exception 'Invalid lesson identity, course or aggregate practice result'
      using errcode = '22023';
  end if;

  if not private.is_approved_learning_content(
    'permanent_lesson', p_lesson_id, p_topic_id, p_difficulty,
    p_learning_language, 'daily'
  ) then
    raise exception 'Lesson identity, topic or course is not part of the approved learning catalogue'
      using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user::text, 0)
  );

  select * into v_progress
  from public.lesson_progress
  where user_id = v_user
    and learning_language = p_learning_language
    and difficulty = p_difficulty
    and lesson_id = p_lesson_id
  for update;

  if not found then
    raise exception 'Start this lesson before completing it'
      using errcode = 'P0002';
  end if;

  if v_progress.status = 'completed' then
    return v_progress;
  end if;

  perform pg_catalog.set_config('swiftdictionary.lesson_topic_id', p_topic_id, true);
  perform pg_catalog.set_config('swiftdictionary.lesson_correct_count', p_correct_count::text, true);
  perform pg_catalog.set_config('swiftdictionary.lesson_question_count', p_question_count::text, true);
  perform pg_catalog.set_config('swiftdictionary.lesson_completion_rpc', 'on', true);

  update public.lesson_progress
  set status = 'completed',
      completed_at = pg_catalog.now()
  where id = v_progress.id
    and status = 'in_progress'
  returning * into v_progress;

  if not found then
    raise exception 'Lesson completion could not be saved'
      using errcode = '40001';
  end if;

  perform pg_catalog.set_config('swiftdictionary.lesson_completion_rpc', 'off', true);
  perform pg_catalog.set_config('swiftdictionary.lesson_topic_id', '', true);
  perform pg_catalog.set_config('swiftdictionary.lesson_correct_count', '', true);
  perform pg_catalog.set_config('swiftdictionary.lesson_question_count', '', true);

  return v_progress;
end;
$function$;

create or replace function private.record_completed_lesson_practice_result_for_language_impl(
  p_learning_language text,
  p_difficulty text,
  p_lesson_id text,
  p_topic_id text,
  p_correct_count integer,
  p_question_count integer
)
returns boolean
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_progress_id bigint;
  v_inserted_id bigint;
begin
  if v_user is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  if p_learning_language is null
     or p_learning_language not in ('en','zh','ms')
     or p_difficulty is null
     or p_difficulty not in ('beginner','intermediate','advanced')
     or p_lesson_id is null
     or p_lesson_id <> pg_catalog.btrim(p_lesson_id)
     or pg_catalog.char_length(p_lesson_id) < 1
     or pg_catalog.char_length(p_lesson_id) > 120
     or p_topic_id is null
     or p_topic_id <> pg_catalog.btrim(p_topic_id)
     or pg_catalog.char_length(p_topic_id) < 1
     or pg_catalog.char_length(p_topic_id) > 120
     or p_correct_count is null or p_question_count is null
     or p_question_count <= 0 or p_correct_count < 0
     or p_correct_count > p_question_count then
    raise exception 'Invalid lesson identity, course or aggregate practice result'
      using errcode = '22023';
  end if;

  if not private.is_approved_learning_content(
    'permanent_lesson', p_lesson_id, p_topic_id, p_difficulty,
    p_learning_language, 'daily'
  ) then
    raise exception 'Lesson identity, topic or course is not part of the approved learning catalogue'
      using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user::text, 0)
  );

  select id into v_progress_id
  from public.lesson_progress
  where user_id = v_user
    and learning_language = p_learning_language
    and difficulty = p_difficulty
    and lesson_id = p_lesson_id
    and status = 'completed';

  if not found then
    raise exception 'Only a completed lesson can receive a replay practice summary'
      using errcode = 'P0002';
  end if;

  insert into public.lesson_practice_results
    (user_id, learning_language, difficulty, lesson_id, topic_id, correct_count, question_count)
  values
    (v_user, p_learning_language, p_difficulty, p_lesson_id, p_topic_id,
     p_correct_count, p_question_count)
  on conflict (user_id, learning_language, difficulty, lesson_id) do nothing
  returning id into v_inserted_id;

  return v_inserted_id is not null;
end;
$function$;

create or replace function private.record_my_lesson_practice_attempt_impl(
  p_learning_language text,
  p_difficulty text,
  p_lesson_id text,
  p_topic_id text,
  p_first_try_correct_count integer,
  p_question_count integer,
  p_incorrect_attempt_count integer,
  p_retry_count integer
)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_id uuid;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;
  if p_learning_language not in ('en','zh','ms')
     or p_difficulty not in ('beginner','intermediate','advanced')
     or p_lesson_id is null or p_topic_id is null
     or p_question_count not between 1 and 100
     or p_first_try_correct_count not between 0 and p_question_count
     or p_incorrect_attempt_count < 0 or p_retry_count < 0 then
    raise exception 'Invalid lesson practice attempt summary' using errcode='22023';
  end if;
  if not private.is_approved_learning_content(
    'permanent_lesson',p_lesson_id,null,p_difficulty,p_learning_language,'daily'
  ) then
    raise exception 'Lesson is not in the approved course catalogue'
      using errcode='22023';
  end if;
  if not exists (
    select 1 from private.learning_content_catalog c
    where c.activity_type='permanent_lesson'
      and c.content_id=p_lesson_id and c.topic_id=p_topic_id
      and c.language_code=p_learning_language and c.is_active
  ) then
    raise exception 'Lesson topic does not match the approved catalogue'
      using errcode='22023';
  end if;
  insert into private.lesson_practice_attempts(
    user_id,learning_language,difficulty,lesson_id,topic_id,
    first_try_correct_count,question_count,incorrect_attempt_count,retry_count
  ) values (
    v_user,p_learning_language,p_difficulty,p_lesson_id,p_topic_id,
    p_first_try_correct_count,p_question_count,p_incorrect_attempt_count,p_retry_count
  ) returning id into v_id;
  return jsonb_build_object('saved',true,'attempt_id',v_id);
end;
$function$;

commit;
