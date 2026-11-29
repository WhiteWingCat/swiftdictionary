-- SwiftDictionary Update 3.0.1 — Malay course persistence and lesson regression assertions.
do $assert$
declare
  v_definition text;
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid='public.saved_words'::regclass
      and conname='saved_words_course_check'
      and pg_get_constraintdef(oid) like '%ms%'
  ) then
    raise exception 'saved_words must accept Malay course rows';
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid='private.lesson_practice_attempts'::regclass
      and conname='lesson_practice_attempts_learning_language_check'
      and pg_get_constraintdef(oid) like '%ms%'
  ) then
    raise exception 'lesson_practice_attempts must accept Malay course rows';
  end if;

  v_definition := pg_get_functiondef('private.guard_lesson_progress_insert()'::regprocedure);
  if v_definition not like '%not in (''en'',''zh'',''ms'')%' then
    raise exception 'Lesson start guard does not accept Malay';
  end if;

  v_definition := pg_get_functiondef('public.complete_permanent_lesson_for_language(text,text,text,text,integer,integer)'::regprocedure);
  if v_definition not like '%not in (''en'',''zh'',''ms'')%' then
    raise exception 'Permanent lesson completion RPC does not accept Malay';
  end if;

  v_definition := pg_get_functiondef('private.record_completed_lesson_practice_result_for_language_impl(text,text,text,text,integer,integer)'::regprocedure);
  if v_definition not like '%not in (''en'',''zh'',''ms'')%' then
    raise exception 'Completed lesson practice summary does not accept Malay';
  end if;

  v_definition := pg_get_functiondef('private.record_my_lesson_practice_attempt_impl(text,text,text,text,integer,integer,integer,integer)'::regprocedure);
  if v_definition not like '%not in (''en'',''zh'',''ms'')%' then
    raise exception 'Lesson practice attempts do not accept Malay';
  end if;

  if not exists (
    select 1 from private.learning_content_catalog
    where language_code='ms' and activity_type='permanent_lesson' and is_active
  ) then
    raise exception 'No active Malay permanent lessons are available to the runtime';
  end if;
end;
$assert$;
