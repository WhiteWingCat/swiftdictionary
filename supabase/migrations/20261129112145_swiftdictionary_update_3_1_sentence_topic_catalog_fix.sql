-- Align the new sentence-level questions with the active Chinese lesson catalogue topic IDs.
update private.quiz_question_bank
set topic_id=case source_lesson_id
 when 'zh-b-greetings-introductions' then 'zh-greetings-introductions'
 when 'zh-b-numbers-dates-time' then 'zh-numbers-dates-time'
 when 'zh-b-pronouns-basic-sentences' then 'zh-pronouns-basic-sentences'
 else topic_id end
where question_id like 'u31-zh-sentence-%'
  and learning_language_code='zh'
  and status='approved';
