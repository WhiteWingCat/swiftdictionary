begin;

alter table private.translation_worker_settings
  drop constraint if exists translation_worker_settings_daily_budget_check;

alter table private.translation_worker_settings
  add constraint translation_worker_settings_daily_budget_check
  check (daily_budget between 0 and 9000);

comment on constraint translation_worker_settings_daily_budget_check
  on private.translation_worker_settings
  is 'Allows bounded staging translation runs for large language-expansion inventories; runtime default remains operator-controlled.';

commit;
