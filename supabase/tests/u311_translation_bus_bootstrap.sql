-- Disposable PostgreSQL fixture for the U3.11 migration contract test.
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
do $roles$
begin
 if not exists(select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
 if not exists(select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
 if not exists(select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
end;
$roles$;

create table public.languages(code text primary key);
insert into public.languages(code) values ('en'),('zh'),('ms'),('ja'),('ko');

create schema if not exists private;
-- Minimal rowtype required to compile the production Quiz snapshot function in
-- this isolated migration-contract database. Runtime table behavior is not mocked.
create table private.quiz_sessions(
 id uuid,user_id uuid,status text,translation_language_code text,difficulty text,
 question_count integer,current_position integer,learning_language_code text,
 source_composition jsonb,started_at timestamptz,completed_at timestamptz,
 correct_count integer,percentage numeric
);
create table private.quiz_question_bank(
 question_id text not null,revision integer not null,status text not null,
 prompt_learning text,explanation_learning text,options jsonb,question_type text,
 difficulty text,topic_id text,source_lesson_id text,learning_language_code text,primary key(question_id,revision)
);
create table private.educationtile_question_bank(
 question_id text primary key,revision integer not null,status text not null,review_status text not null,
 prompt_learning text,hint_learning text,explanation_learning text,options jsonb,
 question_type text,difficulty text,topic_id text,learning_language_code text,unique(question_id,revision)
);
create or replace function private.is_educationtile_source_eligible(p_status text,p_review_status text)
returns boolean language sql immutable set search_path='' as $fn$
 select p_status='approved' and p_review_status='approved';
$fn$;

create table private.quiz_question_translation_overlays(
 question_id text not null,question_revision integer not null,target_language_code text not null default 'ja' check(target_language_code='ja'),
 translation_revision integer not null,prompt_text text not null,explanation_text text not null,option_translations jsonb,
 status text not null,automated_qa_status text not null,translation_method text not null,automated_qa_version text not null,
 primary key(question_id,question_revision,target_language_code,translation_revision),
 foreign key(question_id,question_revision) references private.quiz_question_bank(question_id,revision)
);
create unique index quiz_question_translation_overlays_one_approved_idx
 on private.quiz_question_translation_overlays(question_id,question_revision,target_language_code) where status='approved';
create table private.educationtile_question_translation_overlays(
 question_id text not null,question_revision integer not null,target_language_code text not null default 'ja' check(target_language_code='ja'),
 translation_revision integer not null,prompt_text text not null,hint_text text,explanation_text text,option_translations jsonb,
 status text not null,automated_qa_status text not null,translation_method text not null,automated_qa_version text not null,
 primary key(question_id,question_revision,target_language_code,translation_revision),
 foreign key(question_id,question_revision) references private.educationtile_question_bank(question_id,revision)
);
create unique index educationtile_question_translation_overlays_one_approved_idx
 on private.educationtile_question_translation_overlays(question_id,question_revision,target_language_code) where status='approved';
