-- U3.11: publish QA-passed prompt/support translations into the existing
-- Japanese game overlays. Answer options and answer identity stay in source rows.
begin;

create or replace function private.validate_japanese_quiz_translation_overlay()
returns trigger language plpgsql security definer set search_path='' as $function$
declare
 v_source private.quiz_question_bank%rowtype;
 v_source_ids text[];
 v_overlay_ids text[];
begin
 select * into v_source from private.quiz_question_bank
 where question_id=new.question_id and revision=new.question_revision;
 if not found or v_source.status<>'approved' then
  raise exception 'Japanese Quiz translation requires an approved canonical question' using errcode='23503';
 end if;
 if v_source.options is null then
  if new.option_translations is not null then
   raise exception 'Typed Quiz translations must not add option choices' using errcode='23514';
  end if;
 elsif new.option_translations is not null then
  if pg_catalog.jsonb_typeof(new.option_translations)<>'array'
     or pg_catalog.jsonb_array_length(new.option_translations)<>4 then
   raise exception 'Japanese Quiz option translations must contain four options' using errcode='23514';
  end if;
  select pg_catalog.array_agg(x.value->>'id' order by x.value->>'id') into v_source_ids
  from pg_catalog.jsonb_array_elements(v_source.options) x(value);
  select pg_catalog.array_agg(x.value->>'id' order by x.value->>'id') into v_overlay_ids
  from pg_catalog.jsonb_array_elements(new.option_translations) x(value)
  where pg_catalog.jsonb_typeof(x.value)='object'
   and nullif(pg_catalog.btrim(x.value->>'id'),'') is not null
   and nullif(pg_catalog.btrim(x.value->>'text'),'') is not null;
  if v_overlay_ids is null or pg_catalog.cardinality(v_overlay_ids)<>4
     or v_overlay_ids is distinct from v_source_ids then
   raise exception 'Japanese Quiz option IDs must exactly match the canonical question' using errcode='23514';
  end if;
 end if;
 if tg_op='UPDATE' and old.status='approved' then
  if new.status not in ('approved','retired')
   or new.prompt_text is distinct from old.prompt_text
   or new.explanation_text is distinct from old.explanation_text
   or new.option_translations is distinct from old.option_translations
   or new.translation_revision is distinct from old.translation_revision
   or new.translation_method is distinct from old.translation_method
   or new.automated_qa_status is distinct from old.automated_qa_status
   or new.automated_qa_version is distinct from old.automated_qa_version
   or new.question_id is distinct from old.question_id
   or new.question_revision is distinct from old.question_revision
   or new.target_language_code is distinct from old.target_language_code then
   raise exception 'Approved Japanese Quiz translations are immutable; create a new translation revision' using errcode='55000';
  end if;
 end if;
 if tg_op='UPDATE' then new.updated_at:=pg_catalog.now(); end if;
 return new;
end;
$function$;

create or replace function private.validate_japanese_educationtile_translation_overlay()
returns trigger language plpgsql security definer set search_path='' as $function$
declare
 v_source private.educationtile_question_bank%rowtype;
 v_source_ids text[];
 v_overlay_ids text[];
begin
 select * into v_source from private.educationtile_question_bank
 where question_id=new.question_id and revision=new.question_revision;
 if not found or not private.is_educationtile_source_eligible(v_source.status,v_source.review_status) then
  raise exception 'Japanese EducationTile translation requires an approved source or a Staging preview/pending source' using errcode='23503';
 end if;
 if v_source.question_type='Q' then
  if new.option_translations is not null then
   if pg_catalog.jsonb_typeof(new.option_translations)<>'array'
      or pg_catalog.jsonb_array_length(new.option_translations)<>4 then
    raise exception 'Japanese EducationTile option translations must contain four options' using errcode='23514';
   end if;
   select pg_catalog.array_agg(x.value->>'id' order by x.value->>'id') into v_source_ids
   from pg_catalog.jsonb_array_elements(v_source.options) x(value);
   select pg_catalog.array_agg(x.value->>'id' order by x.value->>'id') into v_overlay_ids
   from pg_catalog.jsonb_array_elements(new.option_translations) x(value)
   where pg_catalog.jsonb_typeof(x.value)='object'
    and nullif(pg_catalog.btrim(x.value->>'id'),'') is not null
    and nullif(pg_catalog.btrim(x.value->>'text'),'') is not null;
   if v_overlay_ids is null or pg_catalog.cardinality(v_overlay_ids)<>4
      or v_overlay_ids is distinct from v_source_ids then
    raise exception 'Japanese EducationTile option IDs must exactly match the canonical question' using errcode='23514';
   end if;
  end if;
 elsif new.option_translations is not null then
  raise exception 'Only multiple-choice EducationTile translations may contain option translations' using errcode='23514';
 end if;
 if tg_op='UPDATE' and old.status='approved' then
  if new.status not in ('approved','retired')
   or new.prompt_text is distinct from old.prompt_text
   or new.hint_text is distinct from old.hint_text
   or new.explanation_text is distinct from old.explanation_text
   or new.option_translations is distinct from old.option_translations
   or new.translation_revision is distinct from old.translation_revision
   or new.translation_method is distinct from old.translation_method
   or new.automated_qa_status is distinct from old.automated_qa_status
   or new.automated_qa_version is distinct from old.automated_qa_version
   or new.question_id is distinct from old.question_id
   or new.question_revision is distinct from old.question_revision
   or new.target_language_code is distinct from old.target_language_code then
   raise exception 'Approved Japanese EducationTile translations are immutable; create a new translation revision' using errcode='55000';
  end if;
 end if;
 if tg_op='UPDATE' then new.updated_at:=pg_catalog.now(); end if;
 return new;
end;
$function$;

drop trigger if exists validate_japanese_quiz_translation_overlay on private.quiz_question_translation_overlays;
create trigger validate_japanese_quiz_translation_overlay
before insert or update on private.quiz_question_translation_overlays
for each row execute function private.validate_japanese_quiz_translation_overlay();

drop trigger if exists validate_japanese_educationtile_translation_overlay on private.educationtile_question_translation_overlays;
create trigger validate_japanese_educationtile_translation_overlay
before insert or update on private.educationtile_question_translation_overlays
for each row execute function private.validate_japanese_educationtile_translation_overlay();

create or replace function private.publish_translation_job(
 p_job_id bigint,p_worker_id text,p_translated_payload jsonb,p_qa_version text,p_provider_profile text
) returns boolean language plpgsql security definer set search_path='' as $function$
declare
 v private.translation_jobs%rowtype;
 n integer;
begin
 select * into v from private.translation_jobs
 where id=p_job_id and status='processing' and locked_by=p_worker_id for update;
 if not found then return false; end if;
 if p_translated_payload is null or pg_catalog.jsonb_typeof(p_translated_payload) not in ('object','array')
  or nullif(pg_catalog.btrim(p_qa_version),'') is null
  or nullif(pg_catalog.btrim(p_provider_profile),'') is null then
  raise exception 'Invalid publication envelope' using errcode='22023';
 end if;
 if exists(select 1 from private.translation_jobs newer
  where newer.content_type=v.content_type and newer.source_id=v.source_id
   and newer.target_language=v.target_language and newer.id>v.id) then
  update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,updated_at=pg_catalog.now()
  where id=v.id;
  return false;
 end if;
 select coalesce(pg_catalog.max(translation_revision),0)+1 into n
 from private.translation_catalogue
 where content_type=v.content_type and source_id=v.source_id
  and source_revision=v.source_revision and target_language=v.target_language;
 insert into private.translation_catalogue values(
  v.content_type,v.source_id,v.source_revision,v.source_hash,v.source_language,v.target_language,
  n,p_translated_payload,'passed',p_qa_version,p_provider_profile,v.prompt_version,pg_catalog.now()
 );

 -- Japanese Quiz and EducationTile readers already consume versioned private
 -- overlay rows. Mirror only prompt/support prose after structural QA passes.
 -- Answer options are intentionally absent: original option IDs, order and
 -- correct-answer identity remain in the canonical source bank.
 if v.target_language='ja' and v.content_type='quiz_question'
  and nullif(pg_catalog.btrim(p_translated_payload->>'prompt'),'') is not null
  and nullif(pg_catalog.btrim(p_translated_payload->>'explanation'),'') is not null
  and exists(select 1 from private.quiz_question_bank q
   where q.question_id=v.source_id and q.revision=v.source_revision::integer and q.status='approved')
  and not exists(select 1 from private.quiz_question_translation_overlays o
   where o.question_id=v.source_id and o.question_revision=v.source_revision::integer
    and o.target_language_code='ja' and o.status='approved') then
  select coalesce(pg_catalog.max(translation_revision),0)+1 into n
  from private.quiz_question_translation_overlays
  where question_id=v.source_id and question_revision=v.source_revision::integer and target_language_code='ja';
  insert into private.quiz_question_translation_overlays(
   question_id,question_revision,target_language_code,translation_revision,
   prompt_text,explanation_text,option_translations,status,automated_qa_status,
   translation_method,automated_qa_version
  ) values(v.source_id,v.source_revision::integer,'ja',n,
   p_translated_payload->>'prompt',p_translated_payload->>'explanation',null,
   'approved','passed','ai_generated',left(p_qa_version,40))
  on conflict do nothing;
 elsif v.target_language='ja' and v.content_type='educationtile_question'
  and nullif(pg_catalog.btrim(p_translated_payload->>'prompt'),'') is not null
  and exists(select 1 from private.educationtile_question_bank q
   where q.question_id=v.source_id and q.revision=v.source_revision::integer
    and private.is_educationtile_source_eligible(q.status,q.review_status))
  and not exists(select 1 from private.educationtile_question_translation_overlays o
   where o.question_id=v.source_id and o.question_revision=v.source_revision::integer
    and o.target_language_code='ja' and o.status='approved') then
  select coalesce(pg_catalog.max(translation_revision),0)+1 into n
  from private.educationtile_question_translation_overlays
  where question_id=v.source_id and question_revision=v.source_revision::integer and target_language_code='ja';
  insert into private.educationtile_question_translation_overlays(
   question_id,question_revision,target_language_code,translation_revision,
   prompt_text,hint_text,explanation_text,option_translations,status,
   automated_qa_status,translation_method,automated_qa_version
  ) values(v.source_id,v.source_revision::integer,'ja',n,
   p_translated_payload->>'prompt',p_translated_payload->>'hint',
   p_translated_payload->>'explanation',null,'approved','passed','ai_generated',left(p_qa_version,40))
  on conflict do nothing;
 end if;

 update private.translation_jobs set status='published',
  validation_result=pg_catalog.jsonb_build_object('passed',true,'qa_version',p_qa_version),
  locked_at=null,locked_by=null,completed_at=pg_catalog.now(),updated_at=pg_catalog.now()
 where id=v.id;
 return true;
end;
$function$;

commit;
