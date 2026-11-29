-- Accept common punctuation and natural word-order variants for the full-sentence items.
begin;
update private.quiz_question_bank
set status='draft'
where question_id in (
 'u31-zh-sentence-en-001','u31-zh-sentence-en-002','u31-zh-sentence-en-003',
 'u31-zh-sentence-ms-001','u31-zh-sentence-ms-002','u31-zh-sentence-ms-003'
);
update private.quiz_typed_answer_keys
set accepted_alternatives=case question_id
 when 'u31-zh-sentence-en-001' then array['我是一名大学生','我是大学生。','我是大学生']
 when 'u31-zh-sentence-ms-001' then array['我是一名大学生','我是大学生。','我是大学生']
 when 'u31-zh-sentence-en-002' then array['明天我们要去图书馆学习','我们明天要去图书馆学习。','我们明天要去图书馆学习']
 when 'u31-zh-sentence-ms-002' then array['明天我们要去图书馆学习','我们明天要去图书馆学习。','我们明天要去图书馆学习']
 when 'u31-zh-sentence-en-003' then array['因为今天下雨，所以我带了雨伞','因为今天下雨，我带了雨伞。','今天下雨，所以我带了雨伞。']
 when 'u31-zh-sentence-ms-003' then array['因为今天下雨，所以我带了雨伞','因为今天下雨，我带了雨伞。','今天下雨，所以我带了雨伞。']
 else accepted_alternatives end
where question_id in (
 'u31-zh-sentence-en-001','u31-zh-sentence-en-002','u31-zh-sentence-en-003',
 'u31-zh-sentence-ms-001','u31-zh-sentence-ms-002','u31-zh-sentence-ms-003'
) and revision=1;
update private.quiz_question_bank
set status='approved',approved_at=pg_catalog.now()
where question_id like 'u31-zh-sentence-%' and revision=1;
commit;
