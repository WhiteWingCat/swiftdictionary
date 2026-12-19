-- U3.11 raises the closed-by-default local worker capacity for large course batches.
-- The actual Staging budget remains operator-controlled and unchanged by this migration.
begin;

alter table private.translation_worker_settings
  drop constraint if exists translation_worker_settings_daily_budget_check;

alter table private.translation_worker_settings
  add constraint translation_worker_settings_daily_budget_check
  check (daily_budget between 0 and 500);

commit;
