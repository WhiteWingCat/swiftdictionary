create or replace function public.apply_paddle_subscription_event(
  p_environment text, p_event jsonb, p_expected_price_id text, p_expected_price_key text,
  p_expected_price_version integer, p_expected_currency text, p_expected_amount_minor bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_event_id text;
  v_claimed text;
begin
  if p_environment <> 'sandbox' then
    raise exception 'sandbox_only' using errcode = '42501';
  end if;
  v_event_id := p_event->>'event_id';
  if v_event_id is null or v_event_id !~ '^evt_[a-z0-9]{26}$'
     or (p_event->>'event_type') is null
     or nullif(p_event->>'occurred_at','') is null
     or coalesce(jsonb_typeof(p_event->'data'),'') <> 'object' then
    raise exception 'invalid_paddle_event_envelope' using errcode = '22023';
  end if;

  insert into private.paddle_webhook_events(
    environment,event_id,notification_id,event_type,occurred_at
  )
  values(
    p_environment,v_event_id,p_event->>'notification_id',
    p_event->>'event_type',(p_event->>'occurred_at')::timestamptz
  )
  on conflict(environment,event_id) do update
    set processing_status='received',
        processed_at=null,
        failure_code=null,
        received_at=pg_catalog.now()
    where private.paddle_webhook_events.processing_status='failed'
  returning event_id into v_claimed;

  if v_claimed is null then
    return pg_catalog.jsonb_build_object('status','duplicate');
  end if;

  delete from private.paddle_webhook_events
   where environment=p_environment and event_id=v_event_id;

  return public.apply_paddle_subscription_event_core(
    p_environment,p_event,p_expected_price_id,p_expected_price_key,
    p_expected_price_version,p_expected_currency,p_expected_amount_minor
  );
end;
$function$;


create or replace function public.apply_paddle_subscription_event_core(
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
  if p_environment <> 'sandbox' then
    raise exception 'sandbox_only' using errcode = '42501';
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

  if v_event_type not in ('subscription.created','subscription.updated','subscription.activated','subscription.canceled','subscription.past_due','subscription.paused','subscription.resumed','subscription.trialing') then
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
revoke all on function public.apply_paddle_subscription_event(text,jsonb,text,text,integer,text,bigint) from public,anon,authenticated;
grant execute on function public.apply_paddle_subscription_event(text,jsonb,text,text,integer,text,bigint) to service_role;
revoke all on function public.apply_paddle_subscription_event_core(text,jsonb,text,text,integer,text,bigint) from public,anon,authenticated;
grant execute on function public.apply_paddle_subscription_event_core(text,jsonb,text,text,integer,text,bigint) to service_role;
