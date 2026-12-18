-- U3.10 target-only Japanese language contract.
-- Disposable local Supabase test: emulate both Production and Staging status constraints,
-- then roll back all test-only DDL. No connected environment is modified.
BEGIN;

DO $drop_preview_constraints$
DECLARE v_constraint record;
BEGIN
  FOR v_constraint IN
    SELECT c.conname
    FROM pg_catalog.pg_constraint c
    WHERE c.conrelid='private.educationtile_question_bank'::regclass
      AND c.contype='c'
      AND pg_catalog.pg_get_constraintdef(c.oid) ILIKE '%status%'
      AND pg_catalog.pg_get_constraintdef(c.oid) ILIKE '%preview%'
  LOOP
    EXECUTE pg_catalog.format(
      'ALTER TABLE private.educationtile_question_bank DROP CONSTRAINT %I',
      v_constraint.conname
    );
  END LOOP;
END;
$drop_preview_constraints$;

DO $production_schema_contract$
BEGIN
  IF private.is_educationtile_source_eligible('preview','pending') THEN
    RAISE EXCEPTION 'Production-like schema must reject preview/pending EducationTile source rows';
  END IF;
END;
$production_schema_contract$;

ALTER TABLE private.educationtile_question_bank
  ADD CONSTRAINT u310_test_preview_status_check
  CHECK (status IN ('draft','preview','approved','retired')) NOT VALID;

DO $u310_contract$
DECLARE
  v_definition text;
  v_function_definitions text;
  v_item record;
BEGIN
  IF NOT private.is_educationtile_source_eligible('approved','approved') THEN
    RAISE EXCEPTION 'Approved EducationTile source rows must be eligible in every environment';
  END IF;
  IF NOT private.is_educationtile_source_eligible('preview','pending') THEN
    RAISE EXCEPTION 'Preview/pending EducationTile sources must be eligible in a preview-capable Staging schema';
  END IF;
  IF private.is_educationtile_source_eligible('retired','pending')
     OR private.is_educationtile_source_eligible('preview','approved') THEN
    RAISE EXCEPTION 'Only the exact Staging preview/pending pair may use the preview path';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.languages
    WHERE code='ja' AND is_active=false
  ) THEN
    RAISE EXCEPTION 'Japanese must exist as an inactive learning-course row';
  END IF;

  FOR v_item IN
    SELECT * FROM (VALUES
      ('public.user_preferences','user_preferences_learning_language_supported_check',false),
      ('public.user_preferences','user_preferences_translation_language_supported_check',true),
      ('private.flashcard_cards','flashcard_cards_language_code_check',false),
      ('private.flashcard_cards','flashcard_cards_translation_language_code_check',true),
      ('private.flashcard_sessions','flashcard_sessions_learning_language_code_check',false),
      ('private.flashcard_sessions','flashcard_sessions_translation_language_code_check',true),
      ('private.educationtile_sessions','educationtile_sessions_learning_language_code_check',false),
      ('private.educationtile_sessions','educationtile_sessions_translation_language_code_check',true),
      ('private.educationtile_question_bank','educationtile_question_bank_learning_language_code_check',false),
      ('private.educationtile_question_bank','educationtile_question_bank_translation_language_code_check',false),
      ('private.educationtile_question_bank','educationtile_question_bank_answer_language_code_check',false),
      ('private.quiz_question_bank','quiz_question_bank_answer_language_code_check',false)
    ) AS checks(table_name,constraint_name,allows_ja)
  LOOP
    SELECT pg_catalog.pg_get_constraintdef(c.oid)
      INTO v_definition
    FROM pg_catalog.pg_constraint c
    WHERE c.conrelid=pg_catalog.to_regclass(v_item.table_name)
      AND c.conname=v_item.constraint_name;

    IF v_definition IS NULL THEN
      RAISE EXCEPTION 'Required language constraint is missing: %.%',v_item.table_name,v_item.constraint_name;
    END IF;
    IF v_item.allows_ja AND pg_catalog.strpos(v_definition,'ja')=0 THEN
      RAISE EXCEPTION 'Translation-target constraint does not allow Japanese: %.%',v_item.table_name,v_item.constraint_name;
    END IF;
    IF NOT v_item.allows_ja AND pg_catalog.strpos(v_definition,'ja')>0 THEN
      RAISE EXCEPTION 'Learning/source/answer constraint must reject Japanese: %.%',v_item.table_name,v_item.constraint_name;
    END IF;
  END LOOP;

  SELECT pg_catalog.string_agg(pg_catalog.pg_get_functiondef(p.oid), E'\n')
    INTO v_function_definitions
  FROM pg_catalog.pg_proc p
  JOIN pg_catalog.pg_namespace n ON n.oid=p.pronamespace
  WHERE n.nspname='private'
    AND p.proname IN (
      'save_my_flashcard_card_impl',
      'start_my_flashcard_game_impl',
      'start_my_educationtile_game_impl',
      'get_my_games_overview_impl',
      'start_my_quiz_impl',
      'start_my_chinese_quiz_impl',
      'start_my_malay_quiz_impl',
      'get_my_quiz_availability_impl',
      'get_my_chinese_quiz_availability_impl',
      'get_my_malay_quiz_availability_impl'
    );

  IF v_function_definitions IS NULL
     OR pg_catalog.strpos(v_function_definitions,'l.code=''ja''')=0 THEN
    RAISE EXCEPTION 'Japanese translation-target eligibility is missing from the replacement RPCs';
  END IF;
  IF pg_catalog.strpos(v_function_definitions,'l.code=''ja'' and l.is_active')>0 THEN
    RAISE EXCEPTION 'A replacement RPC still incorrectly requires Japanese to be an active learning course';
  END IF;

  IF NOT (
    SELECT c.relrowsecurity
    FROM pg_catalog.pg_class c
    WHERE c.oid='private.quiz_question_translation_overlays'::regclass
  ) OR NOT (
    SELECT c.relrowsecurity
    FROM pg_catalog.pg_class c
    WHERE c.oid='private.educationtile_question_translation_overlays'::regclass
  ) THEN
    RAISE EXCEPTION 'Japanese overlay tables must keep row-level security enabled';
  END IF;

  IF pg_catalog.has_table_privilege('authenticated','private.quiz_question_translation_overlays','SELECT')
     OR pg_catalog.has_table_privilege('authenticated','private.educationtile_question_translation_overlays','SELECT')
     OR pg_catalog.has_table_privilege('anon','private.quiz_question_translation_overlays','SELECT')
     OR pg_catalog.has_table_privilege('anon','private.educationtile_question_translation_overlays','SELECT') THEN
    RAISE EXCEPTION 'Japanese overlay tables must not be directly readable by API roles';
  END IF;

  IF NOT pg_catalog.has_function_privilege('authenticated','private.apply_japanese_educationtile_translation(jsonb)','EXECUTE')
     OR pg_catalog.has_function_privilege('anon','private.apply_japanese_educationtile_translation(jsonb)','EXECUTE') THEN
    RAISE EXCEPTION 'EducationTile translation application helper has incorrect API-role grants';
  END IF;

  IF pg_catalog.has_function_privilege('authenticated','private.is_educationtile_source_eligible(text,text)','EXECUTE')
     OR pg_catalog.has_function_privilege('anon','private.is_educationtile_source_eligible(text,text)','EXECUTE') THEN
    RAISE EXCEPTION 'Internal EducationTile source-eligibility helper must not be exposed to API roles';
  END IF;
END;
$u310_contract$;

DO $u310_content_contract$
DECLARE
  v_quiz_count integer;
  v_educationtile_count integer;
BEGIN
  SELECT count(*) INTO v_quiz_count
  FROM private.quiz_question_translation_overlays
  WHERE target_language_code='ja';

  SELECT count(*) INTO v_educationtile_count
  FROM private.educationtile_question_translation_overlays
  WHERE target_language_code='ja';

  IF v_quiz_count <> 345 THEN
    RAISE EXCEPTION 'Expected 345 Japanese Quiz translation overlays after all content batches; found %',v_quiz_count;
  END IF;
  IF v_educationtile_count <> 360 THEN
    RAISE EXCEPTION 'Expected 360 Japanese EducationTile translation overlays after all content batches; found %',v_educationtile_count;
  END IF;

  IF EXISTS (
    SELECT 1 FROM private.quiz_question_translation_overlays
    WHERE target_language_code='ja'
      AND (status <> 'approved' OR automated_qa_status <> 'passed')
  ) THEN
    RAISE EXCEPTION 'Japanese Quiz overlays must all be approved and pass automated QA';
  END IF;
  IF EXISTS (
    SELECT 1 FROM private.educationtile_question_translation_overlays
    WHERE target_language_code='ja'
      AND (status <> 'approved' OR automated_qa_status <> 'passed')
  ) THEN
    RAISE EXCEPTION 'Japanese EducationTile overlays must all be approved and pass automated QA';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM private.quiz_question_translation_overlays o
    LEFT JOIN private.quiz_question_bank q
      ON q.question_id=o.question_id AND q.revision=o.question_revision
    WHERE o.target_language_code='ja'
      AND (q.question_id IS NULL OR q.status <> 'approved'
        OR q.answer_language_code NOT IN ('en','zh','ms'))
  ) THEN
    RAISE EXCEPTION 'Japanese Quiz overlays must retain an approved canonical source revision and original answer language';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM private.quiz_question_translation_overlays
    WHERE target_language_code='ja'
    GROUP BY question_id,question_revision,target_language_code,translation_revision
    HAVING count(*) <> 1
  ) OR EXISTS (
    SELECT 1
    FROM private.educationtile_question_translation_overlays
    WHERE target_language_code='ja'
    GROUP BY question_id,question_revision,target_language_code,translation_revision
    HAVING count(*) <> 1
  ) THEN
    RAISE EXCEPTION 'Japanese translation overlay revision keys must be unique';
  END IF;
END;
$u310_content_contract$;

ROLLBACK;
