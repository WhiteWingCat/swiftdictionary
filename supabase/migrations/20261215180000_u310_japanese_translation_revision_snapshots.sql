-- U3.10: pin Japanese translation revisions to Quiz and EducationTile sessions.
-- This allows later corrections while keeping already-started sessions stable.
begin;

alter table private.quiz_session_questions
  add column if not exists translation_revision_snapshot integer;
alter table private.quiz_session_questions
  drop constraint if exists quiz_session_questions_translation_revision_snapshot_check;
alter table private.quiz_session_questions
  add constraint quiz_session_questions_translation_revision_snapshot_check
  check (translation_revision_snapshot is null or translation_revision_snapshot>0) not valid;
alter table private.quiz_session_questions
  validate constraint quiz_session_questions_translation_revision_snapshot_check;

create or replace function private.pin_japanese_quiz_translation_revision()
returns trigger
language plpgsql
security definer
set search_path=''
as $function$
declare v_target text;
begin
  select s.translation_language_code into v_target
  from private.quiz_sessions s
  where s.id=new.session_id and s.user_id=new.user_id;
  if v_target='ja' then
    select max(t.translation_revision) into new.translation_revision_snapshot
    from private.quiz_question_translation_overlays t
    where t.question_id=new.question_id and t.question_revision=new.question_revision
      and t.target_language_code='ja' and t.status='approved';
    if new.translation_revision_snapshot is null then
      raise exception 'Japanese Quiz translation is missing for the selected question'
        using errcode='P0001';
    end if;
  else
    new.translation_revision_snapshot:=null;
  end if;
  return new;
end;
$function$;

drop trigger if exists pin_japanese_quiz_translation_revision
  on private.quiz_session_questions;
create trigger pin_japanese_quiz_translation_revision
before insert on private.quiz_session_questions
for each row execute function private.pin_japanese_quiz_translation_revision();

alter table private.educationtile_tiles
  add column if not exists current_translation_revision integer;
alter table private.educationtile_tiles
  drop constraint if exists educationtile_tiles_current_translation_revision_check;
alter table private.educationtile_tiles
  add constraint educationtile_tiles_current_translation_revision_check
  check (current_translation_revision is null or current_translation_revision>0) not valid;
alter table private.educationtile_tiles
  validate constraint educationtile_tiles_current_translation_revision_check;

alter table private.educationtile_tiles
  drop constraint if exists educationtile_tiles_check;
alter table private.educationtile_tiles
  add constraint educationtile_tiles_check
  check (
    ((current_question_id is null) and (current_question_revision is null)
      and (current_translation_revision is null) and (attempt_token is null))
    or
    ((current_question_id is not null) and (current_question_revision is not null)
      and (attempt_token is not null)
      and (current_translation_revision is null or current_translation_revision>0))
  ) not valid;
alter table private.educationtile_tiles
  validate constraint educationtile_tiles_check;

create or replace function private.get_japanese_educationtile_translation_revision(
  p_question_id text,p_question_revision integer,p_translation_revision integer
) returns jsonb
language plpgsql
security definer
set search_path=''
as $function$
declare v_row private.educationtile_question_translation_overlays%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
  select * into v_row
  from private.educationtile_question_translation_overlays
  where question_id=p_question_id and question_revision=p_question_revision
    and translation_revision=p_translation_revision and target_language_code='ja'
    and status in ('approved','retired');
  if not found then return null; end if;
  return pg_catalog.jsonb_build_object(
    'target_language_code','ja','prompt_text',v_row.prompt_text,
    'hint_text',v_row.hint_text,'explanation_text',v_row.explanation_text,
    'option_translations',v_row.option_translations
  );
end;
$function$;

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
    and private.is_educationtile_source_eligible(q.status,q.review_status) and (v_session.mode='endless' or q.difficulty=v_session.mode)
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
  and private.is_educationtile_source_eligible(q.status,q.review_status) and (v_session.mode='endless' or q.difficulty=v_session.mode)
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
  current_question_revision=v_q.revision,
  current_translation_revision=case when v_session.translation_language_code='ja' then
   (select max(ja.translation_revision) from private.educationtile_question_translation_overlays ja
    where ja.question_id=v_q.question_id and ja.question_revision=v_q.revision
     and ja.target_language_code='ja' and ja.status='approved') else null end,
  attempt_token=v_token,presented_at=pg_catalog.now(),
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

CREATE OR REPLACE FUNCTION private.replace_my_educationtile_tile_impl(p_session_id uuid, p_position smallint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid(); v_session private.educationtile_sessions%rowtype;
 v_tile private.educationtile_tiles%rowtype; v_type text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_session_id is null or p_position not between 1 and 9 then
  raise exception 'Invalid tile position' using errcode='22023';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
 select * into v_session from private.educationtile_sessions
 where id=p_session_id and user_id=v_user for update;
 if not found or v_session.status<>'active' then
  raise exception 'EducationTile session is not active' using errcode='P0001';
 end if;
 select * into v_tile from private.educationtile_tiles
 where session_id=p_session_id and user_id=v_user and position=p_position for update;
 if not found or v_tile.state<>'correct_waiting_replacement'
  or v_tile.answered_at>pg_catalog.now()-interval '5 seconds' then
  raise exception 'This tile is not ready for replacement' using errcode='P0001';
 end if;
 v_type:=(array['Q','T','L','B','R'])[1+floor(pg_catalog.random()*5)::integer];
 update private.educationtile_tiles set tile_type=v_type,state='available',
  current_question_id=null,current_question_revision=null,current_translation_revision=null,attempt_token=null,
  presented_at=null,answered_at=null,updated_at=pg_catalog.now()
 where session_id=p_session_id and user_id=v_user and position=p_position;
 return pg_catalog.jsonb_build_object('position',p_position,'tile_type',v_type,'state','available');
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
        select t.current_question_id,t.current_question_revision,t.current_translation_revision
          into v_question_id,v_revision,v_translation_revision
        from private.educationtile_tiles t
        where t.session_id=v_session_id and t.user_id=auth.uid()
          and t.position=v_position;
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
    return v_result;
  end if;

  return v_result;
end;
$function$;

commit;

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
        'question_id',q.question_id,'source_lesson_id',q.source_lesson_id,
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

revoke all on function private.pin_japanese_quiz_translation_revision() from public,anon,authenticated;
revoke all on function private.get_japanese_educationtile_translation_revision(text,integer,integer) from public,anon,authenticated;
revoke all on function private.apply_japanese_educationtile_translation(jsonb) from public,anon;
grant execute on function private.apply_japanese_educationtile_translation(jsonb) to authenticated;

commit;
