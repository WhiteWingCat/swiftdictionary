-- U3.3 Phase 3 EducationTile readiness RPC test.
-- Uses a synthetic account and temporary approved questions; the entire test rolls back.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values('77777777-7777-4777-8777-777777777777','authenticated','authenticated',
 'u33-phase3-readiness@example.invalid',now(),
 '{"provider":"email","providers":["email"]}'::jsonb,'{}'::jsonb,now(),now(),false,false);
insert into public.user_preferences(user_id,learning_language,translation_language,timezone)
values('77777777-7777-4777-8777-777777777777','en','ms','Asia/Kuala_Lumpur');
select set_config('request.jwt.claim.sub','77777777-7777-4777-8777-777777777777',true);

-- The U3.6 disposable database includes the previously approved en→ms bank.
-- Withdraw that pair only inside this rollback-scoped test so the empty-bank
-- readiness assertion still exercises a genuinely empty approved inventory.
update private.educationtile_question_bank
set status='draft',approved_at=null
where learning_language_code='en' and translation_language_code='ms' and status='approved';

do $$
declare v_overview jsonb;
begin
  v_overview:=public.get_my_games_overview();
  if coalesce((v_overview->'educationtile'->>'available')::boolean,true) then
    raise exception 'Empty approved bank must not be marked available: %',v_overview->'educationtile';
  end if;
  if v_overview->'educationtile'->'question_counts'<>'{}'::jsonb then
    raise exception 'Empty bank should return empty per-type counts: %',v_overview->'educationtile';
  end if;
  if coalesce((v_overview->'educationtile'->'difficulty_ready'->>'beginner')::boolean,true)
    or coalesce((v_overview->'educationtile'->'difficulty_ready'->>'intermediate')::boolean,true)
    or coalesce((v_overview->'educationtile'->'difficulty_ready'->>'advanced')::boolean,true)
    or coalesce((v_overview->'educationtile'->'difficulty_ready'->>'endless')::boolean,true) then
    raise exception 'Empty bank must keep every difficulty unavailable: %',v_overview->'educationtile';
  end if;
end $$;

insert into private.educationtile_question_bank(
 question_id,revision,learning_language_code,translation_language_code,answer_language_code,
 question_type,difficulty,prompt_learning,prompt_translation,options,correct_option_id,
 expected_boolean,accepted_answers,explanation_learning,source_kind,content_version,status,approved_at
)
select
 'u33-readiness-'||q.question_type||'-'||n::text,1,'en','ms','en',
 q.question_type,
 case when n<=10 then 'beginner' when n<=20 then 'intermediate' else 'advanced' end,
 'Synthetic readiness prompt '||q.question_type||' '||n,
 'Synthetic Malay translation',
 case when q.question_type='Q' then '[{"id":"a","text":"A"},{"id":"b","text":"B"},{"id":"c","text":"C"},{"id":"d","text":"D"}]'::jsonb else null end,
 case when q.question_type='Q' then 'a' else null end,
 case when q.question_type='T' then true else null end,
 case when q.question_type in ('L','B') then array['synthetic']::text[] else null end,
 'Synthetic explanation','educationtile_original','u33-readiness-test-v1','approved',now()
from (values ('Q'),('T'),('L'),('B')) q(question_type)
cross join generate_series(1,30) n;

do $$
declare v_overview jsonb; v_readiness jsonb;
begin
  v_overview:=public.get_my_games_overview();
  v_readiness:=v_overview->'educationtile';
  if not coalesce((v_readiness->>'available')::boolean,false) then
    raise exception 'Complete 30-per-type bank should be available: %',v_readiness;
  end if;
  if (v_readiness->'question_counts'->>'Q')::integer<>30
    or (v_readiness->'question_counts'->>'T')::integer<>30
    or (v_readiness->'question_counts'->>'L')::integer<>30
    or (v_readiness->'question_counts'->>'B')::integer<>30 then
    raise exception 'Per-type readiness counts are incorrect: %',v_readiness;
  end if;
  if not coalesce((v_readiness->'difficulty_ready'->>'beginner')::boolean,false)
    or not coalesce((v_readiness->'difficulty_ready'->>'intermediate')::boolean,false)
    or not coalesce((v_readiness->'difficulty_ready'->>'advanced')::boolean,false)
    or not coalesce((v_readiness->'difficulty_ready'->>'endless')::boolean,false) then
    raise exception 'Every difficulty should be ready when each type has approved coverage: %',v_readiness;
  end if;
  if v_readiness ? 'correct_option_id' or v_readiness ? 'accepted_answers' or v_readiness ? 'expected_boolean' then
    raise exception 'Readiness RPC must not expose answer keys: %',v_readiness;
  end if;
end $$;
select 'PASS: EducationTile readiness blocks empty inventory and enables complete per-type/difficulty inventory without exposing answer keys' as educationtile_readiness_result;
rollback;