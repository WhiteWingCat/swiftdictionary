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
insert into public.languages(code) values ('en'),('zh'),('ms'),('ja');

create schema if not exists private;
create table private.quiz_question_bank(
 question_id text primary key,revision integer not null,status text not null,
 prompt_learning text,explanation_learning text,options jsonb,question_type text,
 difficulty text,topic_id text,source_lesson_id text,learning_language_code text
);
create table private.educationtile_question_bank(
 question_id text primary key,revision integer not null,status text not null,review_status text not null,
 prompt_learning text,hint_learning text,explanation_learning text,options jsonb,
 question_type text,difficulty text,topic_id text,learning_language_code text
);
create or replace function private.is_educationtile_source_eligible(p_status text,p_review_status text)
returns boolean language sql immutable set search_path='' as $fn$
 select p_status='approved' and p_review_status='approved';
$fn$;
