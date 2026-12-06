-- Future events only: installing this migration does not email existing members.
create table public.member_notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  match_emails boolean not null default true,
  interest_emails boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.member_notification_preferences enable row level security;
create policy "Members read own email preferences" on public.member_notification_preferences for select to authenticated using ((select auth.uid()) = user_id);
create policy "Members insert own email preferences" on public.member_notification_preferences for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Members update own email preferences" on public.member_notification_preferences for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant select, insert, update on public.member_notification_preferences to authenticated;
revoke all on public.member_notification_preferences from anon;

create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  event_type text not null check (event_type in ('account_verified','admin_registration','profile_submitted','admin_submission','profile_approved','profile_rejected','account_suspended','interest_received','admin_interest','interest_status','match_fanout','new_match')),
  recipient_user_id uuid references auth.users(id) on delete cascade,
  admin_recipient boolean not null default false,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending','processing','sent','failed','skipped')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  locked_at timestamptz,
  first_attempt_at timestamptz,
  resend_message_id text,
  last_error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
alter table public.email_outbox enable row level security;
revoke all on public.email_outbox from anon, authenticated;
grant all on public.email_outbox to service_role;
create index email_outbox_ready_idx on public.email_outbox(status, available_at);

create function public.enqueue_iruvar_email(p_key text, p_type text, p_user uuid, p_admin boolean, p_payload jsonb) returns void language sql security definer set search_path = public, pg_temp as $$
  insert into public.email_outbox(event_key,event_type,recipient_user_id,admin_recipient,payload)
  values(p_key,p_type,p_user,p_admin,p_payload) on conflict(event_key) do nothing;
$$;
revoke all on function public.enqueue_iruvar_email(text,text,uuid,boolean,jsonb) from public, anon, authenticated;
grant execute on function public.enqueue_iruvar_email(text,text,uuid,boolean,jsonb) to service_role;

create function public.claim_email_jobs(p_limit integer default 10) returns setof public.email_outbox language sql security definer set search_path = public, pg_temp as $$
  with expired as (
    update public.email_outbox set status='failed', last_error='Final delivery attempt timed out'
    where (status='pending' or status='processing' and locked_at<now()-interval '10 minutes')
      and (attempts>=6 or first_attempt_at<now()-interval '23 hours') returning id
  ), jobs as (
    select id from public.email_outbox
    where (status='pending' and available_at<=now() or status='processing' and locked_at < now()-interval '10 minutes')
      and attempts < 6 and (first_attempt_at is null or first_attempt_at >= now()-interval '23 hours')
    order by available_at, created_at
    for update skip locked limit greatest(1,least(p_limit,25))
  )
  update public.email_outbox e set status='processing', locked_at=now(), first_attempt_at=coalesce(e.first_attempt_at,now()), attempts=e.attempts+1
  from jobs where e.id=jobs.id returning e.*;
$$;
revoke all on function public.claim_email_jobs(integer) from public, anon, authenticated;
grant execute on function public.claim_email_jobs(integer) to service_role;

create function public.iruvar_registration_notifications() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare details jsonb;
begin
  if new.email_confirmed_at is null then return new; end if;
  if tg_op='UPDATE' then if old.email_confirmed_at is not null then return new; end if; end if;
  details := jsonb_build_object('registered_at',new.created_at,'profile_created_for',new.raw_user_meta_data->>'profile_created_for','gender',new.raw_user_meta_data->>'gender','member_user_id',new.id);
  perform public.enqueue_iruvar_email('registration/member/'||new.id,'account_verified',new.id,false,details);
  perform public.enqueue_iruvar_email('registration/admin/'||new.id,'admin_registration',null,true,details);
  return new;
end; $$;
revoke all on function public.iruvar_registration_notifications() from public, anon, authenticated;
create trigger iruvar_registration_notifications after insert or update of email_confirmed_at on auth.users for each row execute function public.iruvar_registration_notifications();

create function public.iruvar_profile_notifications() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare details jsonb; stamp text;
begin
  details:=jsonb_build_object('profile_id',new.id,'public_id',new.public_id,'first_name',new.first_name);
  stamp:=new.id::text||'/'||extract(epoch from new.updated_at)::text;
  if new.verification_status='admin_pending' and old.verification_status is distinct from new.verification_status then
    if new.owner_user_id is not null then perform public.enqueue_iruvar_email('submitted/member/'||stamp,'profile_submitted',new.owner_user_id,false,details); end if;
    perform public.enqueue_iruvar_email('submitted/admin/'||stamp,'admin_submission',null,true,details);
  end if;
  if new.verification_status='verified' and new.account_status='active' and new.searchable and
    (old.verification_status is distinct from new.verification_status or old.account_status is distinct from new.account_status or old.searchable is distinct from new.searchable) then
    if new.owner_user_id is not null then perform public.enqueue_iruvar_email('approved/member/'||stamp,'profile_approved',new.owner_user_id,false,details); end if;
    perform public.enqueue_iruvar_email('matches/'||stamp,'match_fanout',null,false,details);
  end if;
  if new.verification_status='rejected' and old.verification_status is distinct from new.verification_status and new.owner_user_id is not null then
    perform public.enqueue_iruvar_email('rejected/'||stamp,'profile_rejected',new.owner_user_id,false,details);
  end if;
  if new.account_status='suspended' and old.account_status is distinct from new.account_status and new.owner_user_id is not null then
    perform public.enqueue_iruvar_email('suspended/'||stamp,'account_suspended',new.owner_user_id,false,details);
  end if;
  return new;
end; $$;
revoke all on function public.iruvar_profile_notifications() from public, anon, authenticated;
create trigger iruvar_profile_notifications after update on public.profiles for each row execute function public.iruvar_profile_notifications();

create function public.iruvar_interest_notifications() returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare sender_owner uuid; receiver_owner uuid; details jsonb;
begin
  select owner_user_id into sender_owner from public.profiles where id=new.sender_profile_id;
  select owner_user_id into receiver_owner from public.profiles where id=new.receiver_profile_id;
  details:=jsonb_build_object('interest_id',new.id,'sender_profile_id',new.sender_profile_id,'receiver_profile_id',new.receiver_profile_id,'status',new.status);
  if tg_op='INSERT' then
    if receiver_owner is not null then
      perform public.enqueue_iruvar_email('interest/member/'||new.id,'interest_received',receiver_owner,false,details);
      insert into public.notifications(user_id,type,title,body,related_entity_id) values(receiver_owner,'interest_received','New interest','A member expressed interest in your profile.',new.id);
    end if;
    perform public.enqueue_iruvar_email('interest/admin/'||new.id,'admin_interest',null,true,details);
  elsif old.status is distinct from new.status and new.status <> 'pending' then
    if sender_owner is not null then
      perform public.enqueue_iruvar_email('interest/status/'||new.id||'/'||new.status||'/sender','interest_status',sender_owner,false,details);
      insert into public.notifications(user_id,type,title,body,related_entity_id) values(sender_owner,'interest_status','Interest updated','The status of an interest has changed.',new.id);
    end if;
    if new.status='accepted' and receiver_owner is not null then
      perform public.enqueue_iruvar_email('interest/status/'||new.id||'/accepted/receiver','interest_status',receiver_owner,false,details);
    end if;
  end if;
  return new;
end; $$;
revoke all on function public.iruvar_interest_notifications() from public, anon, authenticated;
create trigger iruvar_interest_notifications after insert or update of status on public.interests for each row execute function public.iruvar_interest_notifications();
