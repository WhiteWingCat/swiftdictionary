-- SwiftDictionary Update 3.1 — align Malay-support variants with complete Chinese answers.
-- The English-support source rows were corrected separately; this migration
-- fixes the matching Chinese-learning / Malay-translation question revisions.
begin;

update private.quiz_question_bank
set status='draft'
where question_id in ('u31-zh-beg-ms-005','u31-zh-beg-ms-006')
  and revision=1
  and learning_language_code='zh'
  and translation_language_code='ms'
  and question_type='fill_blank';

update private.quiz_typed_answer_keys
set expected_answer=case question_id
  when 'u31-zh-beg-ms-005' then '十二个月'
  when 'u31-zh-beg-ms-006' then '星期二'
end
where question_id in ('u31-zh-beg-ms-005','u31-zh-beg-ms-006')
  and revision=1
  and answer_language_code='zh';

update private.quiz_question_bank
set
  prompt_learning=case question_id
    when 'u31-zh-beg-ms-005' then '一年有{{blank}}。'
    when 'u31-zh-beg-ms-006' then '星期一的下一天是{{blank}}。'
  end,
  prompt_translation=case question_id
    when 'u31-zh-beg-ms-005' then 'Setahun mempunyai {{blank}}. Tulis ungkapan lengkap dalam bahasa Cina.'
    when 'u31-zh-beg-ms-006' then 'Tuliskan nama hari lengkap dalam bahasa Cina yang datang selepas hari Isnin: {{blank}}.'
  end,
  explanation_learning=case question_id
    when 'u31-zh-beg-ms-005' then '一年有十二个月。请写出完整的数量表达“十二个月”，而不只是数字“二”。'
    when 'u31-zh-beg-ms-006' then '星期一的下一天是星期二。请写出完整的星期名称，而不只是数字“二”。'
  end,
  explanation_translation=case question_id
    when 'u31-zh-beg-ms-005' then 'Setahun mempunyai dua belas bulan. Masukkan ungkapan Cina yang lengkap, 十二个月, bukan hanya aksara 二.'
    when 'u31-zh-beg-ms-006' then 'Hari selepas Isnin ialah Selasa. Masukkan nama hari lengkap dalam bahasa Cina, 星期二, bukan hanya 二.'
  end,
  prompt_pinyin=case question_id
    when 'u31-zh-beg-ms-005' then 'yì nián yǒu ________'
    when 'u31-zh-beg-ms-006' then 'xīngqī yī de xià yì tiān shì ________'
  end,
  status='approved',
  approved_at=pg_catalog.now()
where question_id in ('u31-zh-beg-ms-005','u31-zh-beg-ms-006')
  and revision=1
  and learning_language_code='zh'
  and translation_language_code='ms'
  and question_type='fill_blank';

do $assert$
begin
  if (select count(*) from private.quiz_question_bank
      where question_id in ('u31-zh-beg-ms-005','u31-zh-beg-ms-006')
        and revision=1 and status='approved'
        and prompt_learning in ('一年有{{blank}}。','星期一的下一天是{{blank}}。')
        and prompt_translation not like '%十{{blank}}%'
        and prompt_translation not like '%星期{{blank}}%') <> 2 then
    raise exception 'Chinese Quiz Malay-support prompt correction assertion failed';
  end if;
  if (select count(*) from private.quiz_typed_answer_keys
      where revision=1 and answer_language_code='zh'
        and ((question_id='u31-zh-beg-ms-005' and expected_answer='十二个月')
          or (question_id='u31-zh-beg-ms-006' and expected_answer='星期二'))) <> 2 then
    raise exception 'Chinese Quiz Malay-support canonical answer correction assertion failed';
  end if;
end;
$assert$;

commit;
