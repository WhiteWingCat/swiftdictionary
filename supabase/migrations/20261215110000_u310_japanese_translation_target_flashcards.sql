-- U3.10: register Japanese as an inactive translation target only.
-- Japanese remains unavailable as a learning course until the separate U4.0 launch.
begin;

insert into public.languages(code,name,native_name,is_active)
values('ja','Japanese','日本語',false)
on conflict(code) do nothing;

alter table public.user_preferences
  drop constraint if exists user_preferences_learning_course_supported_check;
alter table public.user_preferences
  add constraint user_preferences_learning_course_supported_check
  check (learning_language in ('en','zh','ms')) not valid;
alter table public.user_preferences
  validate constraint user_preferences_learning_course_supported_check;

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
                   where l.code=v_translation and l.is_active) then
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

revoke all on function private.save_my_flashcard_card_impl(
  text,uuid,uuid,text,text,text,text,text,text,integer
) from public,anon;
grant execute on function private.save_my_flashcard_card_impl(
  text,uuid,uuid,text,text,text,text,text,text,integer
) to authenticated;

commit;
