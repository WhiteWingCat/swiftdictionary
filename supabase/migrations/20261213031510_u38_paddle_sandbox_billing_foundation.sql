-- U3.8 Paddle sandbox billing foundation.
-- Applied to Staging as migration version 20261213031510.
-- Private billing records are inaccessible to browser roles; server-only RPCs are explicitly granted.

create table private.paddle_customers (
  environment text not null check (environment in ('sandbox','live')),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id text not null check (customer_id ~ '^ctm_[a-z0-9]{26}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (environment, user_id),
  unique (environment, customer_id)
);

create table private.paddle_subscriptions (
  environment text not null check (environment in ('sandbox','live')),
  subscription_id text not null check (subscription_id ~ '^sub_[a-z0-9]{26}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id text not null,
  status text not null check (status in ('active','canceled','past_due','paused','trialing','expired','unknown')),
  price_id text not null check (price_id ~ '^pri_[a-z0-9]{26}$'),
  product_id text,
  price_key text not null,
  price_version integer not null check (price_version > 0),
  currency_code text not null check (currency_code ~ '^[A-Z]{3}$'),
  unit_price_minor bigint not null check (unit_price_minor > 0),
  billing_interval text not null check (billing_interval = 'month'),
  billing_interval_count integer not null check (billing_interval_count = 1),
  current_period_start timestamptz,
  current_period_end timestamptz,
  scheduled_change_at timestamptz,
  last_event_occurred_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (environment, subscription_id),
  foreign key (environment, customer_id)
    references private.paddle_customers(environment, customer_id)
    on delete cascade,
  constraint paddle_subscription_period_order
    check (current_period_end is null or current_period_start is null or current_period_end > current_period_start)
);

create index paddle_subscriptions_user_idx
  on private.paddle_subscriptions(environment, user_id, status, current_period_end);

create unique index paddle_one_open_subscription_per_user
  on private.paddle_subscriptions(environment, user_id)
  where status in ('active','past_due','paused','trialing');

create table private.paddle_webhook_events (
  environment text not null check (environment in ('sandbox','live')),
  event_id text not null check (event_id ~ '^evt_[a-z0-9]{26}$'),
  notification_id text,
  event_type text not null,
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_status text not null default 'received'
    check (processing_status in ('received','processed','ignored','failed')),
  failure_code text,
  user_id uuid references auth.users(id) on delete set null,
  subscription_id text,
  customer_id text,
  primary key (environment, event_id)
);

create index paddle_webhook_events_received_idx
  on private.paddle_webhook_events(environment, received_at desc);

create table private.paddle_checkout_attempts (
  environment text not null check (environment = 'sandbox'),
  attempt_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  price_id text not null check (price_id ~ '^pri_[a-z0-9]{26}$'),
  status text not null check (status in ('creating','pending','unknown','failed','expired')),
  transaction_id text,
  checkout_url text,
  failure_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz,
  primary key (environment, attempt_id)
);

create unique index paddle_one_open_checkout_per_user
  on private.paddle_checkout_attempts(environment, user_id)
  where status in ('creating','pending','unknown');

create index paddle_checkout_attempts_expiry_idx
  on private.paddle_checkout_attempts(expires_at)
  where status = 'pending';

alter table private.paddle_customers enable row level security;
alter table private.paddle_subscriptions enable row level security;
alter table private.paddle_webhook_events enable row level security;
alter table private.paddle_checkout_attempts enable row level security;

revoke all on table private.paddle_customers from public, anon, authenticated;
revoke all on table private.paddle_subscriptions from public, anon, authenticated;
revoke all on table private.paddle_webhook_events from public, anon, authenticated;
revoke all on table private.paddle_checkout_attempts from public, anon, authenticated;
grant usage on schema private to service_role;
grant all on table private.paddle_customers to service_role;
grant all on table private.paddle_subscriptions to service_role;
grant all on table private.paddle_webhook_events to service_role;
grant all on table private.paddle_checkout_attempts to service_role;

create or replace function public.reserve_paddle_checkout(
  p_attempt_id uuid, p_user_id uuid, p_environment text, p_price_id text
)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_attempt private.paddle_checkout_attempts%rowtype;
  v_existing private.paddle_checkout_attempts%rowtype;
begin
  if p_user_id is null or p_attempt_id is null then
    raise exception 'invalid_checkout_identity' using errcode = '22023';
  end if;
  if p_environment <> 'sandbox' then
    raise exception 'sandbox_only' using errcode = '42501';
  end if;
  if p_price_id is null or p_price_id !~ '^pri_[a-z0-9]{26}$' then
    raise exception 'invalid_sandbox_price' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_environment || ':' || p_user_id::text, 0)
  );

  update private.paddle_checkout_attempts
     set status = 'expired', checkout_url = null, updated_at = pg_catalog.now()
   where environment = p_environment and user_id = p_user_id
     and status = 'pending' and expires_at <= pg_catalog.now();

  update private.paddle_checkout_attempts
     set status = 'unknown', checkout_url = null,
         failure_code = 'checkout_creation_timeout_requires_reconciliation',
         updated_at = pg_catalog.now()
   where environment = p_environment and user_id = p_user_id
     and status = 'creating' and created_at < pg_catalog.now() - interval '2 minutes';

  select * into v_attempt from private.paddle_checkout_attempts
   where environment = p_environment and attempt_id = p_attempt_id for update;
  if found then
    if v_attempt.user_id <> p_user_id then
      raise exception 'checkout_attempt_owner_mismatch' using errcode = '42501';
    end if;
    if v_attempt.status = 'pending' and v_attempt.checkout_url is not null then
      return pg_catalog.jsonb_build_object(
        'status','pending','checkout_url',v_attempt.checkout_url,'transaction_id',v_attempt.transaction_id
      );
    end if;
    return pg_catalog.jsonb_build_object('status',v_attempt.status,'failure_code',v_attempt.failure_code);
  end if;

  if exists (
    select 1 from public.user_entitlements e
     where e.user_id = p_user_id and e.plan_code = 'premium' and e.status = 'active'
       and (e.valid_from is null or e.valid_from <= pg_catalog.now())
       and (e.valid_until is null or e.valid_until > pg_catalog.now())
  ) then return pg_catalog.jsonb_build_object('status','already_premium'); end if;

  if exists (
    select 1 from private.paddle_subscriptions s
     where s.environment = p_environment and s.user_id = p_user_id
       and s.status in ('active','past_due','paused','trialing')
  ) then return pg_catalog.jsonb_build_object('status','subscription_exists'); end if;

  select * into v_existing from private.paddle_checkout_attempts
   where environment = p_environment and user_id = p_user_id
     and status in ('creating','pending','unknown')
   order by created_at desc limit 1 for update;
  if found then
    return pg_catalog.jsonb_build_object(
      'status',v_existing.status,
      'checkout_url',case when v_existing.status = 'pending' then v_existing.checkout_url else null end,
      'failure_code',v_existing.failure_code
    );
  end if;

  insert into private.paddle_checkout_attempts(environment,attempt_id,user_id,price_id,status)
  values (p_environment,p_attempt_id,p_user_id,p_price_id,'creating');
  return pg_catalog.jsonb_build_object('status','reserved');
end;
$function$;

create or replace function public.complete_paddle_checkout(
  p_attempt_id uuid, p_user_id uuid, p_environment text, p_transaction_id text, p_checkout_url text
)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare v_count integer;
begin
  if p_environment <> 'sandbox' or p_transaction_id is null
     or p_transaction_id !~ '^txn_[a-z0-9]{26}$'
     or p_checkout_url is null or p_checkout_url !~ '^https://'
  then raise exception 'invalid_checkout_completion' using errcode = '22023'; end if;

  update private.paddle_checkout_attempts
     set status = 'pending', transaction_id = p_transaction_id, checkout_url = p_checkout_url,
         expires_at = pg_catalog.now() + interval '20 minutes', updated_at = pg_catalog.now(),
         failure_code = null
   where environment = p_environment and attempt_id = p_attempt_id
     and user_id = p_user_id and status = 'creating';
  get diagnostics v_count = row_count;
  if v_count <> 1 then raise exception 'checkout_attempt_not_reserved' using errcode = 'P0002'; end if;
  return pg_catalog.jsonb_build_object('status','pending','checkout_url',p_checkout_url);
end;
$function$;

create or replace function public.fail_paddle_checkout(
  p_attempt_id uuid, p_user_id uuid, p_environment text, p_status text, p_failure_code text
)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
begin
  if p_environment <> 'sandbox' or p_status not in ('failed','unknown') then
    raise exception 'invalid_checkout_failure_state' using errcode = '22023';
  end if;
  update private.paddle_checkout_attempts
     set status = p_status, checkout_url = null,
         failure_code = left(coalesce(p_failure_code,'checkout_failed'),80), updated_at = pg_catalog.now()
   where environment = p_environment and attempt_id = p_attempt_id
     and user_id = p_user_id and status = 'creating';
  return pg_catalog.jsonb_build_object('updated',found);
end;
$function$;

create or replace function public.get_paddle_customer_for_billing(p_user_id uuid, p_environment text)
returns jsonb language sql security definer set search_path = ''
as $function$
  select case when c.customer_id is null then null else
    pg_catalog.jsonb_build_object(
      'customer_id',c.customer_id,
      'subscription_ids',coalesce(
        (select pg_catalog.jsonb_agg(s.subscription_id order by s.created_at desc)
           from private.paddle_subscriptions s
          where s.environment = c.environment and s.user_id = c.user_id
            and s.status in ('active','past_due','paused')),
        '[]'::jsonb
      )
    ) end
  from private.paddle_customers c
  where c.environment = p_environment and c.user_id = p_user_id;
$function$;

create or replace function public.apply_paddle_subscription_event(
  p_environment text, p_event jsonb, p_expected_price_id text, p_expected_price_key text,
  p_expected_price_version integer, p_expected_currency text, p_expected_amount_minor bigint
)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
  v_event_id text; v_notification_id text; v_event_type text; v_occurred_at timestamptz;
  v_data jsonb; v_item jsonb; v_price jsonb; v_user_id uuid; v_customer_id text;
  v_subscription_id text; v_status text; v_price_id text; v_product_id text;
  v_currency text; v_amount bigint; v_interval text; v_interval_count integer;
  v_period_start timestamptz; v_period_end timestamptz; v_scheduled_change timestamptz;
  v_existing private.paddle_subscriptions%rowtype; v_other_subscription text;
  v_event_inserted text; v_entitlement_status text; v_result jsonb;
begin
  if p_environment not in ('sandbox','live') then
    raise exception 'invalid_billing_environment' using errcode = '22023';
  end if;
  v_event_id := p_event->>'event_id';
  v_notification_id := p_event->>'notification_id';
  v_event_type := p_event->>'event_type';
  v_occurred_at := nullif(p_event->>'occurred_at','')::timestamptz;
  v_data := p_event->'data';
  if v_event_id is null or v_event_id !~ '^evt_[a-z0-9]{26}$'
     or v_event_type is null or v_occurred_at is null
     or jsonb_typeof(v_data) <> 'object'
  then raise exception 'invalid_paddle_event_envelope' using errcode = '22023'; end if;

  insert into private.paddle_webhook_events(environment,event_id,notification_id,event_type,occurred_at)
  values (p_environment,v_event_id,v_notification_id,v_event_type,v_occurred_at)
  on conflict (environment,event_id) do nothing
  returning event_id into v_event_inserted;
  if v_event_inserted is null then return pg_catalog.jsonb_build_object('status','duplicate'); end if;

  if v_event_type not in ('subscription.created','subscription.updated','subscription.canceled') then
    update private.paddle_webhook_events set processing_status='ignored',processed_at=pg_catalog.now()
     where environment=p_environment and event_id=v_event_id;
    return pg_catalog.jsonb_build_object('status','ignored','event_type',v_event_type);
  end if;

  v_subscription_id := v_data->>'id';
  v_customer_id := v_data->>'customer_id';
  v_status := v_data->>'status';
  begin v_user_id := nullif(v_data->'custom_data'->>'swift_user_id','')::uuid;
  exception when others then raise exception 'invalid_subscription_user_mapping' using errcode='22023'; end;

  if v_subscription_id is null or v_subscription_id !~ '^sub_[a-z0-9]{26}$'
     or v_customer_id is null or v_customer_id !~ '^ctm_[a-z0-9]{26}$'
     or v_user_id is null or v_status is null
     or v_status not in ('active','canceled','past_due','paused','trialing')
  then raise exception 'invalid_subscription_identity_or_status' using errcode='22023'; end if;

  if jsonb_typeof(v_data->'items') <> 'array' or jsonb_array_length(v_data->'items') <> 1 then
    raise exception 'unsupported_subscription_item_count' using errcode='22023';
  end if;
  v_item := v_data->'items'->0; v_price := v_item->'price';
  v_price_id := v_price->>'id'; v_product_id := v_price->>'product_id';
  v_currency := v_price->>'currency_code';
  v_amount := nullif(v_price->'unit_price'->>'amount','')::bigint;
  v_interval := v_price->'billing_cycle'->>'interval';
  v_interval_count := nullif(v_price->'billing_cycle'->>'interval_count','')::integer;

  if v_price_id is null or v_price_id <> p_expected_price_id
     or p_expected_price_key is null or p_expected_price_key <> 'sandbox-test-monthly-v1'
     or p_expected_price_version <> 1
     or v_currency is distinct from p_expected_currency
     or v_amount is distinct from p_expected_amount_minor
     or v_interval is distinct from 'month' or v_interval_count is distinct from 1
     or coalesce((v_item->>'quantity')::integer,0) <> 1
  then raise exception 'subscription_price_not_approved_for_sandbox' using errcode='42501'; end if;

  v_period_start := nullif(v_data->'current_billing_period'->>'starts_at','')::timestamptz;
  v_period_end := nullif(v_data->'current_billing_period'->>'ends_at','')::timestamptz;
  v_scheduled_change := nullif(v_data->'scheduled_change'->>'effective_at','')::timestamptz;
  if v_status='active' and (v_period_start is null or v_period_end is null) then
    raise exception 'active_subscription_missing_billing_period' using errcode='22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_environment||':'||v_subscription_id,0));
  if not exists (select 1 from auth.users u where u.id=v_user_id) then
    raise exception 'subscription_user_not_found' using errcode='23503';
  end if;
  if exists (
    select 1 from private.paddle_customers c
     where c.environment=p_environment
       and (c.user_id=v_user_id or c.customer_id=v_customer_id)
       and (c.user_id<>v_user_id or c.customer_id<>v_customer_id)
  ) then raise exception 'paddle_customer_mapping_conflict' using errcode='23505'; end if;

  insert into private.paddle_customers(environment,user_id,customer_id)
  values(p_environment,v_user_id,v_customer_id)
  on conflict(environment,user_id) do update set updated_at=pg_catalog.now()
  where private.paddle_customers.customer_id=excluded.customer_id;
  if not found then raise exception 'paddle_customer_mapping_conflict' using errcode='23505'; end if;

  select * into v_existing from private.paddle_subscriptions
   where environment=p_environment and subscription_id=v_subscription_id for update;
  if found and v_existing.user_id<>v_user_id then
    raise exception 'paddle_subscription_owner_conflict' using errcode='23505';
  end if;
  if found and v_occurred_at<=v_existing.last_event_occurred_at then
    update private.paddle_webhook_events set processing_status='ignored',processed_at=pg_catalog.now(),
      user_id=v_user_id,subscription_id=v_subscription_id,customer_id=v_customer_id,failure_code='stale_event'
     where environment=p_environment and event_id=v_event_id;
    return pg_catalog.jsonb_build_object('status','stale');
  end if;

  if v_status='active' and v_period_end<=pg_catalog.now() then v_status:='expired'; end if;
  if v_status in ('active','past_due','paused','trialing') then
    select s.subscription_id into v_other_subscription from private.paddle_subscriptions s
     where s.environment=p_environment and s.user_id=v_user_id and s.subscription_id<>v_subscription_id
       and s.status in ('active','past_due','paused','trialing') limit 1;
    if v_other_subscription is not null then
      update private.paddle_webhook_events set processing_status='failed',processed_at=pg_catalog.now(),
        user_id=v_user_id,subscription_id=v_subscription_id,customer_id=v_customer_id,
        failure_code='multiple_active_subscriptions_require_review'
       where environment=p_environment and event_id=v_event_id;
      return pg_catalog.jsonb_build_object('status','failed','code','multiple_active_subscriptions_require_review');
    end if;
  end if;

  insert into private.paddle_subscriptions(
    environment,subscription_id,user_id,customer_id,status,price_id,product_id,price_key,price_version,
    currency_code,unit_price_minor,billing_interval,billing_interval_count,current_period_start,
    current_period_end,scheduled_change_at,last_event_occurred_at
  ) values (
    p_environment,v_subscription_id,v_user_id,v_customer_id,v_status,v_price_id,v_product_id,
    p_expected_price_key,p_expected_price_version,v_currency,v_amount,'month',1,v_period_start,
    v_period_end,v_scheduled_change,v_occurred_at
  ) on conflict(environment,subscription_id) do update set
    status=excluded.status,price_id=excluded.price_id,product_id=excluded.product_id,
    price_key=excluded.price_key,price_version=excluded.price_version,currency_code=excluded.currency_code,
    unit_price_minor=excluded.unit_price_minor,current_period_start=excluded.current_period_start,
    current_period_end=excluded.current_period_end,scheduled_change_at=excluded.scheduled_change_at,
    last_event_occurred_at=excluded.last_event_occurred_at,updated_at=pg_catalog.now();

  update private.paddle_webhook_events set processing_status='processed',processed_at=pg_catalog.now(),
    user_id=v_user_id,subscription_id=v_subscription_id,customer_id=v_customer_id
   where environment=p_environment and event_id=v_event_id;

  if v_status='active' and v_period_end>pg_catalog.now() then
    v_entitlement_status:='active';
    insert into public.user_entitlements(user_id,plan_code,status,valid_from,valid_until,source)
    values(v_user_id,'premium','active',v_period_start,v_period_end,'payment_provider')
    on conflict(user_id) do update set plan_code='premium',status='active',
      valid_from=excluded.valid_from,valid_until=excluded.valid_until,source='payment_provider',
      updated_at=pg_catalog.now()
    where public.user_entitlements.source in ('default','payment_provider');
  else
    v_entitlement_status:=case when v_status in ('expired','canceled') then 'expired' else 'inactive' end;
    update public.user_entitlements set status=v_entitlement_status,
      valid_until=coalesce(v_period_end,valid_until),updated_at=pg_catalog.now()
     where user_id=v_user_id and source='payment_provider';
  end if;
  return pg_catalog.jsonb_build_object('status','processed','subscription_status',v_status,
    'entitlement_status',v_entitlement_status);
end;
$function$;

revoke all on function public.reserve_paddle_checkout(uuid,uuid,text,text) from public,anon,authenticated;
revoke all on function public.complete_paddle_checkout(uuid,uuid,text,text,text) from public,anon,authenticated;
revoke all on function public.fail_paddle_checkout(uuid,uuid,text,text,text) from public,anon,authenticated;
revoke all on function public.get_paddle_customer_for_billing(uuid,text) from public,anon,authenticated;
revoke all on function public.apply_paddle_subscription_event(text,jsonb,text,text,integer,text,bigint) from public,anon,authenticated;
grant execute on function public.reserve_paddle_checkout(uuid,uuid,text,text) to service_role;
grant execute on function public.complete_paddle_checkout(uuid,uuid,text,text,text) to service_role;
grant execute on function public.fail_paddle_checkout(uuid,uuid,text,text,text) to service_role;
grant execute on function public.get_paddle_customer_for_billing(uuid,text) to service_role;
grant execute on function public.apply_paddle_subscription_event(text,jsonb,text,text,integer,text,bigint) to service_role;

comment on table private.paddle_customers is 'Minimal Paddle customer-to-SwiftDictionary user mapping. No payment instrument data is stored.';
comment on table private.paddle_subscriptions is 'Minimal subscription state mirror for access checks; provider is Paddle.';
comment on table private.paddle_webhook_events is 'Paddle event idempotency ledger. Raw webhook payloads and secrets are deliberately not retained.';
comment on table private.paddle_checkout_attempts is 'Sandbox-only checkout attempt lock and reconciliation record; protects against duplicate transactions.';
