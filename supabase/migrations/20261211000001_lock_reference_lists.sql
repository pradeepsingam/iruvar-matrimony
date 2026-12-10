-- Signup lists stay readable by everyone (existing "Public read access" policies)
-- but can only be changed by the server's admin screens.
begin;

alter table public.ref_religions enable row level security;
alter table public.ref_denominations enable row level security;
alter table public.ref_communities enable row level security;
alter table public.ref_countries enable row level security;
alter table public.ref_districts enable row level security;

revoke insert, update, delete, truncate, references, trigger
  on public.ref_religions, public.ref_denominations, public.ref_communities, public.ref_countries, public.ref_districts
  from public, anon, authenticated;

commit;
