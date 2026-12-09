begin;

-- U3.5 Phase 3, Chinese permanent Lessons batch 02.
-- Additive allowlist rows for the remaining Intermediate and Advanced curriculum.
insert into private.learning_content_catalog
  (activity_type, content_id, topic_id, difficulty, language_code, is_active)
values
  ('permanent_lesson','zh-i-measure-objects','zh-measure-objects','intermediate','zh',true),
  ('permanent_lesson','zh-i-direction-complements','zh-direction-complements','intermediate','zh',true),
  ('permanent_lesson','zh-i-result-complements','zh-result-complements','intermediate','zh',true),
  ('permanent_lesson','zh-i-experiences-guo','zh-experiences-guo','intermediate','zh',true),
  ('permanent_lesson','zh-i-sequencing-events','zh-sequencing-events','intermediate','zh',true),
  ('permanent_lesson','zh-i-cause-effect','zh-cause-effect','intermediate','zh',true),
  ('permanent_lesson','zh-i-degree-complements','zh-degree-complements','intermediate','zh',true),
  ('permanent_lesson','zh-i-ba-construction','zh-ba-construction','intermediate','zh',true),
  ('permanent_lesson','zh-i-passive-bei','zh-passive-bei','intermediate','zh',true),
  ('permanent_lesson','zh-i-conditionals','zh-conditionals','intermediate','zh',true),
  ('permanent_lesson','zh-i-concession-contrast','zh-concession-contrast','intermediate','zh',true),
  ('permanent_lesson','zh-i-simultaneous-actions','zh-simultaneous-actions','intermediate','zh',true),
  ('permanent_lesson','zh-i-comparison-degree','zh-comparison-degree','intermediate','zh',true),
  ('permanent_lesson','zh-i-duration-frequency','zh-duration-frequency','intermediate','zh',true),
  ('permanent_lesson','zh-i-modal-particles','zh-modal-particles','intermediate','zh',true),
  ('permanent_lesson','zh-i-topic-comment','zh-topic-comment','intermediate','zh',true),
  ('permanent_lesson','zh-i-aspect-contrast','zh-aspect-contrast','intermediate','zh',true),
  ('permanent_lesson','zh-i-complement-potential','zh-complement-potential','intermediate','zh',true),
  ('permanent_lesson','zh-i-verbs-object-patterns','zh-verbs-object-patterns','intermediate','zh',true),
  ('permanent_lesson','zh-a-register-formal-informal','zh-register-formal-informal','advanced','zh',true),
  ('permanent_lesson','zh-a-polite-requests','zh-polite-requests','advanced','zh',true),
  ('permanent_lesson','zh-a-hedging-certainty','zh-hedging-certainty','advanced','zh',true),
  ('permanent_lesson','zh-a-argument-structure','zh-argument-structure','advanced','zh',true),
  ('permanent_lesson','zh-a-evidence-sources','zh-evidence-sources','advanced','zh',true),
  ('permanent_lesson','zh-a-media-literacy','zh-media-literacy','advanced','zh',true),
  ('permanent_lesson','zh-a-idioms-context','zh-idioms-context','advanced','zh',true),
  ('permanent_lesson','zh-a-four-character-expressions','zh-four-character-expressions','advanced','zh',true),
  ('permanent_lesson','zh-a-nuanced-synonyms','zh-nuanced-synonyms','advanced','zh',true),
  ('permanent_lesson','zh-a-cohesion-reference','zh-cohesion-reference','advanced','zh',true),
  ('permanent_lesson','zh-a-reporting-views','zh-reporting-views','advanced','zh',true),
  ('permanent_lesson','zh-a-formal-email','zh-formal-email','advanced','zh',true),
  ('permanent_lesson','zh-a-workplace-communication','zh-workplace-communication','advanced','zh',true),
  ('permanent_lesson','zh-a-academic-explanation','zh-academic-explanation','advanced','zh',true),
  ('permanent_lesson','zh-a-editing-precision','zh-editing-precision','advanced','zh',true),
  ('permanent_lesson','zh-a-practical-problem-solving','zh-practical-problem-solving','advanced','zh',true),
  ('permanent_lesson','zh-a-cultural-context','zh-cultural-context','advanced','zh',true),
  ('permanent_lesson','zh-a-integrated-reading','zh-integrated-reading','advanced','zh',true),
  ('permanent_lesson','zh-a-independent-expression','zh-independent-expression','advanced','zh',true)
on conflict (activity_type, content_id, language_code)
do update set
  topic_id = excluded.topic_id,
  difficulty = excluded.difficulty,
  is_active = true,
  updated_at = pg_catalog.now();

commit;
