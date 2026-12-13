begin;

-- U3.7 Phase C, tranche 01: add 30 Malay Daily Topics and 30 Applications.
-- Additive catalogue registration only. Do not apply to Staging or Production without explicit approval.
-- Existing sessions, limits, schedules, Discovery rows and inactive catalogue entries are untouched.

insert into private.learning_content_catalog
  (activity_type, content_id, topic_id, difficulty, language_code, is_active)
values
  ('daily_topic', 'ms-topic-u37-i-transport', 'ms-u37-i-transport', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-shopping', 'ms-u37-b-shopping', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-recycling', 'ms-u37-b-recycling', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-phone', 'ms-u37-b-phone', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-hobbies', 'ms-u37-b-hobbies', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-safety', 'ms-u37-b-safety', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-polite-requests', 'ms-u37-b-polite-requests', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-emotions', 'ms-u37-b-emotions', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-appliances', 'ms-u37-b-appliances', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-b-neighbourhood', 'ms-u37-b-neighbourhood', 'beginner', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-reduplication', 'ms-u37-i-reduplication', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-compounds', 'ms-u37-i-compounds', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-verb-valency', 'ms-u37-i-verb-valency', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-auxiliaries', 'ms-u37-i-auxiliaries', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-ke-an', 'ms-u37-i-ke-an', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-particles', 'ms-u37-i-particles', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-indirect-questions', 'ms-u37-i-indirect-questions', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-relative-clauses', 'ms-u37-i-relative-clauses', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-punctuation', 'ms-u37-i-punctuation', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-i-collocations', 'ms-u37-i-collocations', 'intermediate', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-causation', 'ms-u37-a-causation', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-fallacies', 'ms-u37-a-fallacies', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-bias', 'ms-u37-a-bias', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-hedging', 'ms-u37-a-hedging', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-attribution', 'ms-u37-a-attribution', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-data-visualisation', 'ms-u37-a-data-visualisation', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-feasibility', 'ms-u37-a-feasibility', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-report-register', 'ms-u37-a-report-register', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-scope', 'ms-u37-a-scope', 'advanced', 'ms', true),
  ('daily_topic', 'ms-topic-u37-a-concision', 'ms-u37-a-concision', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-i-transport', 'ms-u37-i-transport', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-b-shopping', 'ms-u37-b-shopping', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-recycling', 'ms-u37-b-recycling', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-phone', 'ms-u37-b-phone', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-hobbies', 'ms-u37-b-hobbies', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-safety', 'ms-u37-b-safety', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-polite-requests', 'ms-u37-b-polite-requests', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-emotions', 'ms-u37-b-emotions', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-appliances', 'ms-u37-b-appliances', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-b-neighbourhood', 'ms-u37-b-neighbourhood', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-i-reduplication', 'ms-u37-i-reduplication', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-b-compounds', 'ms-u37-i-compounds', 'beginner', 'ms', true),
  ('daily_application', 'ms-application-u37-i-verb-valency', 'ms-u37-i-verb-valency', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-auxiliaries', 'ms-u37-i-auxiliaries', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-ke-an', 'ms-u37-i-ke-an', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-particles', 'ms-u37-i-particles', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-indirect-questions', 'ms-u37-i-indirect-questions', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-relative-clauses', 'ms-u37-i-relative-clauses', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-punctuation', 'ms-u37-i-punctuation', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-i-collocations', 'ms-u37-i-collocations', 'intermediate', 'ms', true),
  ('daily_application', 'ms-application-u37-a-causation', 'ms-u37-a-causation', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-fallacies', 'ms-u37-a-fallacies', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-bias', 'ms-u37-a-bias', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-hedging', 'ms-u37-a-hedging', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-attribution', 'ms-u37-a-attribution', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-data-visualisation', 'ms-u37-a-data-visualisation', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-feasibility', 'ms-u37-a-feasibility', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-report-register', 'ms-u37-a-report-register', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-scope', 'ms-u37-a-scope', 'advanced', 'ms', true),
  ('daily_application', 'ms-application-u37-a-concision', 'ms-u37-a-concision', 'advanced', 'ms', true)
on conflict do nothing;

do $$
declare
  v_mismatches integer;
begin
  select count(*)
    into v_mismatches
  from (values
    ('daily_topic', 'ms-topic-u37-i-transport', 'ms-u37-i-transport', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-b-shopping', 'ms-u37-b-shopping', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-recycling', 'ms-u37-b-recycling', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-phone', 'ms-u37-b-phone', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-hobbies', 'ms-u37-b-hobbies', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-safety', 'ms-u37-b-safety', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-polite-requests', 'ms-u37-b-polite-requests', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-emotions', 'ms-u37-b-emotions', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-appliances', 'ms-u37-b-appliances', 'beginner'),
    ('daily_topic', 'ms-topic-u37-b-neighbourhood', 'ms-u37-b-neighbourhood', 'beginner'),
    ('daily_topic', 'ms-topic-u37-i-reduplication', 'ms-u37-i-reduplication', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-compounds', 'ms-u37-i-compounds', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-verb-valency', 'ms-u37-i-verb-valency', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-auxiliaries', 'ms-u37-i-auxiliaries', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-ke-an', 'ms-u37-i-ke-an', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-particles', 'ms-u37-i-particles', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-indirect-questions', 'ms-u37-i-indirect-questions', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-relative-clauses', 'ms-u37-i-relative-clauses', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-punctuation', 'ms-u37-i-punctuation', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-i-collocations', 'ms-u37-i-collocations', 'intermediate'),
    ('daily_topic', 'ms-topic-u37-a-causation', 'ms-u37-a-causation', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-fallacies', 'ms-u37-a-fallacies', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-bias', 'ms-u37-a-bias', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-hedging', 'ms-u37-a-hedging', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-attribution', 'ms-u37-a-attribution', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-data-visualisation', 'ms-u37-a-data-visualisation', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-feasibility', 'ms-u37-a-feasibility', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-report-register', 'ms-u37-a-report-register', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-scope', 'ms-u37-a-scope', 'advanced'),
    ('daily_topic', 'ms-topic-u37-a-concision', 'ms-u37-a-concision', 'advanced'),
    ('daily_application', 'ms-application-u37-i-transport', 'ms-u37-i-transport', 'intermediate'),
    ('daily_application', 'ms-application-u37-b-shopping', 'ms-u37-b-shopping', 'beginner'),
    ('daily_application', 'ms-application-u37-b-recycling', 'ms-u37-b-recycling', 'beginner'),
    ('daily_application', 'ms-application-u37-b-phone', 'ms-u37-b-phone', 'beginner'),
    ('daily_application', 'ms-application-u37-b-hobbies', 'ms-u37-b-hobbies', 'beginner'),
    ('daily_application', 'ms-application-u37-b-safety', 'ms-u37-b-safety', 'beginner'),
    ('daily_application', 'ms-application-u37-b-polite-requests', 'ms-u37-b-polite-requests', 'beginner'),
    ('daily_application', 'ms-application-u37-b-emotions', 'ms-u37-b-emotions', 'beginner'),
    ('daily_application', 'ms-application-u37-b-appliances', 'ms-u37-b-appliances', 'beginner'),
    ('daily_application', 'ms-application-u37-b-neighbourhood', 'ms-u37-b-neighbourhood', 'beginner'),
    ('daily_application', 'ms-application-u37-i-reduplication', 'ms-u37-i-reduplication', 'intermediate'),
    ('daily_application', 'ms-application-u37-b-compounds', 'ms-u37-i-compounds', 'beginner'),
    ('daily_application', 'ms-application-u37-i-verb-valency', 'ms-u37-i-verb-valency', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-auxiliaries', 'ms-u37-i-auxiliaries', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-ke-an', 'ms-u37-i-ke-an', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-particles', 'ms-u37-i-particles', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-indirect-questions', 'ms-u37-i-indirect-questions', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-relative-clauses', 'ms-u37-i-relative-clauses', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-punctuation', 'ms-u37-i-punctuation', 'intermediate'),
    ('daily_application', 'ms-application-u37-i-collocations', 'ms-u37-i-collocations', 'intermediate'),
    ('daily_application', 'ms-application-u37-a-causation', 'ms-u37-a-causation', 'advanced'),
    ('daily_application', 'ms-application-u37-a-fallacies', 'ms-u37-a-fallacies', 'advanced'),
    ('daily_application', 'ms-application-u37-a-bias', 'ms-u37-a-bias', 'advanced'),
    ('daily_application', 'ms-application-u37-a-hedging', 'ms-u37-a-hedging', 'advanced'),
    ('daily_application', 'ms-application-u37-a-attribution', 'ms-u37-a-attribution', 'advanced'),
    ('daily_application', 'ms-application-u37-a-data-visualisation', 'ms-u37-a-data-visualisation', 'advanced'),
    ('daily_application', 'ms-application-u37-a-feasibility', 'ms-u37-a-feasibility', 'advanced'),
    ('daily_application', 'ms-application-u37-a-report-register', 'ms-u37-a-report-register', 'advanced'),
    ('daily_application', 'ms-application-u37-a-scope', 'ms-u37-a-scope', 'advanced'),
    ('daily_application', 'ms-application-u37-a-concision', 'ms-u37-a-concision', 'advanced')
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
    raise exception 'U3.7 Malay Daily Learning catalogue verification failed: % mismatched rows', v_mismatches;
  end if;
end;
$$;

commit;
