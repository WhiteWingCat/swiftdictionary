-- U3.10 EducationTile Japanese target runtime.
-- Source question identity, answer language and answer-key columns remain canonical/private.
begin;

alter table private.educationtile_sessions
  drop constraint if exists educationtile_sessions_translation_language_code_check;
alter table private.educationtile_sessions
  add constraint educationtile_sessions_translation_language_code_check
  check (translation_language_code = any(array['en'::text,'zh'::text,'ms'::text,'ja'::text]))
  not valid;
alter table private.educationtile_sessions
  validate constraint educationtile_sessions_translation_language_code_check;

CREATE OR REPLACE FUNCTION private.start_my_educationtile_game_impl(p_mode text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid(); v_learning text; v_translation text; v_bank_translation text; v_plan text;
 v_entitlement_status text; v_from timestamptz; v_until timestamptz;
 v_limit integer; v_used integer; v_version text; v_id uuid; v_target integer;
 v_counts jsonb; v_timezone text; v_missing integer;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_mode not in ('beginner','intermediate','advanced','endless') then
  raise exception 'Invalid EducationTile mode' using errcode='22023';
 end if;
 v_target:=case p_mode when 'beginner' then 10 when 'intermediate' then 15
  when 'advanced' then 20 else 100 end;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
 select coalesce(learning_language,'en'),coalesce(translation_language,'zh')
 into v_learning,v_translation from public.user_preferences where user_id=v_user;
 v_learning:=coalesce(v_learning,'en'); v_translation:=coalesce(v_translation,'zh');
 if v_learning not in ('en','zh','ms') or v_translation not in ('en','zh','ms','ja')
    or not exists(select 1 from public.languages l where l.code=v_translation and (l.is_active or l.code='ja')) then
  raise exception 'Unsupported course or translation language' using errcode='22023';
 end if;
 v_bank_translation:=case when v_translation='ja' then v_learning else v_translation end;
 select e.plan_code,e.status,e.valid_from,e.valid_until into v_plan,v_entitlement_status,v_from,v_until
 from public.user_entitlements e where e.user_id=v_user;
 if not found or v_entitlement_status<>'active'
  or (v_from is not null and pg_catalog.now()<v_from)
  or (v_until is not null and pg_catalog.now()>=v_until) then v_plan:='free'; end if;
 select l.daily_limit into v_limit from public.learning_plan_limits l
 where l.plan_code=v_plan and l.activity_type='games' and l.is_enabled;
 if not found then raise exception 'Games are unavailable for this plan' using errcode='42501'; end if;
 select coalesce(case when p.allowance_timezone is not null and p.allowance_timezone_until>pg_catalog.now()
  then p.allowance_timezone else p.timezone end,'UTC')
 into v_timezone from public.user_preferences p where p.user_id=v_user;
 if v_timezone is null then raise exception 'A saved allowance timezone is required' using errcode='22023'; end if;
 v_used:=private.current_learning_allowance_usage(v_user,'games',v_timezone);
 if v_used>=v_limit then
  raise exception 'Daily Games allowance exhausted' using errcode='P0001',
   detail=pg_catalog.jsonb_build_object('activity_type','games','daily_limit',v_limit,'used',v_used)::text;
 end if;
 select pg_catalog.max(content_version) into v_version from private.educationtile_question_bank
 where learning_language_code=v_learning and translation_language_code=v_bank_translation
   and private.is_educationtile_source_eligible(educationtile_question_bank.status,educationtile_question_bank.review_status)
  and (v_translation<>'ja' or exists(select 1 from private.educationtile_question_translation_overlays ja
   where ja.question_id=educationtile_question_bank.question_id
    and ja.question_revision=educationtile_question_bank.revision
    and ja.target_language_code='ja' and ja.status='approved'));
 if v_version is null then
  raise exception 'EducationTile content is not ready for this course and translation' using errcode='P0001';
 end if;
 select pg_catalog.jsonb_object_agg(q.question_type,q.question_count) into v_counts
 from (select question_type,pg_catalog.count(distinct question_id) question_count
  from private.educationtile_question_bank
  where learning_language_code=v_learning and translation_language_code=v_bank_translation
   and private.is_educationtile_source_eligible(educationtile_question_bank.status,educationtile_question_bank.review_status)
    and content_version=v_version
   and (v_translation<>'ja' or exists(select 1 from private.educationtile_question_translation_overlays ja
    where ja.question_id=educationtile_question_bank.question_id
     and ja.question_revision=educationtile_question_bank.revision
     and ja.target_language_code='ja' and ja.status='approved'))
   and question_type in ('Q','T','L','B') group by question_type) q;
 if coalesce((v_counts->>'Q')::integer,0)<30 or coalesce((v_counts->>'T')::integer,0)<30
  or coalesce((v_counts->>'L')::integer,0)<30 or coalesce((v_counts->>'B')::integer,0)<30 then
  raise exception 'EducationTile requires at least 30 eligible questions per type for this course and translation'
   using errcode='P0001',detail=coalesce(v_counts,'{}'::jsonb)::text;
 end if;
 if p_mode<>'endless' then
  select count(*) into v_missing from (values ('Q'),('T'),('L'),('B')) required(question_type)
  where not exists(select 1 from private.educationtile_question_bank q
   where q.learning_language_code=v_learning and q.translation_language_code=v_bank_translation
    and q.content_version=v_version and private.is_educationtile_source_eligible(q.status,q.review_status)
    and q.question_type=required.question_type and q.difficulty=p_mode
    and (v_translation<>'ja' or exists(select 1 from private.educationtile_question_translation_overlays ja
     where ja.question_id=q.question_id and ja.question_revision=q.revision
      and ja.target_language_code='ja' and ja.status='approved')));
  if v_missing>0 then
   raise exception 'EducationTile has no eligible question for every type at the selected difficulty'
    using errcode='P0001';
  end if;
 end if;
 update private.educationtile_sessions set status='abandoned',ended_at=pg_catalog.now(),
  elapsed_seconds=greatest(0,extract(epoch from (pg_catalog.now()-started_at))::integer),
  updated_at=pg_catalog.now() where user_id=v_user and status='active';
 insert into private.educationtile_sessions(user_id,mode,learning_language_code,
  translation_language_code,content_version,target_rounds)
 values(v_user,p_mode,v_learning,v_translation,v_version,v_target) returning id into v_id;
 insert into private.educationtile_tiles(session_id,user_id,position,tile_type)
 select v_id,v_user,n,(array['Q','T','L','B','R'])[1+floor(pg_catalog.random()*5)::integer]
 from pg_catalog.generate_series(1,9) n;
 return pg_catalog.jsonb_build_object('session_id',v_id,'mode',p_mode,'target_rounds',v_target,
  'learning_language_code',v_learning,'translation_language_code',v_translation,
  'content_version',v_version,'status','active',
  'tiles',(select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
   'position',position,'tile_type',tile_type,'state',state) order by position)
   from private.educationtile_tiles where session_id=v_id));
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


create or replace function public.get_my_active_educationtile_game()
returns jsonb
language sql
set search_path=''
as $function$
  select private.apply_japanese_educationtile_translation(
    private.get_my_active_educationtile_game_impl()
  );
$function$;

create or replace function public.present_my_educationtile_question(
  p_session_id uuid,p_position smallint
) returns jsonb
language sql
set search_path=''
as $function$
  select private.apply_japanese_educationtile_translation(
    private.present_my_educationtile_question_impl(p_session_id,p_position)
  );
$function$;

revoke all on function private.apply_japanese_educationtile_translation(jsonb) from public,anon;
grant execute on function private.apply_japanese_educationtile_translation(jsonb) to authenticated;

commit;
