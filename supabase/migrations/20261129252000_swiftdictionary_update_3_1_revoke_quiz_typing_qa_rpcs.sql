-- U3.1 staging-only QA hardening.
-- QA RPCs reveal canonical answers and must not be callable by normal users.
-- Keep these owner-testing endpoints unavailable to authenticated API roles.
begin;
revoke execute on function public.check_my_quiz_typing_qa_answer(text,text) from authenticated;
revoke execute on function public.get_my_quiz_typing_qa_questions(text,text,text) from authenticated;
commit;