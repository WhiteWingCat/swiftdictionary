-- U3.3 Phase 4: staging preview inventory, provenance and review-state separation.
-- Draft content remains explicitly unapproved; preview status is only populated in staging.
alter table private.educationtile_question_bank
  drop constraint if exists educationtile_question_bank_status_check;
alter table private.educationtile_question_bank
  add constraint educationtile_question_bank_status_check
  check (status in ('draft','preview','approved','retired'));

alter table private.educationtile_question_bank
  add column if not exists source_revision integer,
  add column if not exists topic_label text,
  add column if not exists review_status text not null default 'pending',
  add column if not exists review_notes jsonb not null default '{}'::jsonb;

alter table private.educationtile_question_bank
  add constraint educationtile_question_bank_source_revision_check
  check (
    (source_kind='educationtile_original' and source_revision is null)
    or (source_kind in ('lesson_reuse','quiz_reuse') and source_revision is not null and source_revision>0)
  ),
  add constraint educationtile_question_bank_review_status_check
  check (review_status in ('pending','in_review','needs_revision','approved'));

create unique index if not exists educationtile_question_bank_source_revision_uidx
  on private.educationtile_question_bank(source_kind,source_question_id,source_revision)
  where source_kind in ('lesson_reuse','quiz_reuse');

-- Preview content can be played through the normal game RPCs, but remains distinguishable
-- from approved content and can never be considered approved by the approval trigger.
do $migration$
declare v_def text;
begin
 select pg_catalog.pg_get_functiondef('private.start_my_educationtile_game_impl(text)'::regprocedure) into v_def;
 v_def:=replace(v_def,'status=''approved''','status in (''approved'',''preview'')');
 v_def:=replace(v_def,'and status=''approved''','and status in (''approved'',''preview'')');
 v_def:=replace(v_def,'and q.status=''approved''','and q.status in (''approved'',''preview'')');
 v_def:=replace(v_def,'at least 30 approved questions per type','at least 30 available questions per type');
 execute v_def;

 select pg_catalog.pg_get_functiondef('private.present_my_educationtile_question_impl(uuid,smallint)'::regprocedure) into v_def;
 v_def:=replace(v_def,'q.status=''approved''','q.status in (''approved'',''preview'')');
 execute v_def;

 select pg_catalog.pg_get_functiondef('private.submit_my_educationtile_answer_impl(uuid,smallint,uuid,jsonb)'::regprocedure) into v_def;
 v_def:=replace(v_def,'v_q.status<>''approved''','v_q.status not in (''approved'',''preview'')');
 execute v_def;

 select pg_catalog.pg_get_functiondef('private.get_my_games_overview_impl()'::regprocedure) into v_def;
 v_def:=replace(v_def,'status=''approved''','status in (''approved'',''preview'')');
 v_def:=replace(v_def,'and status=''approved''','and status in (''approved'',''preview'')');
 v_def:=replace(v_def,'and q.status=''approved''','and q.status in (''approved'',''preview'')');
 execute v_def;
end
$migration$;

comment on column private.educationtile_question_bank.source_revision is
 'Exact source question revision used for EducationTile reuse provenance.';
comment on column private.educationtile_question_bank.review_status is
 'Human content review state; pending preview rows are playable only in staging and are not production-approved.';
comment on column private.educationtile_question_bank.status is
 'Runtime publication state: draft, preview (staging-only seed), approved, or retired.';
