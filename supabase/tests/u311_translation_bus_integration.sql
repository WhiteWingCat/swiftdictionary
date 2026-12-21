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

 -- A future app language is registered automatically but remains disabled.
 insert into public.languages(code) values('vi');
 if not exists(select 1 from private.translation_language_config where language_code='vi' and enabled=false) then
  raise exception 'New language must receive a disabled translation configuration';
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

 select public.u311_enqueue_translation_jobs_batch(jsonb_build_array(
  jsonb_build_object(
   'content_type','dictionary_entry','source_id','ci-batch-1','source_revision','1',
   'source_language','en','schema_version','dictionary-v1','prompt_version','ci-batch',
   'payload',jsonb_build_object('headword','door','part_of_speech','noun','definition','An entrance.')),
  jsonb_build_object(
   'content_type','dictionary_entry','source_id','ci-batch-2','source_revision','1',
   'source_language','en','schema_version','dictionary-v1','prompt_version','ci-batch',
   'payload',jsonb_build_object('headword','window','part_of_speech','noun','definition','An opening.'))
 )) into v_count;
 if v_count<>2 then raise exception 'Expected two jobs from batched enqueue, got %',v_count; end if;

 select public.u311_enqueue_translation_jobs_batch(jsonb_build_array(
  jsonb_build_object(
   'content_type','dictionary_entry','source_id','ci-batch-1','source_revision','1',
   'source_language','en','schema_version','dictionary-v1','prompt_version','ci-batch',
   'payload',jsonb_build_object('headword','door','part_of_speech','noun','definition','An entrance.')),
  jsonb_build_object(
   'content_type','dictionary_entry','source_id','ci-batch-2','source_revision','1',
   'source_language','en','schema_version','dictionary-v1','prompt_version','ci-batch',
   'payload',jsonb_build_object('headword','window','part_of_speech','noun','definition','An opening.'))
 )) into v_count;
 if v_count<>0 then raise exception 'Batched enqueue must be idempotent, got %',v_count; end if;

 -- Remove batch-enqueue fixtures after their idempotency assertions so they do
 -- not alter the deterministic job-claim order used by the later integration checks.
 select public.u311_withdraw_translation_sources(jsonb_build_array(
  jsonb_build_object('content_type','dictionary_entry','source_id','ci-batch-1','source_language','en'),
  jsonb_build_object('content_type','dictionary_entry','source_id','ci-batch-2','source_language','en')
 )) into v_count;
 if exists(select 1 from private.translation_jobs
  where source_id in ('ci-batch-1','ci-batch-2') and status<>'superseded') then
  raise exception 'Batch enqueue test fixtures must be withdrawn before worker-claim assertions';
 end if;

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
  '[{"id":"a","text":"Hello"},{"id":"b","text":"Goodbye"},{"id":"c","text":"Please"},{"id":"d","text":"Thanks"}]'::jsonb,
  'multiple_choice','beginner','ci-topic',null,'en'
 );
 insert into private.educationtile_question_bank(
  question_id,revision,status,review_status,prompt_learning,hint_learning,
  explanation_learning,options,question_type,difficulty,topic_id,learning_language_code
 ) values(
  'ci-educationtile-question',1,'approved','approved','Choose a greeting.','Think of a polite opening.',
  'A greeting starts a conversation.',
  '[{"id":"a","text":"Hello"},{"id":"b","text":"Goodbye"},{"id":"c","text":"Please"},{"id":"d","text":"Thanks"}]'::jsonb,
  'Q','beginner','ci-topic','en'
 );
 insert into private.quiz_question_bank(
  question_id,revision,status,prompt_learning,explanation_learning,options,
  question_type,difficulty,topic_id,source_lesson_id,learning_language_code
 ) values(
  'ci-quiz-withdrawn',1,'approved','Choose the correct word.','A simple explanation.',
  '[{"id":"a","text":"A"},{"id":"b","text":"B"},{"id":"c","text":"C"},{"id":"d","text":"D"}]'::jsonb,
  'multiple_choice','beginner','ci-topic',null,'en'
 );
 insert into private.educationtile_question_bank(
  question_id,revision,status,review_status,prompt_learning,hint_learning,
  explanation_learning,options,question_type,difficulty,topic_id,learning_language_code
 ) values(
  'ci-educationtile-withdrawn',1,'approved','approved','Choose an answer.','Read the prompt.',
  'A short explanation.',
  '[{"id":"a","text":"A"},{"id":"b","text":"B"},{"id":"c","text":"C"},{"id":"d","text":"D"}]'::jsonb,
  'Q','beginner','ci-topic','en'
 );
 update private.quiz_question_bank set status='retired' where question_id='ci-quiz-withdrawn';
 update private.educationtile_question_bank set status='retired',review_status='retired' where question_id='ci-educationtile-withdrawn';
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

 select count(*) into v_count from private.claim_translation_jobs('ci-worker',1,3);
 if v_count<>1 then raise exception 'Japanese Quiz translation job was not claimed'; end if;
 select id into v_job_id from private.translation_jobs where source_id='ci-quiz-question' and status='processing';
 if v_job_id is null then raise exception 'Expected Quiz translation job was not claimed'; end if;
 if not private.publish_translation_job(
  v_job_id,'ci-worker',
  '{"prompt":"「hello」の意味を選んでください。","explanation":"「hello」は挨拶として使われます。","question_type":"multiple_choice","difficulty":"beginner","topic_id":"ci-topic","source_lesson_id":null}'::jsonb,
  'ci-qa-1','ci-provider'
 ) then raise exception 'QA-passed Quiz translation did not publish'; end if;
 if not exists(select 1 from private.quiz_question_translation_overlays
  where question_id='ci-quiz-question' and question_revision=1 and target_language_code='ja'
   and status='approved' and automated_qa_status='passed'
   and prompt_text='「hello」の意味を選んでください。' and option_translations is null) then
  raise exception 'QA-passed Quiz translation was not mirrored without touching answer options';
 end if;

 select count(*) into v_count from private.claim_translation_jobs('ci-worker',1,3);
 if v_count<>1 then raise exception 'Japanese EducationTile translation job was not claimed'; end if;
 select id into v_job_id from private.translation_jobs where source_id='ci-educationtile-question' and status='processing';
 if v_job_id is null then raise exception 'Expected EducationTile translation job was not claimed'; end if;
 if not private.publish_translation_job(
  v_job_id,'ci-worker',
  '{"prompt":"挨拶を選んでください。","hint":"丁寧な会話の始まりを考えてください。","explanation":"挨拶は会話を始める表現です。","question_type":"Q","difficulty":"beginner","topic_id":"ci-topic"}'::jsonb,
  'ci-qa-1','ci-provider'
 ) then raise exception 'QA-passed EducationTile translation did not publish'; end if;
 if not exists(select 1 from private.educationtile_question_translation_overlays
  where question_id='ci-educationtile-question' and question_revision=1 and target_language_code='ja'
   and status='approved' and automated_qa_status='passed'
   and prompt_text='挨拶を選んでください。' and option_translations is null) then
  raise exception 'QA-passed EducationTile translation was not mirrored without touching answer options';
 end if;

 select value into v_published
 from public.u311_get_published_translations('dictionary_entry','en','ja',array['ci-dictionary-1']) as value;
 if v_published is null or v_published->>'automated_qa_status'<>'passed'
  or v_published#>>'{translated_payload,headword}'<>'こんにちは' then
  raise exception 'Public reader did not return the latest QA-passed translation';
 end if;
 select count(*) into v_count
 from public.u311_get_published_translations('dictionary_entry','en','ja',array_fill('ci-dictionary-1'::text,array[201]));
 if v_count<>0 then raise exception 'Public reader must reject more than 200 source IDs'; end if;

 select count(*) into v_count from private.claim_translation_jobs('ci-worker',1,3);
 if v_count<>0 then raise exception 'Daily budget must not be exceeded after three claims'; end if;

 -- A newly enqueued source hash must hide the previously published translation immediately.
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-stale-reader','1','en',
  '{"headword":"hello","definition":"A greeting."}'::jsonb,'dictionary-v1','ci-stale-test'
 ) into v_count;
 if v_count<>1 then raise exception 'Expected first stale-reader job'; end if;
 select count(*) into v_count from private.claim_translation_jobs('ci-stale-worker',1,20);
 if v_count<>1 then raise exception 'Expected stale-reader job claim'; end if;
 select id into v_job_id from private.translation_jobs where source_id='ci-stale-reader' and status='processing';
 if not private.publish_translation_job(v_job_id,'ci-stale-worker',
  '{"headword":"hello","definition":"Salam."}'::jsonb,'ci-stale-qa','ci-local-model') then
  raise exception 'Initial stale-reader translation did not publish';
 end if;
 select value into v_published from public.u311_get_published_translations(
  'dictionary_entry','en','ja',array['ci-stale-reader']) as value;
 if v_published is null then raise exception 'Current source translation should be visible'; end if;
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-stale-reader','1','en',
  '{"headword":"hello","definition":"A friendly greeting."}'::jsonb,'dictionary-v1','ci-stale-test'
 ) into v_count;
 if v_count<>1 then raise exception 'Updated source hash did not create a replacement job'; end if;
 select value into v_published from public.u311_get_published_translations(
  'dictionary_entry','en','ja',array['ci-stale-reader']) as value;
 if v_published is not null then raise exception 'Public reader exposed a translation for an obsolete source hash'; end if;
 select count(*) into v_count from private.claim_translation_jobs('ci-stale-worker',1,20);
 if v_count<>1 then raise exception 'Replacement source revision was not queued'; end if;
 select id into v_job_id from private.translation_jobs where source_id='ci-stale-reader' and status='processing';
 if not private.publish_translation_job(v_job_id,'ci-stale-worker',
  '{"headword":"hello","definition":"Salam mesra."}'::jsonb,'ci-stale-qa','ci-local-model') then
  raise exception 'Replacement source translation did not publish';
 end if;
 select value into v_published from public.u311_get_published_translations(
  'dictionary_entry','en','ja',array['ci-stale-reader']) as value;
 if v_published#>>'{translated_payload,definition}'<>'Salam mesra.' then
  raise exception 'Public reader did not return the translation for the latest source hash';
 end if;
 if not exists(select 1 from private.translation_jobs where content_type='quiz_question' and source_id='ci-quiz-withdrawn' and status='superseded') then
  raise exception 'Withdrawn Quiz source did not supersede its pending translation';
 end if;

 if not exists(select 1 from private.translation_jobs where content_type='educationtile_question' and source_id='ci-educationtile-withdrawn' and status='superseded') then
  raise exception 'Withdrawn EducationTile source did not supersede its pending translation';
 end if;

 -- Course-first onboarding: finish the English course before starting Chinese.
 update private.translation_language_config set enabled=false where language_code='ja';
 update private.translation_language_config set enabled=true where language_code='ko';
 if not public.u311_configure_translation_rollout('ko','course_first',array['en','zh','ms']) then
  raise exception 'Could not configure Korean course-first rollout';
 end if;
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-ko-en-course','1','en',
  '{"headword":"door","definition":"An entrance panel."}'::jsonb,'dictionary-v1','ci-course-test'
 ) into v_count;
 if v_count<>1 then raise exception 'Expected one Korean English-course job, got %',v_count; end if;
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-ko-zh-course','1','zh',
  '{"headword":"门","definition":"建筑物入口处可开关的部分。"}'::jsonb,'dictionary-v1','ci-course-test'
 ) into v_count;
 if v_count<>1 then raise exception 'Expected one Korean Chinese-course job, got %',v_count; end if;
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-ko-ms-course','1','ms',
  '{"headword":"pintu","definition":"Bahagian yang boleh dibuka dan ditutup untuk keluar masuk."}'::jsonb,'dictionary-v1','ci-course-test'
 ) into v_count;
 if v_count<>1 then raise exception 'Expected one Korean Malay-course job, got %',v_count; end if;

 -- Existing approved database-backed Quiz and EducationTile sources are part of the initial course inventory too.
 insert into private.quiz_question_bank(question_id,revision,status,prompt_learning,explanation_learning,options,question_type,difficulty,topic_id,source_lesson_id,learning_language_code)
 values
  ('ci-ko-en-quiz',1,'approved','Choose a greeting','A greeting is used when meeting someone.','[]'::jsonb,'multiple_choice','easy','greetings','lesson-en','en'),
  ('ci-ko-zh-quiz',1,'approved','选择问候语','问候语用于与人见面时。','[]'::jsonb,'multiple_choice','easy','greetings','lesson-zh','zh'),
  ('ci-ko-ms-quiz',1,'approved','Pilih ucapan salam','Ucapan salam digunakan ketika bertemu seseorang.','[]'::jsonb,'multiple_choice','easy','greetings','lesson-ms','ms');
 insert into private.educationtile_question_bank(question_id,revision,status,review_status,prompt_learning,hint_learning,explanation_learning,options,question_type,difficulty,topic_id,learning_language_code)
 values
  ('ci-ko-en-tile',1,'approved','approved','Find the greeting','A phrase used when meeting someone.','This is a greeting.','[]'::jsonb,'word','easy','greetings','en'),
  ('ci-ko-zh-tile',1,'approved','approved','找出问候语','与人见面时使用的短语。','这是问候语。','[]'::jsonb,'word','easy','greetings','zh'),
  ('ci-ko-ms-tile',1,'approved','approved','Cari ucapan salam','Frasa yang digunakan ketika bertemu seseorang.','Ini ialah ucapan salam.','[]'::jsonb,'word','easy','greetings','ms');

 -- Changing translatable fields without manually bumping revision must auto-increment it.
 update private.quiz_question_bank set prompt_learning='Choose the most appropriate greeting'
  where question_id='ci-ko-en-quiz';
 update private.educationtile_question_bank set hint_learning='A phrase commonly used when meeting someone.'
  where question_id='ci-ko-en-tile';
 if not exists(select 1 from private.quiz_question_bank where question_id='ci-ko-en-quiz' and revision=2)
  or not exists(select 1 from private.educationtile_question_bank where question_id='ci-ko-en-tile' and revision=2) then
  raise exception 'Database-backed source edits must automatically increment revisions';
 end if;
 select public.u311_enqueue_course_database_sources('ko','en') into v_count;
 if v_count<>4 then raise exception 'Expected four approved database-backed English course sources, got %',v_count; end if;
 select public.u311_enqueue_course_database_sources('ko','zh') into v_count;
 if v_count<>2 then raise exception 'Expected two database-backed Chinese course sources, got %',v_count; end if;
 select public.u311_enqueue_course_database_sources('ko','ms') into v_count;
 if v_count<>2 then raise exception 'Expected two database-backed Malay course sources, got %',v_count; end if;
 perform public.u311_complete_translation_course_scan('ko','en',5);
 perform public.u311_complete_translation_course_scan('ko','zh',3);
 perform public.u311_complete_translation_course_scan('ko','ms',3);
 select count(*) into v_count from private.claim_translation_jobs('ci-ko-worker',4,20);
 if v_count<>4 then raise exception 'Course-first scheduler must claim the first four English sources only'; end if;
 if exists(select 1 from private.translation_jobs where source_language in ('zh','ms') and target_language='ko' and status='processing') then
  raise exception 'A later course started before English course reached 100%%';
 end if;
 for v_job_id in select id from private.translation_jobs
  where source_language='en' and target_language='ko' and status='processing' order by id
 loop
  if not private.publish_translation_job(v_job_id,'ci-ko-worker',
   '{"translation":"passed"}'::jsonb,'ci-course-qa','ci-local-model') then
   raise exception 'English course source % did not publish',v_job_id;
  end if;
 end loop;
 select count(*) into v_count from private.claim_translation_jobs('ci-ko-worker',4,20);
 if v_count<>1 then raise exception 'English course final source was not claimed before advancing'; end if;
 for v_job_id in select id from private.translation_jobs
  where source_language='en' and target_language='ko' and status='processing' order by id
 loop
  if not private.publish_translation_job(v_job_id,'ci-ko-worker',
   '{"translation":"passed"}'::jsonb,'ci-course-qa','ci-local-model') then
   raise exception 'English course final source % did not publish',v_job_id;
  end if;
 end loop;
 select count(*) into v_count from private.claim_translation_jobs('ci-ko-worker',4,20);
 if v_count<>3 then raise exception 'Chinese course did not start after English course completion'; end if;
 if exists(select 1 from private.translation_jobs where source_language='ms' and target_language='ko' and status='processing') then
  raise exception 'Malay course started before Chinese course reached 100%%';
 end if;
 for v_job_id in select id from private.translation_jobs
  where source_language='zh' and target_language='ko' and status='processing' order by id
 loop
  if not private.publish_translation_job(v_job_id,'ci-ko-worker',
   '{"translation":"passed"}'::jsonb,'ci-course-qa','ci-local-model') then
   raise exception 'Chinese course source % did not publish',v_job_id;
  end if;
 end loop;
 select count(*) into v_count from private.claim_translation_jobs('ci-ko-worker',4,20);
 if v_count<>3 then raise exception 'Malay course did not start after Chinese course completion'; end if;
 for v_job_id in select id from private.translation_jobs
  where source_language='ms' and target_language='ko' and status='processing' order by id
 loop
  if not private.publish_translation_job(v_job_id,'ci-ko-worker',
   '{"translation":"lulus"}'::jsonb,'ci-course-qa','ci-local-model') then
   raise exception 'Malay course source % did not publish',v_job_id;
  end if;
 end loop;
 select count(*) into v_count from private.claim_translation_jobs('ci-ko-worker',4,20);
 if v_count<>0 then raise exception 'Completed three-course rollout should have no pending work'; end if;
 if not exists(select 1 from private.translation_language_rollouts
  where target_language='ko' and rollout_mode='incremental' and active_source_language is null) then
  raise exception 'Scheduler did not switch to incremental mode after all courses reached 100%%';
 end if;

 -- A pre-existing non-U3.11 game overlay must survive source withdrawal.
 insert into private.quiz_question_translation_overlays(
  question_id,question_revision,target_language_code,translation_revision,
  prompt_text,explanation_text,option_translations,status,automated_qa_status,
  translation_method,automated_qa_version
 ) values('ci-ko-en-quiz',2,'ja',1,'Legacy Japanese prompt','Legacy explanation',null,
  'approved','passed','ai_generated','legacy-ci');

 -- Withdrawing an approved database source removes it from the active source registry and public catalogue.
 update private.quiz_question_bank set status='retired' where question_id='ci-ko-en-quiz';
 if exists(select 1 from private.translation_course_sources
  where target_language='ko' and source_language='en' and content_type='quiz_question' and source_id='ci-ko-en-quiz') then
  raise exception 'Withdrawn Quiz source remained in the course registry';
 end if;
 select value into v_published from public.u311_get_published_translations(
  'quiz_question','en','ko',array['ci-ko-en-quiz']) as value;
 if v_published is not null then raise exception 'Public reader exposed a withdrawn Quiz translation'; end if;
 if not exists(select 1 from private.quiz_question_translation_overlays where question_id='ci-ko-en-quiz' and automated_qa_version='legacy-ci') then
  raise exception 'Withdrawal must preserve pre-existing non-U3.11 game overlays';
 end if;
 if pg_catalog.strpos(pg_catalog.pg_get_functiondef('private.quiz_session_payload(uuid,boolean)'::pg_catalog.regprocedure),'question_revision')=0 then
  raise exception 'Quiz session snapshots must expose the exact pinned source revision';
 end if;
 if pg_catalog.strpos(pg_catalog.pg_get_functiondef('private.apply_japanese_educationtile_translation(jsonb)'::pg_catalog.regprocedure),'question_revision')=0 then
  raise exception 'EducationTile session snapshots must expose the exact pinned source revision';
 end if;
end;
$test$;

-- Static-source deletion must remove its course registry, supersede pending work,
-- and prevent stale published catalogue records from surviving withdrawal.
do $withdrawal_test$
declare v_count integer; v_id bigint;
begin
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-static-removed','1','en',
  '{"headword":"obsolete","definition":"A source that was removed."}'::jsonb,
  'dictionary-v1','ci-withdrawal'
 ) into v_count;
 if v_count<>1 then raise exception 'Expected static withdrawal fixture job'; end if;
 if not exists(select 1 from private.translation_course_sources
  where target_language='ko' and source_language='en' and content_type='dictionary_entry' and source_id='ci-static-removed') then
  raise exception 'Static source fixture was not registered';
 end if;
 select public.u311_withdraw_translation_sources(
  '[{"content_type":"dictionary_entry","source_id":"ci-static-removed","source_language":"en"}]'::jsonb
 ) into v_count;
 if exists(select 1 from private.translation_course_sources where source_id='ci-static-removed') then
  raise exception 'Withdrawn static source remained in course registry';
 end if;
 if exists(select 1 from private.translation_jobs where source_id='ci-static-removed' and status<>'superseded') then
  raise exception 'Withdrawn static source retained an active job';
 end if;

 -- Hard deletion of approved database-backed sources invokes the same cleanup.
 insert into private.quiz_question_bank(
  question_id,revision,status,prompt_learning,explanation_learning,options,
  question_type,difficulty,topic_id,source_lesson_id,learning_language_code
 ) values('ci-quiz-hard-delete',1,'approved','Delete this question?','Deletion test.',
  '[]'::jsonb,'multiple_choice','easy','ci-topic',null,'en');
 insert into private.quiz_question_translation_overlays(
  question_id,question_revision,target_language_code,translation_revision,
  prompt_text,explanation_text,option_translations,status,automated_qa_status,
  translation_method,automated_qa_version
 ) values('ci-quiz-hard-delete',1,'ja',1,'Bus prompt','Bus explanation',null,
  'approved','passed','ai_generated','u3.11-local-test');
 delete from private.quiz_question_bank where question_id='ci-quiz-hard-delete';
 if exists(select 1 from private.translation_course_sources where source_id='ci-quiz-hard-delete')
  or exists(select 1 from private.translation_jobs where source_id='ci-quiz-hard-delete' and status<>'superseded')
  or exists(select 1 from private.translation_catalogue where source_id='ci-quiz-hard-delete')
  or exists(select 1 from private.quiz_question_translation_overlays where question_id='ci-quiz-hard-delete') then
  raise exception 'Hard-deleted Quiz source left translation records behind';
 end if;

 insert into private.educationtile_question_bank(
  question_id,revision,status,review_status,prompt_learning,hint_learning,
  explanation_learning,options,question_type,difficulty,topic_id,learning_language_code
 ) values('ci-tile-hard-delete',1,'approved','approved','Delete this tile?','Deletion test.',
  'A test.','[]'::jsonb,'word','easy','ci-topic','en');
 insert into private.educationtile_question_translation_overlays(
  question_id,question_revision,target_language_code,translation_revision,
  prompt_text,hint_text,explanation_text,option_translations,status,
  automated_qa_status,translation_method,automated_qa_version
 ) values('ci-tile-hard-delete',1,'ja',1,'Bus prompt','Bus hint','Bus explanation',null,
  'approved','passed','ai_generated','u3.11-local-test');
 delete from private.educationtile_question_bank where question_id='ci-tile-hard-delete';
 if exists(select 1 from private.translation_course_sources where source_id='ci-tile-hard-delete')
  or exists(select 1 from private.translation_jobs where source_id='ci-tile-hard-delete' and status<>'superseded')
  or exists(select 1 from private.translation_catalogue where source_id='ci-tile-hard-delete')
  or exists(select 1 from private.educationtile_question_translation_overlays where question_id='ci-tile-hard-delete') then
  raise exception 'Hard-deleted EducationTile source left translation records behind';
 end if;
end;
$withdrawal_test$;

rollback;
