-- Sign-in with the password of the old system (decision 2026-12-24).
--
-- The old system stored sha1(password || salt). Supabase Auth cannot import
-- that format, so the old hash is kept here until its owner signs in once:
-- the app then creates the Supabase account with the password just typed and
-- deletes the row. Rows left after expires_at are useless and can be deleted.

create table public.legacy_credentials (
  email           citext primary key,
  password_sha1   text not null check (password_sha1 ~ '^[0-9a-f]{40}$'),
  salt            text not null,
  failed_attempts integer not null default 0,
  locked_until    timestamptz,
  expires_at      timestamptz not null
);

-- No policies: nobody reads this table through the API. The service role
-- (server only) bypasses row level security.
alter table public.legacy_credentials enable row level security;
revoke all on table public.legacy_credentials from public, anon, authenticated;

-- Check a password against the old hash.
-- Returns true only when the address belongs to an active member or staff row
-- that has no account yet, the row has not expired and is not locked, and the
-- password matches. Five wrong passwords lock the row for 15 minutes.
-- The search path is empty, so citext operators are out of reach: addresses
-- are compared as lower-case text.
create or replace function public.legacy_password_check(p_email text, p_password text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.legacy_credentials%rowtype;
begin
  if p_email is null or p_password is null or length(p_password) > 200 then
    return false;
  end if;

  select * into v_row from public.legacy_credentials c
   where lower(c.email::text) = lower(p_email)
   for update;
  if not found or v_row.expires_at <= now() then
    return false;
  end if;
  if v_row.locked_until is not null and v_row.locked_until > now() then
    return false;
  end if;

  if not exists (
    select 1 from public.members m
     where lower(m.email::text) = lower(v_row.email::text) and m.is_active and m.auth_user_id is null
    union all
    select 1 from public.staff s
     where lower(s.email::text) = lower(v_row.email::text) and s.is_active and s.auth_user_id is null
  ) then
    return false;
  end if;

  if encode(extensions.digest(convert_to(p_password || v_row.salt, 'UTF8'), 'sha1'), 'hex') = v_row.password_sha1 then
    update public.legacy_credentials set failed_attempts = 0, locked_until = null where email = v_row.email;
    return true;
  end if;

  if v_row.failed_attempts + 1 >= 5 then
    update public.legacy_credentials
       set failed_attempts = 0, locked_until = now() + interval '15 minutes'
     where email = v_row.email;
  else
    update public.legacy_credentials set failed_attempts = failed_attempts + 1 where email = v_row.email;
  end if;
  return false;
end;
$$;
revoke all on function public.legacy_password_check(text, text) from public, anon, authenticated;
grant execute on function public.legacy_password_check(text, text) to service_role;
