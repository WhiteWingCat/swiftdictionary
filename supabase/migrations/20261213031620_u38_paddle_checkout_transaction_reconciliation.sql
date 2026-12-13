create or replace function public.reserve_paddle_checkout(
  p_attempt_id uuid,
  p_user_id uuid,
  p_environment text,
  p_price_id text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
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
     set status='expired',checkout_url=null,updated_at=pg_catalog.now()
   where environment=p_environment and user_id=p_user_id
     and status='pending' and expires_at<=pg_catalog.now();
  update private.paddle_checkout_attempts
     set status='unknown',checkout_url=null,
         failure_code='checkout_creation_timeout_requires_reconciliation',
         updated_at=pg_catalog.now()
   where environment=p_environment and user_id=p_user_id
     and status='creating' and created_at<pg_catalog.now()-interval '2 minutes';

  select * into v_attempt from private.paddle_checkout_attempts
   where environment=p_environment and attempt_id=p_attempt_id for update;
  if found then
    if v_attempt.user_id<>p_user_id then
      raise exception 'checkout_attempt_owner_mismatch' using errcode='42501';
    end if;
    if v_attempt.status='pending' and v_attempt.transaction_id is not null then
      return pg_catalog.jsonb_build_object('status','pending','transaction_id',v_attempt.transaction_id);
    end if;
    return pg_catalog.jsonb_build_object('status',v_attempt.status,'failure_code',v_attempt.failure_code);
  end if;

  if exists (
    select 1 from public.user_entitlements e where e.user_id=p_user_id
      and e.plan_code='premium' and e.status='active'
      and (e.valid_from is null or e.valid_from<=pg_catalog.now())
      and (e.valid_until is null or e.valid_until>pg_catalog.now())
  ) then return pg_catalog.jsonb_build_object('status','already_premium'); end if;

  if exists (
    select 1 from private.paddle_subscriptions s where s.environment=p_environment
      and s.user_id=p_user_id and s.status in ('active','past_due','paused','trialing')
  ) then return pg_catalog.jsonb_build_object('status','subscription_exists'); end if;

  select * into v_existing from private.paddle_checkout_attempts
   where environment=p_environment and user_id=p_user_id
     and status in ('creating','pending','unknown')
   order by created_at desc limit 1 for update;
  if found then
    return pg_catalog.jsonb_build_object(
      'status',v_existing.status,
      'transaction_id',case when v_existing.status='pending' then v_existing.transaction_id else null end,
      'failure_code',v_existing.failure_code
    );
  end if;

  insert into private.paddle_checkout_attempts(environment,attempt_id,user_id,price_id,status)
  values(p_environment,p_attempt_id,p_user_id,p_price_id,'creating');
  return pg_catalog.jsonb_build_object('status','reserved');
end;
$function$;

create or replace function public.complete_paddle_checkout(
  p_attempt_id uuid,
  p_user_id uuid,
  p_environment text,
  p_transaction_id text,
  p_checkout_url text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_count integer;
begin
  if p_environment <> 'sandbox'
     or p_transaction_id is null
     or p_transaction_id !~ '^txn_[a-z0-9]{26}$'
     or p_checkout_url is not null
  then
    raise exception 'invalid_checkout_completion' using errcode = '22023';
  end if;
  update private.paddle_checkout_attempts
     set status = 'pending',
         transaction_id = p_transaction_id,
         checkout_url = null,
         expires_at = null,
         updated_at = pg_catalog.now(),
         failure_code = null
   where environment = p_environment
     and attempt_id = p_attempt_id
     and user_id = p_user_id
     and status = 'creating';
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'checkout_attempt_not_reserved' using errcode = 'P0002';
  end if;
  return pg_catalog.jsonb_build_object('status','pending','transaction_id',p_transaction_id);
end;
$function$;

create or replace function public.expire_paddle_checkout(
  p_attempt_id uuid,
  p_user_id uuid,
  p_environment text,
  p_transaction_id text,
  p_confirmed_status text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if p_environment <> 'sandbox' or p_confirmed_status <> 'canceled'
     or p_transaction_id is null or p_transaction_id !~ '^txn_[a-z0-9]{26}$' then
    raise exception 'invalid_paddle_checkout_expiry' using errcode = '22023';
  end if;
  update private.paddle_checkout_attempts
     set status='expired',checkout_url=null,updated_at=pg_catalog.now(),
         failure_code='provider_confirmed_transaction_canceled'
   where environment=p_environment and attempt_id=p_attempt_id and user_id=p_user_id
     and transaction_id=p_transaction_id and status='pending';
  return pg_catalog.jsonb_build_object('expired',found);
end;
$function$;

revoke all on function public.expire_paddle_checkout(uuid,uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.expire_paddle_checkout(uuid,uuid,text,text,text) to service_role;
