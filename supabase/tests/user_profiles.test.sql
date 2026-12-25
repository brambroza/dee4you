-- Database tests for the personal details kept on the account page.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000d001', 'u-one@test.local'),
  ('00000000-0000-0000-0000-00000000d002', 'u-two@test.local');
insert into public.staff (id, email, name, auth_user_id) values (980001, 'u-two@test.local', 'Ops', '00000000-0000-0000-0000-00000000d002');

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;

insert into public.user_profiles (user_id, phone, tax_name, tax_id, tax_address)
values ('00000000-0000-0000-0000-00000000d001', '081-234-5678', 'สมชาย ใจดี', '1101700230708', '1 ถนนตัวอย่าง');

-- Rules on the content
select throws_ok($$update public.user_profiles set phone = 'call me'$$, '23514', null, 'a phone with letters is refused');
select throws_ok($$update public.user_profiles set tax_id = '12345'$$, '23514', null, 'a tax id that is not 13 digits is refused');
select throws_ok($$update public.user_profiles set avatar_path = '../x.webp'$$, '23514', null, 'a picture path outside the pattern is refused');
select throws_ok($$update public.user_profiles set avatar_path = 'abc.png'$$, '23514', null, 'a picture that is not WebP is refused');
select lives_ok($$update public.user_profiles set avatar_path = '0123456789abcdef0123456789abcdef.webp'$$, 'a picture path with a random name is saved');
select lives_ok($$update public.user_profiles set tax_id = '', avatar_path = null$$, 'tax id and picture may be cleared');
select throws_ok($$insert into public.user_profiles (user_id) values ('00000000-0000-0000-0000-00000000dfff')$$, '23503', null, 'a profile needs an existing sign-in');
select is((select count(*) from storage.buckets where id = 'avatars' and public and allowed_mime_types = array['image/webp']), 1::bigint, 'the picture bucket takes WebP only');

-- A person reads the own row only
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select is((select count(*) from public.user_profiles), 1::bigint, 'the owner reads the own profile');
select is((select tax_name from public.user_profiles), 'สมชาย ใจดี', 'the owner sees the own tax details');
select throws_ok($$update public.user_profiles set tax_name = 'x'$$, '42501', null, 'the owner cannot write through the API');
select throws_ok($$insert into public.user_profiles (user_id) values ('00000000-0000-0000-0000-00000000d001')$$, '42501', null, 'nobody inserts through the API');
select pg_temp.logout();

select pg_temp.login('00000000-0000-0000-0000-00000000d002');
select is((select count(*) from public.user_profiles), 0::bigint, 'staff do not read the profile of someone else');
select pg_temp.logout();

select set_config('role', 'anon', true);
select throws_ok($$select count(*) from public.user_profiles$$, '42501', null, 'a visitor cannot read profiles');
select set_config('role', 'postgres', true);

-- Removing the sign-in removes the profile
delete from auth.users where id = '00000000-0000-0000-0000-00000000d001';
select is((select count(*) from public.user_profiles where user_id = '00000000-0000-0000-0000-00000000d001'), 0::bigint, 'the profile goes with the sign-in');

select * from finish();
rollback;
