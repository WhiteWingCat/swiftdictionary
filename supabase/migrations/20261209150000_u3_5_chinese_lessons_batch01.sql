begin;

-- U3.5 Phase 3, Chinese permanent Lessons batch 01.
-- Additive catalogue allowlist entries only; no existing lesson identity or progress is rewritten.
insert into private.learning_content_catalog
  (activity_type, content_id, topic_id, difficulty, language_code, is_active)
values
  ('permanent_lesson','zh-b-family-relationships','zh-family-relationships','beginner','zh',true),
  ('permanent_lesson','zh-b-daily-routines','zh-daily-routines','beginner','zh',true),
  ('permanent_lesson','zh-b-food-meals','zh-food-meals','beginner','zh',true),
  ('permanent_lesson','zh-b-shopping-prices','zh-shopping-prices','beginner','zh',true),
  ('permanent_lesson','zh-b-clothing-colours','zh-clothing-colours','beginner','zh',true),
  ('permanent_lesson','zh-b-transportation','zh-transportation','beginner','zh',true),
  ('permanent_lesson','zh-b-weather-seasons','zh-weather-seasons','beginner','zh',true),
  ('permanent_lesson','zh-b-calendar-appointments','zh-calendar-appointments','beginner','zh',true),
  ('permanent_lesson','zh-b-school-study','zh-school-study','beginner','zh',true),
  ('permanent_lesson','zh-b-home-rooms','zh-home-rooms','beginner','zh',true),
  ('permanent_lesson','zh-b-hobbies-free-time','zh-hobbies-free-time','beginner','zh',true),
  ('permanent_lesson','zh-b-body-health','zh-body-health','beginner','zh',true),
  ('permanent_lesson','zh-b-directions-location','zh-directions-location','beginner','zh',true),
  ('permanent_lesson','zh-b-asking-help','zh-asking-help','beginner','zh',true),
  ('permanent_lesson','zh-b-describing-people','zh-describing-people','beginner','zh',true),
  ('permanent_lesson','zh-b-town-places','zh-town-places','beginner','zh',true),
  ('permanent_lesson','zh-b-phone-messages','zh-phone-messages','beginner','zh',true),
  ('permanent_lesson','zh-i-measure-objects','zh-measure-objects','intermediate','zh',true),
  ('permanent_lesson','zh-i-direction-complements','zh-direction-complements','intermediate','zh',true),
  ('permanent_lesson','zh-i-result-complements','zh-result-complements','intermediate','zh',true),
  ('permanent_lesson','zh-i-experiences-guo','zh-experiences-guo','intermediate','zh',true),
  ('permanent_lesson','zh-i-sequencing-events','zh-sequencing-events','intermediate','zh',true),
  ('permanent_lesson','zh-i-cause-effect','zh-cause-effect','intermediate','zh',true),
  ('permanent_lesson','zh-i-degree-complements','zh-degree-complements','intermediate','zh',true)
on conflict (activity_type, content_id, language_code)
do update set
  topic_id = excluded.topic_id,
  difficulty = excluded.difficulty,
  is_active = true,
  updated_at = pg_catalog.now();

commit;
