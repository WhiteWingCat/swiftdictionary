-- U4.0 Daily Learning lifecycle repair.
-- Reuse completed sessions only within the current allowance-local date.
-- Daily activity content can be selected again on a later day without being
-- mistaken for a completed session from a previous day.
begin;

create or replace function public.start_daily_activity_session(
  p_activity_type text,
  p_content_id text,
  p_topic_id text default null,
  p_difficulty text default null,
  p_source text default 'daily'
)
returns public.daily_activity_sessions
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_user uuid := auth.uid();
  v_timezone text;
  v_language text;
  v_plan text;
  v_entitlement_status text;
  v_valid_from timestamptz;
  v_valid_until timestamptz;
  v_limit integer;
  v_enabled boolean;
  v_preference_enabled boolean;
  v_local_date date;
  v_start timestamptz;
  v_end timestamptz;
  v_used integer;
  v_session public.daily_activity_sessions%rowtype;
begin
  if v_user is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  if p_activity_type is null
     or p_activity_type not in ('daily_topic','daily_application','daily_discovery','daily_revision')
     or p_content_id is null
     or p_content_id <> pg_catalog.btrim(p_content_id)
     or pg_catalog.char_length(p_content_id) < 1
     or pg_catalog.char_length(p_content_id) > 120
     or (p_topic_id is not null and (p_topic_id <> pg_catalog.btrim(p_topic_id) or pg_catalog.char_length(p_topic_id) < 1 or pg_catalog.char_length(p_topic_id) > 120))
     or (p_difficulty is not null and p_difficulty not in ('beginner','intermediate','advanced'))
     or p_source is null
     or p_source not in ('daily','adaptive_revision')
     or (p_activity_type = 'daily_revision' and (p_source <> 'adaptive_revision' or p_topic_id is null))
     or (p_source = 'adaptive_revision' and p_activity_type <> 'daily_revision') then
    raise exception 'Invalid daily activity session details'
      using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user::text, 0)
  );

  select * into v_session
  from public.daily_activity_sessions
  where user_id = v_user
    and activity_type = p_activity_type
    and status = 'in_progress'
  order by started_at desc
  limit 1
  for update;

  if found then
    return v_session;
  end if;

  select case
           when p.allowance_timezone is not null
                and p.allowance_timezone_until > pg_catalog.now()
           then p.allowance_timezone
           else p.timezone
         end,
         p.learning_language,
         case p_activity_type
           when 'daily_topic' then p.daily_topic_enabled
           when 'daily_application' then p.daily_application_enabled
           when 'daily_discovery' then p.daily_discovery_enabled
           when 'daily_revision' then p.daily_revision_enabled
         end
  into v_timezone, v_language, v_preference_enabled
  from public.user_preferences p
  where p.user_id = v_user;

  if not found then
    raise exception 'A valid saved IANA timezone is required'
      using errcode = '22023';
  end if;

  if not private.is_approved_learning_content(
    p_activity_type,
    p_content_id,
    p_topic_id,
    p_difficulty,
    v_language,
    p_source
  ) then
    raise exception 'Daily activity content is not part of the approved learning catalogue'
      using errcode = '22023';
  end if;

  if v_timezone is null
     or not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = v_timezone) then
    raise exception 'A valid saved IANA timezone is required'
      using errcode = '22023';
  end if;

  -- Completed content is replayable for free only within the current local day.
  -- A later day may create a fresh session for the same approved catalogue item.
  v_local_date := (pg_catalog.now() at time zone v_timezone)::date;

  -- Replaying the same completed content in the same learning language and
  -- local date is free and does not consume another allowance.
  select * into v_session
  from public.daily_activity_sessions
  where user_id = v_user
    and activity_type = p_activity_type
    and content_id = p_content_id
    and language_code = v_language
    and local_date = v_local_date
    and status = 'completed'
  order by completed_at desc
  limit 1;

  if found then
    return v_session;
  end if;

  if not v_preference_enabled then
    raise exception 'This daily activity is disabled in your preferences'
      using errcode = '42501';
  end if;

  select e.plan_code, e.status, e.valid_from, e.valid_until
  into v_plan, v_entitlement_status, v_valid_from, v_valid_until
  from public.user_entitlements e
  where e.user_id = v_user;

  if not found or v_entitlement_status <> 'active'
     or (v_valid_from is not null and pg_catalog.now() < v_valid_from)
     or (v_valid_until is not null and pg_catalog.now() >= v_valid_until) then
    v_plan := 'free';
  end if;

  select l.daily_limit, l.is_enabled into v_limit, v_enabled
  from public.learning_plan_limits l
  where l.plan_code = v_plan and l.activity_type = p_activity_type;

  if not found or not v_enabled then
    raise exception 'This daily activity is unavailable for the current plan'
      using errcode = '42501';
  end if;

  v_start := (v_local_date::timestamp at time zone v_timezone);
  v_end := ((v_local_date + 1)::timestamp at time zone v_timezone);

  select count(*)::integer into v_used
  from public.learning_activity_log a
  where a.user_id = v_user
    and a.activity_type = p_activity_type
    and a.event_type = 'completed'
    and a.created_at >= v_start
    and a.created_at < v_end;

  if v_used >= v_limit then
    raise exception 'Daily learning completion limit reached'
      using errcode = 'P0001';
  end if;

  perform pg_catalog.set_config(
    'swiftdictionary.daily_start_rpc', 'on', true
  );

  insert into public.daily_activity_sessions
    (user_id, activity_type, language_code, content_id, topic_id, difficulty, source,
     local_date, timezone, status)
  values
    (v_user, p_activity_type, v_language, p_content_id, p_topic_id, p_difficulty, p_source,
     v_local_date, v_timezone, 'in_progress')
  returning * into v_session;

  if not found then
    raise exception 'Daily activity session could not be started'
      using errcode = '40001';
  end if;

  perform pg_catalog.set_config(
    'swiftdictionary.daily_start_rpc', 'off', true
  );

  return v_session;
end;
$function$;

commit;
