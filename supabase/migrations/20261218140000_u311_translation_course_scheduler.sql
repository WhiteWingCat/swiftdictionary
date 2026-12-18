-- U3.11 course-first onboarding scheduler.
-- A newly enabled target language can finish one source-language course before
-- moving to the next. Existing languages remain incremental by default.
begin;

create table if not exists private.translation_language_rollouts (
 target_language text primary key references private.translation_language_config(language_code) on delete cascade,
 rollout_mode text not null default 'incremental' check (rollout_mode in ('incremental','course_first')),
 source_language_order text[] not null default '{}',
 active_source_language text,
 updated_at timestamptz not null default now(),
 check (active_source_language is null or active_source_language=any(source_language_order))
);

create table if not exists private.translation_course_scans (
 target_language text not null references private.translation_language_config(language_code) on delete cascade,
 source_language text not null references public.languages(code) on delete restrict,
 expected_source_count integer check (expected_source_count is null or expected_source_count>=0),
 scan_complete boolean not null default false,
 completed_at timestamptz,
 updated_at timestamptz not null default now(),
 primary key(target_language,source_language),
 check(target_language<>source_language)
);

create table if not exists private.translation_course_sources (
 target_language text not null references private.translation_language_config(language_code) on delete cascade,
 source_language text not null references public.languages(code) on delete restrict,
 content_type text not null,
 source_id text not null,
 source_revision text not null,
 source_hash text not null check(source_hash ~ '^[a-f0-9]{64}$'),
 updated_at timestamptz not null default now(),
 primary key(target_language,source_language,content_type,source_id),
 check(target_language<>source_language)
);

create index if not exists translation_course_sources_lookup_idx
 on private.translation_course_sources(target_language,source_language,content_type,source_id);

-- A newly added app language receives a private, disabled translation config row.
create or replace function private.register_translation_language()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 insert into private.translation_language_config(language_code,enabled)
 values(new.code,false) on conflict(language_code) do nothing;
 return new;
end; $function$;
revoke all on function private.register_translation_language() from public,anon,authenticated;
drop trigger if exists u311_register_translation_language on public.languages;
create trigger u311_register_translation_language
after insert on public.languages for each row
execute function private.register_translation_language();

alter table private.translation_language_rollouts enable row level security;
alter table private.translation_course_scans enable row level security;
alter table private.translation_course_sources enable row level security;
revoke all on private.translation_language_rollouts,private.translation_course_scans,private.translation_course_sources from public,anon,authenticated;

create or replace function private.enqueue_translation_jobs(
 p_content_type text,p_source_id text,p_source_revision text,p_source_language text,
 p_source_payload jsonb,p_schema_version text default '1',p_prompt_version text default 'u3.11-1'
) returns integer language plpgsql security definer set search_path='' as $function$
declare v_hash text; v_count integer:=0; v_inserted integer; v_target text;
begin
 if p_content_type !~ '^[a-z][a-z0-9_]{1,63}$' or nullif(btrim(p_source_id),'') is null
 or nullif(btrim(p_source_revision),'') is null or p_source_payload is null
 or jsonb_typeof(p_source_payload) not in ('object','array')
 or octet_length(p_source_payload::text)>64000
 or not exists(select 1 from public.languages where code=p_source_language)
 then raise exception 'Invalid translation source envelope' using errcode='22023'; end if;
 v_hash:=encode(extensions.digest(convert_to(p_source_payload::text,'UTF8'),'sha256'),'hex');
 for v_target in
  select c.language_code from private.translation_language_config c
  where c.enabled and c.language_code<>p_source_language
  order by c.language_code
 loop
  insert into private.translation_course_sources(
   target_language,source_language,content_type,source_id,source_revision,source_hash
  ) values(v_target,p_source_language,p_content_type,p_source_id,p_source_revision,v_hash)
  on conflict(target_language,source_language,content_type,source_id)
  do update set source_revision=excluded.source_revision,source_hash=excluded.source_hash,updated_at=now();

  insert into private.translation_jobs(
   content_type,source_id,source_revision,source_language,target_language,
   source_payload,source_hash,schema_version,prompt_version
  ) values(
   p_content_type,p_source_id,p_source_revision,p_source_language,v_target,
   p_source_payload,v_hash,p_schema_version,p_prompt_version
  ) on conflict do nothing;
  get diagnostics v_inserted=row_count;
  v_count:=v_count+v_inserted;
 end loop;
 return v_count;
end; $function$;

create or replace function public.u311_configure_translation_rollout(
 p_target_language text,p_mode text,p_source_language_order text[]
) returns boolean language plpgsql security definer set search_path='' as $function$
declare v_language text;
begin
 if p_mode not in ('incremental','course_first')
 or not exists(select 1 from private.translation_language_config where language_code=p_target_language)
 or p_source_language_order is null or cardinality(p_source_language_order)<1
 or cardinality(p_source_language_order)>20
 or cardinality(p_source_language_order)<>(select count(distinct x) from unnest(p_source_language_order) x)
 then raise exception 'Invalid translation rollout configuration' using errcode='22023'; end if;
 foreach v_language in array p_source_language_order loop
  if not exists(select 1 from public.languages where code=v_language) or v_language=p_target_language then
   raise exception 'Invalid source course in rollout order: %',v_language using errcode='22023';
  end if;
 end loop;
 insert into private.translation_language_rollouts(
  target_language,rollout_mode,source_language_order,active_source_language
 ) values(p_target_language,p_mode,p_source_language_order,
   case when p_mode='course_first' then p_source_language_order[1] else null end)
 on conflict(target_language) do update set
  rollout_mode=excluded.rollout_mode,
  source_language_order=excluded.source_language_order,
  active_source_language=excluded.active_source_language,
  updated_at=now();

 if p_mode='course_first' then
  foreach v_language in array p_source_language_order loop
   insert into private.translation_course_scans(target_language,source_language)
   values(p_target_language,v_language) on conflict(target_language,source_language) do nothing;
  end loop;
 end if;
 return true;
end; $function$;

create or replace function public.u311_complete_translation_course_scan(
 p_target_language text,p_source_language text,p_expected_source_count integer
) returns boolean language plpgsql security definer set search_path='' as $function$
declare v_actual integer;
begin
 if p_expected_source_count is null or p_expected_source_count<0 then
  raise exception 'Expected source count must be non-negative' using errcode='22023';
 end if;
 if not exists(select 1 from private.translation_language_rollouts r
  where r.target_language=p_target_language and r.rollout_mode='course_first'
   and p_source_language=any(r.source_language_order)) then
  raise exception 'Course-first rollout is not configured for this language pair' using errcode='22023';
 end if;
 select count(*)::integer into v_actual from private.translation_course_sources s
 where s.target_language=p_target_language and s.source_language=p_source_language;
 if v_actual<>p_expected_source_count then
  raise exception 'Course scan count mismatch: expected %, registered %',p_expected_source_count,v_actual using errcode='22023';
 end if;
 update private.translation_course_scans set
  expected_source_count=p_expected_source_count,scan_complete=true,completed_at=now(),updated_at=now()
 where target_language=p_target_language and source_language=p_source_language;
 if not found then raise exception 'Course scan was not initialized' using errcode='22023'; end if;
 return true;
end; $function$;

create or replace function public.u311_enqueue_course_database_sources(
 p_target_language text,p_source_language text
) returns integer language plpgsql security definer set search_path='' as $function$
declare v_row record; v_count integer:=0;
begin
 if not exists(select 1 from private.translation_language_config
  where language_code=p_target_language and enabled) then
  raise exception 'Target language must be explicitly enabled before course inventory scan' using errcode='22023';
 end if;
 if not exists(select 1 from private.translation_language_rollouts r
  where r.target_language=p_target_language and r.rollout_mode='course_first'
   and p_source_language=any(r.source_language_order)) then
  raise exception 'Course-first rollout is not configured for this language pair' using errcode='22023';
 end if;
 if not exists(select 1 from private.translation_course_scans s
  where s.target_language=p_target_language and s.source_language=p_source_language) then
  raise exception 'Course scan was not initialized' using errcode='22023';
 end if;

 -- Quiz revisions: include only the newest approved revision per question.
 for v_row in
  select distinct on(q.question_id) q.question_id,q.revision,q.learning_language_code,
   jsonb_build_object('prompt',q.prompt_learning,'explanation',q.explanation_learning,
    'question_type',q.question_type,'difficulty',q.difficulty,
    'topic_id',q.topic_id,'source_lesson_id',q.source_lesson_id) as payload
  from private.quiz_question_bank q
  where q.learning_language_code=p_source_language and q.status='approved'
  order by q.question_id,q.revision desc
 loop
  perform private.enqueue_translation_jobs('quiz_question',v_row.question_id,v_row.revision::text,
   v_row.learning_language_code,v_row.payload,'quiz-v1','u3.11-quiz-1');
  v_count:=v_count+1;
 end loop;

 -- EducationTile source must pass the same approval predicate as its insert/update trigger.
 for v_row in
  select e.question_id,e.revision,e.learning_language_code,
   jsonb_build_object('prompt',e.prompt_learning,'hint',e.hint_learning,
    'explanation',e.explanation_learning,'question_type',e.question_type,
    'difficulty',e.difficulty,'topic_id',e.topic_id) as payload
  from private.educationtile_question_bank e
  where e.learning_language_code=p_source_language
   and private.is_educationtile_source_eligible(e.status,e.review_status)
  order by e.question_id
 loop
  perform private.enqueue_translation_jobs('educationtile_question',v_row.question_id,v_row.revision::text,
   v_row.learning_language_code,v_row.payload,'educationtile-v1','u3.11-educationtile-1');
  v_count:=v_count+1;
 end loop;
 return v_count;
end; $function$;

-- Backfill the latest known source envelope for jobs created before this scheduler migration.
insert into private.translation_course_sources(
 target_language,source_language,content_type,source_id,source_revision,source_hash
)
select target_language,source_language,content_type,source_id,source_revision,source_hash
from (
 select distinct on(target_language,source_language,content_type,source_id)
  target_language,source_language,content_type,source_id,source_revision,source_hash,status
 from private.translation_jobs
 order by target_language,source_language,content_type,source_id,id desc
) latest
where latest.status<>'superseded'
on conflict(target_language,source_language,content_type,source_id)
do update set source_revision=excluded.source_revision,source_hash=excluded.source_hash,updated_at=now();

-- Keep database-backed source revisions monotonic even when an editor forgets to bump revision.
create or replace function private.bump_quiz_translation_revision()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if old.status='approved' and new.status='approved' and new.revision=old.revision and (
  old.prompt_learning is distinct from new.prompt_learning or
  old.explanation_learning is distinct from new.explanation_learning or
  old.question_type is distinct from new.question_type or
  old.difficulty is distinct from new.difficulty or
  old.topic_id is distinct from new.topic_id or
  old.source_lesson_id is distinct from new.source_lesson_id or
  old.learning_language_code is distinct from new.learning_language_code
 ) then
  new.revision:=old.revision+1;
 end if;
 return new;
end; $function$;

create or replace function private.bump_educationtile_translation_revision()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if private.is_educationtile_source_eligible(old.status,old.review_status)
  and private.is_educationtile_source_eligible(new.status,new.review_status)
  and new.revision=old.revision and (
   old.prompt_learning is distinct from new.prompt_learning or
   old.hint_learning is distinct from new.hint_learning or
   old.explanation_learning is distinct from new.explanation_learning or
   old.question_type is distinct from new.question_type or
   old.difficulty is distinct from new.difficulty or
   old.topic_id is distinct from new.topic_id or
   old.learning_language_code is distinct from new.learning_language_code
  ) then
  new.revision:=old.revision+1;
 end if;
 return new;
end; $function$;

create or replace function private.enqueue_quiz_translation_source()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if tg_op='INSERT' then
  if new.status='approved' then
   perform private.enqueue_translation_jobs('quiz_question',new.question_id,new.revision::text,new.learning_language_code,
    jsonb_build_object('prompt',new.prompt_learning,'explanation',new.explanation_learning,
     'question_type',new.question_type,'difficulty',new.difficulty,
     'topic_id',new.topic_id,'source_lesson_id',new.source_lesson_id),'quiz-v1','u3.11-quiz-1');
  end if;
  return new;
 end if;
 if old.status='approved' and (
  new.status<>'approved' or old.learning_language_code is distinct from new.learning_language_code
  or old.revision is distinct from new.revision
 ) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,updated_at=now()
  where content_type='quiz_question' and source_id=old.question_id
   and source_revision=old.revision::text and source_language=old.learning_language_code
   and status in ('queued','failed','processing');
  delete from private.translation_course_sources
  where content_type='quiz_question' and source_id=old.question_id
   and source_language=old.learning_language_code;
  if new.status<>'approved' then return new; end if;
 end if;
 if new.status='approved' and (
  old.status is distinct from new.status or old.revision is distinct from new.revision or
  old.prompt_learning is distinct from new.prompt_learning or
  old.explanation_learning is distinct from new.explanation_learning or
  old.question_type is distinct from new.question_type or
  old.difficulty is distinct from new.difficulty or
  old.topic_id is distinct from new.topic_id or
  old.source_lesson_id is distinct from new.source_lesson_id or
  old.learning_language_code is distinct from new.learning_language_code
 ) then
  perform private.enqueue_translation_jobs('quiz_question',new.question_id,new.revision::text,new.learning_language_code,
   jsonb_build_object('prompt',new.prompt_learning,'explanation',new.explanation_learning,
    'question_type',new.question_type,'difficulty',new.difficulty,
    'topic_id',new.topic_id,'source_lesson_id',new.source_lesson_id),'quiz-v1','u3.11-quiz-1');
 end if;
 return new;
end; $function$;

create or replace function private.enqueue_educationtile_translation_source()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_old_eligible boolean:=false;
begin
 if tg_op='INSERT' then
  if private.is_educationtile_source_eligible(new.status,new.review_status) then
   perform private.enqueue_translation_jobs('educationtile_question',new.question_id,new.revision::text,new.learning_language_code,
    jsonb_build_object('prompt',new.prompt_learning,'hint',new.hint_learning,
     'explanation',new.explanation_learning,'question_type',new.question_type,
     'difficulty',new.difficulty,'topic_id',new.topic_id),'educationtile-v1','u3.11-educationtile-1');
  end if;
  return new;
 end if;
 v_old_eligible:=private.is_educationtile_source_eligible(old.status,old.review_status);
 if v_old_eligible and (
  not private.is_educationtile_source_eligible(new.status,new.review_status) or
  old.learning_language_code is distinct from new.learning_language_code or
  old.revision is distinct from new.revision
 ) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,updated_at=now()
  where content_type='educationtile_question' and source_id=old.question_id
   and source_revision=old.revision::text and source_language=old.learning_language_code
   and status in ('queued','failed','processing');
  delete from private.translation_course_sources
  where content_type='educationtile_question' and source_id=old.question_id
   and source_language=old.learning_language_code;
  if not private.is_educationtile_source_eligible(new.status,new.review_status) then return new; end if;
 end if;
 if private.is_educationtile_source_eligible(new.status,new.review_status) and (
  not v_old_eligible or old.revision is distinct from new.revision or
  old.status is distinct from new.status or old.review_status is distinct from new.review_status or
  old.prompt_learning is distinct from new.prompt_learning or
  old.hint_learning is distinct from new.hint_learning or
  old.explanation_learning is distinct from new.explanation_learning or
  old.question_type is distinct from new.question_type or
  old.difficulty is distinct from new.difficulty or
  old.topic_id is distinct from new.topic_id or
  old.learning_language_code is distinct from new.learning_language_code
 ) then
  perform private.enqueue_translation_jobs('educationtile_question',new.question_id,new.revision::text,new.learning_language_code,
   jsonb_build_object('prompt',new.prompt_learning,'hint',new.hint_learning,
    'explanation',new.explanation_learning,'question_type',new.question_type,
    'difficulty',new.difficulty,'topic_id',new.topic_id),'educationtile-v1','u3.11-educationtile-1');
 end if;
 return new;
end; $function$;

revoke all on function private.bump_quiz_translation_revision() from public,anon,authenticated;
revoke all on function private.bump_educationtile_translation_revision() from public,anon,authenticated;
revoke all on function private.enqueue_quiz_translation_source() from public,anon,authenticated;
revoke all on function private.enqueue_educationtile_translation_source() from public,anon,authenticated;
drop trigger if exists u311_bump_quiz_translation_revision on private.quiz_question_bank;
create trigger u311_bump_quiz_translation_revision
before update of prompt_learning,explanation_learning,question_type,difficulty,topic_id,source_lesson_id,learning_language_code
on private.quiz_question_bank for each row execute function private.bump_quiz_translation_revision();
drop trigger if exists u311_bump_educationtile_translation_revision on private.educationtile_question_bank;
create trigger u311_bump_educationtile_translation_revision
before update of prompt_learning,hint_learning,explanation_learning,question_type,difficulty,topic_id,learning_language_code
on private.educationtile_question_bank for each row execute function private.bump_educationtile_translation_revision();

drop trigger if exists u311_enqueue_quiz_translation_source on private.quiz_question_bank;
create trigger u311_enqueue_quiz_translation_source
after insert or update of status,revision,prompt_learning,explanation_learning,question_type,difficulty,topic_id,source_lesson_id,learning_language_code
on private.quiz_question_bank for each row execute function private.enqueue_quiz_translation_source();
drop trigger if exists u311_enqueue_educationtile_translation_source on private.educationtile_question_bank;
create trigger u311_enqueue_educationtile_translation_source
after insert or update of status,review_status,revision,prompt_learning,hint_learning,explanation_learning,question_type,difficulty,topic_id,learning_language_code
on private.educationtile_question_bank for each row execute function private.enqueue_educationtile_translation_source();

-- The public catalogue reader must never return a translation for an obsolete source hash.
create or replace function public.u311_get_published_translations(
 p_content_type text,p_source_language text,p_target_language text,p_source_ids text[]
) returns setof jsonb language sql stable security definer set search_path='' as $function$
 select distinct on(c.source_id) pg_catalog.jsonb_build_object(
  'content_type',c.content_type,'source_id',c.source_id,'source_revision',c.source_revision,
  'source_hash',c.source_hash,'source_language',c.source_language,'target_language',c.target_language,
  'translation_revision',c.translation_revision,'translated_payload',c.translated_payload,
  'automated_qa_status',c.automated_qa_status,'published_at',c.published_at
 )
 from private.translation_catalogue c
 join private.translation_course_sources s
  on s.content_type=c.content_type and s.source_id=c.source_id
   and s.source_revision=c.source_revision and s.source_hash=c.source_hash
   and s.source_language=c.source_language and s.target_language=c.target_language
 where p_content_type ~ '^[a-z][a-z0-9_]{1,63}
 p_worker_id text,p_batch_size integer default 2,p_daily_budget integer default 0
) returns setof private.translation_jobs language plpgsql security definer set search_path='' as $function$
declare v_used integer; v_limit integer; v_rollout record; v_course text; v_scan boolean;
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

 -- Keep the active source-language course until every source in its completed
 -- scan has a published translation matching the latest registered revision.
 for v_rollout in
  select * from private.translation_language_rollouts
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
   update private.translation_language_rollouts set
    rollout_mode='incremental',active_source_language=null,updated_at=now()
   where target_language=v_rollout.target_language;
  else
   update private.translation_language_rollouts set
    active_source_language=v_course,updated_at=now()
   where target_language=v_rollout.target_language;
  end if;
 end loop;

 return query with picked as (
  select j.id from private.translation_jobs j
  join private.translation_language_config c on c.language_code=j.target_language and c.enabled
  left join private.translation_language_rollouts r on r.target_language=j.target_language
  where (
   (j.status in ('queued','failed') and j.available_at<=now())
   or (j.status='processing' and j.locked_at<now()-interval '10 minutes')
  )
  and (
   r.target_language is null or r.rollout_mode<>'course_first'
   or (
    r.active_source_language=j.source_language
    and exists(select 1 from private.translation_course_scans s
     where s.target_language=j.target_language and s.source_language=j.source_language and s.scan_complete)
   )
  )
  order by j.available_at,j.created_at,j.id
  for update of j skip locked limit v_limit
 ), claimed as (
  update private.translation_jobs j set status='processing',attempts=j.attempts+1,
   locked_at=now(),locked_by=p_worker_id,updated_at=now(),last_error=null
  from picked where j.id=picked.id returning j.*
 ), logged as (
  insert into private.translation_attempts(job_id,target_language)
  select id,target_language from claimed returning job_id
 ) select claimed.* from claimed join logged on logged.job_id=claimed.id;
end; $function$;

revoke all on function public.u311_configure_translation_rollout(text,text,text[]) from public,anon,authenticated;
revoke all on function public.u311_complete_translation_course_scan(text,text,integer) from public,anon,authenticated;
revoke all on function public.u311_enqueue_course_database_sources(text,text) from public,anon,authenticated;
grant execute on function public.u311_configure_translation_rollout(text,text,text[]) to service_role;
grant execute on function public.u311_complete_translation_course_scan(text,text,integer) to service_role;
grant execute on function public.u311_enqueue_course_database_sources(text,text) to service_role;

commit;

  and p_source_language is not null and p_target_language is not null
  and p_source_language<>p_target_language
  and p_source_ids is not null and pg_catalog.cardinality(p_source_ids) between 1 and 200
  and c.content_type=p_content_type and c.source_language=p_source_language
  and c.target_language=p_target_language and c.source_id=any(p_source_ids)
  and c.automated_qa_status='passed'
 order by c.source_id,c.published_at desc,c.translation_revision desc;
$function$;

create or replace function private.claim_translation_jobs(
 p_worker_id text,p_batch_size integer default 2,p_daily_budget integer default 0
) returns setof private.translation_jobs language plpgsql security definer set search_path='' as $function$
declare v_used integer; v_limit integer; v_rollout record; v_course text; v_scan boolean;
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

 -- Keep the active source-language course until every source in its completed
 -- scan has a published translation matching the latest registered revision.
 for v_rollout in
  select * from private.translation_language_rollouts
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
   update private.translation_language_rollouts set
    rollout_mode='incremental',active_source_language=null,updated_at=now()
   where target_language=v_rollout.target_language;
  else
   update private.translation_language_rollouts set
    active_source_language=v_course,updated_at=now()
   where target_language=v_rollout.target_language;
  end if;
 end loop;

 return query with picked as (
  select j.id from private.translation_jobs j
  join private.translation_language_config c on c.language_code=j.target_language and c.enabled
  left join private.translation_language_rollouts r on r.target_language=j.target_language
  where (
   (j.status in ('queued','failed') and j.available_at<=now())
   or (j.status='processing' and j.locked_at<now()-interval '10 minutes')
  )
  and (
   r.target_language is null or r.rollout_mode<>'course_first'
   or (
    r.active_source_language=j.source_language
    and exists(select 1 from private.translation_course_scans s
     where s.target_language=j.target_language and s.source_language=j.source_language and s.scan_complete)
   )
  )
  order by j.available_at,j.created_at,j.id
  for update of j skip locked limit v_limit
 ), claimed as (
  update private.translation_jobs j set status='processing',attempts=j.attempts+1,
   locked_at=now(),locked_by=p_worker_id,updated_at=now(),last_error=null
  from picked where j.id=picked.id returning j.*
 ), logged as (
  insert into private.translation_attempts(job_id,target_language)
  select id,target_language from claimed returning job_id
 ) select claimed.* from claimed join logged on logged.job_id=claimed.id;
end; $function$;

revoke all on function public.u311_configure_translation_rollout(text,text,text[]) from public,anon,authenticated;
revoke all on function public.u311_complete_translation_course_scan(text,text,integer) from public,anon,authenticated;
revoke all on function public.u311_enqueue_course_database_sources(text,text) from public,anon,authenticated;
grant execute on function public.u311_configure_translation_rollout(text,text,text[]) to service_role;
grant execute on function public.u311_complete_translation_course_scan(text,text,integer) to service_role;
grant execute on function public.u311_enqueue_course_database_sources(text,text) to service_role;

commit;
