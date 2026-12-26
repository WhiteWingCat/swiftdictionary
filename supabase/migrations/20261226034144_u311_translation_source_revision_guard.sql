-- Keep Translation Bus jobs pinned to the exact registered source revision and payload hash.
-- Stale jobs are superseded; published catalogue history is retained.

CREATE OR REPLACE FUNCTION private.enqueue_translation_jobs(p_content_type text, p_source_id text, p_source_revision text, p_source_language text, p_source_payload jsonb, p_schema_version text DEFAULT '1'::text, p_prompt_version text DEFAULT 'u3.11-1'::text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_hash text; v_count integer:=0; v_inserted integer; v_target text;
begin
 if p_content_type !~ '^[a-z][a-z0-9_]{1,63}$'
  or nullif(btrim(p_source_id),'') is null or nullif(btrim(p_source_revision),'') is null
  or p_source_payload is null or jsonb_typeof(p_source_payload) not in ('object','array')
  or octet_length(p_source_payload::text)>64000
  or not exists(select 1 from public.languages where code=p_source_language)
 then raise exception 'Invalid translation source envelope' using errcode='22023'; end if;

 -- Serialize source refreshes against worker claims.
 perform pg_catalog.pg_advisory_xact_lock(31120261218);
 v_hash:=encode(extensions.digest(convert_to(p_source_payload::text,'UTF8'),'sha256'),'hex');
 for v_target in
  select c.language_code from private.translation_language_config c
   where c.enabled and c.language_code<>p_source_language order by c.language_code
 loop
  insert into private.translation_course_sources(
   target_language,source_language,content_type,source_id,source_revision,source_hash
  ) values(v_target,p_source_language,p_content_type,p_source_id,p_source_revision,v_hash)
  on conflict(target_language,source_language,content_type,source_id)
  do update set source_revision=excluded.source_revision,source_hash=excluded.source_hash,updated_at=now();

  update private.translation_jobs j
     set status='superseded',locked_at=null,locked_by=null,
         completed_at=coalesce(j.completed_at,now()),
         last_error='Superseded: source revision or source hash changed.',updated_at=now()
   where j.target_language=v_target and j.source_language=p_source_language
     and j.content_type=p_content_type and j.source_id=p_source_id
     and j.status in ('queued','failed','processing')
     and (j.source_revision<>p_source_revision or j.source_hash<>v_hash);

  insert into private.translation_jobs(
   content_type,source_id,source_revision,source_language,target_language,
   source_payload,source_hash,schema_version,prompt_version
  ) values(p_content_type,p_source_id,p_source_revision,p_source_language,v_target,
   p_source_payload,v_hash,p_schema_version,p_prompt_version)
  on conflict do nothing;
  get diagnostics v_inserted=row_count;
  v_count:=v_count+v_inserted;
 end loop;
 return v_count;
end;
$function$;


CREATE OR REPLACE FUNCTION private.claim_translation_jobs(p_worker_id text, p_batch_size integer DEFAULT 2, p_daily_budget integer DEFAULT 0)
 RETURNS SETOF private.translation_jobs
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_used integer; v_limit integer; v_rollout record; v_course text; v_scan boolean;
begin
 if nullif(btrim(p_worker_id),'') is null or p_batch_size not between 1 and 10
  or p_daily_budget<0 or p_daily_budget>10000
 then raise exception 'Invalid worker claim parameters' using errcode='22023'; end if;
 if p_daily_budget=0 then return; end if;

 perform pg_catalog.pg_advisory_xact_lock(31120261218);
 select count(*)::integer into v_used from private.translation_attempts
  where attempted_at>=pg_catalog.date_trunc('day',pg_catalog.now());
 v_limit:=least(p_batch_size,greatest(0,p_daily_budget-v_used));
 if v_limit=0 then return; end if;

 for v_rollout in select * from private.translation_language_rollouts
  where rollout_mode='course_first' for update
 loop
  v_course:=null;
  foreach v_course in array v_rollout.source_language_order loop
   select scan_complete into v_scan from private.translation_course_scans
    where target_language=v_rollout.target_language and source_language=v_course;
   if not found or not coalesce(v_scan,false) then exit; end if;
   if exists(
    select 1 from private.translation_course_sources s
     where s.target_language=v_rollout.target_language and s.source_language=v_course
       and not exists(
        select 1 from private.translation_catalogue c
         where c.content_type=s.content_type and c.source_id=s.source_id
           and c.source_revision=s.source_revision and c.source_hash=s.source_hash
           and c.source_language=s.source_language and c.target_language=s.target_language
           and c.automated_qa_status='passed'
       )
   ) then exit; end if;
   v_course:=null;
  end loop;
  if v_course is null then
   update private.translation_language_rollouts
    set rollout_mode='incremental',active_source_language=null,updated_at=now()
    where target_language=v_rollout.target_language;
  else
   update private.translation_language_rollouts
    set active_source_language=v_course,updated_at=now()
    where target_language=v_rollout.target_language;
  end if;
 end loop;

 return query
 with picked as (
  select j.id from private.translation_jobs j
   join private.translation_language_config c on c.language_code=j.target_language and c.enabled
   join private.translation_course_sources current_source
    on current_source.target_language=j.target_language
   and current_source.source_language=j.source_language
   and current_source.content_type=j.content_type
   and current_source.source_id=j.source_id
   and current_source.source_revision=j.source_revision
   and current_source.source_hash=j.source_hash
   left join private.translation_language_rollouts r on r.target_language=j.target_language
  where ((j.status in ('queued','failed') and j.available_at<=now())
      or (j.status='processing' and j.locked_at<now()-interval '60 minutes'))
    and (r.target_language is null or r.rollout_mode<>'course_first'
      or (r.active_source_language=j.source_language and exists(
       select 1 from private.translation_course_scans s
        where s.target_language=j.target_language and s.source_language=j.source_language and s.scan_complete
      )))
  order by j.available_at,j.created_at,j.id
  for update of j skip locked limit v_limit
 ),
 claimed as (
  update private.translation_jobs j set status='processing',attempts=j.attempts+1,
   locked_at=now(),locked_by=p_worker_id,updated_at=now(),last_error=null
   from picked where j.id=picked.id returning j.*
 ),
 logged as (
  insert into private.translation_attempts(job_id,target_language)
   select id,target_language from claimed returning job_id
 )
 select claimed.* from claimed join logged on logged.job_id=claimed.id;
end;
$function$;


CREATE OR REPLACE FUNCTION private.publish_translation_job(p_job_id bigint, p_worker_id text, p_translated_payload jsonb, p_qa_version text, p_provider_profile text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v private.translation_jobs%rowtype; n integer; v_translation_hash text;
begin
 select * into v from private.translation_jobs
  where id=p_job_id and status='processing' and locked_by=p_worker_id for update;
 if not found then return false; end if;

 if not exists(select 1 from private.translation_course_sources s
  where s.target_language=v.target_language and s.source_language=v.source_language
   and s.content_type=v.content_type and s.source_id=v.source_id
   and s.source_revision=v.source_revision and s.source_hash=v.source_hash) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,
   completed_at=coalesce(completed_at,now()),
   last_error='Superseded: source registry no longer matches this job.',updated_at=now()
   where id=v.id;
  return false;
 end if;

 if p_translated_payload is null or jsonb_typeof(p_translated_payload) not in ('object','array')
  or nullif(btrim(p_qa_version),'') is null or nullif(btrim(p_provider_profile),'') is null
 then raise exception 'Invalid publication envelope' using errcode='22023'; end if;

 if exists(select 1 from private.translation_jobs newer
  where newer.content_type=v.content_type and newer.source_id=v.source_id
   and newer.target_language=v.target_language and newer.id>v.id) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,
   completed_at=coalesce(completed_at,now()),updated_at=now() where id=v.id;
  return false;
 end if;

 v_translation_hash:=encode(extensions.digest(convert_to(p_translated_payload::text,'UTF8'),'sha256'),'hex');
 select coalesce(max(translation_revision),0)+1 into n from private.translation_catalogue
  where content_type=v.content_type and source_id=v.source_id
   and source_revision=v.source_revision and target_language=v.target_language;
 insert into private.translation_catalogue(
  content_type,source_id,source_revision,source_hash,source_language,target_language,
  translation_revision,translated_payload,automated_qa_status,automated_qa_version,
  provider_profile,prompt_version,published_at,translation_hash,schema_version
 ) values(v.content_type,v.source_id,v.source_revision,v.source_hash,v.source_language,v.target_language,
  n,p_translated_payload,'passed',p_qa_version,p_provider_profile,v.prompt_version,now(),
  v_translation_hash,v.schema_version);
 perform private.mirror_translation_to_game_overlay(
  v.content_type,v.source_id,v.source_revision,v.target_language,p_translated_payload,p_qa_version);
 update private.translation_jobs set status='published',
  validation_result=jsonb_build_object('passed',true,'qa_version',p_qa_version,'translation_hash',v_translation_hash),
  locked_at=null,locked_by=null,completed_at=now(),updated_at=now() where id=v.id;
 return true;
end;
$function$;


CREATE OR REPLACE FUNCTION private.reuse_translation_job(p_job_id bigint, p_worker_id text, p_qa_version text, p_provider_profile text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v private.translation_jobs%rowtype; v_catalogue private.translation_catalogue%rowtype; n integer;
begin
 select * into v from private.translation_jobs
  where id=p_job_id and status='processing' and locked_by=p_worker_id for update;
 if not found then return false; end if;

 if not exists(select 1 from private.translation_course_sources s
  where s.target_language=v.target_language and s.source_language=v.source_language
   and s.content_type=v.content_type and s.source_id=v.source_id
   and s.source_revision=v.source_revision and s.source_hash=v.source_hash) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,
   completed_at=coalesce(completed_at,now()),
   last_error='Superseded: source registry no longer matches this job.',updated_at=now()
   where id=v.id;
  return false;
 end if;

 select * into v_catalogue from private.translation_catalogue c
  where c.content_type=v.content_type and c.source_id=v.source_id and c.source_hash=v.source_hash
   and c.source_language=v.source_language and c.target_language=v.target_language
   and c.prompt_version=v.prompt_version and c.schema_version=v.schema_version
   and c.automated_qa_status='passed' and c.automated_qa_version=p_qa_version
   and c.provider_profile=p_provider_profile
   and c.translation_hash=encode(extensions.digest(convert_to(c.translated_payload::text,'UTF8'),'sha256'),'hex')
  order by c.published_at desc,c.translation_revision desc limit 1;
 if not found then return false; end if;

 if exists(select 1 from private.translation_jobs newer
  where newer.content_type=v.content_type and newer.source_id=v.source_id
   and newer.target_language=v.target_language and newer.id>v.id) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,
   completed_at=coalesce(completed_at,now()),updated_at=now() where id=v.id;
  return false;
 end if;

 select coalesce(max(translation_revision),0)+1 into n from private.translation_catalogue
  where content_type=v.content_type and source_id=v.source_id
   and source_revision=v.source_revision and target_language=v.target_language;
 insert into private.translation_catalogue(
  content_type,source_id,source_revision,source_hash,source_language,target_language,
  translation_revision,translated_payload,automated_qa_status,automated_qa_version,
  provider_profile,prompt_version,published_at,translation_hash,schema_version
 ) values(v.content_type,v.source_id,v.source_revision,v.source_hash,v.source_language,v.target_language,
  n,v_catalogue.translated_payload,'passed',p_qa_version,p_provider_profile,v.prompt_version,
  now(),v_catalogue.translation_hash,v.schema_version);
 perform private.mirror_translation_to_game_overlay(
  v.content_type,v.source_id,v.source_revision,v.target_language,v_catalogue.translated_payload,p_qa_version);
 update private.translation_jobs set status='published',
  validation_result=jsonb_build_object('passed',true,'reused',true,'qa_version',p_qa_version,
   'translation_hash',v_catalogue.translation_hash,'catalogue_revision',n,
   'reused_from_revision',v_catalogue.source_revision),
  locked_at=null,locked_by=null,completed_at=now(),updated_at=now() where id=v.id;
 return true;
end;
$function$;
