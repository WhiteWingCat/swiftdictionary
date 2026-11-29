-- SwiftDictionary Update 3.1 — replace the repeated English example name in English typing content.
-- Update the English source and its Chinese/Malay support variants together.
begin;

update private.quiz_question_bank
set status='draft'
where question_id in ('u31-en-beg-005','u31-en-beg-ms-005','u31-en-beg-en-005')
  and revision=1
  and learning_language_code='en'
  and question_type='fill_blank';

update private.quiz_question_bank
set
  prompt_learning=case question_id
    when 'u31-en-beg-005' then 'Isabella reads a {{blank}} every evening.'
    when 'u31-en-beg-ms-005' then 'Isabella reads a {{blank}} every evening.'
    when 'u31-en-beg-en-005' then 'Isabella reads a {{blank}} every evening.'
  end,
  prompt_translation=case question_id
    when 'u31-en-beg-005' then 'Isabella 每天晚上读一本{{blank}}。'
    when 'u31-en-beg-ms-005' then 'Isabella membaca sebuah {{blank}} setiap petang.'
    when 'u31-en-beg-en-005' then 'Isabella reads a {{blank}} every evening.'
  end,
  status='approved',
  approved_at=pg_catalog.now()
where question_id in ('u31-en-beg-005','u31-en-beg-ms-005','u31-en-beg-en-005')
  and revision=1
  and learning_language_code='en'
  and question_type='fill_blank';

do $assert$
begin
  if (select count(*) from private.quiz_question_bank
      where question_id in ('u31-en-beg-005','u31-en-beg-ms-005','u31-en-beg-en-005')
        and revision=1 and status='approved'
        and prompt_learning='Isabella reads a {{blank}} every evening.') <> 3 then
    raise exception 'English Quiz typing name correction assertion failed';
  end if;
end;
$assert$;

commit;