begin;

do $test$
declare v jsonb;
begin
 select public.u311_get_translation_worker_settings() into v;
 if v->>'local_worker_enabled'<>'false'
  or v->>'source_enqueue_enabled'<>'false'
  or (v->>'daily_budget')::integer<>0 then
  raise exception 'Worker settings must default to fully disabled with zero budget';
 end if;

 update private.translation_worker_settings
 set local_worker_enabled=true,source_enqueue_enabled=true,daily_budget=500,updated_at=now()
 where singleton;
 select public.u311_get_translation_worker_settings() into v;
 if v->>'local_worker_enabled'<>'true'
  or v->>'source_enqueue_enabled'<>'true'
  or (v->>'daily_budget')::integer<>500 then
  raise exception 'Worker settings RPC did not return the operator-controlled budget';
 end if;

 do $budget_limit$
begin
  update private.translation_worker_settings set daily_budget=501 where singleton;
  raise exception 'Worker daily budget must reject values above 500';
exception when check_violation then
  null;
end;
$budget_limit$;

 update private.translation_worker_settings
 set local_worker_enabled=false,source_enqueue_enabled=false,daily_budget=0,updated_at=now()
 where singleton;
 select public.u311_get_translation_worker_settings() into v;
 if v->>'local_worker_enabled'<>'false'
  or v->>'source_enqueue_enabled'<>'false'
  or (v->>'daily_budget')::integer<>0 then
  raise exception 'Worker settings could not be returned to the disabled state';
 end if;
end;
$test$;

rollback;
