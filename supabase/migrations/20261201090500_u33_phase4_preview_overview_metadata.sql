-- U3.3 Phase 4: explicitly label the authenticated Games overview when the selected
-- course/translation is running pending-review staging preview content.
do $migration$
declare v_def text;
begin
 select pg_catalog.pg_get_functiondef('private.get_my_games_overview_impl()'::regprocedure) into v_def;
 v_def:=replace(
  v_def,
  '''content_version'',v_version',
  '''content_version'',v_version,
      ''preview_only'',exists(select 1 from private.educationtile_question_bank p
        where p.learning_language_code=v_learning and p.translation_language_code=v_translation
          and p.content_version=v_version and p.status=''preview''),
      ''review_status'',case when exists(select 1 from private.educationtile_question_bank p
        where p.learning_language_code=v_learning and p.translation_language_code=v_translation
          and p.content_version=v_version and p.status=''preview'')
        then ''pending'' else null end,
      ''preview_question_count'',(select pg_catalog.count(*)::integer
        from private.educationtile_question_bank p
        where p.learning_language_code=v_learning and p.translation_language_code=v_translation
          and p.content_version=v_version and p.status=''preview'')'
 );
 if v_def not like '%preview_question_count%' then
  raise exception 'Could not add preview metadata to Games overview';
 end if;
 execute v_def;
end
$migration$;
