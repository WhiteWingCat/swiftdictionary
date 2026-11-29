-- SwiftDictionary Update 3.1 — correct complete-expression Chinese Quiz answers.
-- Existing issued sessions retain their immutable question/answer snapshots.
-- New sessions receive the corrected prompt and private canonical answer.
begin;

update private.quiz_question_bank
set status='draft'
where question_id in ('u31-zh-beg-005','u31-zh-beg-006')
  and revision=1
  and learning_language_code='zh'
  and question_type='fill_blank';

update private.quiz_typed_answer_keys
set expected_answer=case question_id
  when 'u31-zh-beg-005' then '十二个月'
  when 'u31-zh-beg-006' then '星期二'
end
where question_id in ('u31-zh-beg-005','u31-zh-beg-006')
  and revision=1
  and answer_language_code='zh';

update private.quiz_question_bank
set
  prompt_learning=case question_id
    when 'u31-zh-beg-005' then '一年有{{blank}}。'
    when 'u31-zh-beg-006' then '星期一的下一天是{{blank}}。'
  end,
  prompt_translation=case question_id
    when 'u31-zh-beg-005' then 'There are {{blank}} in a year. Write the complete Chinese expression.'
    when 'u31-zh-beg-006' then 'Write the complete Chinese weekday that comes after Monday: {{blank}}.'
  end,
  explanation_learning=case question_id
    when 'u31-zh-beg-005' then '一年有十二个月。请写出完整的数量表达“十二个月”，而不只是数字“二”。'
    when 'u31-zh-beg-006' then '星期一的下一天是星期二。请写出完整的星期名称，而不只是数字“二”。'
  end,
  explanation_translation=case question_id
    when 'u31-zh-beg-005' then 'A year has twelve months. Enter the complete expression, 十二个月, rather than only the digit 二.'
    when 'u31-zh-beg-006' then 'The day after Monday is Tuesday. Enter the complete Chinese weekday, 星期二, rather than only 二.'
  end,
  prompt_pinyin=case question_id
    when 'u31-zh-beg-005' then 'yì nián yǒu ________'
    when 'u31-zh-beg-006' then 'xīngqī yī de xià yì tiān shì ________'
  end,
  status='approved',
  approved_at=pg_catalog.now()
where question_id in ('u31-zh-beg-005','u31-zh-beg-006')
  and revision=1
  and learning_language_code='zh'
  and question_type='fill_blank';

do $assert$
begin
  if (select count(*) from private.quiz_question_bank
      where question_id in ('u31-zh-beg-005','u31-zh-beg-006')
        and revision=1 and status='approved'
        and prompt_learning in ('一年有{{blank}}。','星期一的下一天是{{blank}}。')) <> 2 then
    raise exception 'Chinese Quiz prompt correction assertion failed';
  end if;
  if (select count(*) from private.quiz_typed_answer_keys
      where revision=1 and answer_language_code='zh'
        and ((question_id='u31-zh-beg-005' and expected_answer='十二个月')
          or (question_id='u31-zh-beg-006' and expected_answer='星期二'))) <> 2 then
    raise exception 'Chinese Quiz canonical answer correction assertion failed';
  end if;
end;
$assert$;

commit;
