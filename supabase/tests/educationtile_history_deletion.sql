-- U3.3 Phase 3: verify Delete Learning History includes EducationTile user data.
do $$
declare
  v_definition text := pg_catalog.pg_get_functiondef('private.delete_my_learning_history_impl()'::regprocedure);
begin
  if v_definition not like '%delete from private.educationtile_question_exposure where user_id=v_user%' then
    raise exception 'Delete Learning History must remove EducationTile question exposure';
  end if;
  if v_definition not like '%delete from private.educationtile_sessions where user_id=v_user%' then
    raise exception 'Delete Learning History must remove EducationTile sessions';
  end if;
  if v_definition not like '%Recent authentication required to delete learning history%' then
    raise exception 'EducationTile history deletion must preserve recent-authentication protection';
  end if;
end
$$;
