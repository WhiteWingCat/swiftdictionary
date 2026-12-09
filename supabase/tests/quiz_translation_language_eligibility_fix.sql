-- U3.5 Phase 4 regression assertions for selected Chinese Quiz support language.
-- Run after 20261209150000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql.
do $assertions$
declare
  v_availability text := pg_catalog.pg_get_functiondef('private.get_my_chinese_quiz_availability_impl()'::regprocedure);
  v_start text := pg_catalog.pg_get_functiondef('private.start_my_chinese_quiz_impl(text,text,text)'::regprocedure);
begin
  if pg_catalog.strpos(v_availability, 'q.translation_language_code=v_translation') = 0 then
    raise exception 'Chinese Quiz availability must filter by the selected support language';
  end if;
  if pg_catalog.strpos(v_start, 'q.translation_language_code=v_translation') = 0 then
    raise exception 'Chinese Quiz session composition must filter by the selected support language';
  end if;
  if pg_catalog.strpos(v_start, 'p_translation_language not in (''en'',''ms'',''zh'')') = 0 then
    raise exception 'Chinese Quiz start must explicitly allow Malaysian Malay as a support language';
  end if;
  if pg_catalog.strpos(v_start, 'v_translation in (''en'',''ms'')') = 0 then
    raise exception 'English and Malay sessions must include a fresh support-language translation item';
  end if;
  if pg_catalog.has_function_privilege('anon','private.start_my_chinese_quiz_impl(text,text,text)','EXECUTE')
     or pg_catalog.has_function_privilege('anon','private.get_my_chinese_quiz_availability_impl()','EXECUTE') then
    raise exception 'Anonymous role must not execute private Chinese Quiz implementation functions';
  end if;
  if not pg_catalog.has_function_privilege('authenticated','private.start_my_chinese_quiz_impl(text,text,text)','EXECUTE')
     or not pg_catalog.has_function_privilege('authenticated','private.get_my_chinese_quiz_availability_impl()','EXECUTE') then
    raise exception 'Authenticated role is missing Chinese Quiz implementation grants';
  end if;
  if pg_catalog.has_function_privilege('anon','public.start_my_quiz(text,text,text)','EXECUTE') then
    raise exception 'Anonymous role must not execute the public Quiz start RPC';
  end if;
  if not pg_catalog.has_function_privilege('authenticated','public.start_my_quiz(text,text,text)','EXECUTE') then
    raise exception 'Authenticated role is missing the public Quiz start RPC';
  end if;
end;
$assertions$;
