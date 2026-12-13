begin;

-- U3.7 Phase C, tranche 02: add 30 further Malay Daily Topics and 30 Applications.
-- Additive catalogue registration only. Do not apply to Staging or Production without explicit approval.
-- Existing sessions, limits, schedules, Discovery rows and inactive catalogue entries are untouched.

insert into private.learning_content_catalog
  (activity_type, content_id, topic_id, difficulty, language_code, is_active)
values
  ('daily_topic', 'ms-topic-u37-b-invitations', 'ms-u37-b-invitations', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-forms', 'ms-u37-b-forms', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-calendar', 'ms-u37-b-calendar', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-lost-property', 'ms-u37-b-lost-property', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-condition', 'ms-u37-b-condition', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-clarification', 'ms-u37-b-clarification', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-sequence', 'ms-u37-b-sequence', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-allergies', 'ms-u37-b-allergies', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-building-location', 'ms-u37-b-building-location', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-simple-instructions', 'ms-u37-b-simple-instructions', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-negation', 'ms-u37-i-negation', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-copulas', 'ms-u37-i-copulas', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-inversion', 'ms-u37-i-inversion', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-subordinators', 'ms-u37-i-subordinators', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-di-spelling', 'ms-u37-i-di-spelling', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-hyphen', 'ms-u37-i-hyphen', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-demonstratives', 'ms-u37-i-demonstratives', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-causal-connectors', 'ms-u37-i-causal-connectors', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-passive-forms', 'ms-u37-i-passive-forms', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-time-connectors', 'ms-u37-i-time-connectors', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-evidence-hierarchy', 'ms-u37-a-evidence-hierarchy', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-sampling-bias', 'ms-u37-a-sampling-bias', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-confounders', 'ms-u37-a-confounders', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-inclusive-language', 'ms-u37-a-inclusive-language', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-claim-evidence', 'ms-u37-a-claim-evidence', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-counterfactual', 'ms-u37-a-counterfactual', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-conflicting-sources', 'ms-u37-a-conflicting-sources', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-executive-summary', 'ms-u37-a-executive-summary', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-parallelism', 'ms-u37-a-parallelism', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-terminology', 'ms-u37-a-terminology', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-b-invitations', 'ms-u37-b-invitations', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-forms', 'ms-u37-b-forms', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-calendar', 'ms-u37-b-calendar', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-lost-property', 'ms-u37-b-lost-property', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-condition', 'ms-u37-b-condition', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-clarification', 'ms-u37-b-clarification', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-sequence', 'ms-u37-b-sequence', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-allergies', 'ms-u37-b-allergies', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-building-location', 'ms-u37-b-building-location', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-simple-instructions', 'ms-u37-b-simple-instructions', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-i-negation', 'ms-u37-i-negation', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-copulas', 'ms-u37-i-copulas', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-inversion', 'ms-u37-i-inversion', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-subordinators', 'ms-u37-i-subordinators', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-di-spelling', 'ms-u37-i-di-spelling', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-hyphen', 'ms-u37-i-hyphen', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-demonstratives', 'ms-u37-i-demonstratives', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-causal-connectors', 'ms-u37-i-causal-connectors', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-passive-forms', 'ms-u37-i-passive-forms', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-time-connectors', 'ms-u37-i-time-connectors', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-a-evidence-hierarchy', 'ms-u37-a-evidence-hierarchy', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-sampling-bias', 'ms-u37-a-sampling-bias', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-confounders', 'ms-u37-a-confounders', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-inclusive-language', 'ms-u37-a-inclusive-language', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-claim-evidence', 'ms-u37-a-claim-evidence', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-counterfactual', 'ms-u37-a-counterfactual', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-conflicting-sources', 'ms-u37-a-conflicting-sources', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-executive-summary', 'ms-u37-a-executive-summary', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-parallelism', 'ms-u37-a-parallelism', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-terminology', 'ms-u37-a-terminology', 'advanced', 'ms', true)
on conflict do nothing;

do $$
declare
  v_mismatches integer;
begin
  select count(*)
    into v_mismatches
  from (values
    ('daily_topic', 'ms-topic-u37-b-invitations', 'ms-u37-b-invitations', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-forms', 'ms-u37-b-forms', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-calendar', 'ms-u37-b-calendar', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-lost-property', 'ms-u37-b-lost-property', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-condition', 'ms-u37-b-condition', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-clarification', 'ms-u37-b-clarification', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-sequence', 'ms-u37-b-sequence', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-allergies', 'ms-u37-b-allergies', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-building-location', 'ms-u37-b-building-location', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-simple-instructions', 'ms-u37-b-simple-instructions', 'beginner'),
    ('daily_topic', 'ms-topic-u37-i-negation', 'ms-u37-i-negation', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-copulas', 'ms-u37-i-copulas', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-inversion', 'ms-u37-i-inversion', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-subordinators', 'ms-u37-i-subordinators', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-di-spelling', 'ms-u37-i-di-spelling', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-hyphen', 'ms-u37-i-hyphen', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-demonstratives', 'ms-u37-i-demonstratives', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-causal-connectors', 'ms-u37-i-causal-connectors', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-passive-forms', 'ms-u37-i-passive-forms', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-time-connectors', 'ms-u37-i-time-connectors', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-a-evidence-hierarchy', 'ms-u37-a-evidence-hierarchy', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-sampling-bias', 'ms-u37-a-sampling-bias', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-confounders', 'ms-u37-a-confounders', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-inclusive-language', 'ms-u37-a-inclusive-language', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-claim-evidence', 'ms-u37-a-claim-evidence', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-counterfactual', 'ms-u37-a-counterfactual', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-conflicting-sources', 'ms-u37-a-conflicting-sources', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-executive-summary', 'ms-u37-a-executive-summary', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-parallelism', 'ms-u37-a-parallelism', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-terminology', 'ms-u37-a-terminology', 'advanced'),
    ('daily_application', 'ms-application-u37-b-invitations', 'ms-u37-b-invitations', 'beginner'),
    ('daily_application', 'ms-application-u37-b-forms', 'ms-u37-b-forms', 'beginner'),
    ('daily_application', 'ms-application-u37-b-calendar', 'ms-u37-b-calendar', 'beginner'),
    ('daily_application', 'ms-application-u37-b-lost-property', 'ms-u37-b-lost-property', 'beginner'),
    ('daily_application', 'ms-application-u37-b-condition', 'ms-u37-b-condition', 'beginner'),
    ('daily_application', 'ms-application-u37-b-clarification', 'ms-u37-b-clarification', 'beginner'),
    ('daily_application', 'ms-application-u37-b-sequence', 'ms-u37-b-sequence', 'beginner'),
    ('daily_application', 'ms-application-u37-b-allergies', 'ms-u37-b-allergies', 'beginner'),
    ('daily_application', 'ms-application-u37-b-building-location', 'ms-u37-b-building-location', 'beginner'),
    ('daily_application', 'ms-application-u37-b-simple-instructions', 'ms-u37-b-simple-instructions', 'beginner'),
    ('daily_application', 'ms-application-u37-i-negation', 'ms-u37-i-negation', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-copulas', 'ms-u37-i-copulas', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-inversion', 'ms-u37-i-inversion', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-subordinators', 'ms-u37-i-subordinators', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-di-spelling', 'ms-u37-i-di-spelling', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-hyphen', 'ms-u37-i-hyphen', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-demonstratives', 'ms-u37-i-demonstratives', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-causal-connectors', 'ms-u37-i-causal-connectors', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-passive-forms', 'ms-u37-i-passive-forms', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-time-connectors', 'ms-u37-i-time-connectors', 'intermediate'),
    ('daily_application', 'ms-application-u37-a-evidence-hierarchy', 'ms-u37-a-evidence-hierarchy', 'advanced'),
    ('daily_application', 'ms-application-u37-a-sampling-bias', 'ms-u37-a-sampling-bias', 'advanced'),
    ('daily_application', 'ms-application-u37-a-confounders', 'ms-u37-a-confounders', 'advanced'),
    ('daily_application', 'ms-application-u37-a-inclusive-language', 'ms-u37-a-inclusive-language', 'advanced'),
    ('daily_application', 'ms-application-u37-a-claim-evidence', 'ms-u37-a-claim-evidence', 'advanced'),
    ('daily_application', 'ms-application-u37-a-counterfactual', 'ms-u37-a-counterfactual', 'advanced'),
    ('daily_application', 'ms-application-u37-a-conflicting-sources', 'ms-u37-a-conflicting-sources', 'advanced'),
    ('daily_application', 'ms-application-u37-a-executive-summary', 'ms-u37-a-executive-summary', 'advanced'),
    ('daily_application', 'ms-application-u37-a-parallelism', 'ms-u37-a-parallelism', 'advanced'),
    ('daily_application', 'ms-application-u37-a-terminology', 'ms-u37-a-terminology', 'advanced')
  ) as expected(activity_type, content_id, topic_id, difficulty)
  left join private.learning_content_catalog c
    on c.activity_type = expected.activity_type
   and c.content_id = expected.content_id
   and c.language_code = 'ms'
  where c.content_id is null
     or c.topic_id is distinct from expected.topic_id
     or c.difficulty is distinct from expected.difficulty
     or c.is_active is distinct from true;

  if v_mismatches <> 0 then
    raise exception 'U3.7 Malay Daily Learning tranche 02 verification failed: % mismatched rows', v_mismatches;
  end if;
end;
$$;

commit;
