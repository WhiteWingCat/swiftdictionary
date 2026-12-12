do $assert$
declare l int; t int; a int; d int; fn text;
begin
 select count(*) into l from private.learning_content_catalog where language_code='en' and activity_type='permanent_lesson' and is_active;
 select count(*) into t from private.learning_content_catalog where language_code='en' and activity_type='daily_topic' and is_active;
 select count(*) into a from private.learning_content_catalog where language_code='en' and activity_type='daily_application' and is_active;
 select count(*) into d from private.learning_content_catalog where language_code='en' and activity_type='daily_discovery' and is_active;
 if (l,t,a,d)<>(72,56,50,186) then raise exception 'Expected English catalogue 72/56/50/186; found %/%/%/%',l,t,a,d; end if;
 select pg_get_functiondef('private.is_approved_learning_content(text,text,text,text,text,text)'::regprocedure) into fn;
 if position('between 1 and 186' in fn)=0 or position('v_discovery_pool_size<>186' in fn)=0 then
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
