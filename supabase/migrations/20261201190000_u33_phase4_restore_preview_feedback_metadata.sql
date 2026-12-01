-- U3.3 Phase 4 QA fix: preserve preview feedback metadata when restoring an active game.
-- Correct answers remain private and are intentionally excluded from the open-question payload.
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

revoke all on function private.get_my_active_educationtile_game_impl() from public,anon,authenticated;
