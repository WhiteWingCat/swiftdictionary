-- U3.10 Japanese target-translation overlays for private Quiz and EducationTile banks.
-- Additive only: canonical questions, answer keys, language registry and course activation are unchanged.
begin;

create table if not exists private.quiz_question_translation_overlays (
  question_id text not null,
  question_revision integer not null check (question_revision > 0),
  target_language_code text not null default 'ja' check (target_language_code = 'ja'),
  translation_revision integer not null default 1 check (translation_revision > 0),
  translation_method text not null default 'ai_generated' check (translation_method='ai_generated'),
  automated_qa_status text not null default 'pending' check (automated_qa_status in ('pending','passed','failed')),
  automated_qa_version text not null default 'u3.10-ja-1' check (char_length(btrim(automated_qa_version)) between 1 and 40),
  prompt_text text not null check (char_length(btrim(prompt_text)) between 1 and 4000),
  explanation_text text not null check (char_length(btrim(explanation_text)) between 1 and 4000),
  option_translations jsonb,
  status text not null default 'draft' check (status in ('draft','approved','retired')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  primary key (question_id,question_revision,target_language_code,translation_revision),
  foreign key (question_id,question_revision)
    references private.quiz_question_bank(question_id,revision) on delete restrict,
  check (status<>'approved' or automated_qa_status='passed'),
  check (option_translations is null or
    (pg_catalog.jsonb_typeof(option_translations)='array'
     and pg_catalog.jsonb_array_length(option_translations)=4))
);

create unique index if not exists quiz_question_translation_overlays_one_approved_idx
  on private.quiz_question_translation_overlays(question_id,question_revision,target_language_code)
  where status='approved';

create table if not exists private.educationtile_question_translation_overlays (
  question_id text not null,
  question_revision integer not null check (question_revision > 0),
  target_language_code text not null default 'ja' check (target_language_code = 'ja'),
  translation_revision integer not null default 1 check (translation_revision > 0),
  translation_method text not null default 'ai_generated' check (translation_method='ai_generated'),
  automated_qa_status text not null default 'pending' check (automated_qa_status in ('pending','passed','failed')),
  automated_qa_version text not null default 'u3.10-ja-1' check (char_length(btrim(automated_qa_version)) between 1 and 40),
  prompt_text text not null check (char_length(btrim(prompt_text)) between 1 and 4000),
  hint_text text,
  explanation_text text,
  option_translations jsonb,
  status text not null default 'draft' check (status in ('draft','approved','retired')),
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  primary key (question_id,question_revision,target_language_code,translation_revision),
  foreign key (question_id,question_revision)
    references private.educationtile_question_bank(question_id,revision) on delete restrict,
  check (hint_text is null or char_length(btrim(hint_text)) between 1 and 2000),
  check (explanation_text is null or char_length(btrim(explanation_text)) between 1 and 4000),
  check (status<>'approved' or automated_qa_status='passed'),
  check (option_translations is null or
    (pg_catalog.jsonb_typeof(option_translations)='array'
     and pg_catalog.jsonb_array_length(option_translations)=4))
);

create unique index if not exists educationtile_question_translation_overlays_one_approved_idx
  on private.educationtile_question_translation_overlays(question_id,question_revision,target_language_code)
  where status='approved';

create or replace function private.validate_japanese_quiz_translation_overlay()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_source private.quiz_question_bank%rowtype;
  v_source_ids text[];
  v_overlay_ids text[];
begin
  select * into v_source
  from private.quiz_question_bank
  where question_id=new.question_id and revision=new.question_revision;

  if not found or v_source.status<>'approved' then
    raise exception 'Japanese Quiz translation requires an approved canonical question'
      using errcode='23503';
  end if;

  if v_source.options is null then
    if new.option_translations is not null then
      raise exception 'Typed Quiz translations must not add option choices'
        using errcode='23514';
    end if;
  else
    if new.option_translations is null
       or pg_catalog.jsonb_typeof(new.option_translations)<>'array'
       or pg_catalog.jsonb_array_length(new.option_translations)<>4 then
      raise exception 'Japanese Quiz translation requires four option translations'
        using errcode='23514';
    end if;

    select pg_catalog.array_agg(x.value->>'id' order by x.value->>'id')
      into v_source_ids
    from pg_catalog.jsonb_array_elements(v_source.options) x(value);

    select pg_catalog.array_agg(x.value->>'id' order by x.value->>'id')
      into v_overlay_ids
    from pg_catalog.jsonb_array_elements(new.option_translations) x(value)
    where pg_catalog.jsonb_typeof(x.value)='object'
      and nullif(pg_catalog.btrim(x.value->>'id'),'') is not null
      and nullif(pg_catalog.btrim(x.value->>'text'),'') is not null;

    if v_overlay_ids is null or pg_catalog.cardinality(v_overlay_ids)<>4
       or v_overlay_ids is distinct from v_source_ids then
      raise exception 'Japanese Quiz option IDs must exactly match the canonical question'
        using errcode='23514';
    end if;
  end if;

  if tg_op='UPDATE' and old.status='approved' then
    if new.status not in ('approved','retired')
       or new.prompt_text is distinct from old.prompt_text
       or new.explanation_text is distinct from old.explanation_text
       or new.option_translations is distinct from old.option_translations
       or new.translation_revision is distinct from old.translation_revision
       or new.translation_method is distinct from old.translation_method
       or new.automated_qa_status is distinct from old.automated_qa_status
       or new.automated_qa_version is distinct from old.automated_qa_version
       or new.question_id is distinct from old.question_id
       or new.question_revision is distinct from old.question_revision
       or new.target_language_code is distinct from old.target_language_code then
      raise exception 'Approved Japanese Quiz translations are immutable; create a new translation revision'
        using errcode='55000';
    end if;
  end if;
  if tg_op='UPDATE' then new.updated_at:=pg_catalog.now(); end if;
  return new;
end;
$function$;

create or replace function private.is_educationtile_source_eligible(
  p_status text,
  p_review_status text
)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $function$
begin
  if p_status='approved' and p_review_status='approved' then
    return true;
  end if;

  -- Staging intentionally permits preview/pending EducationTile source rows.
  -- Production's status CHECK excludes 'preview', so this path is unavailable there.
  if p_status='preview' and p_review_status='pending' then
    return exists (
      select 1
      from pg_catalog.pg_constraint c
      where c.conrelid='private.educationtile_question_bank'::regclass
        and c.contype='c'
        and pg_catalog.pg_get_constraintdef(c.oid) ilike '%status%'
        and pg_catalog.pg_get_constraintdef(c.oid) ilike '%preview%'
    );
  end if;

  return false;
end;
$function$;

revoke all on function private.is_educationtile_source_eligible(text,text) from public, anon, authenticated;
comment on function private.is_educationtile_source_eligible(text,text) is
  'Allows approved EducationTile sources everywhere and preview/pending sources only when the database status constraint explicitly supports preview (Staging).';

create or replace function private.validate_japanese_educationtile_translation_overlay()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_source private.educationtile_question_bank%rowtype;
  v_source_ids text[];
  v_overlay_ids text[];
begin
  select * into v_source
  from private.educationtile_question_bank
  where question_id=new.question_id and revision=new.question_revision;

  if not found or not private.is_educationtile_source_eligible(v_source.status,v_source.review_status) then
    raise exception 'Japanese EducationTile translation requires an approved source or a Staging preview/pending source'
      using errcode='23503';
  end if;

  if v_source.question_type='Q' then
    if new.option_translations is null
       or pg_catalog.jsonb_typeof(new.option_translations)<>'array'
       or pg_catalog.jsonb_array_length(new.option_translations)<>4 then
      raise exception 'Japanese EducationTile multiple-choice translation requires four options'
        using errcode='23514';
    end if;
    select pg_catalog.array_agg(x.value->>'id' order by x.value->>'id')
      into v_source_ids
    from pg_catalog.jsonb_array_elements(v_source.options) x(value);
    select pg_catalog.array_agg(x.value->>'id' order by x.value->>'id')
      into v_overlay_ids
    from pg_catalog.jsonb_array_elements(new.option_translations) x(value)
    where pg_catalog.jsonb_typeof(x.value)='object'
      and nullif(pg_catalog.btrim(x.value->>'id'),'') is not null
      and nullif(pg_catalog.btrim(x.value->>'text'),'') is not null;
    if v_overlay_ids is null or pg_catalog.cardinality(v_overlay_ids)<>4
       or v_overlay_ids is distinct from v_source_ids then
      raise exception 'Japanese EducationTile option IDs must exactly match the canonical question'
        using errcode='23514';
    end if;
  elsif new.option_translations is not null then
    raise exception 'Only multiple-choice EducationTile translations may contain option translations'
      using errcode='23514';
  end if;

  if tg_op='UPDATE' and old.status='approved' then
    if new.status not in ('approved','retired')
       or new.prompt_text is distinct from old.prompt_text
       or new.hint_text is distinct from old.hint_text
       or new.explanation_text is distinct from old.explanation_text
       or new.option_translations is distinct from old.option_translations
       or new.translation_revision is distinct from old.translation_revision
       or new.translation_method is distinct from old.translation_method
       or new.automated_qa_status is distinct from old.automated_qa_status
       or new.automated_qa_version is distinct from old.automated_qa_version
       or new.question_id is distinct from old.question_id
       or new.question_revision is distinct from old.question_revision
       or new.target_language_code is distinct from old.target_language_code then
      raise exception 'Approved Japanese EducationTile translations are immutable; create a new translation revision'
        using errcode='55000';
    end if;
  end if;
  if tg_op='UPDATE' then new.updated_at:=pg_catalog.now(); end if;
  return new;
end;
$function$;

create or replace function private.reject_japanese_translation_overlay_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if old.status='approved' then
    raise exception 'Approved Japanese translations cannot be deleted; retire them and add a new revision'
      using errcode='55000';
  end if;
  return old;
end;
$function$;

drop trigger if exists validate_japanese_quiz_translation_overlay
  on private.quiz_question_translation_overlays;
create trigger validate_japanese_quiz_translation_overlay
before insert or update on private.quiz_question_translation_overlays
for each row execute function private.validate_japanese_quiz_translation_overlay();

drop trigger if exists validate_japanese_educationtile_translation_overlay
  on private.educationtile_question_translation_overlays;
create trigger validate_japanese_educationtile_translation_overlay
before insert or update on private.educationtile_question_translation_overlays
for each row execute function private.validate_japanese_educationtile_translation_overlay();

drop trigger if exists reject_japanese_quiz_translation_overlay_delete
  on private.quiz_question_translation_overlays;
create trigger reject_japanese_quiz_translation_overlay_delete
before delete on private.quiz_question_translation_overlays
for each row execute function private.reject_japanese_translation_overlay_delete();

drop trigger if exists reject_japanese_educationtile_translation_overlay_delete
  on private.educationtile_question_translation_overlays;
create trigger reject_japanese_educationtile_translation_overlay_delete
before delete on private.educationtile_question_translation_overlays
for each row execute function private.reject_japanese_translation_overlay_delete();

alter table private.quiz_question_translation_overlays enable row level security;
alter table private.educationtile_question_translation_overlays enable row level security;
revoke all on table private.quiz_question_translation_overlays from public,anon,authenticated;
revoke all on table private.educationtile_question_translation_overlays from public,anon,authenticated;

create or replace function private.get_japanese_quiz_translation(
  p_question_id text,p_question_revision integer
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_row private.quiz_question_translation_overlays%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;
  select * into v_row
  from private.quiz_question_translation_overlays
  where question_id=p_question_id and question_revision=p_question_revision
    and target_language_code='ja' and status='approved'
  order by translation_revision desc limit 1;
  if not found then return null; end if;
  return pg_catalog.jsonb_build_object(
    'target_language_code','ja',
    'prompt_text',v_row.prompt_text,
    'explanation_text',v_row.explanation_text,
    'option_translations',v_row.option_translations
  );
end;
$function$;

create or replace function private.get_japanese_educationtile_translation(
  p_question_id text,p_question_revision integer
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare v_row private.educationtile_question_translation_overlays%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;
  select * into v_row
  from private.educationtile_question_translation_overlays
  where question_id=p_question_id and question_revision=p_question_revision
    and target_language_code='ja' and status='approved'
  order by translation_revision desc limit 1;
  if not found then return null; end if;
  return pg_catalog.jsonb_build_object(
    'target_language_code','ja',
    'prompt_text',v_row.prompt_text,
    'hint_text',v_row.hint_text,
    'explanation_text',v_row.explanation_text,
    'option_translations',v_row.option_translations
  );
end;
$function$;

revoke all on function private.validate_japanese_quiz_translation_overlay() from public,anon,authenticated;
revoke all on function private.validate_japanese_educationtile_translation_overlay() from public,anon,authenticated;
revoke all on function private.reject_japanese_translation_overlay_delete() from public,anon,authenticated;
revoke all on function private.get_japanese_quiz_translation(text,integer) from public,anon,authenticated;
revoke all on function private.get_japanese_educationtile_translation(text,integer) from public,anon,authenticated;

comment on table private.quiz_question_translation_overlays is
  'U3.10 target-language copy only. Never stores answer keys, answer-language codes or learning-language content.';
comment on table private.educationtile_question_translation_overlays is
  'U3.10 target-language copy only. Never stores answer keys, accepted answers, expected booleans or answer-language codes.';

commit;
