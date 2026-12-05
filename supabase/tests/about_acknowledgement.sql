-- U3.3.2 account-scoped About acknowledgement migration contract.
DO $$
DECLARE
  constraint_definition text;
  rls_enabled boolean;
  policy_count integer;
BEGIN
  SELECT pg_get_constraintdef(c.oid)
    INTO constraint_definition
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
   WHERE n.nspname = 'public'
     AND t.relname = 'learning_page_introduction_preferences'
     AND c.conname = 'learning_page_introduction_preferences_page_key_check';

  IF constraint_definition IS NULL OR position('about:' IN constraint_definition) = 0 THEN
    RAISE EXCEPTION 'About acknowledgement key is not permitted by the page_key constraint';
  END IF;

  IF NOT ('about:2026-12-05' ~ '^about:[0-9]{4}-[0-9]{2}-[0-9]{2}$') THEN
    RAISE EXCEPTION 'About acknowledgement key format is invalid';
  END IF;

  IF NOT ('release:3.3.2' ~ '^release:[0-9]+[.][0-9]+[.][0-9]+$') THEN
    RAISE EXCEPTION 'Release preference key format is invalid';
  END IF;

  SELECT relrowsecurity
    INTO rls_enabled
    FROM pg_class
   WHERE oid = 'public.learning_page_introduction_preferences'::regclass;

  IF NOT COALESCE(rls_enabled, false) THEN
    RAISE EXCEPTION 'Account-scoped learning preferences must retain row-level security';
  END IF;

  SELECT count(*)
    INTO policy_count
    FROM pg_policies
   WHERE schemaname = 'public'
     AND tablename = 'learning_page_introduction_preferences'
     AND policyname IN (
       'Users can read their own learning page introduction preferences',
       'Users can create their own learning page introduction preferences',
       'Users can update their own learning page introduction preferences',
       'Users can delete their own learning page introduction preferences'
     );

  IF policy_count <> 4 THEN
    RAISE EXCEPTION 'Expected all four existing account-scoped learning preference policies, found %', policy_count;
  END IF;
END
$$;
