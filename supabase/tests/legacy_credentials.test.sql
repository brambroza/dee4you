-- Database tests for sign-in with the password of the old system.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into public.companies (id, name) values (920001, 'Legacy Co');
insert into public.members (id, company_id, email, first_name, is_active) values
  (920001, 920001, 'l-old@test.local', 'Old', true),
  (920002, 920001, 'l-off@test.local', 'Off', false),
  (920003, 920001, 'l-late@test.local', 'Late', true),
  (920004, 920001, 'l-has@test.local', 'Has', true);
insert into public.staff (id, email, name) values (920001, 'l-ops@test.local', 'Ops');
insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000c004', 'l-has@test.local');
insert into public.hotels (id, slug, name) values (920001, 'legacy-test-hotel', 'Legacy Hotel');
insert into public.hotel_users (hotel_id, email, name, is_active) values
  (920001, 'l-hotel@test.local', 'Front', true),
  (920001, 'l-hotel-off@test.local', 'Closed', false);

-- sha1('secret1' || 'ab12')
insert into public.legacy_credentials (email, password_sha1, salt, expires_at)
select e, encode(extensions.digest('secret1ab12', 'sha1'), 'hex'), 'ab12', x
from (values
  ('l-old@test.local', now() + interval '1 day'),
  ('l-off@test.local', now() + interval '1 day'),
  ('l-late@test.local', now() - interval '1 minute'),
  ('l-has@test.local', now() + interval '1 day'),
  ('l-ops@test.local', now() + interval '1 day'),
  ('l-nobody@test.local', now() + interval '1 day'),
  ('l-hotel@test.local', now() + interval '1 day'),
  ('l-hotel-off@test.local', now() + interval '1 day')
) v(e, x);

select is(public.legacy_password_check('l-old@test.local', 'secret1'), true, 'right password of an active member passes');
select is(public.legacy_password_check('L-OLD@test.local', 'secret1'), true, 'address is matched without regard to case');
select is(public.legacy_password_check('l-ops@test.local', 'secret1'), true, 'staff pass too');
select is(public.legacy_password_check('l-hotel@test.local', 'secret1'), true, 'hotel accounts pass too');
select is(public.legacy_password_check('l-hotel@test.local', 'secret2'), false, 'wrong password of a hotel account fails');
select is(public.legacy_password_check('l-hotel-off@test.local', 'secret1'), false, 'disabled hotel account fails');
select is(public.legacy_password_check('l-old@test.local', 'secret2'), false, 'wrong password fails');
select is(public.legacy_password_check('l-old@test.local', ''), false, 'empty password fails');
select is(public.legacy_password_check('l-old@test.local', null), false, 'null password fails');
select is(public.legacy_password_check('l-off@test.local', 'secret1'), false, 'disabled member fails');
select is(public.legacy_password_check('l-late@test.local', 'secret1'), false, 'expired row fails');
select is(public.legacy_password_check('l-has@test.local', 'secret1'), false, 'member who already has an account fails');
select is(public.legacy_password_check('l-nobody@test.local', 'secret1'), false, 'address with no member or staff row fails');
select is(public.legacy_password_check('l-unknown@test.local', 'secret1'), false, 'unknown address fails');

-- Lock after five wrong passwords (one was counted above, then reset by nothing: count again).
update public.legacy_credentials set failed_attempts = 0 where email = 'l-old@test.local';
select public.legacy_password_check('l-old@test.local', 'bad') from generate_series(1, 5);
select isnt((select locked_until from public.legacy_credentials where email = 'l-old@test.local'), null, 'five wrong passwords lock the row');
select is(public.legacy_password_check('l-old@test.local', 'secret1'), false, 'right password fails while locked');
update public.legacy_credentials set locked_until = now() - interval '1 second' where email = 'l-old@test.local';
select is(public.legacy_password_check('l-old@test.local', 'secret1'), true, 'right password passes after the lock ends');

-- Access
select is(has_function_privilege('anon', 'public.legacy_password_check(text, text)', 'execute'), false, 'anon cannot call the check');
select is(has_function_privilege('authenticated', 'public.legacy_password_check(text, text)', 'execute'), false, 'signed-in users cannot call the check');
select is(has_function_privilege('service_role', 'public.legacy_password_check(text, text)', 'execute'), true, 'service role can call the check');
select is(has_table_privilege('authenticated', 'public.legacy_credentials', 'select'), false, 'signed-in users cannot read the hashes');
select is(has_table_privilege('anon', 'public.legacy_credentials', 'select'), false, 'anon cannot read the hashes');

select * from finish();
rollback;
