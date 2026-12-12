-- U3.6 Staging-only rollback for 20261212034002_u36_stage_english_catalog.
begin;
delete from private.learning_content_catalog where language_code='en' and activity_type='permanent_lesson' and content_id not in ('a-hedging','a-idioms','a-inversion','a-mixed-conditionals','a-near-synonyms','a-reported-speech','b-articles','b-countable-nouns','b-greetings-polite-expressions','b-places-getting-around','b-present','b-question-forms-negatives','b-sentence','b-verb-combinations','i-collocations','i-conditionals','i-passive-voice','i-perfect','i-phrasal','i-word-families');
delete from private.learning_content_catalog where language_code='en' and activity_type='daily_topic' and content_id not in ('topic-present-perfect-01','topic-articles-01','topic-quantity-01','topic-sentence-order-01','topic-collocations-01','topic-present-routines-01','topic-present-continuous-01','topic-past-continuous-01','topic-prepositions-time-01','topic-pronouns-01','topic-articles-the-01','topic-quantity-many-much-01','topic-everyday-vocabulary-01','topic-everyday-vocabulary-02','topic-phrasal-verbs-01','topic-phrasal-verbs-02','topic-word-formation-01','topic-word-formation-02','topic-conditionals-01','topic-conditionals-02','topic-advanced-inversion-01','topic-advanced-modals-01','topic-idioms-01','topic-idioms-02','topic-academic-01','topic-academic-02','topic-precise-vocabulary-01','topic-precise-vocabulary-02');
delete from private.learning_content_catalog where language_code='en' and activity_type='daily_application' and content_id not in ('application-verb-patterns-01','application-articles-01','application-quantity-01','application-say-tell-01','application-collocations-01','application-present-routine-02','application-present-continuous-02','application-past-continuous-02','application-prepositions-time-01','application-pronouns-01','application-articles-the-02','application-many-much-02','application-everyday-vocabulary-02','application-frequency-01','application-phrasal-separable-02','application-phrasal-meaning-02','application-word-family-02','application-prefix-02','application-first-conditional-02','application-second-conditional-02','application-modals-02','application-inversion-02','application-idioms-02','application-academic-02','application-precise-02');
delete from private.learning_content_catalog where language_code='en' and activity_type='daily_discovery' and content_id not in ('discovery-word-meticulous-01','discovery-word-reluctant-01','discovery-word-plausible-01','discovery-word-fleeting-01','discovery-word-cumbersome-01','discovery-word-quaint-01','discovery-word-weary-01','discovery-word-subtle-01','discovery-word-obsolete-01','discovery-word-resilient-01','discovery-word-bewildered-01','discovery-word-scarce-01','discovery-word-articulate-01','discovery-word-astute-01','discovery-word-candid-01','discovery-word-coherent-01','discovery-word-concise-01','discovery-word-diligent-01','discovery-word-elusive-01','discovery-word-empathetic-01','discovery-word-feasible-01','discovery-word-frugal-01','discovery-word-genuine-01','discovery-word-impartial-01','discovery-word-inevitable-01','discovery-word-innovative-01','discovery-word-intuitive-01','discovery-word-versatile-01','discovery-word-ambiguous-01','discovery-word-arbitrary-01','discovery-word-assertive-01','discovery-word-authentic-01','discovery-word-benevolent-01','discovery-word-conventional-01','discovery-word-credible-01','discovery-word-deliberate-01','discovery-word-distinct-01','discovery-word-efficient-01','discovery-word-elaborate-01','discovery-word-evident-01','discovery-word-exceptional-01','discovery-word-flexible-01','discovery-word-hesitant-01','discovery-word-humble-01','discovery-word-immense-01','discovery-word-intricate-01','discovery-word-logical-01','discovery-word-modest-01','discovery-word-obscure-01','discovery-word-optimistic-01','discovery-word-persistent-01','discovery-word-profound-01','discovery-word-remarkable-01','discovery-word-resourceful-01','discovery-word-sincere-01','discovery-word-sufficient-01','discovery-word-temporary-01','discovery-word-transparent-01','discovery-word-unique-01','discovery-word-worthwhile-01','discovery-word-abundant-01','discovery-word-accessible-01','discovery-word-accurate-01','discovery-word-adaptable-01','discovery-word-adjacent-01','discovery-word-cautious-01','discovery-word-compelling-01','discovery-word-competent-01','discovery-word-considerate-01','discovery-word-consistent-01','discovery-word-constructive-01','discovery-word-crucial-01','discovery-word-diverse-01','discovery-word-frequent-01','discovery-word-generous-01','discovery-word-gradual-01','discovery-word-hostile-01','discovery-word-relevant-01','discovery-word-reliable-01','discovery-word-significant-01','discovery-word-straightforward-01','discovery-word-sustainable-01','discovery-word-tentative-01','discovery-word-thorough-01','discovery-word-valid-01','discovery-word-vulnerable-01','discovery-word-wary-01','discovery-word-vivid-01','discovery-word-adequate-01','discovery-word-compatible-01','discovery-word-comprehensive-01','discovery-word-astounding-01','discovery-word-intriguing-01');
update private.learning_content_catalog set rotation_order=case content_id when 'discovery-word-meticulous-01' then 1
when 'discovery-word-reluctant-01' then 2
when 'discovery-word-plausible-01' then 3
when 'discovery-word-fleeting-01' then 4
when 'discovery-word-cumbersome-01' then 5
when 'discovery-word-quaint-01' then 6
when 'discovery-word-weary-01' then 7
when 'discovery-word-subtle-01' then 8
when 'discovery-word-obsolete-01' then 9
when 'discovery-word-resilient-01' then 10
when 'discovery-word-bewildered-01' then 11
when 'discovery-word-scarce-01' then 12
when 'discovery-word-articulate-01' then 13
when 'discovery-word-astute-01' then 14
when 'discovery-word-candid-01' then 15
when 'discovery-word-coherent-01' then 16
when 'discovery-word-concise-01' then 17
when 'discovery-word-diligent-01' then 18
when 'discovery-word-elusive-01' then 19
when 'discovery-word-empathetic-01' then 20
when 'discovery-word-feasible-01' then 21
when 'discovery-word-frugal-01' then 22
when 'discovery-word-genuine-01' then 23
when 'discovery-word-impartial-01' then 24
when 'discovery-word-inevitable-01' then 25
when 'discovery-word-innovative-01' then 26
when 'discovery-word-intuitive-01' then 27
when 'discovery-word-versatile-01' then 28
when 'discovery-word-ambiguous-01' then 29
when 'discovery-word-arbitrary-01' then 30
when 'discovery-word-assertive-01' then 31
when 'discovery-word-authentic-01' then 32
when 'discovery-word-benevolent-01' then 33
when 'discovery-word-conventional-01' then 34
when 'discovery-word-credible-01' then 35
when 'discovery-word-deliberate-01' then 36
when 'discovery-word-distinct-01' then 37
when 'discovery-word-efficient-01' then 38
when 'discovery-word-elaborate-01' then 39
when 'discovery-word-evident-01' then 40
when 'discovery-word-exceptional-01' then 41
when 'discovery-word-flexible-01' then 42
when 'discovery-word-hesitant-01' then 43
when 'discovery-word-humble-01' then 44
when 'discovery-word-immense-01' then 45
when 'discovery-word-intricate-01' then 46
when 'discovery-word-logical-01' then 47
when 'discovery-word-modest-01' then 48
when 'discovery-word-obscure-01' then 49
when 'discovery-word-optimistic-01' then 50
when 'discovery-word-persistent-01' then 51
when 'discovery-word-profound-01' then 52
when 'discovery-word-remarkable-01' then 53
when 'discovery-word-resourceful-01' then 54
when 'discovery-word-sincere-01' then 55
when 'discovery-word-sufficient-01' then 56
when 'discovery-word-temporary-01' then 57
when 'discovery-word-transparent-01' then 58
when 'discovery-word-unique-01' then 59
when 'discovery-word-worthwhile-01' then 60
when 'discovery-word-abundant-01' then 61
when 'discovery-word-accessible-01' then 62
when 'discovery-word-accurate-01' then 63
when 'discovery-word-adaptable-01' then 64
when 'discovery-word-adjacent-01' then 65
when 'discovery-word-cautious-01' then 66
when 'discovery-word-compelling-01' then 67
when 'discovery-word-competent-01' then 68
when 'discovery-word-considerate-01' then 69
when 'discovery-word-consistent-01' then 70
when 'discovery-word-constructive-01' then 71
when 'discovery-word-crucial-01' then 72
when 'discovery-word-diverse-01' then 73
when 'discovery-word-frequent-01' then 74
when 'discovery-word-generous-01' then 75
when 'discovery-word-gradual-01' then 76
when 'discovery-word-hostile-01' then 77
when 'discovery-word-relevant-01' then 78
when 'discovery-word-reliable-01' then 79
when 'discovery-word-significant-01' then 80
when 'discovery-word-straightforward-01' then 81
when 'discovery-word-sustainable-01' then 82
when 'discovery-word-tentative-01' then 83
when 'discovery-word-thorough-01' then 84
when 'discovery-word-valid-01' then 85
when 'discovery-word-vulnerable-01' then 86
when 'discovery-word-wary-01' then 87
when 'discovery-word-vivid-01' then 88
when 'discovery-word-adequate-01' then 89
when 'discovery-word-compatible-01' then 90
when 'discovery-word-comprehensive-01' then 91
when 'discovery-word-astounding-01' then 92
when 'discovery-word-intriguing-01' then 93 end,updated_at=pg_catalog.now()
where language_code='en' and activity_type='daily_discovery' and content_id in ('discovery-word-meticulous-01','discovery-word-reluctant-01','discovery-word-plausible-01','discovery-word-fleeting-01','discovery-word-cumbersome-01','discovery-word-quaint-01','discovery-word-weary-01','discovery-word-subtle-01','discovery-word-obsolete-01','discovery-word-resilient-01','discovery-word-bewildered-01','discovery-word-scarce-01','discovery-word-articulate-01','discovery-word-astute-01','discovery-word-candid-01','discovery-word-coherent-01','discovery-word-concise-01','discovery-word-diligent-01','discovery-word-elusive-01','discovery-word-empathetic-01','discovery-word-feasible-01','discovery-word-frugal-01','discovery-word-genuine-01','discovery-word-impartial-01','discovery-word-inevitable-01','discovery-word-innovative-01','discovery-word-intuitive-01','discovery-word-versatile-01','discovery-word-ambiguous-01','discovery-word-arbitrary-01','discovery-word-assertive-01','discovery-word-authentic-01','discovery-word-benevolent-01','discovery-word-conventional-01','discovery-word-credible-01','discovery-word-deliberate-01','discovery-word-distinct-01','discovery-word-efficient-01','discovery-word-elaborate-01','discovery-word-evident-01','discovery-word-exceptional-01','discovery-word-flexible-01','discovery-word-hesitant-01','discovery-word-humble-01','discovery-word-immense-01','discovery-word-intricate-01','discovery-word-logical-01','discovery-word-modest-01','discovery-word-obscure-01','discovery-word-optimistic-01','discovery-word-persistent-01','discovery-word-profound-01','discovery-word-remarkable-01','discovery-word-resourceful-01','discovery-word-sincere-01','discovery-word-sufficient-01','discovery-word-temporary-01','discovery-word-transparent-01','discovery-word-unique-01','discovery-word-worthwhile-01','discovery-word-abundant-01','discovery-word-accessible-01','discovery-word-accurate-01','discovery-word-adaptable-01','discovery-word-adjacent-01','discovery-word-cautious-01','discovery-word-compelling-01','discovery-word-competent-01','discovery-word-considerate-01','discovery-word-consistent-01','discovery-word-constructive-01','discovery-word-crucial-01','discovery-word-diverse-01','discovery-word-frequent-01','discovery-word-generous-01','discovery-word-gradual-01','discovery-word-hostile-01','discovery-word-relevant-01','discovery-word-reliable-01','discovery-word-significant-01','discovery-word-straightforward-01','discovery-word-sustainable-01','discovery-word-tentative-01','discovery-word-thorough-01','discovery-word-valid-01','discovery-word-vulnerable-01','discovery-word-wary-01','discovery-word-vivid-01','discovery-word-adequate-01','discovery-word-compatible-01','discovery-word-comprehensive-01','discovery-word-astounding-01','discovery-word-intriguing-01');
alter table private.learning_content_catalog drop constraint learning_content_catalog_rotation_order_shape;
alter table private.learning_content_catalog add constraint learning_content_catalog_rotation_order_shape check (
 ((activity_type='daily_discovery') and ((is_active and rotation_order between 1 and 93) or (not is_active and rotation_order is null)))
 or ((activity_type<>'daily_discovery') and rotation_order is null)
);
create or replace function private.is_approved_learning_content(p_activity_type text,p_content_id text,p_topic_id text,p_difficulty text,p_language_code text,p_source text default 'daily')
returns boolean language plpgsql stable security definer set search_path=''
as $function$
declare v_revision_parts text[]; v_discovery_parts text[]; v_discovery_order integer; v_discovery_pool_size integer; v_discovery_day date; v_discovery_day_offset integer; v_discovery_first_order integer; v_discovery_slot integer; v_discovery_plan text; v_discovery_allowed_slots integer;
begin
 if auth.uid() is null or p_content_id is null or p_language_code is null then return false; end if;
 if p_activity_type='daily_discovery' then
  if p_source<>'daily' or p_topic_id is not null or p_difficulty is not null then return false; end if;
  v_discovery_parts:=pg_catalog.regexp_match(p_content_id,'^([a-z0-9-]+):([0-9]{4}-[0-9]{2}-[0-9]{2})$');
  if v_discovery_parts is null then return false; end if;
  begin v_discovery_day:=v_discovery_parts[2]::date;
  exception when invalid_datetime_format or datetime_field_overflow then return false; end;
  if v_discovery_day<>(pg_catalog.now() at time zone 'UTC')::date then return false; end if;
  select c.rotation_order into v_discovery_order from private.learning_content_catalog c where c.activity_type='daily_discovery' and c.content_id=v_discovery_parts[1] and c.topic_id is null and c.difficulty is null and c.language_code=p_language_code and c.is_active and c.rotation_order between 1 and 93;
  if v_discovery_order is null then return false; end if;
  select pg_catalog.count(*) into v_discovery_pool_size from private.learning_content_catalog c where c.activity_type='daily_discovery' and c.language_code=p_language_code and c.is_active and c.rotation_order between 1 and 93;
  if v_discovery_pool_size<>93 or pg_catalog.mod(v_discovery_pool_size,3)<>0 then return false; end if;
  v_discovery_day_offset:=v_discovery_day-date '2026-11-15';
  v_discovery_first_order:=pg_catalog.mod(pg_catalog.mod(v_discovery_day_offset*3,v_discovery_pool_size)+v_discovery_pool_size,v_discovery_pool_size)+1;
  v_discovery_slot:=pg_catalog.mod(v_discovery_order-v_discovery_first_order+v_discovery_pool_size,v_discovery_pool_size);
  select case when e.status='active' and (e.valid_from is null or pg_catalog.now()>=e.valid_from) and (e.valid_until is null or pg_catalog.now()<e.valid_until) then e.plan_code else 'free' end into v_discovery_plan from public.user_entitlements e where e.user_id=auth.uid();
  if not found then v_discovery_plan:='free'; end if;
  select l.daily_limit into v_discovery_allowed_slots from public.learning_plan_limits l where l.plan_code=v_discovery_plan and l.activity_type='daily_discovery' and l.is_enabled;
  if not found or v_discovery_allowed_slots is null then return false; end if;
  return v_discovery_slot>=0 and v_discovery_slot<least(v_discovery_allowed_slots,3);
 end if;
 if p_activity_type='daily_revision' then
  if p_source<>'adaptive_revision' or p_topic_id is null then return false; end if;
  v_revision_parts:=pg_catalog.regexp_match(p_content_id,'^revision:([A-Za-z0-9-]+):([A-Za-z0-9-]+):([0-9]{4}-[0-9]{2}-[0-9]{2}):([1-9][0-9]*)$');
  if v_revision_parts is null or v_revision_parts[1]<>p_topic_id then return false; end if;
  return exists(select 1 from private.learning_content_catalog c where c.activity_type='daily_application' and c.content_id=v_revision_parts[2] and c.topic_id=v_revision_parts[1] and c.difficulty=p_difficulty and c.language_code=p_language_code and c.is_active);
 end if;
 if p_activity_type not in ('daily_topic','daily_application','daily_discovery','permanent_lesson') or p_source<>'daily' then return false; end if;
 if p_activity_type='permanent_lesson' and p_topic_id is null then
  return exists(select 1 from private.learning_content_catalog c where c.activity_type=p_activity_type and c.content_id=p_content_id and c.difficulty=p_difficulty and c.language_code=p_language_code and c.is_active);
 end if;
 return exists(select 1 from private.learning_content_catalog c where c.activity_type=p_activity_type and c.content_id=p_content_id and c.topic_id is not distinct from p_topic_id and c.difficulty is not distinct from p_difficulty and c.language_code=p_language_code and c.is_active);
end;
$function$;
commit;