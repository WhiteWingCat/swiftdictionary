-- Contract test for the U4.0 Dictionary-only Translation Bus claim path.
DO $$
DECLARE
  v_definition text;
BEGIN
  IF to_regprocedure('private.claim_dictionary_translation_jobs(text,integer,integer)') IS NULL THEN
    RAISE EXCEPTION 'Dictionary-only private claim function is missing';
  END IF;

  IF to_regprocedure('public.u311_claim_dictionary_translation_jobs(text,integer,integer)') IS NULL THEN
    RAISE EXCEPTION 'Dictionary-only public bridge RPC is missing';
  END IF;

  SELECT pg_get_functiondef(
    'private.claim_dictionary_translation_jobs(text,integer,integer)'::regprocedure
  ) INTO v_definition;

  IF position('j.content_type = ''dictionary_entry''' IN v_definition) = 0 THEN
    RAISE EXCEPTION 'Dictionary-only claim function does not restrict content_type';
  END IF;

  IF position('j.source_language = ''ja''' IN v_definition) = 0 THEN
    RAISE EXCEPTION 'Dictionary recovery claim function is not restricted to Japanese sources';
  END IF;

  IF NOT has_function_privilege(
    'service_role',
    'public.u311_claim_dictionary_translation_jobs(text,integer,integer)',
    'EXECUTE'
  ) THEN
    RAISE EXCEPTION 'service_role cannot execute the Dictionary-only bridge RPC';
  END IF;

  IF has_function_privilege(
    'anon',
    'public.u311_claim_dictionary_translation_jobs(text,integer,integer)',
    'EXECUTE'
  ) OR has_function_privilege(
    'authenticated',
    'public.u311_claim_dictionary_translation_jobs(text,integer,integer)',
    'EXECUTE'
  ) THEN
    RAISE EXCEPTION 'Dictionary-only bridge RPC is exposed to client roles';
  END IF;

  SELECT pg_get_functiondef(
    'private.claim_translation_jobs(text,integer,integer)'::regprocedure
  ) INTO v_definition;

  IF position('j.content_type = ''dictionary_entry''' IN v_definition) > 0 THEN
    RAISE EXCEPTION 'Generic Translation Bus claim RPC was unexpectedly restricted';
  END IF;
END;
$$;
