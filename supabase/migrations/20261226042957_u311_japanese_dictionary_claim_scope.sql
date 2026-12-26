-- U4.0 Japanese Dictionary-only queue claim.
-- Keep the shared Translation Bus RPC intact; this dedicated claim path guarantees
-- the Japanese Dictionary recovery run cannot consume queued Lessons jobs.

CREATE OR REPLACE FUNCTION private.claim_dictionary_translation_jobs(
  p_worker_id text,
  p_batch_size integer DEFAULT 2,
  p_daily_budget integer DEFAULT 0
)
RETURNS SETOF private.translation_jobs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_used integer;
  v_limit integer;
  v_rollout record;
  v_course text;
  v_scan boolean;
BEGIN
  IF nullif(btrim(p_worker_id), '') IS NULL
    OR p_batch_size NOT BETWEEN 1 AND 10
    OR p_daily_budget < 0
    OR p_daily_budget > 10000
  THEN
    RAISE EXCEPTION 'Invalid Dictionary worker claim parameters' USING errcode = '22023';
  END IF;

  IF p_daily_budget = 0 THEN
    RETURN;
  END IF;

  -- Share the global attempt lock and daily budget with all Translation Bus workers.
  PERFORM pg_catalog.pg_advisory_xact_lock(31120261218);
  SELECT count(*)::integer INTO v_used
  FROM private.translation_attempts
  WHERE attempted_at >= pg_catalog.date_trunc('day', pg_catalog.now());

  v_limit := least(p_batch_size, greatest(0, p_daily_budget - v_used));
  IF v_limit = 0 THEN
    RETURN;
  END IF;

  -- Preserve the existing course-first rollout scheduler semantics.
  FOR v_rollout IN
    SELECT * FROM private.translation_language_rollouts
    WHERE rollout_mode = 'course_first'
    FOR UPDATE
  LOOP
    v_course := null;
    FOREACH v_course IN ARRAY v_rollout.source_language_order
    LOOP
      SELECT scan_complete INTO v_scan
      FROM private.translation_course_scans
      WHERE target_language = v_rollout.target_language
        AND source_language = v_course;

      IF NOT FOUND OR NOT coalesce(v_scan, false) THEN
        EXIT;
      END IF;

      IF EXISTS (
        SELECT 1
        FROM private.translation_course_sources s
        WHERE s.target_language = v_rollout.target_language
          AND s.source_language = v_course
          AND NOT EXISTS (
            SELECT 1
            FROM private.translation_catalogue c
            WHERE c.content_type = s.content_type
              AND c.source_id = s.source_id
              AND c.source_revision = s.source_revision
              AND c.source_hash = s.source_hash
              AND c.source_language = s.source_language
              AND c.target_language = s.target_language
              AND c.automated_qa_status = 'passed'
          )
      ) THEN
        EXIT;
      END IF;

      v_course := null;
    END LOOP;

    IF v_course IS NULL THEN
      UPDATE private.translation_language_rollouts
      SET rollout_mode = 'incremental',
          active_source_language = null,
          updated_at = now()
      WHERE target_language = v_rollout.target_language;
    ELSE
      UPDATE private.translation_language_rollouts
      SET active_source_language = v_course,
          updated_at = now()
      WHERE target_language = v_rollout.target_language;
    END IF;
  END LOOP;

  RETURN QUERY
  WITH picked AS (
    SELECT j.id
    FROM private.translation_jobs j
    JOIN private.translation_language_config c
      ON c.language_code = j.target_language
     AND c.enabled
    JOIN private.translation_course_sources current_source
      ON current_source.target_language = j.target_language
     AND current_source.source_language = j.source_language
     AND current_source.content_type = j.content_type
     AND current_source.source_id = j.source_id
     AND current_source.source_revision = j.source_revision
     AND current_source.source_hash = j.source_hash
    LEFT JOIN private.translation_language_rollouts r
      ON r.target_language = j.target_language
    WHERE j.content_type = 'dictionary_entry'
      AND j.source_language = 'ja'
      AND (
        (j.status IN ('queued', 'failed') AND j.available_at <= now())
        OR (j.status = 'processing' AND j.locked_at < now() - interval '60 minutes')
      )
      AND (
        r.target_language IS NULL
        OR r.rollout_mode <> 'course_first'
        OR (
          r.active_source_language = j.source_language
          AND EXISTS (
            SELECT 1
            FROM private.translation_course_scans s
            WHERE s.target_language = j.target_language
              AND s.source_language = j.source_language
              AND s.scan_complete
          )
        )
      )
    ORDER BY j.available_at, j.created_at, j.id
    FOR UPDATE OF j SKIP LOCKED
    LIMIT v_limit
  ),
  claimed AS (
    UPDATE private.translation_jobs j
    SET status = 'processing',
        attempts = j.attempts + 1,
        locked_at = now(),
        locked_by = p_worker_id,
        updated_at = now(),
        last_error = null
    FROM picked
    WHERE j.id = picked.id
    RETURNING j.*
  ),
  logged AS (
    INSERT INTO private.translation_attempts(job_id, target_language)
    SELECT id, target_language FROM claimed
    RETURNING job_id
  )
  SELECT claimed.*
  FROM claimed
  JOIN logged ON logged.job_id = claimed.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.u311_claim_dictionary_translation_jobs(
  p_worker_id text,
  p_batch_size integer DEFAULT 2,
  p_daily_budget integer DEFAULT 0
)
RETURNS SETOF jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT pg_catalog.to_jsonb(j)
  FROM private.claim_dictionary_translation_jobs(
    p_worker_id,
    p_batch_size,
    p_daily_budget
  ) AS j;
$function$;

REVOKE ALL ON FUNCTION public.u311_claim_dictionary_translation_jobs(text, integer, integer)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.u311_claim_dictionary_translation_jobs(text, integer, integer)
  TO service_role;
