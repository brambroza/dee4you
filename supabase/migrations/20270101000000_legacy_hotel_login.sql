-- Sign-in with the password of the old system, for hotel accounts too
-- (2026-12-25). The hotel accounts of the old system are carried over with
-- their old password hashes; the check now also accepts an active hotel
-- account that has not been signed in to yet. Everything else is unchanged.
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
    union all
    select 1 from public.hotel_users u
     where lower(u.email::text) = lower(v_row.email::text) and u.is_active and u.auth_user_id is null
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
