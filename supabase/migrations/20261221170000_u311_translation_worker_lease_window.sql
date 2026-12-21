-- Long CPU-only translation and semantic-review batches can exceed ten minutes.
-- Keep active jobs leased for one hour so another worker cannot duplicate the
-- same expensive inference while the original worker is still processing it.
create or replace function private.claim_translation_jobs(
  p_worker_id text,
  p_batch_size integer default 2,
  p_daily_budget integer default 0
)
returns setof private.translation_jobs
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_used integer;
  v_limit integer;
  v_rollout record;
  v_course text;
  v_scan boolean;
begin
  if nullif(btrim(p_worker_id),'') is null
    or p_batch_size not between 1 and 10
    or p_daily_budget < 0
    or p_daily_budget > 10000
  then
    raise exception 'Invalid worker claim parameters' using errcode='22023';
  end if;
  if p_daily_budget = 0 then
    return;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(31120261218);
  select count(*)::integer
    into v_used
    from private.translation_attempts
   where attempted_at >= pg_catalog.date_trunc('day',pg_catalog.now());
  v_limit := least(p_batch_size,greatest(0,p_daily_budget-v_used));
  if v_limit = 0 then
    return;
  end if;

  for v_rollout in
    select *
      from private.translation_language_rollouts
     where rollout_mode = 'course_first'
     for update
  loop
    v_course := null;
    foreach v_course in array v_rollout.source_language_order loop
      select scan_complete
        into v_scan
        from private.translation_course_scans
       where target_language = v_rollout.target_language
         and source_language = v_course;
      if not found or not coalesce(v_scan,false) then
        exit;
      end if;
      if exists (
        select 1
          from private.translation_course_sources s
         where s.target_language = v_rollout.target_language
           and s.source_language = v_course
           and not exists (
             select 1
               from private.translation_catalogue c
              where c.content_type = s.content_type
                and c.source_id = s.source_id
                and c.source_revision = s.source_revision
                and c.source_hash = s.source_hash
                and c.source_language = s.source_language
                and c.target_language = s.target_language
                and c.automated_qa_status = 'passed'
           )
      ) then
        exit;
      end if;
      v_course := null;
    end loop;
    if v_course is null then
      update private.translation_language_rollouts
         set rollout_mode = 'incremental',
             active_source_language = null,
             updated_at = now()
       where target_language = v_rollout.target_language;
    else
      update private.translation_language_rollouts
         set active_source_language = v_course,
             updated_at = now()
       where target_language = v_rollout.target_language;
    end if;
  end loop;

  return query
  with picked as (
    select j.id
      from private.translation_jobs j
      join private.translation_language_config c
        on c.language_code = j.target_language
       and c.enabled
      left join private.translation_language_rollouts r
        on r.target_language = j.target_language
     where (
       (j.status in ('queued','failed') and j.available_at <= now())
       or (j.status = 'processing' and j.locked_at < now() - interval '60 minutes')
     )
       and (
         r.target_language is null
         or r.rollout_mode <> 'course_first'
         or (
           r.active_source_language = j.source_language
           and exists (
             select 1
               from private.translation_course_scans s
              where s.target_language = j.target_language
                and s.source_language = j.source_language
                and s.scan_complete
           )
         )
       )
     order by j.available_at,j.created_at,j.id
     for update of j skip locked
     limit v_limit
  ),
  claimed as (
    update private.translation_jobs j
       set status = 'processing',
           attempts = j.attempts + 1,
           locked_at = now(),
           locked_by = p_worker_id,
           updated_at = now(),
           last_error = null
      from picked
     where j.id = picked.id
    returning j.*
  ),
  logged as (
    insert into private.translation_attempts(job_id,target_language)
    select id,target_language from claimed
    returning job_id
  )
  select claimed.*
    from claimed
    join logged on logged.job_id = claimed.id;
end;
$function$;

comment on function private.claim_translation_jobs(text,integer,integer)
is 'Claims bounded translation jobs; active CPU-only inference leases expire after 60 minutes to avoid duplicate reviewer work.';
