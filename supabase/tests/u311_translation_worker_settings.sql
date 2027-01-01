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
 set local_worker_enabled=true,source_enqueue_enabled=true,daily_budget=9000,updated_at=now()
 where singleton;
 select public.u311_get_translation_worker_settings() into v;
 if v->>'local_worker_enabled'<>'true'
  or v->>'source_enqueue_enabled'<>'true'
  or (v->>'daily_budget')::integer<>9000 then
  raise exception 'Worker settings RPC did not return the operator-controlled budget';
 end if;

 begin
  update private.translation_worker_settings set daily_budget=9001 where singleton;
  raise exception 'Worker daily budget must reject values above 9000';
 exception when check_violation then
  null;
 end;

 begin
  perform 1 from private.claim_translation_jobs('batch-cap-test',10,0);
  begin
   perform 1 from private.claim_translation_jobs('batch-cap-test',11,0);
   raise exception 'Worker claim batch must reject values above 10';
  exception when invalid_parameter_value then
   null;
  end;
 end;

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
