-- U3.10: register Japanese as an inactive translation target only.
-- Japanese remains unavailable as a learning course until the separate U4.0 launch.
begin;

do $language_catalogue$
begin
  if (
    select pg_catalog.count(*)=2
    from information_schema.columns
    where table_schema='public' and table_name='languages'
      and column_name in ('name','native_name')
  ) then
    execute $sql$
      insert into public.languages(code,name,native_name,is_active)
      values('ja','Japanese','日本語',false)
      on conflict(code) do nothing
    $sql$;
  else
    execute $sql$
      insert into public.languages(code,is_active)
      values('ja',false)
      on conflict(code) do nothing
    $sql$;
  end if;
end;
$language_catalogue$;

alter table public.user_preferences
  drop constraint if exists user_preferences_learning_course_supported_check;
alter table public.user_preferences
  drop constraint if exists user_preferences_learning_language_supported_check;
alter table public.user_preferences
  add constraint user_preferences_learning_language_supported_check
  check (learning_language in ('en','zh','ms')) not valid;
alter table public.user_preferences
  validate constraint user_preferences_learning_language_supported_check;

alter table public.user_preferences
  drop constraint if exists user_preferences_translation_language_supported_check;
alter table public.user_preferences
  add constraint user_preferences_translation_language_supported_check
  check (translation_language in ('en','zh','ms','ja')) not valid;
alter table public.user_preferences
  validate constraint user_preferences_translation_language_supported_check;

alter table private.flashcard_sessions
  drop constraint if exists flashcard_sessions_translation_language_code_check;
alter table private.flashcard_sessions
  add constraint flashcard_sessions_translation_language_code_check
  check (translation_language_code is null or
    translation_language_code = any(array['en'::text,'zh'::text,'ms'::text,'ja'::text]))
  not valid;
alter table private.flashcard_sessions
  validate constraint flashcard_sessions_translation_language_code_check;

alter table private.flashcard_cards
  drop constraint if exists flashcard_cards_translation_language_code_check;
alter table private.flashcard_cards
  add constraint flashcard_cards_translation_language_code_check
  check (translation_language_code is null or
    translation_language_code = any(array['en'::text,'zh'::text,'ms'::text,'ja'::text]))
  not valid;
alter table private.flashcard_cards
  validate constraint flashcard_cards_translation_language_code_check;

create or replace function private.save_my_flashcard_card_impl(
  p_action text,p_card_id uuid,p_collection_id uuid,p_card_type text,
  p_dictionary_word text,p_front_text text,p_back_text text,
  p_example_text text,p_translation_text text,p_position integer
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid:=auth.uid();
  v_learning text;
  v_translation text;
  v_row private.flashcard_cards%rowtype;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;

  select coalesce(learning_language,'en'),coalesce(translation_language,'zh')
    into v_learning,v_translation
  from public.user_preferences where user_id=v_user;
  v_learning:=coalesce(v_learning,'en');

  if v_learning not in ('en','zh','ms')
     or v_translation not in ('en','zh','ms','ja')
     or not exists(select 1 from public.languages l
                   where l.code=v_translation and (l.is_active or l.code='ja')) then
    raise exception 'Unsupported Flashcard language selection'
      using errcode='22023';
  end if;

  if p_action='delete' then
    if p_card_id is null then
      raise exception 'Card ID is required' using errcode='22023';
    end if;
    delete from private.flashcard_mastery
    where user_id=v_user and card_key='custom:'||p_card_id::text;
    delete from private.flashcard_cards
    where id=p_card_id and user_id=v_user;
    if not found then raise exception 'Card not found' using errcode='P0002'; end if;
    return pg_catalog.jsonb_build_object('deleted',true,'id',p_card_id);
  end if;

  if p_action not in ('create','update','move') then
    raise exception 'Unsupported card action' using errcode='22023';
  end if;

  if p_collection_id is null or not exists(
    select 1 from private.flashcard_collections c
    where c.id=p_collection_id and c.user_id=v_user
  ) then
    raise exception 'Collection not found' using errcode='P0002';
  end if;

  if p_action in ('create','update') then
    if p_card_type not in ('dictionary','custom')
       or p_front_text is null or char_length(btrim(p_front_text)) not between 1 and 500
       or p_back_text is null or char_length(btrim(p_back_text)) not between 1 and 2000
       or (p_card_type='dictionary' and
           (p_dictionary_word is null or char_length(btrim(p_dictionary_word)) not between 1 and 120))
       or (p_card_type='custom' and p_dictionary_word is not null)
       or (p_example_text is not null and char_length(p_example_text)>2000)
       or (p_translation_text is not null and char_length(p_translation_text)>1000)
       or (p_card_type='custom' and v_translation='ja'
           and nullif(btrim(coalesce(p_translation_text,'')),'') is null) then
      raise exception 'Invalid Flashcard content'
        using errcode='22023';
    end if;
  end if;

  if p_action='create' then
    if p_card_id is not null then
      raise exception 'New cards cannot supply an ID' using errcode='22023';
    end if;
    insert into private.flashcard_cards(
      user_id,collection_id,card_type,language_code,translation_language_code,
      dictionary_word,front_text,back_text,example_text,translation_text,position
    ) values (
      v_user,p_collection_id,p_card_type,v_learning,v_translation,
      nullif(btrim(p_dictionary_word),''),btrim(p_front_text),btrim(p_back_text),
      nullif(btrim(coalesce(p_example_text,'')), ''),
      nullif(btrim(coalesce(p_translation_text,'')), ''),
      greatest(coalesce(p_position,0),0)
    ) returning * into v_row;
  elsif p_action='update' then
    if p_card_id is null then
      raise exception 'Card ID is required' using errcode='22023';
    end if;
    update private.flashcard_cards set
      collection_id=p_collection_id,card_type=p_card_type,
      translation_language_code=v_translation,
      dictionary_word=nullif(btrim(p_dictionary_word),''),
      front_text=btrim(p_front_text),back_text=btrim(p_back_text),
      example_text=nullif(btrim(coalesce(p_example_text,'')),''),
      translation_text=nullif(btrim(coalesce(p_translation_text,'')),''),
      position=greatest(coalesce(p_position,0),0),updated_at=pg_catalog.now()
    where id=p_card_id and user_id=v_user returning * into v_row;
    if not found then raise exception 'Card not found' using errcode='P0002'; end if;
  else
    if p_card_id is null then
      raise exception 'Card ID is required' using errcode='22023';
    end if;
    update private.flashcard_cards set
      collection_id=p_collection_id,position=greatest(coalesce(p_position,0),0),
      updated_at=pg_catalog.now()
    where id=p_card_id and user_id=v_user returning * into v_row;
    if not found then raise exception 'Card not found' using errcode='P0002'; end if;
  end if;

  update private.flashcard_collections set updated_at=pg_catalog.now()
  where id=p_collection_id and user_id=v_user;

  return pg_catalog.jsonb_build_object(
    'id',v_row.id,'collection_id',v_row.collection_id,
    'card_type',v_row.card_type,'front_text',v_row.front_text,
    'back_text',v_row.back_text,'position',v_row.position
  );
end;
$function$;

CREATE OR REPLACE FUNCTION private.start_my_flashcard_game_impl(p_mode text, p_difficulty text, p_duration_seconds integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := auth.uid();
  v_learning text;
  v_translation text;
  v_id uuid;
  v_plan text;
  v_status text;
  v_valid_from timestamptz;
  v_valid_until timestamptz;
  v_limit integer;
  v_used integer;
  v_timezone text;
begin
  if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_duration_seconds not in (60,120) then
    raise exception 'Invalid Flashcard challenge duration' using errcode='22023';
  end if;
  if p_difficulty not in ('beginner','intermediate','advanced') then
    raise exception 'Invalid Flashcard difficulty' using errcode='22023';
  end if;
  select coalesce(learning_language,'en'),coalesce(translation_language,'zh')
    into v_learning,v_translation
    from public.user_preferences where user_id=v_user;
  v_learning:=coalesce(v_learning,'en');
  v_translation:=coalesce(v_translation,'zh');
  if v_learning not in ('en','zh','ms') or v_translation not in ('en','zh','ms','ja')
     or not exists(select 1 from public.languages l where l.code=v_translation and (l.is_active or l.code='ja')) then
    raise exception 'Unsupported Flashcard language selection' using errcode='22023';
  end if;
  if v_learning='zh' and p_mode not in ('word','definition','translation','sentence') then
    raise exception 'Chinese Flashcards require one of the four distinct recall modes' using errcode='22023';
  end if;
  if v_learning in ('en','ms') and p_mode not in ('word','definition','mixed','sentence') then
    raise exception 'Translation Recall is available in the Chinese learning course' using errcode='22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
  select e.plan_code,e.status,e.valid_from,e.valid_until
    into v_plan,v_status,v_valid_from,v_valid_until
    from public.user_entitlements e where e.user_id=v_user;
  if not found or v_status<>'active'
     or (v_valid_from is not null and now()<v_valid_from)
     or (v_valid_until is not null and now()>=v_valid_until) then
    v_plan:='free';
  end if;
  select l.daily_limit into v_limit from public.learning_plan_limits l
    where l.plan_code=v_plan and l.activity_type='flashcard' and l.is_enabled;
  if not found then raise exception 'Flashcards are unavailable for this plan' using errcode='42501'; end if;
  select coalesce(
    case when p.allowance_timezone is not null and p.allowance_timezone_until>pg_catalog.now()
      then p.allowance_timezone else p.timezone end,'UTC')
    into v_timezone from public.user_preferences p where p.user_id=v_user;
  if v_timezone is null then raise exception 'A saved allowance timezone is required' using errcode='22023'; end if;
  v_used:=private.current_learning_allowance_usage(v_user,'flashcard',v_timezone);
  if v_used>=v_limit then
    raise exception 'Daily Flashcard game allowance exhausted'
      using errcode='P0001',detail=jsonb_build_object('activity_type','flashcard','daily_limit',v_limit,'used',v_used)::text;
  end if;
  update private.flashcard_sessions set status='abandoned'
    where user_id=v_user and status='in_progress';
  insert into private.flashcard_sessions(
    user_id,mode,difficulty,duration_seconds,learning_language_code,translation_language_code
  ) values(v_user,p_mode,p_difficulty,p_duration_seconds,v_learning,v_translation)
  returning id into v_id;
  return jsonb_build_object('session_id',v_id,'started_at',now(),
    'duration_seconds',p_duration_seconds,'learning_language_code',v_learning,
    'translation_language_code',v_translation);
end;
$function$;

revoke all on function private.save_my_flashcard_card_impl(
  text,uuid,uuid,text,text,text,text,text,text,integer
) from public,anon;
grant execute on function private.save_my_flashcard_card_impl(
  text,uuid,uuid,text,text,text,text,text,text,integer
) to authenticated;

commit;
