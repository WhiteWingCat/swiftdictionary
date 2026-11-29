-- Staging-only: QA should expose every approved question, including sentence-level additions.
-- Staging-only: expose Chinese prompt pinyin to the owner QA reader.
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
           q.answer_language_code,q.difficulty,q.prompt_learning,q.prompt_pinyin,q.prompt_translation,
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
  ) items;
  return v_rows;
end;
$function$;
