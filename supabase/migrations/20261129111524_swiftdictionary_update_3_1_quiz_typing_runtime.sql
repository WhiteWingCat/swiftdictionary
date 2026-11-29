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


-- Replace a small portion of eligible knowledge slots with typed questions only
-- when the exact language/translation/difficulty bank has at least 20 approved
-- distinct items. Replacements retain the source difficulty and topic, so the
-- existing session size, composition and topic distribution do not change.
create or replace function private.apply_typed_quiz_questions(p_session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user uuid:=auth.uid();
  v_session private.quiz_sessions%rowtype;
  v_difficulty record;
  v_slot private.quiz_session_questions%rowtype;
  v_candidate private.quiz_question_bank%rowtype;
  v_bank_count integer;
  v_target integer;
  v_added integer;
  v_reserved integer;
  v_topic_cap integer;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;

  select s.* into v_session
  from private.quiz_sessions s
  where s.id=p_session_id and s.user_id=v_user
  for update;
  if not found then
    raise exception 'Quiz session not found' using errcode='P0002';
  end if;
  if v_session.status<>'in_progress' then
    return;
  end if;
  if exists (
    select 1 from private.quiz_session_questions existing
    where existing.session_id=v_session.id
      and existing.question_type_snapshot='fill_blank'
  ) then
    return;
  end if;

  for v_difficulty in
    select q.source_difficulty,count(*)::integer as slot_count
    from private.quiz_session_questions q
    where q.session_id=v_session.id
      and q.user_id=v_user
      and q.question_type_snapshot='knowledge'
    group by q.source_difficulty
    order by q.source_difficulty
  loop
    select count(distinct b.question_id)::integer into v_bank_count
    from private.quiz_question_bank b
    join private.learning_content_catalog c
      on c.activity_type='permanent_lesson'
     and c.content_id=b.source_lesson_id
     and c.language_code=b.learning_language_code
     and c.is_active
     and c.topic_id=b.topic_id
    where b.status='approved'
      and b.question_type='fill_blank'
      and b.learning_language_code=v_session.learning_language_code
      and b.translation_language_code=v_session.translation_language_code
      and b.answer_language_code=v_session.learning_language_code
      and b.difficulty=v_difficulty.source_difficulty
      and b.learning_objective_id is not null;

    -- A language/difficulty combination is not rolled out until the approved
    -- bank can independently fill a full 20-question session without repeats.
    if v_bank_count<20 then
      continue;
    end if;

    v_topic_cap:=ceil(v_session.question_count*0.40)::integer;
    v_target:=case
      when v_difficulty.source_difficulty='beginner' then 3
      else greatest(1,floor(v_difficulty.slot_count*0.20)::integer)
    end;
    v_added:=0;

    for v_slot in
      select q.*
      from private.quiz_session_questions q
      where q.session_id=v_session.id
        and q.user_id=v_user
        and q.question_type_snapshot='knowledge'
        and q.source_difficulty=v_difficulty.source_difficulty
      order by q.position
      for update
    loop
      exit when v_added>=v_target;

      select b.* into v_candidate
      from private.quiz_question_bank b
      join private.learning_content_catalog c
        on c.activity_type='permanent_lesson'
       and c.content_id=b.source_lesson_id
       and c.language_code=b.learning_language_code
       and c.is_active
       and c.topic_id=b.topic_id
      where b.status='approved'
        and b.question_type='fill_blank'
        and b.learning_language_code=v_session.learning_language_code
        and b.translation_language_code=v_session.translation_language_code
        and b.answer_language_code=v_session.learning_language_code
        and b.difficulty=v_slot.source_difficulty
        and b.learning_objective_id is not null
        and (v_slot.source_difficulty<>'beginner'
          or (v_session.learning_language_code='zh' and b.prompt_learning like '请完整写出这句话：%')
          or (v_session.learning_language_code='en' and b.prompt_learning like 'Write the complete English sentence:%')
          or (v_session.learning_language_code='ms' and b.prompt_learning like 'Tulis keseluruhan ayat bahasa Melayu:%'))
        and (select count(*) from private.quiz_session_questions existing
          where existing.session_id=v_session.id and existing.user_id=v_user
            and existing.topic_id=b.topic_id and existing.id<>v_slot.id)<v_topic_cap
        and not exists (
          select 1 from private.quiz_daily_question_reservations r
          where r.user_id=v_user
            and r.local_date=v_session.local_date
            and r.question_id=b.question_id
        )
        and not exists (
          select 1 from private.quiz_session_questions prior
          where prior.user_id=v_user
            and prior.local_date=v_session.local_date
            and prior.question_id=b.question_id
        )
      order by pg_catalog.random()
      limit 1;

      if not found then
        continue;
      end if;

      insert into private.quiz_daily_question_reservations(user_id,local_date,question_id)
      values(v_user,v_session.local_date,v_candidate.question_id)
      on conflict(user_id,local_date,question_id) do nothing;
      get diagnostics v_reserved=row_count;
      if v_reserved=0 then
        continue;
      end if;

      delete from private.quiz_daily_question_reservations
      where user_id=v_user
        and local_date=v_session.local_date
        and question_id=v_slot.question_id;

      delete from private.quiz_session_questions
      where id=v_slot.id and session_id=v_session.id and user_id=v_user;

      insert into private.quiz_session_questions(
        session_id,user_id,local_date,question_id,question_revision,position,
        option_order,prompt_learning_snapshot,prompt_translation_snapshot,
        prompt_pinyin_snapshot,options_snapshot,correct_option_id_snapshot,
        explanation_learning_snapshot,explanation_translation_snapshot,
        explanation_pinyin_snapshot,source_lesson_id,topic_id,source_difficulty,
        question_type_snapshot,answer_language_code_snapshot,
        learning_language_code_snapshot,learning_objective_id_snapshot,
        selected_option_id,answered_at,typed_is_correct
      ) values (
        v_session.id,v_user,v_session.local_date,v_candidate.question_id,
        v_candidate.revision,v_slot.position,null,
        v_candidate.prompt_learning,v_candidate.prompt_translation,
        v_candidate.prompt_pinyin,null,null,
        v_candidate.explanation_learning,v_candidate.explanation_translation,
        v_candidate.explanation_pinyin,v_candidate.source_lesson_id,v_candidate.topic_id,
        v_candidate.difficulty,'fill_blank',v_candidate.answer_language_code,
        v_session.learning_language_code,v_candidate.learning_objective_id,
        null,null,null
      );

      v_added:=v_added+1;
    end loop;
  end loop;
end;
$function$;
revoke all on function private.apply_typed_quiz_questions(uuid) from public,anon;
grant execute on function private.apply_typed_quiz_questions(uuid) to authenticated;

-- Both legacy and current Quiz start RPCs now pass newly created sessions
-- through the threshold-gated selector. An already-active session is returned
-- unchanged, and the session payload remains answer-key redacted.
create or replace function public.start_my_quiz(p_difficulty text)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_learning text;
  v_translation text;
  v_result jsonb;
  v_session uuid;
begin
  select p.learning_language,p.translation_language
    into v_learning,v_translation
  from public.user_preferences p
  where p.user_id=auth.uid();

  if v_learning='zh' then
    v_result:=private.start_my_chinese_quiz_impl(p_difficulty,'zh',v_translation);
  elsif v_learning='ms' then
    v_result:=private.start_my_malay_quiz_impl(p_difficulty,'ms',v_translation);
  else
    v_result:=private.start_my_quiz_impl(p_difficulty,'en',v_translation);
  end if;

  v_session:=nullif(v_result->>'session_id','')::uuid;
  if v_session is not null then
    perform private.apply_typed_quiz_questions(v_session);
    return private.quiz_session_payload(v_session,false);
  end if;
  return v_result;
end;
$function$;
revoke all on function public.start_my_quiz(text) from public,anon;
grant execute on function public.start_my_quiz(text) to authenticated;

create or replace function public.start_my_quiz(
  p_difficulty text,p_learning_language text,p_translation_language text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_learning text;
  v_translation text;
  v_result jsonb;
  v_session uuid;
begin
  select p.learning_language,p.translation_language
    into v_learning,v_translation
  from public.user_preferences p
  where p.user_id=auth.uid();

  v_translation:=coalesce(p_translation_language,v_translation);

  if v_learning='ms' or p_learning_language='ms' then
    if v_learning is distinct from 'ms'
       or (p_learning_language is not null and p_learning_language<>'ms') then
      raise exception 'Malay Quiz requires the saved Malay learning course'
        using errcode='42501',detail='learning_course_preference_mismatch';
    end if;
    v_result:=private.start_my_malay_quiz_impl(p_difficulty,'ms',v_translation);
  else
    v_learning:=coalesce(p_learning_language,v_learning);
    if v_learning='zh' then
      v_result:=private.start_my_chinese_quiz_impl(p_difficulty,'zh',v_translation);
    else
      v_result:=private.start_my_quiz_impl(p_difficulty,v_learning,v_translation);
    end if;
  end if;

  v_session:=nullif(v_result->>'session_id','')::uuid;
  if v_session is not null then
    perform private.apply_typed_quiz_questions(v_session);
    return private.quiz_session_payload(v_session,false);
  end if;
  return v_result;
end;
$function$;
revoke all on function public.start_my_quiz(text,text,text) from public,anon;
grant execute on function public.start_my_quiz(text,text,text) to authenticated;


-- English Beginner Quiz typing content: 20 distinct original items.
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-en-beg-001','1','en','zh','b-present','verb-tenses','beginner','She {{blank}} to work by train every day.','她每天乘火车{{blank}}上班。','en','present-simple-routines','fill_blank',null,null,'Use the third-person singular present-simple form.','主语是第三人称单数，动词通常加 -s。','draft'),
('u31-en-beg-002','1','en','zh','b-present','verb-tenses','beginner','Does your brother {{blank}} to school by bus?','你哥哥{{blank}}上学吗？','en','present-simple-routines','fill_blank',null,null,'After does, use the base form of the main verb.','does 后面使用动词原形。','draft'),
('u31-en-beg-003','1','en','zh','b-present','verb-tenses','beginner','The shop {{blank}} at nine every morning.','这家商店每天早上九点{{blank}}。','en','present-simple-routines','fill_blank',null,null,'A singular subject takes the third-person singular verb form.','单数主语使用第三人称单数动词形式。','draft'),
('u31-en-beg-004','1','en','zh','b-present','verb-tenses','beginner','She usually {{blank}} tea in the evening.','她通常在晚上{{blank}}茶。','en','present-simple-routines','fill_blank',null,null,'Use the present simple for a regular habit.','用一般现在时表达日常习惯。','draft'),
('u31-en-beg-005','1','en','zh','b-sentence','sentence-basics','beginner','Isabella reads a {{blank}} every evening.','Isabella 每天晚上读一本{{blank}}。','en','basic-sentence-structure','fill_blank',null,null,'The missing word is the object of reads.','缺失的词是 reads 的宾语。','draft'),
('u31-en-beg-006','1','en','zh','b-sentence','sentence-basics','beginner','The children {{blank}} flowers in the garden.','孩子们在花园里{{blank}}花。','en','basic-sentence-structure','fill_blank',null,null,'Choose the verb that describes putting flowers in soil.','选择表示把花种在土里的动词。','draft'),
('u31-en-beg-007','1','en','zh','b-sentence','sentence-basics','beginner','There {{blank}} three chairs in the room.','房间里{{blank}}三把椅子。','en','basic-sentence-structure','fill_blank',null,null,'Use the plural form of there be with a plural noun.','there be 结构与复数名词搭配时使用复数形式。','draft'),
('u31-en-beg-008','1','en','zh','b-articles','nouns-and-articles','beginner','She packed {{blank}} umbrella.','她带了{{blank}}把雨伞。','en','article-use-and-sound','fill_blank',null,null,'Umbrella begins with a vowel sound.','umbrella 以元音音素开头。','draft'),
('u31-en-beg-009','1','en','zh','b-articles','nouns-and-articles','beginner','I saw {{blank}} owl near the tree.','我在树旁看见{{blank}}只猫头鹰。','en','article-use-and-sound','fill_blank',null,null,'Owl begins with a vowel sound.','owl 以元音音素开头。','draft'),
('u31-en-beg-010','1','en','zh','b-articles','nouns-and-articles','beginner','Please close {{blank}} door.','请把{{blank}}扇门关上。','en','article-use-and-sound','fill_blank',null,null,'The particular door is identifiable from the situation.','根据情境，听话者可以辨认出是哪一扇门。','draft'),
('u31-en-beg-011','1','en','zh','b-countable-nouns','nouns-and-quantity','beginner','We need {{blank}} information before making a decision.','做决定前，我们需要{{blank}}信息。','en','countable-and-uncountable','fill_blank',null,null,'Information is uncountable in standard English.','在标准英语中，information 是不可数名词。','draft'),
('u31-en-beg-012','1','en','zh','b-countable-nouns','nouns-and-quantity','beginner','She gave me two pieces of {{blank}}.','她给了我两条{{blank}}。','en','countable-and-uncountable','fill_blank',null,null,'Use a piece of to count this uncountable noun.','使用 a piece of 来计量这个不可数名词。','draft'),
('u31-en-beg-013','1','en','zh','b-countable-nouns','nouns-and-quantity','beginner','There isn''t {{blank}} furniture in this small room.','这间小房间里没有{{blank}}家具。','en','countable-and-uncountable','fill_blank',null,null,'Furniture is uncountable, so use much in this negative sentence.','furniture 是不可数名词，因此在这个否定句中使用 much。','draft'),
('u31-en-beg-014','1','en','zh','b-verb-combinations','everyday-vocabulary','beginner','Please {{blank}} attention to the road.','请{{blank}}路况。','en','everyday-collocations','fill_blank',null,null,'The natural collocation is pay attention.','自然搭配是 pay attention。','draft'),
('u31-en-beg-015','1','en','zh','b-verb-combinations','everyday-vocabulary','beginner','Everyone can {{blank}} a mistake when tired.','每个人疲倦时都可能{{blank}}。','en','everyday-collocations','fill_blank',null,null,'The natural collocation is make a mistake.','自然搭配是 make a mistake。','draft'),
('u31-en-beg-016','1','en','zh','b-verb-combinations','everyday-vocabulary','beginner','Let''s {{blank}} a short break after this exercise.','这项练习后我们{{blank}}休息一会儿吧。','en','everyday-collocations','fill_blank',null,null,'The natural collocation is take a break.','自然搭配是 take a break。','draft'),
('u31-en-beg-017','1','en','zh','b-greetings-polite-expressions','everyday-vocabulary','beginner','You can reply “You''re {{blank}}” after someone says thank you.','别人说谢谢后，你可以回答“不{{blank}}”。','en','greetings-and-politeness','fill_blank',null,null,'This is a conventional polite reply to thanks.','这是回应感谢的常见礼貌表达。','draft'),
('u31-en-beg-018','1','en','zh','b-greetings-polite-expressions','everyday-vocabulary','beginner','“Good {{blank}}” is a common greeting before noon.','“早上{{blank}}”是中午前常见的问候语。','en','greetings-and-politeness','fill_blank',null,null,'Choose the greeting used in the early part of the day.','选择适用于一天较早时段的问候语。','draft'),
('u31-en-beg-019','1','en','zh','b-places-getting-around','everyday-vocabulary','beginner','You can borrow books from a {{blank}}.','你可以从{{blank}}借书。','en','places-and-directions','fill_blank',null,null,'This public place lends books to visitors.','这个公共场所向访客提供借书服务。','draft'),
('u31-en-beg-020','1','en','zh','b-places-getting-around','everyday-vocabulary','beginner','A {{blank}} treats people who need basic medical care.','需要基本医疗护理的人可以去{{blank}}。','en','places-and-directions','fill_blank',null,null,'Choose the place that provides basic medical treatment.','选择提供基本医疗服务的场所。','draft');

insert into private.quiz_typed_answer_keys(
 question_id,revision,answer_language_code,expected_answer,accepted_alternatives
) values
('u31-en-beg-001',1,'en','travels','{}'::text[]),
('u31-en-beg-002',1,'en','go','{}'::text[]),
('u31-en-beg-003',1,'en','opens','{}'::text[]),
('u31-en-beg-004',1,'en','drinks','{}'::text[]),
('u31-en-beg-005',1,'en','book','{}'::text[]),
('u31-en-beg-006',1,'en','plant','{}'::text[]),
('u31-en-beg-007',1,'en','are','{}'::text[]),
('u31-en-beg-008',1,'en','an','{}'::text[]),
('u31-en-beg-009',1,'en','an','{}'::text[]),
('u31-en-beg-010',1,'en','the','{}'::text[]),
('u31-en-beg-011',1,'en','some','{}'::text[]),
('u31-en-beg-012',1,'en','advice','{}'::text[]),
('u31-en-beg-013',1,'en','much','{}'::text[]),
('u31-en-beg-014',1,'en','pay','{}'::text[]),
('u31-en-beg-015',1,'en','make','{}'::text[]),
('u31-en-beg-016',1,'en','take','{}'::text[]),
('u31-en-beg-017',1,'en','welcome','{}'::text[]),
('u31-en-beg-018',1,'en','morning','{}'::text[]),
('u31-en-beg-019',1,'en','library','{}'::text[]),
('u31-en-beg-020',1,'en','clinic','{}'::text[]);

update private.quiz_question_bank
set status='approved'
where question_id in ('u31-en-beg-001','u31-en-beg-002','u31-en-beg-003','u31-en-beg-004','u31-en-beg-005','u31-en-beg-006','u31-en-beg-007','u31-en-beg-008','u31-en-beg-009','u31-en-beg-010','u31-en-beg-011','u31-en-beg-012','u31-en-beg-013','u31-en-beg-014','u31-en-beg-015','u31-en-beg-016','u31-en-beg-017','u31-en-beg-018','u31-en-beg-019','u31-en-beg-020')
  and revision=1 and question_type='fill_blank';

-- Simplified Chinese and Malaysian Standard Malay Beginner Quiz typing content.
insert into private.quiz_question_bank(
 question_id,revision,learning_language_code,translation_language_code,
 source_lesson_id,topic_id,difficulty,prompt_learning,prompt_translation,
 answer_language_code,learning_objective_id,question_type,options,correct_option_id,
 explanation_learning,explanation_translation,status
) values
('u31-zh-beg-001','1','zh','en','zh-b-greetings-introductions','zh-greetings-introductions','beginner','别人说“谢谢”时，可以回答“不{{blank}}”。','When someone says thank you, you can reply “You''re {{blank}}”.','zh','greetings-and-introductions','fill_blank',null,null,'这是常见的礼貌回应。','This is a common polite reply.','draft'),
('u31-zh-beg-002','1','zh','en','zh-b-greetings-introductions','zh-greetings-introductions','beginner','初次见面时，可以说“很高{{blank}}认识你”。','When meeting someone for the first time, you can say “Nice to {{blank}} you”.','zh','greetings-and-introductions','fill_blank',null,null,'“高兴”表示愉快。','“高兴” expresses pleasure.','draft'),
('u31-zh-beg-003','1','zh','en','zh-b-greetings-introductions','zh-greetings-introductions','beginner','介绍自己的名字时，可以说“我{{blank}}李明”。','You can introduce yourself by saying “My name is {{blank}}”.','zh','greetings-and-introductions','fill_blank',null,null,'用这个动词说明姓名。','Use this verb to state a person''s name.','draft'),
('u31-zh-beg-004','1','zh','en','zh-b-greetings-introductions','zh-greetings-introductions','beginner','“你{{blank}}？”是询问近况的常见问候。','“How {{blank}} you?” is a common greeting.','zh','greetings-and-introductions','fill_blank',null,null,'这是常见的问候句式。','This is a common greeting pattern.','draft'),
('u31-zh-beg-005','1','zh','en','zh-b-numbers-dates-time','zh-numbers-dates-time','beginner','一年有十{{blank}}个月。','There are twelve {{blank}} in a year.','zh','numbers-dates-time','fill_blank',null,null,'十加二组成十二。','Ten plus two makes twelve.','draft'),
('u31-zh-beg-006','1','zh','en','zh-b-numbers-dates-time','zh-numbers-dates-time','beginner','星期一的下一天是星期{{blank}}。','The day after Monday is {{blank}}.','zh','numbers-dates-time','fill_blank',null,null,'按星期顺序往后数一天。','Move forward one day in the weekly sequence.','draft'),
('u31-zh-beg-007','1','zh','en','zh-b-numbers-dates-time','zh-numbers-dates-time','beginner','晚上十二点也可以说“夜里{{blank}}点”。','Twelve at night can also be called {{blank}} o''clock.','zh','numbers-dates-time','fill_blank',null,null,'十二点对应零点。','Twelve midnight corresponds to zero o''clock.','draft'),
('u31-zh-beg-008','1','zh','en','zh-b-pronouns-basic-sentences','zh-pronouns-basic-sentences','beginner','“我”和“你”都是人称{{blank}}词。','“I” and “you” are both personal {{blank}}.','zh','pronouns-and-basic-sentences','fill_blank',null,null,'它们用来指代说话者或听话者。','These words refer to the speaker or listener.','draft'),
('u31-zh-beg-009','1','zh','en','zh-b-pronouns-basic-sentences','zh-pronouns-basic-sentences','beginner','“他们”通常指多个{{blank}}。','“They” usually refers to multiple {{blank}}.','zh','pronouns-and-basic-sentences','fill_blank',null,null,'这个词表示一群人。','The word refers to a group of people.','draft'),
('u31-zh-beg-010','1','zh','en','zh-b-pronouns-basic-sentences','zh-pronouns-basic-sentences','beginner','“她”通常用来指女性；“他”通常用来指{{blank}}性。','“她” usually refers to a female; “他” usually refers to a {{blank}}.','zh','pronouns-and-basic-sentences','fill_blank',null,null,'注意这两个代词的常见书写区别。','Notice the common written distinction between the two pronouns.','draft'),
('u31-zh-beg-011','1','zh','en','zh-b-common-actions','zh-common-actions','beginner','我每天早上{{blank}}水。','I {{blank}} water every morning.','zh','common-actions','fill_blank',null,null,'“喝”表示饮用液体。','“喝” means to drink a liquid.','draft'),
('u31-zh-beg-012','1','zh','en','zh-b-common-actions','zh-common-actions','beginner','她喜欢看{{blank}}。','She likes reading {{blank}}.','zh','common-actions','fill_blank',null,null,'“看书”是常见的动宾搭配。','“看书” is a common verb-object phrase.','draft'),
('u31-zh-beg-013','1','zh','en','zh-b-common-actions','zh-common-actions','beginner','他正在{{blank}}饭。','He is {{blank}} a meal.','zh','common-actions','fill_blank',null,null,'用这个动词表示进食。','Use this verb to describe eating.','draft'),
('u31-zh-beg-014','1','zh','en','zh-b-common-actions','zh-common-actions','beginner','我正在{{blank}}中文。','I am {{blank}} Chinese.','zh','common-actions','fill_blank',null,null,'这个动词表示学习知识或技能。','This verb means to study or learn a skill.','draft'),
('u31-zh-beg-015','1','zh','en','zh-b-places-getting-around','zh-places-getting-around','beginner','我每天去{{blank}}学习。','I go to {{blank}} to study every day.','zh','places-and-directions','fill_blank',null,null,'这是学生上课和学习的地方。','This is the place where students attend classes and study.','draft'),
('u31-zh-beg-016','1','zh','en','zh-b-places-getting-around','zh-places-getting-around','beginner','请问，{{blank}}在哪里？','Excuse me, where is the {{blank}}?','zh','places-and-directions','fill_blank',null,null,'这是人们乘车出行的地点。','This is a place where people board public transport.','draft'),
('u31-zh-beg-017','1','zh','en','zh-b-places-getting-around','zh-places-getting-around','beginner','我去{{blank}}借书。','I go to the {{blank}} to borrow books.','zh','places-and-directions','fill_blank',null,null,'这个地方提供借阅书籍的服务。','This place provides a book-lending service.','draft'),
('u31-zh-beg-018','1','zh','en','zh-b-questions-negation','zh-questions-negation','beginner','他{{blank}}老师。','He is {{blank}} a teacher.','zh','questions-and-negation','fill_blank',null,null,'用“不是”表达对身份或事实的否定。','Use “不是” to negate an identity or fact.','draft'),
('u31-zh-beg-019','1','zh','en','zh-b-questions-negation','zh-questions-negation','beginner','你{{blank}}去哪里？','Where are you {{blank}}?','zh','questions-and-negation','fill_blank',null,null,'“要”可以表示打算或将要做某事。','“要” can express an intention or something one is going to do.','draft'),
('u31-zh-beg-020','1','zh','en','zh-b-questions-negation','zh-questions-negation','beginner','你喜欢茶{{blank}}咖啡？','Do you prefer tea {{blank}} coffee?','zh','questions-and-negation','fill_blank',null,null,'在选择疑问句中，用“还是”连接选项。','Use “还是” to connect alternatives in a choice question.','draft'),
('u31-ms-beg-001','1','ms','en','ms-b-greetings','ms-greetings','beginner','Pada waktu pagi, kita mengucapkan “Selamat {{blank}}”.','In the morning, we say “Good {{blank}}”.','ms','greetings-in-context','fill_blank',null,null,'Gunakan sapaan yang sesuai pada awal hari.','Use the greeting that matches the start of the day.','draft'),
('u31-ms-beg-002','1','ms','en','ms-b-greetings','ms-greetings','beginner','Balasan lazim bagi “Terima kasih” ialah “Sama-{{blank}}”.','A common reply to “Thank you” is “You''re {{blank}}”.','ms','polite-responses','fill_blank',null,null,'Ini ialah ungkapan balasan yang sopan.','This is a common polite response.','draft'),
('u31-ms-beg-003','1','ms','en','ms-b-greetings','ms-greetings','beginner','Jawapan biasa bagi “Apa khabar?” ialah “Khabar {{blank}}, terima kasih”.','A common reply to “How are you?” is “I''m {{blank}}, thank you”.','ms','greeting-response-to-wellbeing','fill_blank',null,null,'Ungkapan ini menyatakan keadaan yang positif.','This word describes a positive condition.','draft'),
('u31-ms-beg-004','1','ms','en','ms-b-greetings','ms-greetings','beginner','“Selamat malam” digunakan pada waktu {{blank}}.','“Good night” is used at {{blank}}.','ms','greetings-in-context','fill_blank',null,null,'Sapaan ini sepadan dengan waktu selepas petang.','This greeting matches the time after the afternoon.','draft'),
('u31-ms-beg-005','1','ms','en','ms-b-personal-information','ms-personal-information','beginner','Untuk memperkenalkan nama, kita boleh berkata “Nama {{blank}} Aina”.','To introduce a name, we can say “My name is {{blank}}”.','ms','name-introduction','fill_blank',null,null,'Ungkapan ini bermaksud “My name is Aina”.','This expression means “My name is Aina”.','draft'),
('u31-ms-beg-006','1','ms','en','ms-b-personal-information','ms-personal-information','beginner','“Saya tinggal {{blank}} Shah Alam” menyatakan tempat kediaman.','“I live {{blank}} Shah Alam” states a place of residence.','ms','residence-statement','fill_blank',null,null,'Gunakan kata sendi yang menunjukkan lokasi.','Use the preposition that indicates a location.','draft'),
('u31-ms-beg-007','1','ms','en','ms-b-personal-information','ms-personal-information','beginner','“Saya berasal {{blank}} Johor” menyatakan tempat asal.','“I come {{blank}} Johor” states a place of origin.','ms','introducing-personal-details','fill_blank',null,null,'Kata sendi ini membawa maksud “from”.','This preposition means “from”.','draft'),
('u31-ms-beg-008','1','ms','en','ms-b-personal-information','ms-personal-information','beginner','Ayat “Nama saya Farid” digunakan untuk memperkenalkan {{blank}}.','The sentence “My name is Farid” introduces a person''s {{blank}}.','ms','name-introduction','fill_blank',null,null,'Fikirkan maklumat diri yang dinyatakan dalam ayat itu.','Think about the personal detail stated in the sentence.','draft'),
('u31-ms-beg-009','1','ms','en','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Murid itu {{blank}} buku di perpustakaan.','The pupil {{blank}} a book in the library.','ms','simple-word-order','fill_blank',null,null,'Pilih kata kerja yang sesuai dengan objek “buku”.','Choose the verb that naturally takes “book” as its object.','draft'),
('u31-ms-beg-010','1','ms','en','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Dalam ayat “Kakak memasak nasi”, “Kakak” ialah {{blank}}.','In “Older sister cooks rice”, “older sister” is the {{blank}}.','ms','subject-predicate-structure','fill_blank',null,null,'Kenal pasti pihak yang melakukan perbuatan.','Identify who performs the action.','draft'),
('u31-ms-beg-011','1','ms','en','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Ayat penyata lazimnya mempunyai subjek dan {{blank}}.','A statement commonly has a subject and a {{blank}}.','ms','subject-predicate-structure','fill_blank',null,null,'Bahagian ini memberikan maklumat tentang subjek.','This part gives information about the subject.','draft'),
('u31-ms-beg-012','1','ms','en','ms-b-basic-sentence-order','ms-basic-sentence-order','beginner','Dalam ayat “Adik tidur”, “tidur” ialah bahagian {{blank}}.','In “Younger sibling sleeps”, “sleeps” is part of the {{blank}}.','ms','subject-predicate-structure','fill_blank',null,null,'Bahagian ini menerangkan perkara tentang subjek.','This part tells us something about the subject.','draft'),
('u31-ms-beg-013','1','ms','en','ms-b-asking-for-help','ms-topic-asking-for-help','beginner','Untuk meminta bantuan dengan sopan, kita boleh berkata “Boleh saya {{blank}} bantuan?”','To ask for help politely, we can say “May I {{blank}} for help?”.','ms','polite-help-request','fill_blank',null,null,'Kata kerja ini digunakan untuk menyatakan permintaan.','This verb is used to make a request.','draft'),
('u31-ms-beg-014','1','ms','en','ms-b-asking-for-help','ms-topic-asking-for-help','beginner','“Boleh kamu {{blank}} saya?” ialah permintaan bantuan.','“Can you {{blank}} me?” is a request for help.','ms','polite-help-request-2','fill_blank',null,null,'Pilih kata kerja yang bermaksud memberi pertolongan.','Choose the verb that means to provide assistance.','draft'),
('u31-ms-beg-015','1','ms','en','ms-b-community-places','ms-topic-community-places','beginner','Kita boleh meminjam buku di {{blank}}.','We can borrow books at a {{blank}}.','ms','community-place-vocabulary','fill_blank',null,null,'Tempat ini menyediakan perkhidmatan pinjaman buku.','This place provides a book-lending service.','draft'),
('u31-ms-beg-016','1','ms','en','ms-b-community-places','ms-topic-community-places','beginner','Pesakit boleh mendapatkan rawatan asas di {{blank}}.','Patients can receive basic treatment at a {{blank}}.','ms','community-service-place','fill_blank',null,null,'Tempat ini menyediakan pemeriksaan dan rawatan kesihatan asas.','This place provides basic health checks and treatment.','draft'),
('u31-ms-beg-017','1','ms','en','ms-b-daily-activities','ms-topic-daily-activities','beginner','Saya {{blank}} sebelum pergi bekerja.','I {{blank}} before going to work.','ms','daily-activity-verb','fill_blank',null,null,'Kata kerja ini bermaksud mengambil hidangan pagi.','This verb means to have the morning meal.','draft'),
('u31-ms-beg-018','1','ms','en','ms-b-daily-activities','ms-topic-daily-activities','beginner','Mereka {{blank}} ke sekolah pada pukul tujuh.','They {{blank}} to school at seven o''clock.','ms','daily-activity-verb','fill_blank',null,null,'Gunakan kata kerja yang menyatakan pergerakan ke sesuatu tempat.','Use the verb that describes moving to a place.','draft'),
('u31-ms-beg-019','1','ms','en','ms-b-daily-activities','ms-topic-daily-activities','beginner','Selepas bangun tidur, saya {{blank}} muka.','After waking up, I {{blank}} my face.','ms','daily-activity-verb','fill_blank',null,null,'Pilih kata kerja yang bermaksud membersihkan dengan air.','Choose the verb that means to clean with water.','draft'),
('u31-ms-beg-020','1','ms','en','ms-b-daily-activities','ms-topic-daily-activities','beginner','Pada waktu malam, adik {{blank}} sebelum tidur.','At night, my younger sibling {{blank}} before sleeping.','ms','daily-activity-verb','fill_blank',null,null,'Aktiviti ini dilakukan dengan melihat dan memahami tulisan.','This activity involves looking at and understanding written text.','draft');

insert into private.quiz_typed_answer_keys(
 question_id,revision,answer_language_code,expected_answer,accepted_alternatives
) values
('u31-zh-beg-001',1,'zh','客气','{}'::text[]),
('u31-zh-beg-002',1,'zh','兴','{}'::text[]),
('u31-zh-beg-003',1,'zh','叫','{}'::text[]),
('u31-zh-beg-004',1,'zh','好吗','{}'::text[]),
('u31-zh-beg-005',1,'zh','二','{}'::text[]),
('u31-zh-beg-006',1,'zh','二','{}'::text[]),
('u31-zh-beg-007',1,'zh','零','{}'::text[]),
('u31-zh-beg-008',1,'zh','代','{}'::text[]),
('u31-zh-beg-009',1,'zh','人','{}'::text[]),
('u31-zh-beg-010',1,'zh','男','{}'::text[]),
('u31-zh-beg-011',1,'zh','喝','{}'::text[]),
('u31-zh-beg-012',1,'zh','书','{}'::text[]),
('u31-zh-beg-013',1,'zh','吃','{}'::text[]),
('u31-zh-beg-014',1,'zh','学习','{}'::text[]),
('u31-zh-beg-015',1,'zh','学校','{}'::text[]),
('u31-zh-beg-016',1,'zh','车站','{}'::text[]),
('u31-zh-beg-017',1,'zh','图书馆','{}'::text[]),
('u31-zh-beg-018',1,'zh','不是','{}'::text[]),
('u31-zh-beg-019',1,'zh','要','{}'::text[]),
('u31-zh-beg-020',1,'zh','还是','{}'::text[]),
('u31-ms-beg-001',1,'ms','pagi','{}'::text[]),
('u31-ms-beg-002',1,'ms','sama','{}'::text[]),
('u31-ms-beg-003',1,'ms','baik','{}'::text[]),
('u31-ms-beg-004',1,'ms','malam','{}'::text[]),
('u31-ms-beg-005',1,'ms','saya','{}'::text[]),
('u31-ms-beg-006',1,'ms','di','{}'::text[]),
('u31-ms-beg-007',1,'ms','dari','{}'::text[]),
('u31-ms-beg-008',1,'ms','nama','{}'::text[]),
('u31-ms-beg-009',1,'ms','membaca','{}'::text[]),
('u31-ms-beg-010',1,'ms','subjek','{}'::text[]),
('u31-ms-beg-011',1,'ms','predikat','{}'::text[]),
('u31-ms-beg-012',1,'ms','predikat','{}'::text[]),
('u31-ms-beg-013',1,'ms','minta','{}'::text[]),
('u31-ms-beg-014',1,'ms','bantu','{}'::text[]),
('u31-ms-beg-015',1,'ms','perpustakaan','{}'::text[]),
('u31-ms-beg-016',1,'ms','klinik','{}'::text[]),
('u31-ms-beg-017',1,'ms','bersarapan','{}'::text[]),
('u31-ms-beg-018',1,'ms','pergi','{}'::text[]),
('u31-ms-beg-019',1,'ms','membasuh','{}'::text[]),
('u31-ms-beg-020',1,'ms','membaca','{}'::text[]);

update private.quiz_question_bank
set status='approved'
where question_id in ('u31-zh-beg-001','u31-zh-beg-002','u31-zh-beg-003','u31-zh-beg-004','u31-zh-beg-005','u31-zh-beg-006','u31-zh-beg-007','u31-zh-beg-008','u31-zh-beg-009','u31-zh-beg-010','u31-zh-beg-011','u31-zh-beg-012','u31-zh-beg-013','u31-zh-beg-014','u31-zh-beg-015','u31-zh-beg-016','u31-zh-beg-017','u31-zh-beg-018','u31-zh-beg-019','u31-zh-beg-020','u31-ms-beg-001','u31-ms-beg-002','u31-ms-beg-003','u31-ms-beg-004','u31-ms-beg-005','u31-ms-beg-006','u31-ms-beg-007','u31-ms-beg-008','u31-ms-beg-009','u31-ms-beg-010','u31-ms-beg-011','u31-ms-beg-012','u31-ms-beg-013','u31-ms-beg-014','u31-ms-beg-015','u31-ms-beg-016','u31-ms-beg-017','u31-ms-beg-018','u31-ms-beg-019','u31-ms-beg-020')
  and revision=1 and question_type='fill_blank';

commit;
