-- U3.11 bounded operational controls for the local, no-API translation worker.
-- Defaults are fail-closed; the private settings are changed only by trusted operators.
begin;

create table if not exists private.translation_worker_settings (
 singleton boolean primary key default true check(singleton),
 local_worker_enabled boolean not null default false,
 source_enqueue_enabled boolean not null default false,
 daily_budget integer not null default 0 check(daily_budget between 0 and 50),
 updated_at timestamptz not null default now()
);

insert into private.translation_worker_settings(singleton,local_worker_enabled,source_enqueue_enabled,daily_budget)
values(true,false,false,0)
on conflict(singleton) do nothing;

alter table private.translation_worker_settings enable row level security;
revoke all on private.translation_worker_settings from public,anon,authenticated,service_role;

create or replace function public.u311_get_translation_worker_settings()
returns jsonb
language sql stable security definer set search_path=''
as $function$
 select pg_catalog.jsonb_build_object(
  'local_worker_enabled',s.local_worker_enabled,
  'source_enqueue_enabled',s.source_enqueue_enabled,
  'daily_budget',s.daily_budget,
  'updated_at',s.updated_at
 )
 from private.translation_worker_settings s
 where s.singleton;
$function$;

revoke all on function public.u311_get_translation_worker_settings() from public,anon,authenticated;
grant execute on function public.u311_get_translation_worker_settings() to service_role;

commit;
