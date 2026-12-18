-- Executed only against a disposable PostgreSQL database in CI.
begin;
update private.translation_language_config set enabled=true where language_code='ja';

do $test$
declare
 v_count integer;
 v_job_id bigint;
 v_published jsonb;
begin
 if not (select relrowsecurity from pg_class where oid='private.translation_jobs'::regclass) then
  raise exception 'translation_jobs RLS is not enabled';
 end if;
 if not (select relrowsecurity from pg_class where oid='private.translation_catalogue'::regclass) then
  raise exception 'translation_catalogue RLS is not enabled';
 end if;
 if has_table_privilege('anon','private.translation_jobs','SELECT')
  or has_table_privilege('authenticated','private.translation_catalogue','SELECT') then
  raise exception 'Browser roles must not read private translation tables';
 end if;
 if not has_function_privilege('anon','public.u311_get_published_translations(text,text,text,text[])','EXECUTE') then
  raise exception 'Anonymous public catalogue reader grant is missing';
 end if;
 if has_function_privilege('anon','public.u311_enqueue_translation_jobs(text,text,text,text,jsonb,text,text)','EXECUTE') then
  raise exception 'Anonymous enqueue access must remain revoked';
 end if;
 if exists(select 1 from private.translation_language_config where enabled and language_code<>'ja') then
  raise exception 'Unexpected target language enabled in fixture';
 end if;

 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-dictionary-1','1','en',
  '{"headword":"hello","part_of_speech":"noun","definition":"A greeting.","examples":["Hello!"],"senses":[{"id":"1","part":"noun","definition":"A greeting.","examples":["Hello!"]}]}'::jsonb,
  'dictionary-v1','ci-test'
 ) into v_count;
 if v_count<>1 then raise exception 'Expected exactly one Japanese Dictionary job, got %',v_count; end if;

 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-dictionary-1','1','en',
  '{"headword":"hello","part_of_speech":"noun","definition":"A greeting.","examples":["Hello!"],"senses":[{"id":"1","part":"noun","definition":"A greeting.","examples":["Hello!"]}]}'::jsonb,
  'dictionary-v1','ci-test'
 ) into v_count;
 if v_count<>0 then raise exception 'Duplicate source envelope was not idempotent'; end if;

 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-self-translation','1','ja',
  '{"headword":"こんにちは","definition":"挨拶"}'::jsonb,'dictionary-v1','ci-test'
 ) into v_count;
 if v_count<>0 then raise exception 'Source language was not excluded from target fan-out'; end if;

 insert into private.quiz_question_bank(
  question_id,revision,status,prompt_learning,explanation_learning,options,
  question_type,difficulty,topic_id,source_lesson_id,learning_language_code
 ) values(
  'ci-quiz-question',1,'approved','What does hello mean?','A common greeting.',
  '[{"id":"a","text":"A greeting"},{"id":"b","text":"A colour"}]'::jsonb,
  'multiple_choice','beginner','ci-topic',null,'en'
 );
 insert into private.educationtile_question_bank(
  question_id,revision,status,review_status,prompt_learning,hint_learning,
  explanation_learning,options,question_type,difficulty,topic_id,learning_language_code
 ) values(
  'ci-educationtile-question',1,'approved','approved','Choose a greeting.','Think of a polite opening.',
  'A greeting starts a conversation.',
  '[{"id":"a","text":"Hello"},{"id":"b","text":"Goodbye"}]'::jsonb,
  'multiple_choice','beginner','ci-topic','en'
 );
 if not exists(select 1 from private.translation_jobs where content_type='quiz_question' and source_id='ci-quiz-question' and target_language='ja') then
  raise exception 'Approved Quiz insert did not enqueue a translation';
 end if;
 if not exists(select 1 from private.translation_jobs where content_type='educationtile_question' and source_id='ci-educationtile-question' and target_language='ja') then
  raise exception 'Approved EducationTile insert did not enqueue a translation';
 end if;
 if exists(select 1 from private.translation_jobs where source_id in ('ci-quiz-question','ci-educationtile-question') and source_payload ? 'options') then
  raise exception 'Learning-content translation payload must not translate or mutate answer options';
 end if;

 select count(*) into v_count from private.claim_translation_jobs('ci-worker',1,0);
 if v_count<>0 then raise exception 'Zero daily budget must block job claims'; end if;
 select count(*) into v_count from private.claim_translation_jobs('ci-worker',1,1);
 if v_count<>1 then raise exception 'Daily budget of one should claim exactly one job'; end if;
 select id into v_job_id from private.translation_jobs where source_id='ci-dictionary-1' and status='processing';
 if v_job_id is null then raise exception 'Expected Dictionary job was not the first claimed job'; end if;
 if not private.publish_translation_job(
  v_job_id,'ci-worker',
  '{"headword":"こんにちは","part_of_speech":"名詞","definition":"人に会ったときに使う挨拶。","examples":["こんにちは！"],"senses":[{"id":"1","part":"名詞","definition":"人に会ったときに使う挨拶。","examples":["こんにちは！"]}]}'::jsonb,
  'ci-qa-1','ci-provider'
 ) then raise exception 'QA-passed Dictionary translation did not publish'; end if;

 select value into v_published
 from public.u311_get_published_translations('dictionary_entry','en','ja',array['ci-dictionary-1']) as value;
 if v_published is null or v_published->>'automated_qa_status'<>'passed'
  or v_published#>>'{translated_payload,headword}'<>'こんにちは' then
  raise exception 'Public reader did not return the latest QA-passed translation';
 end if;
 select count(*) into v_count
 from public.u311_get_published_translations('dictionary_entry','en','ja',array_fill('ci-dictionary-1'::text,array[201]));
 if v_count<>0 then raise exception 'Public reader must reject more than 200 source IDs'; end if;

 select count(*) into v_count from private.claim_translation_jobs('ci-worker',1,1);
 if v_count<>0 then raise exception 'Daily budget must not be exceeded after one claim'; end if;

 update private.quiz_question_bank set status='retired' where question_id='ci-quiz-question';
 if not exists(select 1 from private.translation_jobs where content_type='quiz_question' and source_id='ci-quiz-question' and status='superseded') then
  raise exception 'Withdrawn Quiz source did not supersede its pending translation';
 end if;
 update private.educationtile_question_bank set status='retired',review_status='retired' where question_id='ci-educationtile-question';
 if not exists(select 1 from private.translation_jobs where content_type='educationtile_question' and source_id='ci-educationtile-question' and status='superseded') then
  raise exception 'Withdrawn EducationTile source did not supersede its pending translation';
 end if;
end;
$test$;
rollback;
