-- SwiftDictionary U3.3 staging-only hotfix
-- Allow case-sensitive Malay topic identifiers containing uppercase letters
-- (for example ms-affixes-meN) in adaptive Daily Revision IDs.
-- This is deliberately a staging-only change; production is untouched.
create or replace function private.is_approved_learning_content(
  p_activity_type text,
  p_content_id text,
  p_topic_id text,
  p_difficulty text,
  p_language_code text,
  p_source text default 'daily'::text
)
returns boolean
language plpgsql
stable
security definer
set search_path to ''
as $function$
declare
  v_revision_parts text[];
  v_discovery_parts text[];
  v_discovery_order integer;
  v_discovery_pool_size integer;
  v_discovery_day date;
  v_discovery_day_offset integer;
  v_discovery_first_order integer;
  v_discovery_slot integer;
  v_discovery_plan text;
  v_discovery_allowed_slots integer;
begin
  if auth.uid() is null
     or p_content_id is null
     or p_language_code is null then
    return false;
  end if;

  if p_activity_type = 'daily_discovery' then
    if p_source <> 'daily' or p_topic_id is not null or p_difficulty is not null then
      return false;
    end if;
    v_discovery_parts := pg_catalog.regexp_match(
      p_content_id,
      '^([a-z0-9-]+):([0-9]{4}-[0-9]{2}-[0-9]{2})$'
    );
    if v_discovery_parts is null then return false; end if;
    begin
      v_discovery_day := v_discovery_parts[2]::date;
    exception when invalid_datetime_format or datetime_field_overflow then
      return false;
    end;
    if v_discovery_day <> (pg_catalog.now() at time zone 'UTC')::date then return false; end if;
    select c.rotation_order into v_discovery_order
    from private.learning_content_catalog c
    where c.activity_type='daily_discovery' and c.content_id=v_discovery_parts[1]
      and c.topic_id is null and c.difficulty is null
      and c.language_code=p_language_code and c.is_active
      and c.rotation_order between 1 and 93;
    if v_discovery_order is null then return false; end if;
    select pg_catalog.count(*) into v_discovery_pool_size
    from private.learning_content_catalog c
    where c.activity_type='daily_discovery' and c.language_code=p_language_code
      and c.is_active and c.rotation_order between 1 and 93;
    if v_discovery_pool_size<>93 or pg_catalog.mod(v_discovery_pool_size,3)<>0 then return false; end if;
    v_discovery_day_offset:=v_discovery_day-date '2026-11-15';
    v_discovery_first_order:=pg_catalog.mod(pg_catalog.mod(v_discovery_day_offset*3,v_discovery_pool_size)+v_discovery_pool_size,v_discovery_pool_size)+1;
    v_discovery_slot:=pg_catalog.mod(v_discovery_order-v_discovery_first_order+v_discovery_pool_size,v_discovery_pool_size);
    select case when e.status='active'
      and (e.valid_from is null or pg_catalog.now()>=e.valid_from)
      and (e.valid_until is null or pg_catalog.now()<e.valid_until)
      then e.plan_code else 'free' end
    into v_discovery_plan from public.user_entitlements e where e.user_id=auth.uid();
    if not found then v_discovery_plan:='free'; end if;
    select l.daily_limit into v_discovery_allowed_slots
    from public.learning_plan_limits l
    where l.plan_code=v_discovery_plan and l.activity_type='daily_discovery' and l.is_enabled;
    if not found or v_discovery_allowed_slots is null then return false; end if;
    return v_discovery_slot>=0 and v_discovery_slot<least(v_discovery_allowed_slots,3);
  end if;

  if p_activity_type='daily_revision' then
    if p_source<>'adaptive_revision' or p_topic_id is null then return false; end if;
    v_revision_parts:=pg_catalog.regexp_match(
      p_content_id,
      '^revision:([A-Za-z0-9-]+):([A-Za-z0-9-]+):([0-9]{4}-[0-9]{2}-[0-9]{2}):([1-9][0-9]*)$'
    );
    if v_revision_parts is null or v_revision_parts[1]<>p_topic_id then return false; end if;
    return exists (
      select 1 from private.learning_content_catalog c
      where c.activity_type='daily_application' and c.content_id=v_revision_parts[2]
        and c.topic_id=v_revision_parts[1] and c.difficulty=p_difficulty
        and c.language_code=p_language_code and c.is_active
    );
  end if;

  if p_activity_type not in ('daily_topic','daily_application','daily_discovery','permanent_lesson')
     or p_source<>'daily' then return false; end if;
  if p_activity_type='permanent_lesson' and p_topic_id is null then
    return exists (
      select 1 from private.learning_content_catalog c
      where c.activity_type=p_activity_type and c.content_id=p_content_id
        and c.difficulty=p_difficulty and c.language_code=p_language_code and c.is_active
    );
  end if;
  return exists (
    select 1 from private.learning_content_catalog c
    where c.activity_type=p_activity_type and c.content_id=p_content_id
      and c.topic_id is not distinct from p_topic_id
      and c.difficulty is not distinct from p_difficulty
      and c.language_code=p_language_code and c.is_active
  );
end;
$function$;
