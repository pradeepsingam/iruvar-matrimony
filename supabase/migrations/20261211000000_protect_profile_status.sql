-- Members may edit their own profile details and submit for review. Approval,
-- listing, suspension and ownership fields can only be changed by the server.
begin;

-- Signup may only supply these fields; public_id always comes from its default.
revoke insert, update, delete, truncate, references, trigger on public.profiles from public, anon;
revoke insert, delete, truncate, references, trigger on public.profiles from authenticated;
grant insert (owner_user_id, profile_created_for, gender, registration_status, verification_status, account_status)
  on public.profiles to authenticated;

create or replace function public.protect_profile_status() returns trigger
language plpgsql security invoker set search_path = pg_catalog, public, pg_temp as $$
declare
  editable constant text[] := array[
    'profile_created_for', 'gender', 'first_name', 'last_name', 'date_of_birth', 'marital_status',
    'height_cm', 'mother_tongue', 'religion_id', 'denomination_id', 'community_id', 'sub_community',
    'current_country', 'current_district', 'current_city', 'hometown', 'family_origin', 'bio',
    'expectations_text', 'registration_step', 'updated_at'];
  submission constant text[] := array[
    'registration_status', 'verification_status', 'registration_completed_at', 'searchable'];
begin
  -- Admin screens use the service role; only direct member access is restricted.
  if current_user not in ('anon', 'authenticated') then return new; end if;

  if tg_op = 'INSERT' then
    if new.registration_status is distinct from 'draft' or new.verification_status is distinct from 'draft'
      or new.account_status is distinct from 'active' then
      raise exception 'New profiles must start as drafts' using errcode = '42501';
    end if;
    return new;
  end if;

  if (to_jsonb(new) - editable) is not distinct from (to_jsonb(old) - editable) then return new; end if;

  -- The only other change allowed: an active, unapproved member submitting for review.
  if (to_jsonb(new) - editable - submission) is not distinct from (to_jsonb(old) - editable - submission)
    and old.account_status = 'active'
    and old.verification_status in ('draft', 'admin_pending', 'rejected')
    and new.verification_status = 'admin_pending'
    and new.registration_status = 'completed'
    and new.searchable is true then
    return new;
  end if;

  raise exception 'This profile field can only be changed by Iruvar staff' using errcode = '42501';
end; $$;
revoke all on function public.protect_profile_status() from public, anon, authenticated;

drop trigger if exists protect_profile_status on public.profiles;
create trigger protect_profile_status before insert or update on public.profiles
  for each row execute function public.protect_profile_status();

commit;
