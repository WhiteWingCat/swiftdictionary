-- U3.11: expose immutable game-source revisions to the read-only published catalogue client.
-- The existing Japanese snapshot/overlay behavior remains unchanged.
begin;

CREATE OR REPLACE FUNCTION private.quiz_session_payload(p_session_id uuid, p_include_review boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid:=auth.uid();
  v_session private.quiz_sessions%rowtype;
  v_payload jsonb;
begin
  if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
  select * into v_session from private.quiz_sessions s
  where s.id=p_session_id and s.user_id=v_user;
  if not found then raise exception 'Quiz session not found' using errcode='P0002'; end if;
  if p_include_review and v_session.status<>'completed' then
    raise exception 'Only completed Quizzes can be reviewed' using errcode='42501';
  end if;
  if v_session.translation_language_code='ja' and exists(
    select 1 from private.quiz_session_questions sq
    where sq.session_id=v_session.id and sq.user_id=v_user
      and not exists(select 1 from private.quiz_question_translation_overlays ja
        where ja.question_id=sq.question_id and ja.question_revision=sq.question_revision
          and ja.target_language_code='ja' and ja.translation_revision=sq.translation_revision_snapshot
          and ja.status in ('approved','retired'))
  ) then raise exception 'Japanese Quiz translation is incomplete for this saved session' using errcode='P0001'; end if;
  select pg_catalog.jsonb_build_object(
    'session_id',v_session.id,'difficulty',v_session.difficulty,'status',v_session.status,
    'question_count',v_session.question_count,'current_position',v_session.current_position,
    'learning_language_code',v_session.learning_language_code,
    'translation_language_code',v_session.translation_language_code,
    'source_composition',v_session.source_composition,'started_at',v_session.started_at,
    'completed_at',v_session.completed_at,
    'correct_count',case when v_session.status='completed' then v_session.correct_count else null end,
    'percentage',case when v_session.status='completed' then v_session.percentage else null end,
    'questions',coalesce(pg_catalog.jsonb_agg(
      pg_catalog.jsonb_build_object(
        'question_id',q.question_id,'question_revision',q.question_revision::text,'source_lesson_id',q.source_lesson_id,
        'topic_id',q.topic_id,'source_difficulty',q.source_difficulty,
        'question_type',q.question_type_snapshot,
        'answer_language_code',q.answer_language_code_snapshot,
        'learning_language_code',q.learning_language_code_snapshot,
        'learning_objective_id',q.learning_objective_id_snapshot,
        'position',q.position,'prompt_learning',q.prompt_learning_snapshot,
        'prompt_translation',case when v_session.translation_language_code='ja' then ja.prompt_text else q.prompt_translation_snapshot end,'prompt_pinyin',q.prompt_pinyin_snapshot,
        'options',(select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
          'id',o.value->>'id','learning_text',o.value->>'learning_text',
          'translation_text',case when v_session.translation_language_code='ja' then (select ja_option.value->>'text' from pg_catalog.jsonb_array_elements(ja.option_translations) ja_option(value) where ja_option.value->>'id'=o.value->>'id') else o.value->>'translation_text' end
        ) order by pg_catalog.array_position(q.option_order,o.value->>'id'))
          from pg_catalog.jsonb_array_elements(q.options_snapshot) as o(value)),
        'selected_option_id',q.selected_option_id,
        'is_answered',q.answered_at is not null
      ) || case when p_include_review then
        case when q.question_type_snapshot='fill_blank' then pg_catalog.jsonb_build_object(
          'is_correct',q.typed_is_correct,
          'typed_expected_answer',typed_key.expected_answer,
          'explanation_learning',q.explanation_learning_snapshot,
          'explanation_translation',case when v_session.translation_language_code='ja' then ja.explanation_text else q.explanation_translation_snapshot end,
          'explanation_pinyin',q.explanation_pinyin_snapshot
        ) else pg_catalog.jsonb_build_object(
          'correct_option_id',q.correct_option_id_snapshot,
          'is_correct',q.selected_option_id=q.correct_option_id_snapshot,
          'explanation_learning',q.explanation_learning_snapshot,
          'explanation_translation',case when v_session.translation_language_code='ja' then ja.explanation_text else q.explanation_translation_snapshot end,
          'explanation_pinyin',q.explanation_pinyin_snapshot
        ) end
      else '{}'::jsonb end
      order by q.position
    ),'[]'::jsonb)
  ) into v_payload
  from private.quiz_session_questions q
  left join private.quiz_session_typed_answer_keys typed_key
    on typed_key.session_question_id=q.id
  left join private.quiz_question_translation_overlays ja
    on ja.question_id=q.question_id and ja.question_revision=q.question_revision
   and ja.target_language_code='ja' and ja.translation_revision=q.translation_revision_snapshot
   and ja.status in ('approved','retired')
  where q.session_id=v_session.id and q.user_id=v_user;
  return v_payload;
end;
$function$;

create or replace function private.apply_japanese_educationtile_translation(p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_result jsonb:=p_payload;
  v_session_id uuid;
  v_session_translation text;
  v_tile jsonb;
  v_question jsonb;
  v_position integer;
  v_question_id text;
  v_revision integer;
  v_translation_revision integer;
  v_overlay jsonb;
  v_tiles jsonb:='[]'::jsonb;
  v_options jsonb;
  v_is_japanese boolean;
begin
  if p_payload is null then return null; end if;
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;
  v_session_id:=nullif(p_payload->>'session_id','')::uuid;
  if v_session_id is null then
    raise exception 'Japanese EducationTile payload is missing its session identity'
      using errcode='22023';
  end if;

  select s.translation_language_code into v_session_translation
  from private.educationtile_sessions s
  where s.id=v_session_id and s.user_id=auth.uid();
  if not found then raise exception 'EducationTile session not found' using errcode='P0002'; end if;
  v_is_japanese:=coalesce(p_payload->>'translation_language_code',v_session_translation)='ja';

  if pg_catalog.jsonb_typeof(p_payload->'tiles')='array' then
    for v_tile in select value from pg_catalog.jsonb_array_elements(p_payload->'tiles')
    loop
      v_question:=v_tile->'question';
      if pg_catalog.jsonb_typeof(v_question)='object' then
        v_position:=(v_tile->>'position')::integer;
        select t.current_question_id,t.current_question_revision,t.current_translation_revision
          into v_question_id,v_revision,v_translation_revision
        from private.educationtile_tiles t
        where t.session_id=v_session_id and t.user_id=auth.uid()
          and t.position=v_position;
        v_question:=pg_catalog.jsonb_set(v_question,'{question_id}',pg_catalog.to_jsonb(v_question_id),true);
        v_question:=pg_catalog.jsonb_set(v_question,'{question_revision}',pg_catalog.to_jsonb(v_revision::text),true);
        if v_is_japanese then
          v_overlay:=private.get_japanese_educationtile_translation_revision(v_question_id,v_revision,v_translation_revision);
        if v_overlay is null then
          raise exception 'Japanese EducationTile translation is unavailable for an active question'
            using errcode='P0001';
        end if;
        v_question:=pg_catalog.jsonb_set(v_question,'{translation_prompt}',pg_catalog.to_jsonb(v_overlay->>'prompt_text'),true);
        v_question:=pg_catalog.jsonb_set(v_question,'{prompt_translation}',pg_catalog.to_jsonb(v_overlay->>'prompt_text'),true);
        v_question:=pg_catalog.jsonb_set(v_question,'{translation_hint}',coalesce(pg_catalog.to_jsonb(v_overlay->>'hint_text'),'null'::jsonb),true);
        v_question:=pg_catalog.jsonb_set(v_question,'{hint_translation}',coalesce(pg_catalog.to_jsonb(v_overlay->>'hint_text'),'null'::jsonb),true);
        v_question:=pg_catalog.jsonb_set(v_question,'{translation_explanation}',coalesce(pg_catalog.to_jsonb(v_overlay->>'explanation_text'),'null'::jsonb),true);
        v_question:=pg_catalog.jsonb_set(v_question,'{explanation_translation}',coalesce(pg_catalog.to_jsonb(v_overlay->>'explanation_text'),'null'::jsonb),true);
        if pg_catalog.jsonb_typeof(v_overlay->'option_translations')='array' then
          select pg_catalog.jsonb_agg(
            pg_catalog.jsonb_build_object(
              'id',source_option.value->>'id',
              'text',source_option.value->>'text',
              'translation_text',translated_option.value->>'text'
            ) order by source_option.ordinality
          ) into v_options
          from pg_catalog.jsonb_array_elements(v_question->'options') with ordinality source_option(value,ordinality)
          join pg_catalog.jsonb_array_elements(v_overlay->'option_translations') translated_option(value)
            on translated_option.value->>'id'=source_option.value->>'id';
          v_question:=pg_catalog.jsonb_set(v_question,'{options}',coalesce(v_options,'[]'::jsonb),true);
        end if;
        end if;
        v_tile:=pg_catalog.jsonb_set(v_tile,'{question}',v_question,true);
      end if;
      v_tiles:=v_tiles||pg_catalog.jsonb_build_array(v_tile);
    end loop;
    v_result:=pg_catalog.jsonb_set(v_result,'{tiles}',v_tiles,true);
    return v_result;
  end if;

  if p_payload ? 'question_id' and p_payload ? 'position' then
    v_position:=(p_payload->>'position')::integer;
    select t.current_question_id,t.current_question_revision,t.current_translation_revision
      into v_question_id,v_revision,v_translation_revision
    from private.educationtile_tiles t
    where t.session_id=v_session_id and t.user_id=auth.uid()
      and t.position=v_position;
    v_result:=pg_catalog.jsonb_set(v_result,'{question_id}',pg_catalog.to_jsonb(v_question_id),true);
    v_result:=pg_catalog.jsonb_set(v_result,'{question_revision}',pg_catalog.to_jsonb(v_revision::text),true);
    if v_is_japanese then
      v_overlay:=private.get_japanese_educationtile_translation_revision(v_question_id,v_revision,v_translation_revision);
    if v_overlay is null then
      raise exception 'Japanese EducationTile translation is unavailable for this question'
        using errcode='P0001';
    end if;
    v_result:=pg_catalog.jsonb_set(v_result,'{translation_prompt}',pg_catalog.to_jsonb(v_overlay->>'prompt_text'),true);
    v_result:=pg_catalog.jsonb_set(v_result,'{translation_hint}',coalesce(pg_catalog.to_jsonb(v_overlay->>'hint_text'),'null'::jsonb),true);
    v_result:=pg_catalog.jsonb_set(v_result,'{translation_explanation}',coalesce(pg_catalog.to_jsonb(v_overlay->>'explanation_text'),'null'::jsonb),true);
    if pg_catalog.jsonb_typeof(v_overlay->'option_translations')='array' then
      select pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_object(
          'id',source_option.value->>'id',
          'text',source_option.value->>'text',
          'translation_text',translated_option.value->>'text'
        ) order by source_option.ordinality
      ) into v_options
      from pg_catalog.jsonb_array_elements(v_result->'options') with ordinality source_option(value,ordinality)
      join pg_catalog.jsonb_array_elements(v_overlay->'option_translations') translated_option(value)
        on translated_option.value->>'id'=source_option.value->>'id';
      v_result:=pg_catalog.jsonb_set(v_result,'{options}',coalesce(v_options,'[]'::jsonb),true);
    end if;
    end if;
    return v_result;
  end if;

  return v_result;
end;
$function$;

commit;
