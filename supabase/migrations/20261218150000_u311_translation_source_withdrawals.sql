-- U3.11 source withdrawal reconciliation.
-- Removes deleted/withdrawn source records from the active course inventory,
-- supersedes outstanding jobs and removes obsolete public translation overlays.
begin;

create or replace function private.withdraw_translation_source(
 p_content_type text,p_source_id text,p_source_language text
) returns integer language plpgsql security definer set search_path='' as $function$
declare v_count integer;
begin
 if p_content_type not in ('dictionary_entry','lesson','daily_learning_item','flashcard_item','quiz_question','educationtile_question')
  or nullif(btrim(p_source_id),'') is null
  or not exists(select 1 from public.languages where code=p_source_language) then
  raise exception 'Invalid translation source withdrawal identity' using errcode='22023';
 end if;

 update private.translation_jobs set status='superseded',locked_at=null,locked_by=null,updated_at=now()
 where content_type=p_content_type and source_id=p_source_id and source_language=p_source_language
  and status in ('queued','failed','processing');
 get diagnostics v_count=row_count;

 delete from private.translation_course_sources
 where content_type=p_content_type and source_id=p_source_id and source_language=p_source_language;

 delete from private.translation_catalogue
 where content_type=p_content_type and source_id=p_source_id and source_language=p_source_language;

 if p_content_type='quiz_question' then
  delete from private.quiz_question_translation_overlays where question_id=p_source_id
   and automated_qa_version like 'u3.11-local-%';
 elsif p_content_type='educationtile_question' then
  delete from private.educationtile_question_translation_overlays where question_id=p_source_id
   and automated_qa_version like 'u3.11-local-%';
 end if;
 return v_count;
end; $function$;
revoke all on function private.withdraw_translation_source(text,text,text) from public,anon,authenticated;

create or replace function public.u311_withdraw_translation_sources(p_sources jsonb)
returns integer language plpgsql security definer set search_path='' as $function$
declare v_item jsonb; v_total integer:=0; v_count integer;
begin
 if jsonb_typeof(p_sources)<>'array' or jsonb_array_length(p_sources)<1 or jsonb_array_length(p_sources)>20 then
  raise exception 'Withdrawal batch must contain 1 to 20 records' using errcode='22023';
 end if;
 for v_item in select value from jsonb_array_elements(p_sources) loop
  if jsonb_typeof(v_item)<>'object'
   or jsonb_object_length(v_item)<>3
   or not (v_item ?& array['content_type','source_id','source_language'])
   or jsonb_typeof(v_item->'content_type')<>'string'
   or jsonb_typeof(v_item->'source_id')<>'string'
   or jsonb_typeof(v_item->'source_language')<>'string' then
   raise exception 'Invalid source withdrawal record' using errcode='22023';
  end if;
  v_count:=private.withdraw_translation_source(
   v_item->>'content_type',v_item->>'source_id',v_item->>'source_language'
  );
  v_total:=v_total+v_count;
 end loop;
 return v_total;
end; $function$;
revoke all on function public.u311_withdraw_translation_sources(jsonb) from public,anon,authenticated;
grant execute on function public.u311_withdraw_translation_sources(jsonb) to service_role;

create or replace function private.withdraw_deleted_quiz_translation_source()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if old.status='approved' then
  perform private.withdraw_translation_source('quiz_question',old.question_id,old.learning_language_code);
 end if;
 return old;
end; $function$;
revoke all on function private.withdraw_deleted_quiz_translation_source() from public,anon,authenticated;
drop trigger if exists u311_withdraw_deleted_quiz_translation_source on private.quiz_question_bank;
create trigger u311_withdraw_deleted_quiz_translation_source
after delete on private.quiz_question_bank for each row
execute function private.withdraw_deleted_quiz_translation_source();

create or replace function private.withdraw_deleted_educationtile_translation_source()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if private.is_educationtile_source_eligible(old.status,old.review_status) then
  perform private.withdraw_translation_source('educationtile_question',old.question_id,old.learning_language_code);
 end if;
 return old;
end; $function$;
revoke all on function private.withdraw_deleted_educationtile_translation_source() from public,anon,authenticated;
drop trigger if exists u311_withdraw_deleted_educationtile_translation_source on private.educationtile_question_bank;
create trigger u311_withdraw_deleted_educationtile_translation_source
after delete on private.educationtile_question_bank for each row
execute function private.withdraw_deleted_educationtile_translation_source();

-- Status-based withdrawal also removes already-published overlays/catalogue rows.
create or replace function private.withdraw_retired_quiz_translation_source()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if old.status='approved' and new.status<>'approved' then
  perform private.withdraw_translation_source('quiz_question',old.question_id,old.learning_language_code);
 end if;
 return new;
end; $function$;
revoke all on function private.withdraw_retired_quiz_translation_source() from public,anon,authenticated;
drop trigger if exists u311_withdraw_retired_quiz_translation_source on private.quiz_question_bank;
create trigger u311_withdraw_retired_quiz_translation_source
after update of status on private.quiz_question_bank for each row
execute function private.withdraw_retired_quiz_translation_source();

create or replace function private.withdraw_retired_educationtile_translation_source()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 if private.is_educationtile_source_eligible(old.status,old.review_status)
  and not private.is_educationtile_source_eligible(new.status,new.review_status) then
  perform private.withdraw_translation_source('educationtile_question',old.question_id,old.learning_language_code);
 end if;
 return new;
end; $function$;
revoke all on function private.withdraw_retired_educationtile_translation_source() from public,anon,authenticated;
drop trigger if exists u311_withdraw_retired_educationtile_translation_source on private.educationtile_question_bank;
create trigger u311_withdraw_retired_educationtile_translation_source
after update of status,review_status on private.educationtile_question_bank for each row
execute function private.withdraw_retired_educationtile_translation_source();

commit;
