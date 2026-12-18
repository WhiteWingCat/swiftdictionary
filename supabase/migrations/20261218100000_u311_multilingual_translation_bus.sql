-- U3.11: additive multilingual translation queue and published catalogue.
-- No existing runtime tables or user data are changed.
begin;
create schema if not exists private;
create table if not exists private.translation_language_config (
 language_code text primary key references public.languages(code) on delete restrict,
 enabled boolean not null default false,
 updated_at timestamptz not null default now()
);
insert into private.translation_language_config(language_code,enabled)
 select code,false from public.languages on conflict do nothing;

create table if not exists private.translation_jobs (
 id bigint generated always as identity primary key,
 content_type text not null check (content_type ~ '^[a-z][a-z0-9_]{1,63}$'),
 source_id text not null,
 source_revision text not null,
 source_language text not null references public.languages(code),
 target_language text not null references public.languages(code),
 source_payload jsonb not null check (jsonb_typeof(source_payload) in ('object','array') and pg_column_size(source_payload)<=65536),
 source_hash text not null check (source_hash ~ '^[a-f0-9]{64}$'),
 schema_version text not null default '1',
 prompt_version text not null default 'u3.11-1',
 status text not null default 'queued' check (status in ('queued','processing','published','failed','superseded','dead_letter')),
 attempts integer not null default 0 check (attempts>=0),
 max_attempts integer not null default 5 check (max_attempts between 1 and 12),
 available_at timestamptz not null default now(),
 locked_at timestamptz,
 locked_by text,
 last_error text,
 validation_result jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 completed_at timestamptz,
 check (source_language<>target_language),
 unique(content_type,source_id,source_revision,source_language,source_hash,target_language,schema_version,prompt_version)
);
create index if not exists translation_jobs_claim_idx
 on private.translation_jobs(status,available_at,created_at) where status in ('queued','failed');

create table if not exists private.translation_attempts (
 id bigint generated always as identity primary key,
 job_id bigint not null references private.translation_jobs(id) on delete cascade,
 target_language text not null references public.languages(code),
 attempted_at timestamptz not null default now()
);
create index if not exists translation_attempts_daily_budget_idx on private.translation_attempts(attempted_at);

create table if not exists private.translation_catalogue (
 content_type text not null, source_id text not null, source_revision text not null,
 source_hash text not null, source_language text not null references public.languages(code),
 target_language text not null references public.languages(code),
 translation_revision integer not null check (translation_revision>0),
 translated_payload jsonb not null check (jsonb_typeof(translated_payload) in ('object','array')),
 automated_qa_status text not null check (automated_qa_status='passed'),
 automated_qa_version text not null, provider_profile text not null, prompt_version text not null,
 published_at timestamptz not null default now(),
 primary key(content_type,source_id,source_revision,target_language,translation_revision),
 check(source_language<>target_language)
);

create or replace function private.enqueue_translation_jobs(
 p_content_type text,p_source_id text,p_source_revision text,p_source_language text,
 p_source_payload jsonb,p_schema_version text default '1',p_prompt_version text default 'u3.11-1'
) returns integer language plpgsql security definer set search_path='' as $function$
declare v_hash text; v_count integer;
begin
 if p_content_type !~ '^[a-z][a-z0-9_]{1,63}$' or nullif(btrim(p_source_id),'') is null
 or nullif(btrim(p_source_revision),'') is null or p_source_payload is null
 or jsonb_typeof(p_source_payload) not in ('object','array')
 or octet_length(p_source_payload::text)>64000
 or not exists(select 1 from public.languages where code=p_source_language)
 then raise exception 'Invalid translation source envelope' using errcode='22023'; end if;
 v_hash:=encode(extensions.digest(convert_to(p_source_payload::text,'UTF8'),'sha256'),'hex');
 insert into private.translation_jobs(content_type,source_id,source_revision,source_language,target_language,source_payload,source_hash,schema_version,prompt_version)
 select p_content_type,p_source_id,p_source_revision,p_source_language,l.code,p_source_payload,v_hash,p_schema_version,p_prompt_version
 from private.translation_language_config c join public.languages l on l.code=c.language_code
 where c.enabled and l.code<>p_source_language
 on conflict do nothing;
 get diagnostics v_count=row_count; return v_count;
end; $function$;


-- Automatically enqueue approved Quiz and EducationTile source revisions.
create or replace function private.enqueue_quiz_translation_source()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if tg_op='UPDATE' and old.status='approved' and new.status<>'approved' then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,updated_at=now()
  where content_type='quiz_question' and source_id=old.question_id and source_revision=old.revision::text
    and status in ('queued','failed','processing');
  return new;
 end if;
 if new.status='approved' then
  if tg_op='INSERT' then
   perform private.enqueue_translation_jobs('quiz_question',new.question_id,new.revision::text,new.learning_language_code,
    jsonb_build_object('prompt',new.prompt_learning,'explanation',new.explanation_learning,
     'options',new.options,'question_type',new.question_type,'difficulty',new.difficulty,
     'topic_id',new.topic_id,'source_lesson_id',new.source_lesson_id),'quiz-v1','u3.11-quiz-1');
  elsif old.status is distinct from new.status or old.prompt_learning is distinct from new.prompt_learning
   or old.explanation_learning is distinct from new.explanation_learning or old.options is distinct from new.options
   or old.question_type is distinct from new.question_type or old.learning_language_code is distinct from new.learning_language_code then
   perform private.enqueue_translation_jobs('quiz_question',new.question_id,new.revision::text,new.learning_language_code,
    jsonb_build_object('prompt',new.prompt_learning,'explanation',new.explanation_learning,
     'options',new.options,'question_type',new.question_type,'difficulty',new.difficulty,
     'topic_id',new.topic_id,'source_lesson_id',new.source_lesson_id),'quiz-v1','u3.11-quiz-1');
  end if;
 end if;
 return new;
end; $function$;

create or replace function private.enqueue_educationtile_translation_source()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if tg_op='UPDATE' and private.is_educationtile_source_eligible(old.status,old.review_status)
    and not private.is_educationtile_source_eligible(new.status,new.review_status) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,updated_at=now()
  where content_type='educationtile_question' and source_id=old.question_id and source_revision=old.revision::text
    and status in ('queued','failed','processing');
  return new;
 end if;
 if private.is_educationtile_source_eligible(new.status,new.review_status) then
  if tg_op='INSERT' then
   perform private.enqueue_translation_jobs('educationtile_question',new.question_id,new.revision::text,new.learning_language_code,
    jsonb_build_object('prompt',new.prompt_learning,'hint',new.hint_learning,
     'explanation',new.explanation_learning,'options',new.options,'question_type',new.question_type,
     'difficulty',new.difficulty,'topic_id',new.topic_id),'educationtile-v1','u3.11-educationtile-1');
  elsif old.status is distinct from new.status or old.review_status is distinct from new.review_status
   or old.prompt_learning is distinct from new.prompt_learning or old.hint_learning is distinct from new.hint_learning
   or old.explanation_learning is distinct from new.explanation_learning or old.options is distinct from new.options
   or old.question_type is distinct from new.question_type or old.learning_language_code is distinct from new.learning_language_code then
   perform private.enqueue_translation_jobs('educationtile_question',new.question_id,new.revision::text,new.learning_language_code,
    jsonb_build_object('prompt',new.prompt_learning,'hint',new.hint_learning,
     'explanation',new.explanation_learning,'options',new.options,'question_type',new.question_type,
     'difficulty',new.difficulty,'topic_id',new.topic_id),'educationtile-v1','u3.11-educationtile-1');
  end if;
 end if;
 return new;
end; $function$;

drop trigger if exists u311_enqueue_quiz_translation_source on private.quiz_question_bank;
create trigger u311_enqueue_quiz_translation_source
after insert or update of status,prompt_learning,explanation_learning,options,question_type,learning_language_code
on private.quiz_question_bank for each row execute function private.enqueue_quiz_translation_source();

drop trigger if exists u311_enqueue_educationtile_translation_source on private.educationtile_question_bank;
create trigger u311_enqueue_educationtile_translation_source
after insert or update of status,review_status,prompt_learning,hint_learning,explanation_learning,options,question_type,learning_language_code
on private.educationtile_question_bank for each row execute function private.enqueue_educationtile_translation_source();

create or replace function private.claim_translation_jobs(p_worker_id text,p_batch_size integer default 2,p_daily_budget integer default 0)
returns setof private.translation_jobs language plpgsql security definer set search_path='' as $function$
declare v_used integer; v_limit integer;
begin
 if nullif(btrim(p_worker_id),'') is null or p_batch_size not between 1 and 4
 or p_daily_budget<0 or p_daily_budget>10000
 then raise exception 'Invalid worker claim parameters' using errcode='22023'; end if;
 if p_daily_budget=0 then return; end if;
 perform pg_catalog.pg_advisory_xact_lock(31120261218);
 select count(*)::integer into v_used from private.translation_attempts
 where attempted_at>=pg_catalog.date_trunc('day',pg_catalog.now());
 v_limit:=least(p_batch_size,greatest(0,p_daily_budget-v_used));
 if v_limit=0 then return; end if;
 return query with picked as (
  select j.id from private.translation_jobs j
  join private.translation_language_config c on c.language_code=j.target_language and c.enabled
  where ((j.status in ('queued','failed') and j.available_at<=now())
    or (j.status='processing' and j.locked_at<now()-interval '10 minutes'))
  order by j.available_at,j.created_at,j.id for update of j skip locked limit v_limit
 ), claimed as (
  update private.translation_jobs j set status='processing',attempts=j.attempts+1,
   locked_at=now(),locked_by=p_worker_id,updated_at=now(),last_error=null
  from picked where j.id=picked.id returning j.*
 ), logged as (
  insert into private.translation_attempts(job_id,target_language)
  select id,target_language from claimed returning job_id
 ) select claimed.* from claimed join logged on logged.job_id=claimed.id;
end; $function$;

create or replace function private.publish_translation_job(
 p_job_id bigint,p_worker_id text,p_translated_payload jsonb,p_qa_version text,p_provider_profile text
) returns boolean language plpgsql security definer set search_path='' as $function$
declare v private.translation_jobs%rowtype; n integer;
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
 select coalesce(max(translation_revision),0)+1 into n from private.translation_catalogue
 where content_type=v.content_type and source_id=v.source_id and source_revision=v.source_revision and target_language=v.target_language;
 insert into private.translation_catalogue values(v.content_type,v.source_id,v.source_revision,v.source_hash,
 v.source_language,v.target_language,n,p_translated_payload,'passed',p_qa_version,p_provider_profile,v.prompt_version,now());
 update private.translation_jobs set status='published',validation_result=jsonb_build_object('passed',true,'qa_version',p_qa_version),
 locked_at=null,locked_by=null,completed_at=now(),updated_at=now() where id=v.id;
 return true;
end; $function$;

create or replace function private.fail_translation_job(p_job_id bigint,p_worker_id text,p_error text,p_retry_seconds integer default 60)
returns text language plpgsql security definer set search_path='' as $function$
declare result text;
begin
 update private.translation_jobs set status=case when attempts>=max_attempts then 'dead_letter' else 'failed' end,
 available_at=now()+make_interval(secs=>greatest(15,least(p_retry_seconds,86400))),
 last_error=left(coalesce(p_error,'Translation failed'),2000),locked_at=null,locked_by=null,updated_at=now()
 where id=p_job_id and status='processing' and locked_by=p_worker_id returning status into result;
 return coalesce(result,'not_owned');
end; $function$;

revoke all on function private.enqueue_translation_jobs(text,text,text,text,jsonb,text,text) from public,anon,authenticated;
revoke all on function private.enqueue_quiz_translation_source() from public,anon,authenticated;
revoke all on function private.enqueue_educationtile_translation_source() from public,anon,authenticated;

-- PostgREST-facing wrappers are callable only by service_role. The private schema
-- remains unexposed and all translation tables remain inaccessible to browser clients.
create or replace function public.u311_enqueue_translation_jobs(
 p_content_type text,p_source_id text,p_source_revision text,p_source_language text,
 p_source_payload jsonb,p_schema_version text default '1',p_prompt_version text default 'u3.11-1'
) returns integer language sql security definer set search_path='' as $function$
 select private.enqueue_translation_jobs(p_content_type,p_source_id,p_source_revision,p_source_language,
  p_source_payload,p_schema_version,p_prompt_version);
$function$;
revoke all on function public.u311_enqueue_translation_jobs(text,text,text,text,jsonb,text,text) from public,anon,authenticated;
grant execute on function public.u311_enqueue_translation_jobs(text,text,text,text,jsonb,text,text) to service_role;

-- Read-only public projection of QA-passed catalogue records. The private table
-- remains inaccessible; callers must provide explicit IDs and a bounded target set.
create or replace function public.u311_get_published_translations(
 p_content_type text,p_source_language text,p_target_language text,p_source_ids text[]
) returns setof jsonb language sql stable security definer set search_path='' as $function$
 select distinct on (c.source_id) pg_catalog.jsonb_build_object(
  'content_type',c.content_type,'source_id',c.source_id,'source_revision',c.source_revision,
  'source_hash',c.source_hash,'source_language',c.source_language,'target_language',c.target_language,
  'translation_revision',c.translation_revision,'translated_payload',c.translated_payload,
  'automated_qa_status',c.automated_qa_status,'published_at',c.published_at
 )
 from private.translation_catalogue c
 where p_content_type ~ '^[a-z][a-z0-9_]{1,63}$'
  and p_source_language is not null and p_target_language is not null
  and p_source_language<>p_target_language
  and p_source_ids is not null and pg_catalog.cardinality(p_source_ids) between 1 and 200
  and c.content_type=p_content_type and c.source_language=p_source_language
  and c.target_language=p_target_language and c.source_id=any(p_source_ids)
  and c.automated_qa_status='passed'
 order by c.source_id,c.published_at desc,c.translation_revision desc;
$function$;

create or replace function public.u311_claim_translation_jobs(
 p_worker_id text,p_batch_size integer default 2,p_daily_budget integer default 0
) returns setof jsonb language sql security definer set search_path='' as $function$
 select pg_catalog.to_jsonb(j)
 from private.claim_translation_jobs(p_worker_id,p_batch_size,p_daily_budget) as j;
$function$;

create or replace function public.u311_publish_translation_job(
 p_job_id bigint,p_worker_id text,p_translated_payload jsonb,p_qa_version text,p_provider_profile text
) returns boolean language sql security definer set search_path='' as $function$
 select private.publish_translation_job(p_job_id,p_worker_id,p_translated_payload,p_qa_version,p_provider_profile);
$function$;
create or replace function public.u311_fail_translation_job(
 p_job_id bigint,p_worker_id text,p_error text,p_retry_seconds integer default 60
) returns text language sql security definer set search_path='' as $function$
 select private.fail_translation_job(p_job_id,p_worker_id,p_error,p_retry_seconds);
$function$;
revoke all on function public.u311_claim_translation_jobs(text,integer,integer) from public,anon,authenticated;
revoke all on function public.u311_get_published_translations(text,text,text,text[]) from public;
grant execute on function public.u311_get_published_translations(text,text,text,text[]) to anon,authenticated;
revoke all on function public.u311_publish_translation_job(bigint,text,jsonb,text,text) from public,anon,authenticated;
revoke all on function public.u311_fail_translation_job(bigint,text,text,integer) from public,anon,authenticated;
grant execute on function public.u311_claim_translation_jobs(text,integer,integer) to service_role;
grant execute on function public.u311_publish_translation_job(bigint,text,jsonb,text,text) to service_role;
grant execute on function public.u311_fail_translation_job(bigint,text,text,integer) to service_role;


revoke all on function private.claim_translation_jobs(text,integer,integer) from public,anon,authenticated;
revoke all on function private.publish_translation_job(bigint,text,jsonb,text,text) from public,anon,authenticated;
revoke all on function private.fail_translation_job(bigint,text,text,integer) from public,anon,authenticated;
grant execute on function private.claim_translation_jobs(text,integer,integer) to service_role;
grant execute on function private.publish_translation_job(bigint,text,jsonb,text,text) to service_role;
grant execute on function private.fail_translation_job(bigint,text,text,integer) to service_role;
alter table private.translation_language_config enable row level security;
alter table private.translation_jobs enable row level security;
alter table private.translation_attempts enable row level security;
alter table private.translation_catalogue enable row level security;
revoke all on private.translation_language_config from public,anon,authenticated;
revoke all on private.translation_jobs from public,anon,authenticated;
revoke all on private.translation_attempts from public,anon,authenticated;
revoke all on private.translation_catalogue from public,anon,authenticated;
comment on table private.translation_jobs is 'Private idempotent background translation queue; no browser access.';
comment on table private.translation_catalogue is 'Private immutable-by-revision translation catalogue; QA-passed revisions only.';
commit;
  and p_source_language<>p_target_language
  and p_source_ids is not null and pg_catalog.cardinality(p_source_ids) between 1 and 200
  and c.content_type=p_content_type and c.source_language=p_source_language
  and c.target_language=p_target_language and c.source_id=any(p_source_ids)
  and c.automated_qa_status='passed'
 order by c.source_id,c.published_at desc,c.translation_revision desc;
$function$;

create or replace function public.u311_claim_translation_jobs(p_worker_id text,p_batch_size integer default 2,p_daily_budget integer default 0)
returns setof jsonb language sql security definer set search_path='' as $function$
 select pg_catalog.to_jsonb(j) from private.claim_translation_jobs(p_worker_id,p_batch_size,p_daily_budget) as j;
$function$;
create or replace function public.u311_publish_translation_job(
 p_job_id bigint,p_worker_id text,p_translated_payload jsonb,p_qa_version text,p_provider_profile text
) returns boolean language sql security definer set search_path='' as $function$
 select private.publish_translation_job(p_job_id,p_worker_id,p_translated_payload,p_qa_version,p_provider_profile);
$function$;
create or replace function public.u311_fail_translation_job(
 p_job_id bigint,p_worker_id text,p_error text,p_retry_seconds integer default 60
) returns text language sql security definer set search_path='' as $function$
 select private.fail_translation_job(p_job_id,p_worker_id,p_error,p_retry_seconds);
$function$;
revoke all on function public.u311_claim_translation_jobs(text,integer,integer) from public,anon,authenticated;
revoke all on function public.u311_publish_translation_job(bigint,text,jsonb,text,text) from public,anon,authenticated;
revoke all on function public.u311_fail_translation_job(bigint,text,text,integer) from public,anon,authenticated;
grant execute on function public.u311_claim_translation_jobs(text,integer,integer) to service_role;
grant execute on function public.u311_publish_translation_job(bigint,text,jsonb,text,text) to service_role;
grant execute on function public.u311_fail_translation_job(bigint,text,text,integer) to service_role;


revoke all on function private.claim_translation_jobs(text,integer,integer) from public,anon,authenticated;
revoke all on function private.publish_translation_job(bigint,text,jsonb,text,text) from public,anon,authenticated;
revoke all on function private.fail_translation_job(bigint,text,text,integer) from public,anon,authenticated;
grant execute on function private.claim_translation_jobs(text,integer,integer) to service_role;
grant execute on function private.publish_translation_job(bigint,text,jsonb,text,text) to service_role;
grant execute on function private.fail_translation_job(bigint,text,text,integer) to service_role;
alter table private.translation_language_config enable row level security;
alter table private.translation_jobs enable row level security;
alter table private.translation_attempts enable row level security;
alter table private.translation_catalogue enable row level security;
revoke all on private.translation_language_config from public,anon,authenticated;
revoke all on private.translation_jobs from public,anon,authenticated;
revoke all on private.translation_attempts from public,anon,authenticated;
revoke all on private.translation_catalogue from public,anon,authenticated;
comment on table private.translation_jobs is 'Private idempotent background translation queue; no browser access.';
comment on table private.translation_catalogue is 'Private immutable-by-revision translation catalogue; QA-passed revisions only.';
commit;