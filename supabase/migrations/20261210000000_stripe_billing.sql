create table public.stripe_memberships (
  user_id uuid not null references auth.users(id) on delete cascade,
  livemode boolean not null,
  customer_id text not null,
  subscription_id text,
  status text,
  paid_through timestamptz,
  observed_at timestamptz,
  primary key (user_id, livemode),
  unique (livemode, customer_id)
);

create table public.stripe_processed_events (
  event_id text primary key,
  processed_at timestamptz not null default now()
);

alter table public.stripe_memberships enable row level security;
alter table public.stripe_processed_events enable row level security;
revoke all on public.stripe_memberships, public.stripe_processed_events from public, anon, authenticated;
grant select, insert, update, delete on public.stripe_memberships, public.stripe_processed_events to service_role;
revoke insert on public.interests from public, anon, authenticated;

create function public.apply_stripe_membership_event(
  p_event_id text, p_livemode boolean, p_customer_id text,
  p_subscription_id text, p_status text, p_paid_through timestamptz, p_observed_at timestamptz
) returns void language plpgsql set search_path = '' as $$
begin
  insert into public.stripe_processed_events(event_id) values (p_event_id)
    on conflict do nothing;
  if not found then return; end if;

  update public.stripe_memberships
  set subscription_id = p_subscription_id,
      status = p_status,
      paid_through = p_paid_through,
      observed_at = p_observed_at
  where livemode = p_livemode and customer_id = p_customer_id
    and (observed_at is null or observed_at < p_observed_at);
end;
$$;

revoke all on function public.apply_stripe_membership_event(text, boolean, text, text, text, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.apply_stripe_membership_event(text, boolean, text, text, text, timestamptz, timestamptz) to service_role;
