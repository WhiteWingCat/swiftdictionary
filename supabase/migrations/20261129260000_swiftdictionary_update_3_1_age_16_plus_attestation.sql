-- SwiftDictionary Update 3.1 — first-sign-in 16+ self-attestation
-- Stores only an eligibility attestation and policy version; no date of birth is collected.

create table if not exists public.user_age_verifications (
  user_id uuid primary key references auth.users(id) on delete cascade,
  confirmed_16_plus boolean not null default true check (confirmed_16_plus is true),
  policy_version text not null,
  confirmed_at timestamptz not null default now()
);

alter table public.user_age_verifications enable row level security;

revoke all on table public.user_age_verifications from anon, authenticated;
grant select on table public.user_age_verifications to authenticated;

drop policy if exists "Users can read their own age verification" on public.user_age_verifications;
create policy "Users can read their own age verification"
  on public.user_age_verifications
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.confirm_my_age_eligibility()
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'authentication_required' using errcode = '28000';
  end if;

  insert into public.user_age_verifications (
    user_id, confirmed_16_plus, policy_version, confirmed_at
  )
  values (
    v_user_id, true, '2026-11-29-v1', now()
  )
  on conflict (user_id) do update
    set confirmed_16_plus = true,
        policy_version = excluded.policy_version,
        confirmed_at = excluded.confirmed_at;

  return true;
end;
$$;

revoke all on function public.confirm_my_age_eligibility() from public, anon;
grant execute on function public.confirm_my_age_eligibility() to authenticated;
