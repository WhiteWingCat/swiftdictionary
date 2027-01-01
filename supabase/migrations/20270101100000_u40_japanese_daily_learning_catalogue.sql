-- U4.0: prepare the Japanese-native Daily Learning catalogue.
-- Japanese stays inactive as a learning course; this only stages approved IDs.
begin;

do $assert_japanese_target$
begin
  if not exists (select 1 from public.languages where code='ja') then
    raise exception 'Japanese target language must already be registered before staging its Daily Learning catalogue';
  end if;
  if exists (select 1 from public.languages where code='ja' and is_active) then
    raise exception 'Japanese learning course must remain inactive during this content-only update';
  end if;
end;
$assert_japanese_target$;

alter table private.learning_content_catalog
  drop constraint if exists learning_content_catalog_language_code_check;
alter table private.learning_content_catalog
  add constraint learning_content_catalog_language_code_check
  check (language_code = any(array['en'::text,'zh'::text,'ms'::text,'ja'::text])) not valid;
alter table private.learning_content_catalog
  validate constraint learning_content_catalog_language_code_check;

-- Replace only the Japanese source catalogue rows. Historical learner sessions
-- and progress are not modified. Discovery uses the existing exact 93-item
-- language-scoped rotation required by the authenticated start RPC.
update private.learning_content_catalog
set is_active=false,rotation_order=null,updated_at=pg_catalog.now()
where language_code='ja'
  and activity_type in ('daily_topic','daily_application','daily_discovery');

insert into private.learning_content_catalog
  (activity_type,content_id,rotation_order,topic_id,difficulty,language_code,is_active)
values
  ('daily_topic','ja-topic-particles-wa-ga',null,'ja-topic-particles-wa-ga','beginner','ja',true),
  ('daily_topic','ja-topic-demonstratives',null,'ja-topic-demonstratives','beginner','ja',true),
  ('daily_topic','ja-topic-location-particles',null,'ja-topic-location-particles','beginner','ja',true),
  ('daily_topic','ja-topic-time-expressions',null,'ja-topic-time-expressions','beginner','ja',true),
  ('daily_topic','ja-topic-adjective-negation',null,'ja-topic-adjective-negation','beginner','ja',true),
  ('daily_topic','ja-topic-te-form-sequence',null,'ja-topic-te-form-sequence','beginner','ja',true),
  ('daily_topic','ja-topic-request-permission',null,'ja-topic-request-permission','beginner','ja',true),
  ('daily_topic','ja-topic-counters',null,'ja-topic-counters','beginner','ja',true),
  ('daily_topic','ja-topic-plans',null,'ja-topic-plans','intermediate','ja',true),
  ('daily_topic','ja-topic-experience',null,'ja-topic-experience','intermediate','ja',true),
  ('daily_topic','ja-topic-tari-actions',null,'ja-topic-tari-actions','intermediate','ja',true),
  ('daily_topic','ja-topic-giving-receiving',null,'ja-topic-giving-receiving','intermediate','ja',true),
  ('daily_topic','ja-topic-transitive-intransitive',null,'ja-topic-transitive-intransitive','intermediate','ja',true),
  ('daily_topic','ja-topic-conditionals',null,'ja-topic-conditionals','intermediate','ja',true),
  ('daily_topic','ja-topic-evidence-appearance',null,'ja-topic-evidence-appearance','intermediate','ja',true),
  ('daily_topic','ja-topic-passive',null,'ja-topic-passive','intermediate','ja',true),
  ('daily_topic','ja-topic-concession',null,'ja-topic-concession','advanced','ja',true),
  ('daily_topic','ja-topic-purpose',null,'ja-topic-purpose','advanced','ja',true),
  ('daily_topic','ja-topic-keigo',null,'ja-topic-keigo','advanced','ja',true),
  ('daily_topic','ja-topic-connectors',null,'ja-topic-connectors','advanced','ja',true),
  ('daily_application','ja-application-particles-wa-ga',null,'ja-topic-particles-wa-ga','beginner','ja',true),
  ('daily_application','ja-application-demonstratives',null,'ja-topic-demonstratives','beginner','ja',true),
  ('daily_application','ja-application-location-particles',null,'ja-topic-location-particles','beginner','ja',true),
  ('daily_application','ja-application-time-expressions',null,'ja-topic-time-expressions','beginner','ja',true),
  ('daily_application','ja-application-adjective-negation',null,'ja-topic-adjective-negation','beginner','ja',true),
  ('daily_application','ja-application-te-form-sequence',null,'ja-topic-te-form-sequence','beginner','ja',true),
  ('daily_application','ja-application-request-permission',null,'ja-topic-request-permission','beginner','ja',true),
  ('daily_application','ja-application-counters',null,'ja-topic-counters','beginner','ja',true),
  ('daily_application','ja-application-plans',null,'ja-topic-plans','intermediate','ja',true),
  ('daily_application','ja-application-experience',null,'ja-topic-experience','intermediate','ja',true),
  ('daily_application','ja-application-tari-actions',null,'ja-topic-tari-actions','intermediate','ja',true),
  ('daily_application','ja-application-giving-receiving',null,'ja-topic-giving-receiving','intermediate','ja',true),
  ('daily_application','ja-application-transitive-intransitive',null,'ja-topic-transitive-intransitive','intermediate','ja',true),
  ('daily_application','ja-application-conditionals',null,'ja-topic-conditionals','intermediate','ja',true),
  ('daily_application','ja-application-evidence-appearance',null,'ja-topic-evidence-appearance','intermediate','ja',true),
  ('daily_application','ja-application-passive',null,'ja-topic-passive','intermediate','ja',true),
  ('daily_application','ja-application-concession',null,'ja-topic-concession','advanced','ja',true),
  ('daily_application','ja-application-purpose',null,'ja-topic-purpose','advanced','ja',true),
  ('daily_application','ja-application-keigo',null,'ja-topic-keigo','advanced','ja',true),
  ('daily_application','ja-application-connectors',null,'ja-topic-connectors','advanced','ja',true),
  ('daily_discovery','ja-discovery-001',1,null,null,'ja',true),
  ('daily_discovery','ja-discovery-002',2,null,null,'ja',true),
  ('daily_discovery','ja-discovery-003',3,null,null,'ja',true),
  ('daily_discovery','ja-discovery-004',4,null,null,'ja',true),
  ('daily_discovery','ja-discovery-005',5,null,null,'ja',true),
  ('daily_discovery','ja-discovery-006',6,null,null,'ja',true),
  ('daily_discovery','ja-discovery-007',7,null,null,'ja',true),
  ('daily_discovery','ja-discovery-008',8,null,null,'ja',true),
  ('daily_discovery','ja-discovery-009',9,null,null,'ja',true),
  ('daily_discovery','ja-discovery-010',10,null,null,'ja',true),
  ('daily_discovery','ja-discovery-011',11,null,null,'ja',true),
  ('daily_discovery','ja-discovery-012',12,null,null,'ja',true),
  ('daily_discovery','ja-discovery-013',13,null,null,'ja',true),
  ('daily_discovery','ja-discovery-014',14,null,null,'ja',true),
  ('daily_discovery','ja-discovery-015',15,null,null,'ja',true),
  ('daily_discovery','ja-discovery-016',16,null,null,'ja',true),
  ('daily_discovery','ja-discovery-017',17,null,null,'ja',true),
  ('daily_discovery','ja-discovery-018',18,null,null,'ja',true),
  ('daily_discovery','ja-discovery-019',19,null,null,'ja',true),
  ('daily_discovery','ja-discovery-020',20,null,null,'ja',true),
  ('daily_discovery','ja-discovery-021',21,null,null,'ja',true),
  ('daily_discovery','ja-discovery-022',22,null,null,'ja',true),
  ('daily_discovery','ja-discovery-023',23,null,null,'ja',true),
  ('daily_discovery','ja-discovery-024',24,null,null,'ja',true),
  ('daily_discovery','ja-discovery-025',25,null,null,'ja',true),
  ('daily_discovery','ja-discovery-026',26,null,null,'ja',true),
  ('daily_discovery','ja-discovery-027',27,null,null,'ja',true),
  ('daily_discovery','ja-discovery-028',28,null,null,'ja',true),
  ('daily_discovery','ja-discovery-029',29,null,null,'ja',true),
  ('daily_discovery','ja-discovery-030',30,null,null,'ja',true),
  ('daily_discovery','ja-discovery-031',31,null,null,'ja',true),
  ('daily_discovery','ja-discovery-032',32,null,null,'ja',true),
  ('daily_discovery','ja-discovery-033',33,null,null,'ja',true),
  ('daily_discovery','ja-discovery-034',34,null,null,'ja',true),
  ('daily_discovery','ja-discovery-035',35,null,null,'ja',true),
  ('daily_discovery','ja-discovery-036',36,null,null,'ja',true),
  ('daily_discovery','ja-discovery-037',37,null,null,'ja',true),
  ('daily_discovery','ja-discovery-038',38,null,null,'ja',true),
  ('daily_discovery','ja-discovery-039',39,null,null,'ja',true),
  ('daily_discovery','ja-discovery-040',40,null,null,'ja',true),
  ('daily_discovery','ja-discovery-041',41,null,null,'ja',true),
  ('daily_discovery','ja-discovery-042',42,null,null,'ja',true),
  ('daily_discovery','ja-discovery-043',43,null,null,'ja',true),
  ('daily_discovery','ja-discovery-044',44,null,null,'ja',true),
  ('daily_discovery','ja-discovery-045',45,null,null,'ja',true),
  ('daily_discovery','ja-discovery-046',46,null,null,'ja',true),
  ('daily_discovery','ja-discovery-047',47,null,null,'ja',true),
  ('daily_discovery','ja-discovery-048',48,null,null,'ja',true),
  ('daily_discovery','ja-discovery-049',49,null,null,'ja',true),
  ('daily_discovery','ja-discovery-050',50,null,null,'ja',true),
  ('daily_discovery','ja-discovery-051',51,null,null,'ja',true),
  ('daily_discovery','ja-discovery-052',52,null,null,'ja',true),
  ('daily_discovery','ja-discovery-053',53,null,null,'ja',true),
  ('daily_discovery','ja-discovery-054',54,null,null,'ja',true),
  ('daily_discovery','ja-discovery-055',55,null,null,'ja',true),
  ('daily_discovery','ja-discovery-056',56,null,null,'ja',true),
  ('daily_discovery','ja-discovery-057',57,null,null,'ja',true),
  ('daily_discovery','ja-discovery-058',58,null,null,'ja',true),
  ('daily_discovery','ja-discovery-059',59,null,null,'ja',true),
  ('daily_discovery','ja-discovery-060',60,null,null,'ja',true),
  ('daily_discovery','ja-discovery-061',61,null,null,'ja',true),
  ('daily_discovery','ja-discovery-062',62,null,null,'ja',true),
  ('daily_discovery','ja-discovery-063',63,null,null,'ja',true),
  ('daily_discovery','ja-discovery-064',64,null,null,'ja',true),
  ('daily_discovery','ja-discovery-065',65,null,null,'ja',true),
  ('daily_discovery','ja-discovery-066',66,null,null,'ja',true),
  ('daily_discovery','ja-discovery-067',67,null,null,'ja',true),
  ('daily_discovery','ja-discovery-068',68,null,null,'ja',true),
  ('daily_discovery','ja-discovery-069',69,null,null,'ja',true),
  ('daily_discovery','ja-discovery-070',70,null,null,'ja',true),
  ('daily_discovery','ja-discovery-071',71,null,null,'ja',true),
  ('daily_discovery','ja-discovery-072',72,null,null,'ja',true),
  ('daily_discovery','ja-discovery-073',73,null,null,'ja',true),
  ('daily_discovery','ja-discovery-074',74,null,null,'ja',true),
  ('daily_discovery','ja-discovery-075',75,null,null,'ja',true),
  ('daily_discovery','ja-discovery-076',76,null,null,'ja',true),
  ('daily_discovery','ja-discovery-077',77,null,null,'ja',true),
  ('daily_discovery','ja-discovery-078',78,null,null,'ja',true),
  ('daily_discovery','ja-discovery-079',79,null,null,'ja',true),
  ('daily_discovery','ja-discovery-080',80,null,null,'ja',true),
  ('daily_discovery','ja-discovery-081',81,null,null,'ja',true),
  ('daily_discovery','ja-discovery-082',82,null,null,'ja',true),
  ('daily_discovery','ja-discovery-083',83,null,null,'ja',true),
  ('daily_discovery','ja-discovery-084',84,null,null,'ja',true),
  ('daily_discovery','ja-discovery-085',85,null,null,'ja',true),
  ('daily_discovery','ja-discovery-086',86,null,null,'ja',true),
  ('daily_discovery','ja-discovery-087',87,null,null,'ja',true),
  ('daily_discovery','ja-discovery-088',88,null,null,'ja',true),
  ('daily_discovery','ja-discovery-089',89,null,null,'ja',true),
  ('daily_discovery','ja-discovery-090',90,null,null,'ja',true),
  ('daily_discovery','ja-discovery-091',91,null,null,'ja',true),
  ('daily_discovery','ja-discovery-092',92,null,null,'ja',true),
  ('daily_discovery','ja-discovery-093',93,null,null,'ja',true)
on conflict(activity_type,content_id,language_code) do update
set rotation_order=excluded.rotation_order,
    topic_id=excluded.topic_id,
    difficulty=excluded.difficulty,
    is_active=true,
    updated_at=pg_catalog.now();

create or replace function private.is_approved_learning_content(p_activity_type text,p_content_id text,p_topic_id text,p_difficulty text,p_language_code text,p_source text default 'daily')
returns boolean language plpgsql stable security definer set search_path=''
as $function$
declare
 v_revision_parts text[]; v_discovery_parts text[]; v_discovery_order integer;
 v_discovery_pool_size integer; v_expected_pool_size integer; v_discovery_day date;
 v_discovery_day_offset integer; v_discovery_first_order integer; v_discovery_slot integer;
 v_discovery_plan text; v_discovery_allowed_slots integer;
begin
 if auth.uid() is null or p_content_id is null or p_language_code is null then return false; end if;
 if p_activity_type='daily_discovery' then
  if p_source<>'daily' or p_topic_id is not null or p_difficulty is not null then return false; end if;
  v_expected_pool_size:=case when p_language_code='en' then 186 else 93 end;
  if p_language_code not in ('en','zh','ms','ja') then return false; end if;
  v_discovery_parts:=pg_catalog.regexp_match(p_content_id,'^([a-z0-9-]+):([0-9]{4}-[0-9]{2}-[0-9]{2})$');
  if v_discovery_parts is null then return false; end if;
  begin v_discovery_day:=v_discovery_parts[2]::date;
  exception when invalid_datetime_format or datetime_field_overflow then return false; end;
  if v_discovery_day<>(pg_catalog.now() at time zone 'UTC')::date then return false; end if;
  select c.rotation_order into v_discovery_order from private.learning_content_catalog c
   where c.activity_type='daily_discovery' and c.content_id=v_discovery_parts[1]
    and c.topic_id is null and c.difficulty is null and c.language_code=p_language_code
    and c.is_active and c.rotation_order between 1 and v_expected_pool_size;
  if v_discovery_order is null then return false; end if;
  select pg_catalog.count(*) into v_discovery_pool_size from private.learning_content_catalog c
   where c.activity_type='daily_discovery' and c.language_code=p_language_code
    and c.is_active and c.rotation_order between 1 and v_expected_pool_size;
  if v_discovery_pool_size<>v_expected_pool_size or pg_catalog.mod(v_discovery_pool_size,3)<>0 then return false; end if;
  v_discovery_day_offset:=v_discovery_day-date '2026-11-15';
  v_discovery_first_order:=pg_catalog.mod(pg_catalog.mod(v_discovery_day_offset*3,v_discovery_pool_size)+v_discovery_pool_size,v_discovery_pool_size)+1;
  v_discovery_slot:=pg_catalog.mod(v_discovery_order-v_discovery_first_order+v_discovery_pool_size,v_discovery_pool_size);
  select case when e.status='active' and (e.valid_from is null or pg_catalog.now()>=e.valid_from)
   and (e.valid_until is null or pg_catalog.now()<e.valid_until) then e.plan_code else 'free' end
   into v_discovery_plan from public.user_entitlements e where e.user_id=auth.uid();
  if not found then v_discovery_plan:='free'; end if;
  select l.daily_limit into v_discovery_allowed_slots from public.learning_plan_limits l
   where l.plan_code=v_discovery_plan and l.activity_type='daily_discovery' and l.is_enabled;
  if not found or v_discovery_allowed_slots is null then return false; end if;
  return v_discovery_slot>=0 and v_discovery_slot<least(v_discovery_allowed_slots,3);
 end if;
 if p_activity_type='daily_revision' then
  if p_source<>'adaptive_revision' or p_topic_id is null then return false; end if;
  v_revision_parts:=pg_catalog.regexp_match(p_content_id,'^revision:([A-Za-z0-9-]+):([A-Za-z0-9-]+):([0-9]{4}-[0-9]{2}-[0-9]{2}):([1-9][0-9]*)$');
  if v_revision_parts is null or v_revision_parts[1]<>p_topic_id then return false; end if;
  return exists(select 1 from private.learning_content_catalog c where c.activity_type='daily_application'
   and c.content_id=v_revision_parts[2] and c.topic_id=v_revision_parts[1] and c.difficulty=p_difficulty
   and c.language_code=p_language_code and c.is_active);
 end if;
 if p_activity_type not in ('daily_topic','daily_application','daily_discovery','permanent_lesson') or p_source<>'daily' then return false; end if;
 if p_activity_type='permanent_lesson' and p_topic_id is null then
  return exists(select 1 from private.learning_content_catalog c where c.activity_type=p_activity_type
   and c.content_id=p_content_id and c.difficulty=p_difficulty and c.language_code=p_language_code and c.is_active);
 end if;
 return exists(select 1 from private.learning_content_catalog c where c.activity_type=p_activity_type
  and c.content_id=p_content_id and c.topic_id is not distinct from p_topic_id
  and c.difficulty is not distinct from p_difficulty and c.language_code=p_language_code and c.is_active);
end;
$function$;

do $verify_japanese_daily$
begin
  if (select count(*) from private.learning_content_catalog
      where language_code='ja' and activity_type='daily_topic' and is_active)<>20 then
    raise exception 'Japanese Daily Topic catalogue must contain exactly 20 active IDs';
  end if;
  if (select count(*) from private.learning_content_catalog
      where language_code='ja' and activity_type='daily_application' and is_active)<>20 then
    raise exception 'Japanese Daily Application catalogue must contain exactly 20 active IDs';
  end if;
  if (select count(*) from private.learning_content_catalog
      where language_code='ja' and activity_type='daily_discovery' and is_active
        and rotation_order between 1 and 93)<>93 then
    raise exception 'Japanese Daily Discovery catalogue must contain exactly 93 active IDs';
  end if;
  if (select count(distinct rotation_order) from private.learning_content_catalog
      where language_code='ja' and activity_type='daily_discovery' and is_active
        and rotation_order between 1 and 93)<>93 then
    raise exception 'Japanese Daily Discovery rotation order must be unique from 1 through 93';
  end if;
end;
$verify_japanese_daily$;

commit;
