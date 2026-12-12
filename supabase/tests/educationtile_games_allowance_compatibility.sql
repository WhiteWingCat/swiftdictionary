-- U3.3 shared Games allowance compatibility test.
-- All rows are transaction-scoped and rolled back.
begin;
insert into auth.users(id,aud,role,email,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,is_sso_user,is_anonymous)
values('66666666-6666-4666-8666-666666666666','authenticated','authenticated',
 'u33-phase2-allowance@example.invalid',now(),
 '{"provider":"email","providers":["email"]}'::jsonb,'{}'::jsonb,now(),now(),false,false);
insert into public.user_preferences(user_id,learning_language,translation_language,timezone)
values('66666666-6666-4666-8666-666666666666','en','zh','Asia/Kuala_Lumpur');
insert into private.learning_allowance_usage(user_id,activity_type,window_start,window_end,used_count)
values('66666666-6666-4666-8666-666666666666','games',
 ((now() at time zone 'Asia/Kuala_Lumpur')::date::timestamp at time zone 'Asia/Kuala_Lumpur'),
 (((now() at time zone 'Asia/Kuala_Lumpur')::date+1)::timestamp at time zone 'Asia/Kuala_Lumpur'),3);
select set_config('request.jwt.claim.sub','66666666-6666-4666-8666-666666666666',true);
do $$
declare v_flashcard jsonb; v_games jsonb; v_detail text; v_state text; v_payload jsonb;
begin
 v_flashcard:=public.get_my_flashcard_allowance();
 v_games:=public.get_my_games_overview();
 if (v_flashcard->>'used_count')::integer<>3 or (v_flashcard->>'remaining')::integer<>0 then
  raise exception 'Legacy Flashcards allowance API did not reflect shared Games usage: %',v_flashcard;
 end if;
 if (v_games->'allowance'->>'used_count')::integer<>3
  or (v_games->'allowance'->>'remaining')::integer<>0 then
  raise exception 'Games overview did not reflect shared allowance: %',v_games;
 end if;
 begin
  perform public.start_my_educationtile_game('beginner');
  raise exception 'Unexpected: EducationTile start passed at exhausted allowance';
 exception when others then
  if sqlerrm like 'Unexpected:%' then raise; end if;
  get stacked diagnostics v_detail=pg_exception_detail,v_state=returned_sqlstate;
  if sqlerrm not like 'Daily Games allowance exhausted%' or v_state<>'P0001' then
   raise exception 'Wrong quota error: %, state %, detail %',sqlerrm,v_state,v_detail;
  end if;
  v_payload:=v_detail::jsonb;
  if v_payload->>'activity_type'<>'games' or (v_payload->>'daily_limit')::integer<>3
   or (v_payload->>'used')::integer<>3 then
   raise exception 'Quota notification detail payload is incorrect: %',v_payload;
  end if;
 end;
end $$;
select 'PASS: legacy Flashcards API, Games overview and EducationTile quota notification remain aligned' as allowance_compatibility_result;
rollback;
