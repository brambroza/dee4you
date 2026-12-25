-- Personal details that a signed-in person keeps on the account page:
-- phone, profile picture and the details for a tax invoice.
-- One row per sign-in (member, staff or hotel account alike). A person reads
-- only the own row; the server writes with the service role after checking
-- who is signed in. The name stays in members / staff / hotel_users.

create table public.user_profiles (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  phone       text not null default '' check (phone ~ '^[0-9+() -]{0,30}$'),
  avatar_path text check (avatar_path ~ '^[0-9a-f]{32}\.webp$'),
  tax_name    text not null default '' check (char_length(tax_name) <= 200),
  tax_id      text not null default '' check (tax_id ~ '^([0-9]{13})?$'),
  tax_branch  text not null default '' check (char_length(tax_branch) <= 100),
  tax_address text not null default '' check (char_length(tax_address) <= 500),
  updated_at  timestamptz not null default now()
);

alter table public.user_profiles enable row level security;
create policy user_profiles_own_read on public.user_profiles for select to authenticated
  using (user_id = (select auth.uid()));
revoke all on table public.user_profiles from anon, authenticated;
grant select on table public.user_profiles to authenticated;
grant all on table public.user_profiles to service_role;

-- Profile pictures. Public read so the header can show them without a signed
-- link on every page; file names are random and say nothing about the person.
-- No storage.objects policy: only the server (service role) uploads or deletes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 524288, array['image/webp'])
on conflict (id) do nothing;
