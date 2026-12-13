-- Preserve the original validated processor as a private-to-callers service-only core,
-- then add a retry-aware public RPC wrapper. This avoids recursive self-invocation.
alter function public.apply_paddle_subscription_event(
  text,jsonb,text,text,integer,text,bigint
) rename to apply_paddle_subscription_event_core;

revoke all on function public.apply_paddle_subscription_event_core(
  text,jsonb,text,text,integer,text,bigint
) from public,anon,authenticated;
grant execute on function public.apply_paddle_subscription_event_core(
  text,jsonb,text,text,integer,text,bigint
) to service_role;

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
  v_event_id := p_event->>'event_id';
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

revoke all on function public.apply_paddle_subscription_event(
  text,jsonb,text,text,integer,text,bigint
) from public,anon,authenticated;
grant execute on function public.apply_paddle_subscription_event(
  text,jsonb,text,text,integer,text,bigint
) to service_role;
