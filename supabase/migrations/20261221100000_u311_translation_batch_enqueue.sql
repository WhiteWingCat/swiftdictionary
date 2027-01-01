begin;

create or replace function public.u311_enqueue_translation_jobs_batch(p_jobs jsonb)
returns integer
language plpgsql
security definer
set search_path=''
as $function$
declare
 v_job jsonb;
 v_count integer:=0;
begin
 if p_jobs is null or pg_catalog.jsonb_typeof(p_jobs)<>'array'
   or pg_catalog.jsonb_array_length(p_jobs)<1
   or pg_catalog.jsonb_array_length(p_jobs)>20 then
  raise exception 'Translation enqueue batch must contain 1 to 20 records'
   using errcode='22023';
 end if;

 for v_job in select value from pg_catalog.jsonb_array_elements(p_jobs) loop
  if pg_catalog.jsonb_typeof(v_job)<>'object' then
   raise exception 'Translation enqueue batch item must be an object'
    using errcode='22023';
  end if;
  v_count:=v_count+private.enqueue_translation_jobs(
   v_job->>'content_type',
   v_job->>'source_id',
   v_job->>'source_revision',
   v_job->>'source_language',
   v_job->'payload',
   coalesce(v_job->>'schema_version','1'),
   coalesce(v_job->>'prompt_version','u3.11-1')
  );
 end loop;
 return v_count;
end;
$function$;

revoke all on function public.u311_enqueue_translation_jobs_batch(jsonb)
 from public,anon,authenticated;
grant execute on function public.u311_enqueue_translation_jobs_batch(jsonb)
 to service_role;

commit;
