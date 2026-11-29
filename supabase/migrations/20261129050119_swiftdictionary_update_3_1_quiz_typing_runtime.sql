-- SwiftDictionary Update 3.1 — secure typed Quiz answers.
-- Additive feature-branch migration. Do not apply to staging or Live without approval.
begin;

-- Typed questions are a distinct shape; existing MC rows retain their four-option contract.
alter table private.quiz_question_bank
  alter column options drop not null,
  alter column correct_option_id drop not null;
alter table private.quiz_question_bank drop constraint quiz_question_bank_options_check;
alter table private.quiz_question_bank drop constraint quiz_question_bank_correct_option_id_check;
alter table private.quiz_question_bank drop constraint quiz_question_bank_question_type_check;
alter table private.quiz_question_bank drop constraint quiz_question_bank_answer_language_by_type_check;
alter table private.quiz_question_bank
  add constraint quiz_question_bank_question_type_check
    check (question_type = any(array['knowledge','word_definition','chinese_translation','fill_blank']::text[])),
  add constraint quiz_question_bank_options_check check (
    (question_type='fill_blank' and options is null)
    or (question_type<>'fill_blank' and options is not null
      and pg_catalog.jsonb_typeof(options)='array' and pg_catalog.jsonb_array_length(options)=4)
  ),
  add constraint quiz_question_bank_correct_option_id_check check (
    (question_type='fill_blank' and correct_option_id is null)
    or (question_type<>'fill_blank' and correct_option_id is not null
      and pg_catalog.char_length(correct_option_id) between 1 and 32)
  ),
  add constraint quiz_question_bank_answer_language_by_type_check check (
    (question_type='chinese_translation' and answer_language_code='zh')
    or (question_type in ('knowledge','word_definition','fill_blank')
      and answer_language_code=learning_language_code)
  );

alter table private.quiz_session_questions
  alter column option_order drop not null,
  alter column options_snapshot drop not null,
  alter column correct_option_id_snapshot drop not null,
  add column if not exists typed_is_correct boolean;

alter table private.quiz_session_questions
  drop constraint quiz_session_questions_option_order_check,
  drop constraint quiz_session_questions_options_snapshot_check,
  drop constraint quiz_session_questions_question_type_snapshot_check,
  drop constraint quiz_session_question_type_language_check;

alter table private.quiz_session_questions
  add constraint quiz_session_questions_option_order_check check (
    (question_type_snapshot='fill_blank' and option_order is null)
    or (question_type_snapshot<>'fill_blank' and pg_catalog.cardinality(option_order)=4)
  ),
  add constraint quiz_session_questions_options_snapshot_check check (
    (question_type_snapshot='fill_blank' and options_snapshot is null)
    or (question_type_snapshot<>'fill_blank' and pg_catalog.jsonb_typeof(options_snapshot)='array'
      and pg_catalog.jsonb_array_length(options_snapshot)=4)
  ),
  add constraint quiz_session_questions_question_type_snapshot_check
    check (question_type_snapshot = any(array['knowledge','word_definition','chinese_translation','fill_blank']::text[])),
  add constraint quiz_session_question_type_language_check check (
    (question_type_snapshot='chinese_translation' and answer_language_code_snapshot='zh')
    or (question_type_snapshot in ('knowledge','word_definition','fill_blank')
      and answer_language_code_snapshot=learning_language_code_snapshot)
  ),
  add constraint quiz_session_questions_answer_shape_check check (
    (question_type_snapshot='fill_blank'
      and option_order is null and options_snapshot is null
      and correct_option_id_snapshot is null and selected_option_id is null
      and ((answered_at is null and typed_is_correct is null)
        or (answered_at is not null and typed_is_correct is not null)))
    or
    (question_type_snapshot<>'fill_blank'
      and option_order is not null and options_snapshot is not null
      and correct_option_id_snapshot is not null and typed_is_correct is null)
  );

-- Normalisation is server-owned. NFC and whitespace rules match the Lesson matcher.
-- PostgreSQL 17 has no full casefold() builtin; these Unicode full-fold exceptions
-- supplement ICU lowercasing for the Latin vocabulary used by English/Malay.
create or replace function private.normalize_quiz_typed_answer(p_value text,p_language text)
returns text
language plpgsql
immutable
set search_path = ''
as $function$
declare
  v_value text;
begin
  if p_value is null or p_language not in ('en','zh','ms') then
    return null;
  end if;
  v_value := pg_catalog.regexp_replace(
    pg_catalog.btrim(normalize(p_value,NFC)),
    '[[:space:]]+',' ','g'
  );
  if v_value = '' then return ''; end if;
  if p_language in ('en','ms') then
    v_value := pg_catalog.lower(v_value collate "und-x-icu");
    v_value := pg_catalog.replace(v_value,'ß','ss');
    v_value := pg_catalog.replace(v_value,'ς','σ');
    v_value := pg_catalog.replace(v_value,'ſ','s');
    v_value := pg_catalog.replace(v_value,'µ','μ');
    v_value := pg_catalog.replace(v_value,'ŉ','ʼn');
    v_value := pg_catalog.replace(v_value,'ǰ','ǰ');
  end if;
  return v_value;
end;
$function$;
revoke all on function private.normalize_quiz_typed_answer(text,text) from public,anon,authenticated;

create table if not exists private.quiz_typed_answer_keys (
  question_id text not null,
  revision integer not null,
  answer_language_code text not null check(answer_language_code=any(array['en','zh','ms']::text[])),
  expected_answer text not null check(pg_catalog.char_length(pg_catalog.btrim(expected_answer)) between 1 and 128),
  accepted_alternatives text[] not null default '{}'::text[]
    check(pg_catalog.cardinality(accepted_alternatives)<=12),
  created_at timestamptz not null default pg_catalog.now(),
  primary key(question_id,revision),
  foreign key(question_id,revision)
    references private.quiz_question_bank(question_id,revision) on delete cascade
);

create table if not exists private.quiz_session_typed_answer_keys (
  session_question_id bigint primary key
    references private.quiz_session_questions(id) on delete cascade,
  source_question_id text not null,
  source_revision integer not null,
  answer_language_code text not null check(answer_language_code=any(array['en','zh','ms']::text[])),
  expected_answer text not null,
  accepted_alternatives text[] not null default '{}'::text[],
  created_at timestamptz not null default pg_catalog.now()
);

alter table private.quiz_typed_answer_keys enable row level security;
alter table private.quiz_session_typed_answer_keys enable row level security;
revoke all on private.quiz_typed_answer_keys,private.quiz_session_typed_answer_keys from public,anon,authenticated;

create or replace function private.validate_quiz_typed_answer_key()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
  v_language text;
  v_status text;
  v_expected text;
  v_alt text;
  v_seen text[] := array[]::text[];
begin
  select b.learning_language_code,b.status into v_language,v_status
  from private.quiz_question_bank b
  where b.question_id=new.question_id and b.revision=new.revision;
  if not found or v_language is distinct from new.answer_language_code then
    raise exception 'Typed answer key language does not match its Quiz question'
      using errcode='23514';
  end if;
  if v_status <> 'draft' then
    raise exception 'Approved Quiz answer keys are immutable; create a new question revision'
      using errcode='42501';
  end if;
  v_expected:=private.normalize_quiz_typed_answer(new.expected_answer,new.answer_language_code);
  if v_expected is null or v_expected='' or pg_catalog.char_length(v_expected)>128
     or pg_catalog.strpos(v_expected,'{{blank}}')>0 then
    raise exception 'Typed expected answer is invalid' using errcode='23514';
  end if;
  foreach v_alt in array new.accepted_alternatives loop
    if v_alt is null then
      raise exception 'Typed accepted alternatives must be non-empty strings' using errcode='23514';
    end if;
    v_alt:=private.normalize_quiz_typed_answer(v_alt,new.answer_language_code);
    if v_alt is null or v_alt='' or pg_catalog.char_length(v_alt)>128
       or pg_catalog.strpos(v_alt,'{{blank}}')>0
       or v_alt=v_expected or v_alt=any(v_seen) then
      raise exception 'Typed accepted alternatives must be unique valid answers' using errcode='23514';
    end if;
    v_seen:=pg_catalog.array_append(v_seen,v_alt);
  end loop;
  return new;
end;
$function$;
revoke all on function private.validate_quiz_typed_answer_key() from public,anon,authenticated;
drop trigger if exists validate_quiz_typed_answer_key on private.quiz_typed_answer_keys;
create trigger validate_quiz_typed_answer_key
before insert or update on private.quiz_typed_answer_keys
for each row execute function private.validate_quiz_typed_answer_key();

create or replace function private.validate_quiz_question_bank_row()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
  v_option_ids text[];
  v_option jsonb;
  v_blank_count integer;
begin
  if new.question_type='fill_blank' then
    if new.options is not null or new.correct_option_id is not null then
      raise exception 'Fill-blank Quiz questions cannot contain multiple-choice options'
        using errcode='23514';
    end if;
    v_blank_count := (pg_catalog.char_length(new.prompt_learning)
      - pg_catalog.char_length(pg_catalog.replace(new.prompt_learning,'{{blank}}',''))) / 9;
    if v_blank_count<>1 or pg_catalog.strpos(new.prompt_translation,'{{blank}}')=0
       or (pg_catalog.char_length(new.prompt_translation)
         - pg_catalog.char_length(pg_catalog.replace(new.prompt_translation,'{{blank}}',''))) / 9 <> 1 then
      raise exception 'Fill-blank Quiz prompts must contain exactly one blank marker'
        using errcode='23514';
    end if;
    if new.answer_language_code<>new.learning_language_code then
      raise exception 'Fill-blank answer language must match the learning language'
        using errcode='23514';
    end if;
    if new.status='approved' and not exists(
      select 1 from private.quiz_typed_answer_keys k
      where k.question_id=new.question_id and k.revision=new.revision
    ) then
      raise exception 'Approved fill-blank questions require a private answer key'
        using errcode='23514';
    end if;
  else
    if pg_catalog.jsonb_typeof(new.options)<>'array'
       or pg_catalog.jsonb_array_length(new.options)<>4 then
      raise exception 'Quiz questions must have exactly four answer options'
        using errcode='23514';
    end if;
    select pg_catalog.array_agg(e.value->>'id' order by e.ordinality)
      into v_option_ids
    from pg_catalog.jsonb_array_elements(new.options) with ordinality as e(value,ordinality);
    if v_option_ids is null or pg_catalog.array_position(v_option_ids,null) is not null
       or (select pg_catalog.count(distinct x) from pg_catalog.unnest(v_option_ids) u(x))<>4
       or not (new.correct_option_id=any(v_option_ids)) then
      raise exception 'Quiz options must have four unique IDs and one matching correct option ID'
        using errcode='23514';
    end if;
    for v_option in select value from pg_catalog.jsonb_array_elements(new.options) loop
      if pg_catalog.jsonb_typeof(v_option)<>'object'
         or nullif(pg_catalog.btrim(v_option->>'id'),'') is null
         or nullif(pg_catalog.btrim(v_option->>'learning_text'),'') is null
         or nullif(pg_catalog.btrim(v_option->>'translation_text'),'') is null then
        raise exception 'Each Quiz option requires id, learning_text and translation_text'
          using errcode='23514';
      end if;
    end loop;
  end if;
  if new.status='approved' then new.approved_at:=coalesce(new.approved_at,pg_catalog.now());
  else new.approved_at:=null; end if;
  new.updated_at:=pg_catalog.now();
  return new;
end;
$function$;

create or replace function private.validate_quiz_session_question_row()
returns trigger
language plpgsql
set search_path = ''
as $function$
declare
  v_snapshot_ids text[];
  v_distinct_count integer;
begin
  if new.question_type_snapshot='fill_blank' then
    if new.options_snapshot is not null or new.option_order is not null
       or new.correct_option_id_snapshot is not null or new.selected_option_id is not null
       or ((new.answered_at is null) <> (new.typed_is_correct is null)) then
      raise exception 'Fill-blank session snapshots cannot contain multiple-choice answers'
        using errcode='23514';
    end if;
    return new;
  end if;
  if pg_catalog.jsonb_typeof(new.options_snapshot)<>'array'
     or pg_catalog.jsonb_array_length(new.options_snapshot)<>4
     or pg_catalog.cardinality(new.option_order)<>4
     or pg_catalog.array_position(new.option_order,null) is not null then
    raise exception 'Quiz session questions require four ordered answer options'
      using errcode='23514';
  end if;
  select pg_catalog.array_agg(e.value->>'id' order by e.ordinality),
         pg_catalog.count(distinct e.value->>'id')::integer
    into v_snapshot_ids,v_distinct_count
  from pg_catalog.jsonb_array_elements(new.options_snapshot) with ordinality e(value,ordinality);
  if v_distinct_count<>4 or v_snapshot_ids is null
     or pg_catalog.array_position(v_snapshot_ids,null) is not null
     or not (new.correct_option_id_snapshot=any(v_snapshot_ids))
     or not (new.option_order @> v_snapshot_ids and v_snapshot_ids @> new.option_order) then
    raise exception 'Quiz session option order must match the four snapshotted option IDs'
      using errcode='23514';
  end if;
  if new.selected_option_id is not null and not(new.selected_option_id=any(new.option_order)) then
    raise exception 'Selected option does not belong to this Quiz question'
      using errcode='23514';
  end if;
  return new;
end;
$function$;

create or replace function private.snapshot_quiz_typed_answer_key()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if new.question_type_snapshot='fill_blank' then
    insert into private.quiz_session_typed_answer_keys(
      session_question_id,source_question_id,source_revision,
      answer_language_code,expected_answer,accepted_alternatives
    )
    select new.id,new.question_id,new.question_revision,k.answer_language_code,
      k.expected_answer,k.accepted_alternatives
    from private.quiz_typed_answer_keys k
    where k.question_id=new.question_id and k.revision=new.question_revision;
    if not found then
      raise exception 'A private answer key is required to issue a fill-blank Quiz question'
        using errcode='23514';
    end if;
  end if;
  return new;
end;
$function$;
revoke all on function private.snapshot_quiz_typed_answer_key() from public,anon,authenticated;
drop trigger if exists snapshot_quiz_typed_answer_key on private.quiz_session_questions;
create trigger snapshot_quiz_typed_answer_key
after insert on private.quiz_session_questions
for each row execute function private.snapshot_quiz_typed_answer_key();

create or replace function private.prevent_quiz_session_typed_key_update()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  raise exception 'Issued Quiz answer-key snapshots are immutable'
    using errcode='42501';
end;
$function$;
revoke all on function private.prevent_quiz_session_typed_key_update() from public,anon,authenticated;
drop trigger if exists prevent_quiz_session_typed_key_update on private.quiz_session_typed_answer_keys;
create trigger prevent_quiz_session_typed_key_update
before update on private.quiz_session_typed_answer_keys
for each row execute function private.prevent_quiz_session_typed_key_update();

-- Bank validator now requires the private key for approved typed items. A draft
-- question is inserted first, then its key, then the bank row is approved.
create or replace function private.quiz_session_payload(p_session_id uuid,p_include_review boolean default false)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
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
        'prompt_translation',q.prompt_translation_snapshot,'prompt_pinyin',q.prompt_pinyin_snapshot,
        'options',(select pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
          'id',o.value->>'id','learning_text',o.value->>'learning_text',
          'translation_text',o.value->>'translation_text'
        ) order by pg_catalog.array_position(q.option_order,o.value->>'id'))
          from pg_catalog.jsonb_array_elements(q.options_snapshot) as o(value)),
        'selected_option_id',q.selected_option_id,
        'is_answered',q.answered_at is not null
      ) || case when p_include_review then
        case when q.question_type_snapshot='fill_blank' then pg_catalog.jsonb_build_object(
          'is_correct',q.typed_is_correct,
          'typed_expected_answer',typed_key.expected_answer,
          'explanation_learning',q.explanation_learning_snapshot,
          'explanation_translation',q.explanation_translation_snapshot,
          'explanation_pinyin',q.explanation_pinyin_snapshot
        ) else pg_catalog.jsonb_build_object(
          'correct_option_id',q.correct_option_id_snapshot,
          'is_correct',q.selected_option_id=q.correct_option_id_snapshot,
          'explanation_learning',q.explanation_learning_snapshot,
          'explanation_translation',q.explanation_translation_snapshot,
          'explanation_pinyin',q.explanation_pinyin_snapshot
        ) end
      else '{}'::jsonb end
      order by q.position
    ),'[]'::jsonb)
  ) into v_payload
  from private.quiz_session_questions q
  left join private.quiz_session_typed_answer_keys typed_key
    on typed_key.session_question_id=q.id
  where q.session_id=v_session.id and q.user_id=v_user;
  return v_payload;
end;
$function$;
revoke all on function private.quiz_session_payload(uuid,boolean) from public,anon,authenticated;
grant execute on function private.quiz_session_payload(uuid,boolean) to authenticated;

create or replace function private.save_my_quiz_typed_answer_impl(
  p_session_id uuid,p_question_id text,p_answer text,p_current_position integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid:=auth.uid();
  v_status text;
  v_question_count integer;
  v_question private.quiz_session_questions%rowtype;
  v_key private.quiz_session_typed_answer_keys%rowtype;
  v_input text;
  v_expected text;
  v_alt text;
  v_is_correct boolean:=false;
begin
  if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if p_session_id is null or p_question_id is null or p_current_position is null or p_answer is null then
    raise exception 'Session, question, answer and current position are required' using errcode='22023';
  end if;
  v_input:=pg_catalog.regexp_replace(
    pg_catalog.btrim(normalize(p_answer,NFC)),'[[:space:]]+',' ','g'
  );
  -- Language-specific case-folding is applied after the server reads the snapshot.
  if pg_catalog.char_length(v_input)>128 or v_input='' then
    raise exception 'Enter a valid answer of at most 128 Unicode characters' using errcode='22023';
  end if;
  select s.status,s.question_count into v_status,v_question_count
  from private.quiz_sessions s where s.id=p_session_id and s.user_id=v_user for update;
  if not found then raise exception 'Quiz session not found' using errcode='P0002'; end if;
  if v_status<>'in_progress' then
    raise exception 'Only an unfinished Quiz can be edited' using errcode='42501';
  end if;
  if p_current_position<1 or p_current_position>v_question_count then
    raise exception 'Invalid current question position' using errcode='22023';
  end if;
  select q.* into v_question from private.quiz_session_questions q
  where q.session_id=p_session_id and q.user_id=v_user and q.question_id=p_question_id
    and q.question_type_snapshot='fill_blank' for update;
  if not found then raise exception 'Typed question does not belong to this Quiz' using errcode='22023'; end if;
  select k.* into v_key from private.quiz_session_typed_answer_keys k
  where k.session_question_id=v_question.id;
  if not found then raise exception 'Typed answer key is unavailable' using errcode='P0001'; end if;
  v_input:=private.normalize_quiz_typed_answer(p_answer,v_key.answer_language_code);
  v_expected:=private.normalize_quiz_typed_answer(v_key.expected_answer,v_key.answer_language_code);
  v_is_correct:=v_input=v_expected;
  foreach v_alt in array v_key.accepted_alternatives loop
    if v_input=private.normalize_quiz_typed_answer(v_alt,v_key.answer_language_code) then
      v_is_correct:=true; exit;
    end if;
  end loop;
  update private.quiz_session_questions q
  set typed_is_correct=v_is_correct,answered_at=pg_catalog.now()
  where q.id=v_question.id and q.session_id=p_session_id and q.user_id=v_user;
  update private.quiz_sessions s set current_position=p_current_position,updated_at=pg_catalog.now()
  where s.id=p_session_id and s.user_id=v_user;
  return private.quiz_session_payload(p_session_id,false);
end;
$function$;

create or replace function public.save_my_quiz_typed_answer(
  p_session_id uuid,p_question_id text,p_answer text,p_current_position integer
)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.save_my_quiz_typed_answer_impl(p_session_id,p_question_id,p_answer,p_current_position);
$function$;
revoke all on function private.save_my_quiz_typed_answer_impl(uuid,text,text,integer) from public,anon,authenticated;
grant execute on function private.save_my_quiz_typed_answer_impl(uuid,text,text,integer) to authenticated;
revoke all on function public.save_my_quiz_typed_answer(uuid,text,text,integer) from public,anon;
grant execute on function public.save_my_quiz_typed_answer(uuid,text,text,integer) to authenticated;

create or replace function private.set_my_quiz_position_impl(
  p_session_id uuid,p_question_id text,p_current_position integer
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid:=auth.uid();
  v_count integer;
  v_status text;
begin
  if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
  select s.question_count,s.status into v_count,v_status
  from private.quiz_sessions s where s.id=p_session_id and s.user_id=v_user for update;
  if not found then raise exception 'Quiz session not found' using errcode='P0002'; end if;
  if v_status<>'in_progress' then raise exception 'Only an unfinished Quiz can be edited' using errcode='42501'; end if;
  if p_current_position<1 or p_current_position>v_count then raise exception 'Invalid current question position' using errcode='22023'; end if;
  if not exists(select 1 from private.quiz_session_questions q
    where q.session_id=p_session_id and q.user_id=v_user and q.question_id=p_question_id) then
    raise exception 'Question does not belong to this Quiz' using errcode='22023';
  end if;
  update private.quiz_sessions s set current_position=p_current_position,updated_at=pg_catalog.now()
  where s.id=p_session_id and s.user_id=v_user;
  return private.quiz_session_payload(p_session_id,false);
end;
$function$;

create or replace function public.set_my_quiz_position(
  p_session_id uuid,p_question_id text,p_current_position integer
)
returns jsonb
language sql
security invoker
set search_path = ''
as $function$
  select private.set_my_quiz_position_impl(p_session_id,p_question_id,p_current_position);
$function$;
revoke all on function private.set_my_quiz_position_impl(uuid,text,integer) from public,anon,authenticated;
grant execute on function private.set_my_quiz_position_impl(uuid,text,integer) to authenticated;
revoke all on function public.set_my_quiz_position(uuid,text,integer) from public,anon;
grant execute on function public.set_my_quiz_position(uuid,text,integer) to authenticated;

create or replace function private.submit_my_quiz_impl(p_session_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid:=auth.uid();
  v_session private.quiz_sessions%rowtype;
  v_answered integer;
  v_correct integer;
  v_percentage integer;
begin
  if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
  select * into v_session from private.quiz_sessions s
  where s.id=p_session_id and s.user_id=v_user for update;
  if not found then raise exception 'Quiz session not found' using errcode='P0002'; end if;
  if v_session.status='completed' then return private.quiz_session_payload(p_session_id,true); end if;
  if v_session.status<>'in_progress' then raise exception 'Abandoned Quizzes cannot be submitted' using errcode='42501'; end if;
  select count(*) filter(where q.answered_at is not null)::integer,
    count(*) filter(where
      case when q.question_type_snapshot='fill_blank'
        then q.typed_is_correct is true
        else q.selected_option_id=q.correct_option_id_snapshot end
    )::integer
  into v_answered,v_correct
  from private.quiz_session_questions q
  where q.session_id=p_session_id and q.user_id=v_user;
  if v_answered<>v_session.question_count then
    raise exception 'Answer every question before submitting'
      using errcode='P0001',detail='unanswered_questions';
  end if;
  v_percentage:=pg_catalog.round(v_correct*100.0/v_session.question_count)::integer;
  insert into public.learning_activity_log(user_id,activity_type,language_code,event_type)
  values(v_user,'quiz',v_session.learning_language_code,'completed');
  update private.quiz_sessions s set status='completed',correct_count=v_correct,
    percentage=v_percentage,completed_at=pg_catalog.now(),updated_at=pg_catalog.now()
  where s.id=p_session_id and s.user_id=v_user;
  return private.quiz_session_payload(p_session_id,true);
end;
$function$;
revoke all on function private.submit_my_quiz_impl(uuid) from public,anon,authenticated;
grant execute on function private.submit_my_quiz_impl(uuid) to authenticated;

commit;
