-- SwiftDictionary U3.3.2 — account-scoped About/disclaimer acknowledgement.
-- Existing users have no row for this version and therefore see the required
-- acknowledgement on their next sign-in. The record follows their account.
alter table public.learning_page_introduction_preferences
  drop constraint if exists learning_page_introduction_preferences_page_key_check;

alter table public.learning_page_introduction_preferences
  add constraint learning_page_introduction_preferences_page_key_check
  check (
    page_key in ('lessons', 'quiz', 'flashcards')
    or page_key ~ '^release:[0-9]+\.[0-9]+\.[0-9]+$'
    or page_key ~ '^about:[0-9]{4}-[0-9]{2}-[0-9]{2}$'
  );

-- No user rows are inserted or modified by this migration. Acknowledgement is
-- recorded only after the signed-in user explicitly accepts the notice.
