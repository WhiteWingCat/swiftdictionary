-- U3.10: select only EducationTile source rows with a complete approved Japanese overlay.
-- This preserves source question identity and answer language while storing ja on the session.
begin;

CREATE OR REPLACE FUNCTION private.present_my_educationtile_question_impl(p_session_id uuid, p_position smallint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid(); v_session private.educationtile_sessions%rowtype;
 v_tile private.educationtile_tiles%rowtype; v_type text; v_q private.educationtile_question_bank%rowtype;
 v_bank_translation text;
 v_token uuid; v_options jsonb; v_preferred_source text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_session_id is null or p_position not between 1 and 9 then
  raise exception 'Invalid EducationTile tile selection' using errcode='22023';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
 select * into v_session from private.educationtile_sessions
 where id=p_session_id and user_id=v_user for update;
 if not found or v_session.status<>'active' then
  raise exception 'EducationTile session is not active' using errcode='P0002';
 end if;
 v_bank_translation:=case when v_session.translation_language_code='ja'
  then v_session.learning_language_code else v_session.translation_language_code end;
 if exists(select 1 from private.educationtile_tiles
  where session_id=p_session_id and user_id=v_user and state='question_open') then
  raise exception 'Another EducationTile question is already open' using errcode='P0001';
 end if;
 select * into v_tile from private.educationtile_tiles
 where session_id=p_session_id and user_id=v_user and position=p_position for update;
 if not found or v_tile.state<>'available' then
  raise exception 'This tile is not available' using errcode='P0001';
 end if;
 -- Sample the preferred source on each presentation; exposure count is the primary sort,
 -- while this 80/20 preference breaks ties between equally-served questions.
 v_preferred_source:=case when pg_catalog.random()<0.8 then 'educationtile_original' else 'reused' end;
 if v_tile.tile_type='R' then
  select types.question_type into v_type
  from (values ('Q'),('T'),('L'),('B')) types(question_type)
  where exists(select 1 from private.educationtile_question_bank q
   where q.learning_language_code=v_session.learning_language_code
    and q.translation_language_code=v_bank_translation
    and q.content_version=v_session.content_version and q.question_type=types.question_type
    and private.is_educationtile_source_eligible(q.status,q.review_status)
     and (v_session.mode='endless' or q.difficulty=v_session.mode)
    and (v_session.translation_language_code<>'ja' or exists(
     select 1 from private.educationtile_question_translation_overlays ja
     where ja.question_id=q.question_id and ja.question_revision=q.revision
      and ja.target_language_code='ja' and ja.status='approved'))
    and not exists(select 1 from private.educationtile_question_uses u
     where u.session_id=p_session_id and u.question_id=q.question_id and u.question_revision=q.revision))
  order by pg_catalog.random() limit 1;
 else v_type:=v_tile.tile_type;
 end if;
 if v_type is null then
  update private.educationtile_sessions set status='technical_stop',ended_at=pg_catalog.now(),
   elapsed_seconds=greatest(0,extract(epoch from (pg_catalog.now()-started_at))::integer),
   updated_at=pg_catalog.now() where id=p_session_id and user_id=v_user;
  return pg_catalog.jsonb_build_object('status','technical_stop','reason','question_pool_exhausted','settled',false);
 end if;
 select q.* into v_q from private.educationtile_question_bank q
 left join private.educationtile_question_exposure e
  on e.user_id=v_user and e.question_id=q.question_id and e.question_revision=q.revision
 where q.learning_language_code=v_session.learning_language_code
  and q.translation_language_code=v_bank_translation
  and q.content_version=v_session.content_version and q.question_type=v_type
  and private.is_educationtile_source_eligible(q.status,q.review_status)
     and (v_session.mode='endless' or q.difficulty=v_session.mode)
  and (v_session.translation_language_code<>'ja' or exists(
   select 1 from private.educationtile_question_translation_overlays ja
   where ja.question_id=q.question_id and ja.question_revision=q.revision
    and ja.target_language_code='ja' and ja.status='approved'))
  and not exists(select 1 from private.educationtile_question_uses u
   where u.session_id=p_session_id and u.question_id=q.question_id and u.question_revision=q.revision)
 order by coalesce(e.served_count,0),
  case when v_preferred_source='educationtile_original' and q.source_kind='educationtile_original' then 0
   when v_preferred_source='reused' and q.source_kind in ('lesson_reuse','quiz_reuse') then 0 else 1 end,
  e.last_served_at nulls first,pg_catalog.random()
 limit 1;
 if not found then
  update private.educationtile_sessions set status='technical_stop',ended_at=pg_catalog.now(),
   elapsed_seconds=greatest(0,extract(epoch from (pg_catalog.now()-started_at))::integer),
   updated_at=pg_catalog.now() where id=p_session_id and user_id=v_user;
  return pg_catalog.jsonb_build_object('status','technical_stop','reason','question_pool_exhausted','settled',false);
 end if;
 v_token:=pg_catalog.gen_random_uuid();
 insert into private.educationtile_question_uses(session_id,user_id,question_id,question_revision,tile_position)
 values(p_session_id,v_user,v_q.question_id,v_q.revision,p_position);
 insert into private.educationtile_question_exposure(user_id,question_id,question_revision,served_count,last_served_at)
 values(v_user,v_q.question_id,v_q.revision,1,pg_catalog.now())
 on conflict(user_id,question_id,question_revision) do update
 set served_count=private.educationtile_question_exposure.served_count+1,last_served_at=excluded.last_served_at;
 update private.educationtile_tiles set state='question_open',current_question_id=v_q.question_id,
  current_question_revision=v_q.revision,attempt_token=v_token,presented_at=pg_catalog.now(),
  answered_at=null,updated_at=pg_catalog.now()
 where session_id=p_session_id and position=p_position and user_id=v_user;
 v_options:=case when v_q.question_type='Q' then
  (select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object('id',opt->>'id','text',opt->>'text'))
   from pg_catalog.jsonb_array_elements(v_q.options) opt) else null end;
 return pg_catalog.jsonb_build_object('session_id',p_session_id,'position',p_position,
  'tile_type',v_tile.tile_type,'question_type',v_q.question_type,'question_id',v_q.question_id,
  'attempt_token',v_token,'prompt',v_q.prompt_learning,'translation_prompt',v_q.prompt_translation,
  'hint',v_q.hint_learning,'translation_hint',v_q.hint_translation,'options',v_options,
  'answer_language_code',v_q.answer_language_code,'explanation',v_q.explanation_learning,
  'translation_explanation',v_q.explanation_translation);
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
  v_overlay jsonb;
  v_tiles jsonb:='[]'::jsonb;
  v_options jsonb;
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
  if coalesce(p_payload->>'translation_language_code',v_session_translation)<>'ja' then
    return p_payload;
  end if;

  if pg_catalog.jsonb_typeof(p_payload->'tiles')='array' then
    for v_tile in select value from pg_catalog.jsonb_array_elements(p_payload->'tiles')
    loop
      v_question:=v_tile->'question';
      if pg_catalog.jsonb_typeof(v_question)='object' then
        v_position:=(v_tile->>'position')::integer;
        select t.current_question_id,t.current_question_revision
          into v_question_id,v_revision
        from private.educationtile_tiles t
        where t.session_id=v_session_id and t.user_id=auth.uid()
          and t.position=v_position;
        v_overlay:=private.get_japanese_educationtile_translation(v_question_id,v_revision);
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
        v_tile:=pg_catalog.jsonb_set(v_tile,'{question}',v_question,true);
      end if;
      v_tiles:=v_tiles||pg_catalog.jsonb_build_array(v_tile);
    end loop;
    v_result:=pg_catalog.jsonb_set(v_result,'{tiles}',v_tiles,true);
    return v_result;
  end if;

  if p_payload ? 'question_id' and p_payload ? 'position' then
    v_position:=(p_payload->>'position')::integer;
    select t.current_question_id,t.current_question_revision
      into v_question_id,v_revision
    from private.educationtile_tiles t
    where t.session_id=v_session_id and t.user_id=auth.uid()
      and t.position=v_position;
    v_overlay:=private.get_japanese_educationtile_translation(v_question_id,v_revision);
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
    return v_result;
  end if;

  return v_result;
end;
$function$;

commit;
