-- Production-safe U3.3 EducationTile/Games foundation.

-- This migration intentionally contains no EducationTile preview pack rows.

-- Only human-reviewed questions can be published as status='approved'.

create table if not exists private.educationtile_question_bank (
  question_id text not null,
  revision integer not null default 1,
  learning_language_code text not null,
  translation_language_code text not null,
  answer_language_code text not null,
  question_type text not null,
  difficulty text not null,
  topic_id text,
  prompt_learning text not null,
  prompt_translation text,
  hint_learning text,
  hint_translation text,
  options jsonb,
  correct_option_id text,
  expected_boolean boolean,
  accepted_answers text[],
  explanation_learning text,
  explanation_translation text,
  source_kind text not null,
  source_question_id text,
  source_revision integer,
  topic_label text,
  review_status text not null default 'pending',
  review_notes jsonb not null default '{}'::jsonb,
  content_version text not null,
  status text not null default 'draft'::text,
  approved_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint educationtile_question_bank_answer_language_code_check CHECK ((answer_language_code = ANY (ARRAY['en'::text, 'zh'::text, 'ms'::text]))),
  constraint educationtile_question_bank_check CHECK ((((question_type = 'Q'::text) AND (jsonb_typeof(options) = 'array'::text) AND (jsonb_array_length(options) = 4) AND (correct_option_id IS NOT NULL) AND (expected_boolean IS NULL) AND (accepted_answers IS NULL)) OR ((question_type = 'T'::text) AND (options IS NULL) AND (correct_option_id IS NULL) AND (expected_boolean IS NOT NULL) AND (accepted_answers IS NULL)) OR ((question_type = ANY (ARRAY['L'::text, 'B'::text])) AND (options IS NULL) AND (correct_option_id IS NULL) AND (expected_boolean IS NULL) AND (COALESCE(cardinality(accepted_answers), 0) > 0)))),
  constraint educationtile_question_bank_check1 CHECK ((((status = 'approved'::text) AND (approved_at IS NOT NULL)) OR (status <> 'approved'::text))),
  constraint educationtile_question_bank_check2 CHECK ((((source_kind = 'educationtile_original'::text) AND (source_question_id IS NULL)) OR ((source_kind = ANY (ARRAY['lesson_reuse'::text, 'quiz_reuse'::text])) AND (source_question_id IS NOT NULL)))),
  constraint educationtile_question_bank_difficulty_check CHECK ((difficulty = ANY (ARRAY['beginner'::text, 'intermediate'::text, 'advanced'::text]))),
  constraint educationtile_question_bank_learning_language_code_check CHECK ((learning_language_code = ANY (ARRAY['en'::text, 'zh'::text, 'ms'::text]))),
  constraint educationtile_question_bank_prompt_learning_check CHECK (((char_length(btrim(prompt_learning)) >= 1) AND (char_length(btrim(prompt_learning)) <= 2000))),
  constraint educationtile_question_bank_question_type_check CHECK ((question_type = ANY (ARRAY['Q'::text, 'T'::text, 'L'::text, 'B'::text]))),
  constraint educationtile_question_bank_revision_check CHECK ((revision > 0)),
  constraint educationtile_question_bank_source_kind_check CHECK ((source_kind = ANY (ARRAY['educationtile_original'::text, 'lesson_reuse'::text, 'quiz_reuse'::text]))),
  constraint educationtile_question_bank_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'approved'::text, 'retired'::text]))),
  constraint educationtile_question_bank_translation_language_code_check CHECK ((translation_language_code = ANY (ARRAY['en'::text, 'zh'::text, 'ms'::text]))),
  constraint educationtile_question_bank_source_revision_check CHECK (((source_kind='educationtile_original' AND source_revision IS NULL) OR (source_kind IN ('lesson_reuse','quiz_reuse') AND source_revision IS NOT NULL AND source_revision>0))),
  constraint educationtile_question_bank_review_status_check CHECK (review_status IN ('pending','in_review','needs_revision','approved')),
  constraint educationtile_question_bank_pkey PRIMARY KEY (question_id, revision)
);

create table if not exists private.educationtile_sessions (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null,
  mode text not null,
  learning_language_code text not null,
  translation_language_code text not null,
  content_version text not null,
  target_rounds integer not null,
  successful_rounds integer not null default 0,
  mistake_count integer not null default 0,
  status text not null default 'active'::text,
  started_at timestamp with time zone not null default now(),
  completed_at timestamp with time zone,
  ended_at timestamp with time zone,
  elapsed_seconds integer,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  constraint educationtile_sessions_check CHECK ((((mode = 'beginner'::text) AND (target_rounds = 10)) OR ((mode = 'intermediate'::text) AND (target_rounds = 15)) OR ((mode = 'advanced'::text) AND (target_rounds = 20)) OR ((mode = 'endless'::text) AND (target_rounds = 100)))),
  constraint educationtile_sessions_check1 CHECK ((((status = 'active'::text) AND (completed_at IS NULL) AND (ended_at IS NULL)) OR ((status = ANY (ARRAY['won'::text, 'lost'::text])) AND (completed_at IS NOT NULL) AND (ended_at IS NOT NULL)) OR ((status = ANY (ARRAY['abandoned'::text, 'technical_stop'::text])) AND (ended_at IS NOT NULL)))),
  constraint educationtile_sessions_learning_language_code_check CHECK ((learning_language_code = ANY (ARRAY['en'::text, 'zh'::text, 'ms'::text]))),
  constraint educationtile_sessions_mistake_count_check CHECK (((mistake_count >= 0) AND (mistake_count <= 5))),
  constraint educationtile_sessions_mode_check CHECK ((mode = ANY (ARRAY['beginner'::text, 'intermediate'::text, 'advanced'::text, 'endless'::text]))),
  constraint educationtile_sessions_status_check CHECK ((status = ANY (ARRAY['active'::text, 'won'::text, 'lost'::text, 'abandoned'::text, 'technical_stop'::text]))),
  constraint educationtile_sessions_successful_rounds_check CHECK (((successful_rounds >= 0) AND (successful_rounds <= 100))),
  constraint educationtile_sessions_translation_language_code_check CHECK ((translation_language_code = ANY (ARRAY['en'::text, 'zh'::text, 'ms'::text]))),
  constraint educationtile_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint educationtile_sessions_pkey PRIMARY KEY (id),
  constraint educationtile_sessions_id_user_id_key UNIQUE (id, user_id)
);

create table if not exists private.educationtile_tiles (
  session_id uuid not null,
  user_id uuid not null,
  position smallint not null,
  tile_type text not null,
  state text not null default 'available'::text,
  current_question_id text,
  current_question_revision integer,
  attempt_token uuid,
  presented_at timestamp with time zone,
  answered_at timestamp with time zone,
  updated_at timestamp with time zone not null default now(),
  constraint educationtile_tiles_check CHECK ((((current_question_id IS NULL) AND (current_question_revision IS NULL) AND (attempt_token IS NULL)) OR ((current_question_id IS NOT NULL) AND (current_question_revision IS NOT NULL) AND (attempt_token IS NOT NULL)))),
  constraint educationtile_tiles_position_check CHECK ((("position" >= 1) AND ("position" <= 9))),
  constraint educationtile_tiles_state_check CHECK ((state = ANY (ARRAY['available'::text, 'question_open'::text, 'correct_waiting_replacement'::text, 'incorrect_locked'::text]))),
  constraint educationtile_tiles_tile_type_check CHECK ((tile_type = ANY (ARRAY['Q'::text, 'T'::text, 'L'::text, 'B'::text, 'R'::text]))),
  constraint educationtile_tiles_current_question_id_current_question_r_fkey FOREIGN KEY (current_question_id, current_question_revision) REFERENCES private.educationtile_question_bank(question_id, revision),
  constraint educationtile_tiles_session_id_user_id_fkey FOREIGN KEY (session_id, user_id) REFERENCES private.educationtile_sessions(id, user_id) ON DELETE CASCADE,
  constraint educationtile_tiles_pkey PRIMARY KEY (session_id, "position")
);

create table if not exists private.educationtile_question_uses (
  session_id uuid not null,
  user_id uuid not null,
  question_id text not null,
  question_revision integer not null,
  tile_position smallint not null,
  presented_at timestamp with time zone not null default now(),
  constraint educationtile_question_uses_tile_position_check CHECK (((tile_position >= 1) AND (tile_position <= 9))),
  constraint educationtile_question_uses_question_id_question_revision_fkey FOREIGN KEY (question_id, question_revision) REFERENCES private.educationtile_question_bank(question_id, revision),
  constraint educationtile_question_uses_session_id_tile_position_fkey FOREIGN KEY (session_id, tile_position) REFERENCES private.educationtile_tiles(session_id, "position") DEFERRABLE INITIALLY DEFERRED,
  constraint educationtile_question_uses_session_id_user_id_fkey FOREIGN KEY (session_id, user_id) REFERENCES private.educationtile_sessions(id, user_id) ON DELETE CASCADE,
  constraint educationtile_question_uses_pkey PRIMARY KEY (session_id, question_id, question_revision)
);

create table if not exists private.educationtile_attempts (
  id uuid not null default gen_random_uuid(),
  session_id uuid not null,
  user_id uuid not null,
  tile_position smallint not null,
  question_id text not null,
  question_revision integer not null,
  question_type text not null,
  attempt_token uuid not null,
  is_correct boolean not null,
  submitted_at timestamp with time zone not null default now(),
  constraint educationtile_attempts_question_type_check CHECK ((question_type = ANY (ARRAY['Q'::text, 'T'::text, 'L'::text, 'B'::text]))),
  constraint educationtile_attempts_tile_position_check CHECK (((tile_position >= 1) AND (tile_position <= 9))),
  constraint educationtile_attempts_question_id_question_revision_fkey FOREIGN KEY (question_id, question_revision) REFERENCES private.educationtile_question_bank(question_id, revision),
  constraint educationtile_attempts_session_id_user_id_fkey FOREIGN KEY (session_id, user_id) REFERENCES private.educationtile_sessions(id, user_id) ON DELETE CASCADE,
  constraint educationtile_attempts_pkey PRIMARY KEY (id),
  constraint educationtile_attempts_attempt_token_key UNIQUE (attempt_token)
);

create table if not exists private.educationtile_question_exposure (
  user_id uuid not null,
  question_id text not null,
  question_revision integer not null,
  served_count integer not null default 0,
  last_served_at timestamp with time zone,
  constraint educationtile_question_exposure_served_count_check CHECK ((served_count >= 0)),
  constraint educationtile_question_exposu_question_id_question_revisio_fkey FOREIGN KEY (question_id, question_revision) REFERENCES private.educationtile_question_bank(question_id, revision) ON DELETE CASCADE,
  constraint educationtile_question_exposure_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE,
  constraint educationtile_question_exposure_pkey PRIMARY KEY (user_id, question_id, question_revision)
);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_attempts_attempt_token_key ON private.educationtile_attempts USING btree (attempt_token);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_attempts_pkey ON private.educationtile_attempts USING btree (id);

CREATE INDEX IF NOT EXISTS educationtile_attempts_question_idx ON private.educationtile_attempts USING btree (question_id, question_revision);

CREATE INDEX IF NOT EXISTS educationtile_attempts_session_idx ON private.educationtile_attempts USING btree (session_id, submitted_at);

CREATE INDEX IF NOT EXISTS educationtile_attempts_session_user_idx ON private.educationtile_attempts USING btree (session_id, user_id);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_question_bank_pkey ON private.educationtile_question_bank USING btree (question_id, revision);

CREATE INDEX IF NOT EXISTS educationtile_question_eligibility_idx ON private.educationtile_question_bank USING btree (learning_language_code, translation_language_code, question_type, difficulty, status);

CREATE INDEX IF NOT EXISTS educationtile_exposure_question_idx ON private.educationtile_question_exposure USING btree (question_id, question_revision);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_question_exposure_pkey ON private.educationtile_question_exposure USING btree (user_id, question_id, question_revision);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_question_uses_pkey ON private.educationtile_question_uses USING btree (session_id, question_id, question_revision);

CREATE INDEX IF NOT EXISTS educationtile_uses_question_idx ON private.educationtile_question_uses USING btree (question_id, question_revision);

CREATE INDEX IF NOT EXISTS educationtile_uses_session_position_idx ON private.educationtile_question_uses USING btree (session_id, tile_position);

CREATE INDEX IF NOT EXISTS educationtile_uses_session_user_idx ON private.educationtile_question_uses USING btree (session_id, user_id);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_sessions_id_user_id_key ON private.educationtile_sessions USING btree (id, user_id);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_sessions_pkey ON private.educationtile_sessions USING btree (id);

CREATE INDEX IF NOT EXISTS educationtile_sessions_user_recent_idx ON private.educationtile_sessions USING btree (user_id, started_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_tiles_pkey ON private.educationtile_tiles USING btree (session_id, "position");

CREATE INDEX IF NOT EXISTS educationtile_tiles_question_idx ON private.educationtile_tiles USING btree (current_question_id, current_question_revision);

CREATE INDEX IF NOT EXISTS educationtile_tiles_session_user_idx ON private.educationtile_tiles USING btree (session_id, user_id);

CREATE UNIQUE INDEX IF NOT EXISTS educationtile_question_bank_source_revision_uidx ON private.educationtile_question_bank(source_kind,source_question_id,source_revision) WHERE source_kind IN ('lesson_reuse','quiz_reuse');

alter table private.educationtile_attempts enable row level security;

alter table private.educationtile_question_bank enable row level security;

alter table private.educationtile_question_exposure enable row level security;

alter table private.educationtile_question_uses enable row level security;

alter table private.educationtile_sessions enable row level security;

alter table private.educationtile_tiles enable row level security;

alter table private.learning_allowance_usage drop constraint if exists learning_allowance_usage_activity_type_check;

alter table private.learning_allowance_usage add constraint learning_allowance_usage_activity_type_check CHECK ((activity_type = ANY (ARRAY['lesson'::text, 'quiz'::text, 'flashcard'::text, 'games'::text, 'daily_topic'::text, 'daily_application'::text, 'daily_discovery'::text, 'daily_revision'::text])));

alter table public.learning_activity_log drop constraint if exists learning_activity_log_activity_type_check;

alter table public.learning_activity_log add constraint learning_activity_log_activity_type_check CHECK ((activity_type = ANY (ARRAY['lesson'::text, 'quiz'::text, 'flashcard'::text, 'educationtile'::text, 'daily_topic'::text, 'daily_application'::text, 'daily_discovery'::text, 'daily_revision'::text])));

alter table public.learning_plan_limits drop constraint if exists learning_plan_limits_activity_type_check;

alter table public.learning_plan_limits add constraint learning_plan_limits_activity_type_check CHECK ((activity_type = ANY (ARRAY['lesson'::text, 'quiz'::text, 'flashcard'::text, 'games'::text, 'daily_topic'::text, 'daily_application'::text, 'daily_discovery'::text, 'daily_revision'::text])));

insert into public.learning_plan_limits(plan_code,activity_type,daily_limit,is_enabled)
select plan_code,'games',daily_limit,is_enabled from public.learning_plan_limits where activity_type='flashcard'
on conflict(plan_code,activity_type) do update set daily_limit=excluded.daily_limit,is_enabled=excluded.is_enabled,updated_at=pg_catalog.now();

insert into private.learning_allowance_usage(user_id,activity_type,window_start,window_end,used_count,updated_at)
select user_id,'games',window_start,window_end,used_count,updated_at
from private.learning_allowance_usage where activity_type='flashcard'
on conflict(user_id,activity_type) do update set
 window_start=excluded.window_start,window_end=excluded.window_end,
 used_count=case
  when private.learning_allowance_usage.window_start=excluded.window_start
   and private.learning_allowance_usage.window_end=excluded.window_end
  then greatest(private.learning_allowance_usage.used_count,excluded.used_count)
  else excluded.used_count end,
 updated_at=pg_catalog.now();

CREATE OR REPLACE FUNCTION private.abandon_flashcard_on_educationtile_start()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 update private.flashcard_sessions
 set status='abandoned'
 where user_id=new.user_id and status='in_progress';
 return new;
end;
$function$;

CREATE OR REPLACE FUNCTION private.abandon_my_educationtile_game_impl(p_session_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_status text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_session_id is null then raise exception 'Session ID is required' using errcode='22023'; end if;
 update private.educationtile_sessions set status='abandoned',ended_at=pg_catalog.now(),
  elapsed_seconds=greatest(0,extract(epoch from (pg_catalog.now()-started_at))::integer),
  updated_at=pg_catalog.now()
 where id=p_session_id and user_id=v_user and status='active'
 returning status into v_status;
 if not found then
  select status into v_status from private.educationtile_sessions
  where id=p_session_id and user_id=v_user;
  if not found then raise exception 'EducationTile session not found' using errcode='P0002'; end if;
 end if;
 return pg_catalog.jsonb_build_object('status',v_status,'abandoned',v_status='abandoned');
end;
$function$;

CREATE OR REPLACE FUNCTION private.abandon_other_game_on_flashcard_start()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if new.status='in_progress' then
  update private.educationtile_sessions
  set status='abandoned',ended_at=pg_catalog.now(),
   elapsed_seconds=greatest(0,extract(epoch from (pg_catalog.now()-started_at))::integer),
   updated_at=pg_catalog.now()
  where user_id=new.user_id and status='active';
 end if;
 return new;
end;
$function$;

CREATE OR REPLACE FUNCTION private.current_learning_allowance_usage(p_user_id uuid, p_activity_type text, p_timezone text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_start timestamptz; v_end timestamptz; v_used integer;
 v_effective_timezone text; v_bucket text;
begin
 if auth.uid() is null or auth.uid()<>p_user_id then
  raise exception 'Authentication required for own allowance usage' using errcode='42501';
 end if;
 if p_activity_type is null or p_activity_type not in
 ('lesson','quiz','flashcard','games','daily_topic','daily_application','daily_discovery','daily_revision')
 or p_timezone is null or not exists(select 1 from pg_catalog.pg_timezone_names z where z.name=p_timezone) then
  raise exception 'Invalid allowance activity or timezone' using errcode='22023';
 end if;
 select coalesce(case when p.allowance_timezone is not null and p.allowance_timezone_until>pg_catalog.now()
  then p.allowance_timezone else p.timezone end,'UTC')
 into v_effective_timezone from public.user_preferences p where p.user_id=p_user_id;
 if v_effective_timezone is null or p_timezone is distinct from v_effective_timezone then
  raise exception 'Allowance timezone must match the server-owned effective timezone' using errcode='22023';
 end if;
 v_start:=(((pg_catalog.now() at time zone p_timezone)::date)::timestamp at time zone p_timezone);
 v_end:=((((pg_catalog.now() at time zone p_timezone)::date+1)::timestamp) at time zone p_timezone);
 v_bucket:=case when p_activity_type='flashcard' then 'games' else p_activity_type end;
 select u.used_count into v_used from private.learning_allowance_usage u
 where u.user_id=p_user_id and u.activity_type=v_bucket
 and u.window_start=v_start and u.window_end=v_end;
 return coalesce(v_used,0);
end;
$function$;

create or replace function private.get_my_active_educationtile_game_impl()
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_session private.educationtile_sessions%rowtype;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;

  select *
    into v_session
    from private.educationtile_sessions
   where user_id = v_user
     and status = 'active'
   order by started_at desc
   limit 1;

  if not found then
    return null;
  end if;

  return pg_catalog.jsonb_build_object(
    'session_id',v_session.id,
    'mode',v_session.mode,
    'target_rounds',v_session.target_rounds,
    'successful_rounds',v_session.successful_rounds,
    'mistake_count',v_session.mistake_count,
    'learning_language_code',v_session.learning_language_code,
    'translation_language_code',v_session.translation_language_code,
    'content_version',v_session.content_version,
    'status',v_session.status,
    'tiles',(
      select pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_object(
          'position',t.position,
          'tile_type',t.tile_type,
          'state',t.state,
          'attempt_token',t.attempt_token,
          'presented_at',t.presented_at,
          'answered_at',t.answered_at,
          'question',case when t.state='question_open' then
            pg_catalog.jsonb_build_object(
              'question_id',q.question_id,
              'question_type',q.question_type,
              'prompt',q.prompt_learning,
              'translation_prompt',q.prompt_translation,
              'hint',q.hint_learning,
              'translation_hint',q.hint_translation,
              'answer_language_code',q.answer_language_code,
              'explanation_learning',q.explanation_learning,
              'explanation_translation',q.explanation_translation,
              'options',case when q.question_type='Q' then
                (select pg_catalog.jsonb_agg(
                   pg_catalog.jsonb_build_object('id',o->>'id','text',o->>'text'))
                   from pg_catalog.jsonb_array_elements(q.options) o)
                else null end
            )
            else null end
        ) order by t.position
      )
      from private.educationtile_tiles t
      left join private.educationtile_question_bank q
        on q.question_id=t.current_question_id
       and q.revision=t.current_question_revision
      where t.session_id=v_session.id
        and t.user_id=v_user
    )
  );
end;
$function$;

CREATE OR REPLACE FUNCTION private.get_my_educationtile_game_review_impl(p_session_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_user uuid:=auth.uid(); v_session private.educationtile_sessions%rowtype; v_questions jsonb;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
 select * into v_session from private.educationtile_sessions
 where id=p_session_id and user_id=v_user and status in ('won','lost','technical_stop');
 if not found then raise exception 'Completed EducationTile review not found' using errcode='P0002'; end if;
 select coalesce(pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
  'position',a.tile_position,'question_id',a.question_id,'question_type',a.question_type,
  'is_correct',a.is_correct,'prompt',q.prompt_learning,'translation_prompt',q.prompt_translation,
  'explanation',q.explanation_learning,'translation_explanation',q.explanation_translation,
  'answer_language_code',q.answer_language_code,
  'correct_answer',case when q.question_type='Q' then
    (select opt->>'text' from pg_catalog.jsonb_array_elements(q.options) opt
     where opt->>'id'=q.correct_option_id limit 1)
   when q.question_type='T' then case when q.expected_boolean then 'True' else 'False' end
   else q.accepted_answers[1] end
 ) order by a.submitted_at,a.id),'[]'::jsonb)
 into v_questions
 from private.educationtile_attempts a
 join private.educationtile_question_bank q
  on q.question_id=a.question_id and q.revision=a.question_revision
 where a.session_id=p_session_id and a.user_id=v_user;
 return pg_catalog.jsonb_build_object(
  'session_id',v_session.id,'game','EducationTile','mode',v_session.mode,
  'learning_language_code',v_session.learning_language_code,
  'translation_language_code',v_session.translation_language_code,
  'status',v_session.status,'successful_rounds',v_session.successful_rounds,
  'mistake_count',v_session.mistake_count,'target_rounds',v_session.target_rounds,
  'started_at',v_session.started_at,'completed_at',v_session.completed_at,
  'elapsed_seconds',v_session.elapsed_seconds,'questions',v_questions);
end;
$function$;

CREATE OR REPLACE FUNCTION private.get_my_games_overview_impl()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid();
 v_allowance jsonb;
 v_recent jsonb;
 v_learning text;
 v_translation text;
 v_version text;
 v_counts jsonb;
 v_available boolean:=false;
 v_beginner boolean:=false;
 v_intermediate boolean:=false;
 v_advanced boolean:=false;
 v_difficulty_ready jsonb;
begin
 if v_user is null then
  raise exception 'Authentication required' using errcode='42501';
 end if;
 v_allowance:=private.get_my_flashcard_allowance_impl();
 v_recent:=private.get_my_games_recent_impl(8);

 select coalesce(learning_language,'en'),coalesce(translation_language,'zh')
 into v_learning,v_translation
 from public.user_preferences where user_id=v_user;
 v_learning:=coalesce(v_learning,'en');
 v_translation:=coalesce(v_translation,'zh');

 select pg_catalog.max(content_version) into v_version
 from private.educationtile_question_bank
 where learning_language_code=v_learning
  and translation_language_code=v_translation
  and status='approved';

 if v_version is not null then
  select coalesce(pg_catalog.jsonb_object_agg(q.question_type,q.question_count),'{}'::jsonb)
  into v_counts
  from (
   select question_type,pg_catalog.count(distinct question_id) as question_count
   from private.educationtile_question_bank
   where learning_language_code=v_learning
    and translation_language_code=v_translation
    and content_version=v_version
    and status='approved'
    and question_type in ('Q','T','L','B')
   group by question_type
  ) q;
 end if;
 v_counts:=coalesce(v_counts,'{}'::jsonb);
 v_available:=coalesce((v_counts->>'Q')::integer,0)>=30
  and coalesce((v_counts->>'T')::integer,0)>=30
  and coalesce((v_counts->>'L')::integer,0)>=30
  and coalesce((v_counts->>'B')::integer,0)>=30;

 if v_available then
  select not exists(
   select 1 from (values ('Q'),('T'),('L'),('B')) required(question_type)
   where not exists(
    select 1 from private.educationtile_question_bank q
    where q.learning_language_code=v_learning
     and q.translation_language_code=v_translation
     and q.content_version=v_version and q.status='approved'
     and q.question_type=required.question_type and q.difficulty='beginner'
   )
  ) into v_beginner;
  select not exists(
   select 1 from (values ('Q'),('T'),('L'),('B')) required(question_type)
   where not exists(
    select 1 from private.educationtile_question_bank q
    where q.learning_language_code=v_learning
     and q.translation_language_code=v_translation
     and q.content_version=v_version and q.status='approved'
     and q.question_type=required.question_type and q.difficulty='intermediate'
   )
  ) into v_intermediate;
  select not exists(
   select 1 from (values ('Q'),('T'),('L'),('B')) required(question_type)
   where not exists(
    select 1 from private.educationtile_question_bank q
    where q.learning_language_code=v_learning
     and q.translation_language_code=v_translation
     and q.content_version=v_version and q.status='approved'
     and q.question_type=required.question_type and q.difficulty='advanced'
   )
  ) into v_advanced;
 end if;

 v_difficulty_ready:=pg_catalog.jsonb_build_object(
  'beginner',v_available and v_beginner,
  'intermediate',v_available and v_intermediate,
  'advanced',v_available and v_advanced,
  'endless',v_available
 );

 return pg_catalog.jsonb_build_object(
  'allowance',v_allowance,
  'recent',v_recent->'items',
  'educationtile',pg_catalog.jsonb_build_object(
   'available',v_available,
   'difficulty_ready',v_difficulty_ready,
   'question_counts',v_counts,
   'content_version',v_version
  )
 );
end;
$function$
;

create or replace function private.get_my_games_recent_impl(p_limit integer default 10)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
 v_user uuid:=auth.uid();
 v_items jsonb;
begin
 if v_user is null then
  raise exception 'Authentication required' using errcode='42501';
 end if;
 if p_limit is null or p_limit not between 1 and 50 then
  raise exception 'Invalid recent Games limit' using errcode='22023';
 end if;

 with all_games as (
  select s.id,'flashcard'::text as game_type,s.mode,s.difficulty,s.status,
   s.started_at,s.completed_at,s.words_seen as rounds,s.correct_count,
   s.incorrect_count,null::integer as target_rounds,
   s.learning_language_code,s.translation_language_code
  from private.flashcard_sessions s
  where s.user_id=v_user and s.status='completed'
  union all
  select e.id,'educationtile'::text as game_type,e.mode,e.mode,e.status,
   e.started_at,e.completed_at,e.successful_rounds,e.successful_rounds,
   e.mistake_count,e.target_rounds,
   e.learning_language_code,e.translation_language_code
  from private.educationtile_sessions e
  where e.user_id=v_user and e.status in ('won','lost')
 )
 select coalesce(
  pg_catalog.jsonb_agg(
   pg_catalog.jsonb_build_object(
    'session_id',id,
    'game',game_type,
    'mode',mode,
    'difficulty',difficulty,
    'status',status,
    'started_at',started_at,
    'completed_at',completed_at,
    'rounds',rounds,
    'correct_count',correct_count,
    'incorrect_count',incorrect_count,
    'target_rounds',target_rounds,
    'learning_language_code',learning_language_code,
    'translation_language_code',translation_language_code
   ) order by started_at desc
  ),'[]'::jsonb
 )
 into v_items
 from (select * from all_games order by started_at desc limit p_limit) recent;

 return pg_catalog.jsonb_build_object('items',v_items);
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
    and q.translation_language_code=v_session.translation_language_code
    and q.content_version=v_session.content_version and q.question_type=types.question_type
    and q.status='approved' and (v_session.mode='endless' or q.difficulty=v_session.mode)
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
  and q.translation_language_code=v_session.translation_language_code
  and q.content_version=v_session.content_version and q.question_type=v_type
  and q.status='approved' and (v_session.mode='endless' or q.difficulty=v_session.mode)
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
  current_question_revision=v_q.revision,attempt_token=v_token,presented_at=pg_catalog.now(),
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
  current_question_id=null,current_question_revision=null,attempt_token=null,
  presented_at=null,answered_at=null,updated_at=pg_catalog.now()
 where session_id=p_session_id and user_id=v_user and position=p_position;
 return pg_catalog.jsonb_build_object('position',p_position,'tile_type',v_type,'state','available');
end;
$function$;

CREATE OR REPLACE FUNCTION private.start_my_educationtile_game_impl(p_mode text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid(); v_learning text; v_translation text; v_plan text;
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
 if v_learning not in ('en','zh','ms') or v_translation not in ('en','zh','ms') then
  raise exception 'Unsupported course or translation language' using errcode='22023';
 end if;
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
 where learning_language_code=v_learning and translation_language_code=v_translation and status='approved';
 if v_version is null then
  raise exception 'EducationTile content is not ready for this course and translation' using errcode='P0001';
 end if;
 select pg_catalog.jsonb_object_agg(q.question_type,q.question_count) into v_counts
 from (select question_type,pg_catalog.count(distinct question_id) question_count
  from private.educationtile_question_bank
  where learning_language_code=v_learning and translation_language_code=v_translation
   and status='approved' and content_version=v_version
   and question_type in ('Q','T','L','B') group by question_type) q;
 if coalesce((v_counts->>'Q')::integer,0)<30 or coalesce((v_counts->>'T')::integer,0)<30
  or coalesce((v_counts->>'L')::integer,0)<30 or coalesce((v_counts->>'B')::integer,0)<30 then
  raise exception 'EducationTile requires at least 30 approved questions per type for this course and translation'
   using errcode='P0001',detail=coalesce(v_counts,'{}'::jsonb)::text;
 end if;
 if p_mode<>'endless' then
  select count(*) into v_missing from (values ('Q'),('T'),('L'),('B')) required(question_type)
  where not exists(select 1 from private.educationtile_question_bank q
   where q.learning_language_code=v_learning and q.translation_language_code=v_translation
    and q.content_version=v_version and q.status='approved'
    and q.question_type=required.question_type and q.difficulty=p_mode);
  if v_missing>0 then
   raise exception 'EducationTile has no approved question for every type at the selected difficulty'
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

CREATE OR REPLACE FUNCTION private.submit_my_educationtile_answer_impl(p_session_id uuid, p_position smallint, p_attempt_token uuid, p_answer jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 v_user uuid:=auth.uid(); v_session private.educationtile_sessions%rowtype;
 v_tile private.educationtile_tiles%rowtype; v_q private.educationtile_question_bank%rowtype;
 v_existing private.educationtile_attempts%rowtype; v_answer text; v_correct boolean;
 v_rounds integer; v_mistakes integer; v_status text; v_type text;
begin
 if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_session_id is null or p_position not between 1 and 9 or p_attempt_token is null
  or pg_catalog.jsonb_typeof(p_answer)<>'object' then
  raise exception 'Invalid EducationTile answer submission' using errcode='22023';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));
 select * into v_session from private.educationtile_sessions
 where id=p_session_id and user_id=v_user for update;
 if not found then raise exception 'EducationTile session not found' using errcode='P0002'; end if;
 select * into v_existing from private.educationtile_attempts
 where session_id=p_session_id and user_id=v_user and attempt_token=p_attempt_token;
 if found then
  return pg_catalog.jsonb_build_object('accepted',true,'is_correct',v_existing.is_correct,
   'position',v_existing.tile_position,'already_submitted',true,
   'status',v_session.status,'successful_rounds',v_session.successful_rounds,
   'mistake_count',v_session.mistake_count);
 end if;
 if v_session.status<>'active' then raise exception 'EducationTile session is no longer active' using errcode='P0001'; end if;
 select * into v_tile from private.educationtile_tiles
 where session_id=p_session_id and user_id=v_user and position=p_position for update;
 if not found or v_tile.state<>'question_open' or v_tile.attempt_token<>p_attempt_token then
  raise exception 'This question attempt is stale or already answered' using errcode='P0001';
 end if;
 select * into v_q from private.educationtile_question_bank
 where question_id=v_tile.current_question_id and revision=v_tile.current_question_revision;
 if not found or v_q.status<>'approved' then
  raise exception 'The active question is no longer eligible' using errcode='P0001';
 end if;
 v_type:=v_q.question_type;
 if v_type='Q' then
  if pg_catalog.jsonb_typeof(p_answer->'option_id')<>'string' then
   raise exception 'A multiple-choice option is required' using errcode='22023';
  end if;
  v_answer:=p_answer->>'option_id';
  v_correct:=v_answer=v_q.correct_option_id;
 elsif v_type='T' then
  if pg_catalog.jsonb_typeof(p_answer->'value')<>'boolean' then
   raise exception 'A true/false value is required' using errcode='22023';
  end if;
  v_correct:=(p_answer->>'value')::boolean=v_q.expected_boolean;
 else
  if pg_catalog.jsonb_typeof(p_answer->'text')<>'string'
   or pg_catalog.char_length(pg_catalog.btrim(p_answer->>'text')) not between 1 and 300 then
   raise exception 'A text answer is required' using errcode='22023';
  end if;
  v_answer:=private.normalize_quiz_typed_answer(p_answer->>'text',v_q.answer_language_code);
  v_correct:=exists(
   select 1 from pg_catalog.unnest(v_q.accepted_answers) accepted(value)
   where private.normalize_quiz_typed_answer(accepted.value,v_q.answer_language_code)=v_answer
  );
 end if;
 insert into private.educationtile_attempts(session_id,user_id,tile_position,question_id,
  question_revision,question_type,attempt_token,is_correct)
 values(p_session_id,v_user,p_position,v_q.question_id,v_q.revision,v_type,p_attempt_token,v_correct);
 update private.educationtile_tiles set state=case when v_correct
   then 'correct_waiting_replacement' else 'incorrect_locked' end,
  answered_at=pg_catalog.now(),updated_at=pg_catalog.now()
 where session_id=p_session_id and user_id=v_user and position=p_position;
 v_rounds:=v_session.successful_rounds+case when v_correct then 1 else 0 end;
 v_mistakes:=v_session.mistake_count+case when v_correct then 0 else 1 end;
 v_status:=case when v_mistakes>=5 then 'lost'
   when v_rounds>=v_session.target_rounds then 'won' else 'active' end;
 update private.educationtile_sessions set successful_rounds=v_rounds,mistake_count=v_mistakes,
  status=v_status,completed_at=case when v_status in ('won','lost') then pg_catalog.now() else null end,
  ended_at=case when v_status in ('won','lost') then pg_catalog.now() else null end,
  elapsed_seconds=case when v_status in ('won','lost')
    then greatest(0,extract(epoch from (pg_catalog.now()-started_at))::integer) else null end,
  updated_at=pg_catalog.now()
 where id=p_session_id and user_id=v_user;
 if v_status in ('won','lost') then
  insert into public.learning_activity_log(user_id,activity_type,language_code,event_type)
  values(v_user,'educationtile',v_session.learning_language_code,'completed');
 end if;
 return pg_catalog.jsonb_build_object('accepted',true,'is_correct',v_correct,
  'position',p_position,'successful_rounds',v_rounds,'mistake_count',v_mistakes,
  'target_rounds',v_session.target_rounds,'status',v_status,
  'settled',v_status in ('won','lost'));
end;
$function$;

CREATE OR REPLACE FUNCTION private.validate_educationtile_question_row()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare
 v_ids integer; v_valid integer; v_norm_count integer;
begin
 if new.status<>'approved' then return new; end if;
 if new.review_status<>'approved' then raise exception 'Human review required' using errcode='23514'; end if;
 if new.approved_at is null then
  raise exception 'Approved EducationTile questions require approved_at' using errcode='23514';
 end if;
 if new.question_type='Q' then
  select count(*),count(*) filter(where pg_catalog.jsonb_typeof(x.value)='object'
    and nullif(pg_catalog.btrim(x.value->>'id'),'') is not null
    and nullif(pg_catalog.btrim(x.value->>'text'),'') is not null),
    count(distinct x.value->>'id')
  into v_ids,v_valid,v_norm_count
  from pg_catalog.jsonb_array_elements(new.options) x(value);
  if v_ids<>4 or v_valid<>4 or v_norm_count<>4
   or not exists(select 1 from pg_catalog.jsonb_array_elements(new.options) x(value)
     where x.value->>'id'=new.correct_option_id) then
   raise exception 'Q questions require four unique non-empty options and one valid correct option id'
    using errcode='23514';
  end if;
 elsif new.question_type in ('L','B') then
  if exists(select 1 from pg_catalog.unnest(new.accepted_answers) a(value)
    where nullif(pg_catalog.btrim(a.value),'') is null) then
   raise exception 'Typed answer variants cannot be blank' using errcode='23514';
  end if;
  select count(distinct private.normalize_quiz_typed_answer(a.value,new.answer_language_code))
  into v_norm_count from pg_catalog.unnest(new.accepted_answers) a(value);
  if v_norm_count<>pg_catalog.cardinality(new.accepted_answers) then
   raise exception 'Typed answer variants must be unique after language normalization' using errcode='23514';
  end if;
 end if;
 return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.abandon_my_educationtile_game(p_session_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.abandon_my_educationtile_game_impl(p_session_id); $function$;

CREATE OR REPLACE FUNCTION public.get_my_active_educationtile_game()
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.get_my_active_educationtile_game_impl(); $function$;

CREATE OR REPLACE FUNCTION public.get_my_educationtile_game_review(p_session_id uuid)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.get_my_educationtile_game_review_impl(p_session_id); $function$;

CREATE OR REPLACE FUNCTION public.get_my_games_overview()
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.get_my_games_overview_impl(); $function$;

CREATE OR REPLACE FUNCTION public.get_my_games_recent(p_limit integer DEFAULT 10)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.get_my_games_recent_impl(p_limit); $function$;

CREATE OR REPLACE FUNCTION public.present_my_educationtile_question(p_session_id uuid, p_position smallint)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.present_my_educationtile_question_impl(p_session_id,p_position); $function$;

CREATE OR REPLACE FUNCTION public.replace_my_educationtile_tile(p_session_id uuid, p_position smallint)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.replace_my_educationtile_tile_impl(p_session_id,p_position); $function$;

CREATE OR REPLACE FUNCTION public.start_my_educationtile_game(p_mode text)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.start_my_educationtile_game_impl(p_mode); $function$;

CREATE OR REPLACE FUNCTION public.submit_my_educationtile_answer(p_session_id uuid, p_position smallint, p_attempt_token uuid, p_answer jsonb)
 RETURNS jsonb
 LANGUAGE sql
 SET search_path TO ''
AS $function$ select private.submit_my_educationtile_answer_impl(p_session_id,p_position,p_attempt_token,p_answer); $function$;

create or replace function private.delete_my_learning_history_impl()
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_user uuid := auth.uid();
  v_jwt jsonb;
  v_session_id uuid;
  v_session_created_at timestamptz;
  v_session_not_after timestamptz;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode='42501';
  end if;
  v_jwt := auth.jwt();
  v_session_id := nullif(v_jwt ->> 'session_id','')::uuid;
  select s.created_at,s.not_after into v_session_created_at,v_session_not_after
    from auth.sessions s where s.id=v_session_id and s.user_id=v_user;
  if not found or v_session_created_at is null
     or v_session_created_at < pg_catalog.now()-interval '15 minutes'
     or v_session_created_at > pg_catalog.now()+interval '60 seconds'
     or (v_session_not_after is not null and v_session_not_after<=pg_catalog.now()) then
    raise exception 'Recent authentication required to delete learning history' using errcode='42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_user::text,0));

  -- EducationTile question exposure is personal repetition history and is
  -- separate from session-owned rows, so remove it explicitly.
  delete from private.educationtile_question_exposure where user_id=v_user;
  -- Deleting sessions cascades to their tiles, attempts and question-use rows.
  delete from private.educationtile_sessions where user_id=v_user;

  delete from private.quiz_sessions where user_id=v_user;
  delete from public.daily_activity_sessions where user_id=v_user;
  delete from private.lesson_practice_attempts where user_id=v_user;
  delete from public.lesson_practice_results where user_id=v_user;
  delete from public.lesson_progress where user_id=v_user;
  delete from public.learning_activity_log where user_id=v_user;
  delete from private.flashcard_sessions where user_id=v_user;
  delete from private.flashcard_mastery where user_id=v_user;
  delete from private.flashcard_review_items where user_id=v_user;
  return pg_catalog.jsonb_build_object('deleted',true);
end;
$function$;

CREATE OR REPLACE FUNCTION public.enforce_learning_daily_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_timezone text;
  v_plan text;
  v_status text;
  v_valid_from timestamptz;
  v_valid_until timestamptz;
  v_limit integer;
  v_enabled boolean;
  v_start timestamptz;
  v_end timestamptz;
  v_used integer;
  v_error_message text;
  v_bucket text;
  v_bucket text;
begin
  if auth.uid() is null or auth.uid() <> new.user_id then
    raise exception 'Authentication required for own learning activity'
      using errcode = '42501';
  end if;

  new.created_at := pg_catalog.now();

  -- Permanent lessons and Quizzes charge once, when a new session starts.
  -- Their completion events remain history-only. Daily activities and
  -- Flashcard games continue to charge only after successful completion.
  if new.activity_type in ('lesson','quiz') then
    if new.event_type <> 'started' then
      return new;
    end if;
    v_error_message := case new.activity_type
      when 'lesson' then 'Daily lesson start limit reached'
      else 'Daily Quiz start limit reached'
    end;
  else
    if new.event_type <> 'completed' then
      return new;
    end if;
    v_error_message := 'Daily learning completion limit reached';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(new.user_id::text, 0)
  );

  select coalesce(
           case when p.allowance_timezone is not null
                     and p.allowance_timezone_until > pg_catalog.now()
                then p.allowance_timezone else p.timezone end,
           'UTC'
         )
  into v_timezone
  from public.user_preferences p
  where p.user_id = new.user_id;

  if not exists (
    select 1 from pg_catalog.pg_timezone_names where name = v_timezone
  ) then
    raise exception 'Invalid IANA timezone in user preferences'
      using errcode = '22023';
  end if;

  select e.plan_code, e.status, e.valid_from, e.valid_until
  into v_plan, v_status, v_valid_from, v_valid_until
  from public.user_entitlements e
  where e.user_id = new.user_id;

  if not found or v_status <> 'active'
     or (v_valid_from is not null and pg_catalog.now() < v_valid_from)
     or (v_valid_until is not null and pg_catalog.now() >= v_valid_until) then
    v_plan := 'free';
  end if;

  v_bucket := case when new.activity_type in ('flashcard','educationtile') then 'games' else new.activity_type end;
  select l.daily_limit, l.is_enabled into v_limit, v_enabled
  from public.learning_plan_limits l
  where l.plan_code = v_plan and l.activity_type = v_bucket;

  if not found or not v_enabled then
    raise exception 'This learning activity is currently unavailable'
      using errcode = '42501';
  end if;

  -- The personal testing exemption remains limited to permanent lessons.
  if new.activity_type = 'lesson' and private.is_learning_limit_exempt() then
    return new;
  end if;

  v_start := (((pg_catalog.now() at time zone v_timezone)::date)::timestamp
                at time zone v_timezone);
  v_end := ((((pg_catalog.now() at time zone v_timezone)::date + 1)::timestamp)
                at time zone v_timezone);

  insert into private.learning_allowance_usage
    (user_id, activity_type, window_start, window_end, used_count)
  values
    (new.user_id, v_bucket, v_start, v_end, 1)
  on conflict (user_id, activity_type)
  do update
  set window_start = excluded.window_start,
      window_end = excluded.window_end,
      used_count = case
        when private.learning_allowance_usage.window_start = excluded.window_start
         and private.learning_allowance_usage.window_end = excluded.window_end
        then private.learning_allowance_usage.used_count + 1
        else 1
      end,
      updated_at = pg_catalog.now()
  where private.learning_allowance_usage.window_start is distinct from excluded.window_start
     or private.learning_allowance_usage.window_end is distinct from excluded.window_end
     or private.learning_allowance_usage.used_count < v_limit
  returning used_count into v_used;

  if not found then
    select u.used_count into v_used
    from private.learning_allowance_usage u
    where u.user_id = new.user_id
      and u.activity_type = v_bucket;

    raise exception '%', v_error_message
      using errcode = 'P0001',
            detail = pg_catalog.json_build_object(
              'activity_type', v_bucket,
              'daily_limit', v_limit,
              'used', coalesce(v_used, v_limit),
              'timezone', v_timezone,
              'resets_at', v_end
            )::text;
  end if;

  return new;
end;
$function$;

drop trigger if exists validate_educationtile_question_row on private.educationtile_question_bank;

CREATE TRIGGER validate_educationtile_question_row BEFORE INSERT OR UPDATE ON private.educationtile_question_bank FOR EACH ROW EXECUTE FUNCTION private.validate_educationtile_question_row();

drop trigger if exists abandon_flashcard_on_educationtile_start on private.educationtile_sessions;

CREATE TRIGGER abandon_flashcard_on_educationtile_start BEFORE INSERT ON private.educationtile_sessions FOR EACH ROW EXECUTE FUNCTION private.abandon_flashcard_on_educationtile_start();

drop trigger if exists abandon_educationtile_on_flashcard_start on private.flashcard_sessions;

CREATE TRIGGER abandon_educationtile_on_flashcard_start BEFORE INSERT ON private.flashcard_sessions FOR EACH ROW EXECUTE FUNCTION private.abandon_other_game_on_flashcard_start();

revoke all on private.educationtile_attempts from public,anon,authenticated;

revoke all on private.educationtile_question_bank from public,anon,authenticated;

revoke all on private.educationtile_question_exposure from public,anon,authenticated;

revoke all on private.educationtile_question_uses from public,anon,authenticated;

revoke all on private.educationtile_sessions from public,anon,authenticated;

revoke all on private.educationtile_tiles from public,anon,authenticated;

revoke all on function private.abandon_my_educationtile_game_impl(p_session_id uuid) from public,anon;

grant execute on function private.abandon_my_educationtile_game_impl(p_session_id uuid) to authenticated;

revoke all on function private.current_learning_allowance_usage(p_user_id uuid, p_activity_type text, p_timezone text) from public,anon;

grant execute on function private.current_learning_allowance_usage(p_user_id uuid, p_activity_type text, p_timezone text) to authenticated;

revoke all on function private.get_my_active_educationtile_game_impl() from public,anon;

grant execute on function private.get_my_active_educationtile_game_impl() to authenticated;

revoke all on function private.get_my_educationtile_game_review_impl(p_session_id uuid) from public,anon;

grant execute on function private.get_my_educationtile_game_review_impl(p_session_id uuid) to authenticated;

revoke all on function private.get_my_games_overview_impl() from public,anon;

grant execute on function private.get_my_games_overview_impl() to authenticated;

revoke all on function private.get_my_games_recent_impl(p_limit integer) from public,anon;

grant execute on function private.get_my_games_recent_impl(p_limit integer) to authenticated;

revoke all on function private.present_my_educationtile_question_impl(p_session_id uuid, p_position smallint) from public,anon;

grant execute on function private.present_my_educationtile_question_impl(p_session_id uuid, p_position smallint) to authenticated;

revoke all on function private.replace_my_educationtile_tile_impl(p_session_id uuid, p_position smallint) from public,anon;

grant execute on function private.replace_my_educationtile_tile_impl(p_session_id uuid, p_position smallint) to authenticated;

revoke all on function private.start_my_educationtile_game_impl(p_mode text) from public,anon;

grant execute on function private.start_my_educationtile_game_impl(p_mode text) to authenticated;

revoke all on function private.submit_my_educationtile_answer_impl(p_session_id uuid, p_position smallint, p_attempt_token uuid, p_answer jsonb) from public,anon;

grant execute on function private.submit_my_educationtile_answer_impl(p_session_id uuid, p_position smallint, p_attempt_token uuid, p_answer jsonb) to authenticated;

revoke all on function public.abandon_my_educationtile_game(p_session_id uuid) from public,anon;

grant execute on function public.abandon_my_educationtile_game(p_session_id uuid) to authenticated;

revoke all on function public.get_my_active_educationtile_game() from public,anon;

grant execute on function public.get_my_active_educationtile_game() to authenticated;

revoke all on function public.get_my_educationtile_game_review(p_session_id uuid) from public,anon;

grant execute on function public.get_my_educationtile_game_review(p_session_id uuid) to authenticated;

revoke all on function public.get_my_games_overview() from public,anon;

grant execute on function public.get_my_games_overview() to authenticated;

revoke all on function public.get_my_games_recent(p_limit integer) from public,anon;

grant execute on function public.get_my_games_recent(p_limit integer) to authenticated;

revoke all on function public.present_my_educationtile_question(p_session_id uuid, p_position smallint) from public,anon;

grant execute on function public.present_my_educationtile_question(p_session_id uuid, p_position smallint) to authenticated;

revoke all on function public.replace_my_educationtile_tile(p_session_id uuid, p_position smallint) from public,anon;

grant execute on function public.replace_my_educationtile_tile(p_session_id uuid, p_position smallint) to authenticated;

revoke all on function public.start_my_educationtile_game(p_mode text) from public,anon;

grant execute on function public.start_my_educationtile_game(p_mode text) to authenticated;

revoke all on function public.submit_my_educationtile_answer(p_session_id uuid, p_position smallint, p_attempt_token uuid, p_answer jsonb) from public,anon;

grant execute on function public.submit_my_educationtile_answer(p_session_id uuid, p_position smallint, p_attempt_token uuid, p_answer jsonb) to authenticated;

REVOKE ALL ON FUNCTION private.abandon_flashcard_on_educationtile_start() FROM public,anon,authenticated;

REVOKE ALL ON FUNCTION private.abandon_other_game_on_flashcard_start() FROM public,anon,authenticated;

REVOKE ALL ON FUNCTION private.validate_educationtile_question_row() FROM public,anon,authenticated;