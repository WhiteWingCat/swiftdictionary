-- U3.1 staging-only QA hardening.
-- QA RPCs reveal canonical answers and must not be callable by normal users.
-- These helpers live in staging-only SQL, not in production migrations. Keep
-- this migration safe in both environments: revoke only if a helper exists.
begin;
do $migration$
begin
  if to_regprocedure('public.check_my_quiz_typing_qa_answer(text,text)') is not null then
    execute 'revoke execute on function public.check_my_quiz_typing_qa_answer(text,text) from authenticated';
  end if;
  if to_regprocedure('public.get_my_quiz_typing_qa_questions(text,text,text)') is not null then
    execute 'revoke execute on function public.get_my_quiz_typing_qa_questions(text,text,text) from authenticated';
  end if;
end;
$migration$;
commit;
