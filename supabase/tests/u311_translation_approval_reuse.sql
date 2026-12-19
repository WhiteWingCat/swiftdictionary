begin;

insert into private.translation_language_config(language_code,enabled)
values('ja',true)
on conflict(language_code) do update set enabled=true;

do $approval_reuse_test$
declare
 v_count integer;
 v_first_job bigint;
 v_second_job bigint;
 v_tampered_job bigint;
 v_qa_mismatch_job bigint;
 v_quiz_job1 bigint;
 v_quiz_job2 bigint;
 v_payload jsonb := '{"headword":"door","definition":"A movable entrance panel."}'::jsonb;
 v_translation jsonb := '{"headword":"ドア","definition":"出入りするために開閉する部分。"}'::jsonb;
begin
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-approval-reuse-door','1','en',v_payload,'dict-v1','ci-reuse-prompt'
 ) into v_count;
 if v_count<>1 then raise exception 'Expected first approval-reuse job'; end if;
 select id into v_first_job from private.claim_translation_jobs('ci-reuse-worker',1,20);
 if v_first_job is null then raise exception 'First approval-reuse job was not claimable'; end if;
 if not private.publish_translation_job(v_first_job,'ci-reuse-worker',v_translation,'ci-reuse-qa','ci-local-model') then
  raise exception 'First translation did not publish';
 end if;

 -- Same exact source payload under a new source revision should reuse the approved translation.
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-approval-reuse-door','2','en',v_payload,'dict-v1','ci-reuse-prompt'
 ) into v_count;
 if v_count<>1 then raise exception 'Expected revised approval-reuse job'; end if;
 select id into v_second_job from private.claim_translation_jobs('ci-reuse-worker',1,20);
 if v_second_job is null then raise exception 'Revised approval-reuse job was not claimable'; end if;
 if not private.reuse_translation_job(v_second_job,'ci-reuse-worker','ci-reuse-qa','ci-local-model') then
  raise exception 'Exact source hash and QA profile should reuse the prior approval';
 end if;
 if not exists(select 1 from private.translation_catalogue
  where content_type='dictionary_entry' and source_id='ci-approval-reuse-door'
   and source_revision='2' and translated_payload=v_translation
   and automated_qa_version='ci-reuse-qa' and provider_profile='ci-local-model') then
  raise exception 'Reuse did not materialize the approved translation for the new source revision';
 end if;

 -- Reuse must also preserve the existing Japanese Quiz overlay publication path.
 insert into private.quiz_question_bank(
  question_id,revision,status,prompt_learning,explanation_learning,options,
  question_type,difficulty,topic_id,source_lesson_id,learning_language_code
 ) values('ci-approval-reuse-quiz',1,'approved','Choose the greeting','A greeting is used when meeting someone.',
  '[]'::jsonb,'multiple_choice','easy','greetings','lesson-en','en');
 select id into v_quiz_job1 from private.translation_jobs
 where content_type='quiz_question' and source_id='ci-approval-reuse-quiz' and source_revision='1' and status='queued';
 if v_quiz_job1 is null then raise exception 'Quiz source trigger did not enqueue revision one'; end if;
 select id into v_quiz_job1 from private.claim_translation_jobs('ci-reuse-worker',1,20);
 if v_quiz_job1 is null then raise exception 'Quiz revision one was not claimable'; end if;
 if not private.publish_translation_job(v_quiz_job1,'ci-reuse-worker',
  '{"prompt":"问候时应选择哪一句？","explanation":"问候语用于与人见面时。"}'::jsonb,
  'ci-reuse-qa','ci-local-model') then raise exception 'Quiz revision one did not publish'; end if;
 if not exists(select 1 from private.quiz_question_translation_overlays
  where question_id='ci-approval-reuse-quiz' and question_revision=1 and target_language_code='ja') then
  raise exception 'Fresh Quiz publication did not mirror its Japanese overlay';
 end if;
 insert into private.quiz_question_bank(
  question_id,revision,status,prompt_learning,explanation_learning,options,
  question_type,difficulty,topic_id,source_lesson_id,learning_language_code
 ) values('ci-approval-reuse-quiz',2,'approved','Choose the greeting','A greeting is used when meeting someone.',
  '[]'::jsonb,'multiple_choice','easy','greetings','lesson-en','en');
 if not exists(select 1 from private.quiz_question_bank where question_id='ci-approval-reuse-quiz' and revision=2) then
  raise exception 'Quiz unchanged-content revision two was not inserted';
 end if;
 select id into v_quiz_job2 from private.translation_jobs
 where content_type='quiz_question' and source_id='ci-approval-reuse-quiz' and source_revision='2' and status='queued';
 if v_quiz_job2 is null then raise exception 'Quiz unchanged-content revision two was not enqueued'; end if;
 select id into v_quiz_job2 from private.claim_translation_jobs('ci-reuse-worker',1,20);
 if v_quiz_job2 is null then raise exception 'Quiz revision two was not claimable'; end if;
 if not private.reuse_translation_job(v_quiz_job2,'ci-reuse-worker','ci-reuse-qa','ci-local-model') then
  raise exception 'Unchanged Quiz payload under a new source revision should reuse its approved translation';
 end if;
 if not exists(select 1 from private.quiz_question_translation_overlays
  where question_id='ci-approval-reuse-quiz' and question_revision=2 and target_language_code='ja') then
  raise exception 'Reused Quiz translation did not mirror the Japanese overlay for revision two';
 end if;

 -- A tampered catalogue payload must fail its stored digest check.
 update private.translation_catalogue
 set translated_payload='{"headword":"窓","definition":"改変された内容。"}'::jsonb
 where content_type='dictionary_entry' and source_id='ci-approval-reuse-door';
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-approval-reuse-door','3','en',v_payload,'dict-v1','ci-reuse-prompt'
 ) into v_count;
 select id into v_tampered_job from private.claim_translation_jobs('ci-reuse-worker',1,20);
 if v_tampered_job is null then raise exception 'Tampered-catalogue job was not claimable'; end if;
 if private.reuse_translation_job(v_tampered_job,'ci-reuse-worker','ci-reuse-qa','ci-local-model') then
  raise exception 'Tampered translation must not be reused';
 end if;

 -- A changed QA profile must invalidate an otherwise intact approval.
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-approval-reuse-qa','1','en',v_payload,'dict-v1','ci-reuse-prompt'
 ) into v_count;
 select id into v_qa_mismatch_job from private.claim_translation_jobs('ci-reuse-worker',1,20);
 if v_qa_mismatch_job is null then raise exception 'QA-profile fixture was not claimable'; end if;
 if not private.publish_translation_job(v_qa_mismatch_job,'ci-reuse-worker',v_translation,'ci-reuse-qa','ci-local-model') then
  raise exception 'QA-profile fixture did not publish';
 end if;
 select public.u311_enqueue_translation_jobs(
  'dictionary_entry','ci-approval-reuse-qa','2','en',v_payload,'dict-v1','ci-reuse-prompt'
 ) into v_count;
 select id into v_qa_mismatch_job from private.claim_translation_jobs('ci-reuse-worker',1,20);
 if v_qa_mismatch_job is null then raise exception 'QA-mismatch job was not claimable'; end if;
 if private.reuse_translation_job(v_qa_mismatch_job,'ci-reuse-worker','different-qa-profile','ci-local-model') then
  raise exception 'Changed QA profile must invalidate the old approval';
 end if;
end;
$approval_reuse_test$;

rollback;
