-- U3.10 target-only Japanese language contract.
-- This test is read-only: it validates the disposable local schema after the
-- U3.10 structural migrations have been applied.
DO $$
DECLARE
  v_definition text;
  v_function_definitions text;
  v_item record;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.languages
    WHERE code='ja' AND is_active=false
  ) THEN
    RAISE EXCEPTION 'Japanese must exist as an inactive learning-course row';
  END IF;

  FOR v_item IN
    SELECT * FROM (VALUES
      ('public.user_preferences','user_preferences_learning_course_supported_check',false),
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
    IF v_item.allows_ja AND pg_catalog.position('ja' in v_definition)=0 THEN
      RAISE EXCEPTION 'Translation-target constraint does not allow Japanese: %.%',v_item.table_name,v_item.constraint_name;
    END IF;
    IF NOT v_item.allows_ja AND pg_catalog.position('ja' in v_definition)>0 THEN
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
     OR pg_catalog.position('l.code=''ja''' in v_function_definitions)=0 THEN
    RAISE EXCEPTION 'Japanese translation-target eligibility is missing from the replacement RPCs';
  END IF;
  IF pg_catalog.position('l.code=''ja'' and l.is_active' in v_function_definitions)>0 THEN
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
END;
$$;
