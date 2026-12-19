-- U3.11: exact-match reuse of previously QA-approved translations.
-- Additive only. Existing catalogue rows are backfilled with a payload digest.
begin;

alter table private.translation_catalogue
 add column if not exists translation_hash text;
alter table private.translation_catalogue
 add column if not exists schema_version text not null default '1';

update private.translation_catalogue
 set translation_hash=encode(extensions.digest(convert_to(translated_payload::text,'UTF8'),'sha256'),'hex')
 where translation_hash is null;

alter table private.translation_catalogue
 alter column translation_hash set not null;

do $$
begin
 if not exists(select 1 from pg_constraint where conname='translation_catalogue_translation_hash_check') then
  alter table private.translation_catalogue
   add constraint translation_catalogue_translation_hash_check
   check(translation_hash ~ '^[a-f0-9]{64}$');
 end if;
end $$;

create or replace function private.publish_translation_job(
 p_job_id bigint,p_worker_id text,p_translated_payload jsonb,p_qa_version text,p_provider_profile text
) returns boolean language plpgsql security definer set search_path='' as $function$
declare v private.translation_jobs%rowtype; n integer; v_translation_hash text;
begin
 select * into v from private.translation_jobs where id=p_job_id and status='processing' and locked_by=p_worker_id for update;
 if not found then return false; end if;
 if p_translated_payload is null or jsonb_typeof(p_translated_payload) not in ('object','array')
 or nullif(btrim(p_qa_version),'') is null or nullif(btrim(p_provider_profile),'') is null
 then raise exception 'Invalid publication envelope' using errcode='22023'; end if;
 if exists(select 1 from private.translation_jobs newer where newer.content_type=v.content_type
 and newer.source_id=v.source_id and newer.target_language=v.target_language
 and newer.id>v.id) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,updated_at=now() where id=v.id;
  return false;
 end if;
 v_translation_hash:=encode(extensions.digest(convert_to(p_translated_payload::text,'UTF8'),'sha256'),'hex');
 select coalesce(max(translation_revision),0)+1 into n from private.translation_catalogue
 where content_type=v.content_type and source_id=v.source_id and source_revision=v.source_revision and target_language=v.target_language;
 insert into private.translation_catalogue(
  content_type,source_id,source_revision,source_hash,source_language,target_language,
  translation_revision,translated_payload,automated_qa_status,automated_qa_version,
  provider_profile,prompt_version,published_at,translation_hash,schema_version
 ) values(v.content_type,v.source_id,v.source_revision,v.source_hash,v.source_language,v.target_language,
 n,p_translated_payload,'passed',p_qa_version,p_provider_profile,v.prompt_version,now(),v_translation_hash,v.schema_version);
 update private.translation_jobs set status='published',
  validation_result=jsonb_build_object('passed',true,'qa_version',p_qa_version,'translation_hash',v_translation_hash),
  locked_at=null,locked_by=null,completed_at=now(),updated_at=now() where id=v.id;
 return true;
end; $function$;

create or replace function private.reuse_translation_job(
 p_job_id bigint,p_worker_id text,p_qa_version text,p_provider_profile text
) returns boolean language plpgsql security definer set search_path='' as $function$
declare v private.translation_jobs%rowtype; v_catalogue private.translation_catalogue%rowtype; n integer;
begin
 select * into v from private.translation_jobs
 where id=p_job_id and status='processing' and locked_by=p_worker_id for update;
 if not found then return false; end if;
 select * into v_catalogue from private.translation_catalogue c
 where c.content_type=v.content_type and c.source_id=v.source_id
  and c.source_hash=v.source_hash
  and c.source_language=v.source_language and c.target_language=v.target_language
  and c.prompt_version=v.prompt_version and c.schema_version=v.schema_version and c.automated_qa_status='passed'
  and c.automated_qa_version=p_qa_version and c.provider_profile=p_provider_profile
  and c.translation_hash=encode(extensions.digest(convert_to(c.translated_payload::text,'UTF8'),'sha256'),'hex')
 order by c.published_at desc,c.translation_revision desc limit 1;
 if not found then return false; end if;
 if exists(select 1 from private.translation_jobs newer where newer.content_type=v.content_type
  and newer.source_id=v.source_id and newer.target_language=v.target_language and newer.id>v.id) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,updated_at=now() where id=v.id;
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
  n,v_catalogue.translated_payload,'passed',p_qa_version,p_provider_profile,v.prompt_version,now(),
  v_catalogue.translation_hash,v.schema_version);
 update private.translation_jobs set status='published',
  validation_result=jsonb_build_object('passed',true,'reused',true,
   'qa_version',p_qa_version,'translation_hash',v_catalogue.translation_hash,
   'catalogue_revision',n,'reused_from_revision',v_catalogue.source_revision),
  locked_at=null,locked_by=null,completed_at=now(),updated_at=now()
 where id=v.id;
 return true;
end; $function$;

create or replace function public.u311_reuse_translation_job(
 p_job_id bigint,p_worker_id text,p_qa_version text,p_provider_profile text
) returns boolean language sql security definer set search_path='' as $function$
 select private.reuse_translation_job(p_job_id,p_worker_id,p_qa_version,p_provider_profile);
$function$;

revoke all on function private.reuse_translation_job(bigint,text,text,text) from public,anon,authenticated;
revoke all on function public.u311_reuse_translation_job(bigint,text,text,text) from public,anon,authenticated;
grant execute on function private.reuse_translation_job(bigint,text,text,text) to service_role;
grant execute on function public.u311_reuse_translation_job(bigint,text,text,text) to service_role;

commit;
