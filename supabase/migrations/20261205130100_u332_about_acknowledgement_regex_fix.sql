-- U3.3.2 staging/production constraint normalisation.
-- [.] keeps release version separators literal without SQL string escaping.
alter table public.learning_page_introduction_preferences
  drop constraint if exists learning_page_introduction_preferences_page_key_check;

alter table public.learning_page_introduction_preferences
  add constraint learning_page_introduction_preferences_page_key_check
  check (
    page_key in ('lessons', 'quiz', 'flashcards')
    or page_key ~ '^release:[0-9]+[.][0-9]+[.][0-9]+$'
    or page_key ~ '^about:[0-9]{4}-[0-9]{2}-[0-9]{2}$'
  );
