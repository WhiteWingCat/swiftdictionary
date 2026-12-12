do $assert$
declare l int; t int; a int; d int; zh int; ms int; fn text;
begin
 select count(*) into l from private.learning_content_catalog where language_code='en' and activity_type='permanent_lesson' and is_active;
 select count(*) into t from private.learning_content_catalog where language_code='en' and activity_type='daily_topic' and is_active;
 select count(*) into a from private.learning_content_catalog where language_code='en' and activity_type='daily_application' and is_active;
 select count(*) into d from private.learning_content_catalog where language_code='en' and activity_type='daily_discovery' and is_active;
 select count(*) into zh from private.learning_content_catalog where language_code='zh' and activity_type='daily_discovery' and is_active;
 select count(*) into ms from private.learning_content_catalog where language_code='ms' and activity_type='daily_discovery' and is_active;
 if (l,t,a,d)<>(72,56,50,186) then raise exception 'Expected English catalogue 72/56/50/186; found %/%/%/%',l,t,a,d; end if;
 if zh<>93 or ms<>93 then raise exception 'Expected existing Chinese/Malay Discovery pools to remain 93; found zh %, ms %',zh,ms; end if;
 select pg_get_functiondef('private.is_approved_learning_content(text,text,text,text,text,text)'::regprocedure) into fn;
 if position('v_expected_pool_size:=case when p_language_code=''en'' then 186 else 93 end' in fn)=0 or position('v_discovery_pool_size<>v_expected_pool_size' in fn)=0 then
  raise exception 'Daily Discovery approval RPC does not enforce the 186-item pool';
 end if;
 if has_function_privilege('anon','private.is_approved_learning_content(text,text,text,text,text,text)','execute') then
  raise exception 'anon unexpectedly has execute privilege on the private approval function';
 end if;
 if not has_function_privilege('authenticated','private.is_approved_learning_content(text,text,text,text,text,text)','execute') then
  raise exception 'authenticated role is missing execute privilege on the private approval function';
 end if;
end;
$assert$;

-- Regression also protects the original Chinese and Malay 93-word rotation pools.


set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $runtime$
declare v_lang record; v_pool_size integer; v_first_order integer; v_slug text; v_allowed boolean;
begin
 for v_lang in select * from (values ('en',186),('zh',93),('ms',93)) as pools(language_code,pool_size)
 loop
  v_pool_size:=v_lang.pool_size;
  v_first_order:=pg_catalog.mod(pg_catalog.mod((((pg_catalog.now() at time zone 'UTC')::date-date '2026-11-15')*3),v_pool_size)+v_pool_size,v_pool_size)+1;
  select c.content_id into v_slug from private.learning_content_catalog c
   where c.activity_type='daily_discovery' and c.language_code=v_lang.language_code
    and c.is_active and c.rotation_order=v_first_order;
  if v_slug is null then raise exception 'Missing first scheduled % Discovery word at order %',v_lang.language_code,v_first_order; end if;
  v_allowed:=private.is_approved_learning_content(
   'daily_discovery',v_slug||':'||to_char((pg_catalog.now() at time zone 'UTC')::date,'YYYY-MM-DD'),
   null,null,v_lang.language_code,'daily'
  );
  if not v_allowed then raise exception 'Authenticated Daily Discovery approval failed for %',v_lang.language_code; end if;
 end loop;
end;
$runtime$;
reset role;
