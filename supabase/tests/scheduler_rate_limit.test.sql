-- Database tests for the scheduler jobs and the request limits.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- Scheduler ------------------------------------------------------------------
select is((select schedule from cron.job where jobname = 'expire-unpaid-bookings'), '*/5 * * * *', 'unpaid bookings are released every 5 minutes');
select is((select command from cron.job where jobname = 'expire-unpaid-bookings'), 'select public.expire_unpaid_bookings()', 'the job calls expire_unpaid_bookings');
select is((select schedule from cron.job where jobname = 'close-past-stays'), '5 17 * * *', 'past stays are closed at 00:05 Bangkok time');
select is((select command from cron.job where jobname = 'close-past-stays'), 'select public.close_past_stays()', 'the job calls close_past_stays');
select is((select schedule from cron.job where jobname = 'housekeeping'), '20 * * * *', 'housekeeping runs every hour');
select is((select count(*)::int from cron.job where jobname in ('expire-unpaid-bookings', 'close-past-stays', 'housekeeping') and active), 3, 'all three jobs are active');
select is((select count(*)::int from public.scheduler_status()), 3, 'the status lists the three jobs');

select is(has_function_privilege('anon', 'public.scheduler_status()', 'execute'), false, 'anon cannot read the scheduler status');
select is(has_function_privilege('authenticated', 'public.scheduler_status()', 'execute'), false, 'signed-in users cannot read the scheduler status');
select is(has_function_privilege('authenticated', 'public.scheduler_housekeeping()', 'execute'), false, 'signed-in users cannot run housekeeping');
select is(has_function_privilege('service_role', 'public.scheduler_housekeeping()', 'execute'), true, 'the server can run housekeeping');

-- Request limits ----------------------------------------------------------------
select is(has_function_privilege('anon', 'public.rate_limit_hit(text, text, integer, integer)', 'execute'), false, 'anon cannot call the limiter');
select is(has_function_privilege('authenticated', 'public.rate_limit_hit(text, text, integer, integer)', 'execute'), false, 'signed-in users cannot call the limiter');
select is(has_table_privilege('authenticated', 'public.rate_limits', 'select'), false, 'signed-in users cannot read the counters');

select is(public.rate_limit_hit('test-bucket', '203.0.113.7', 2, 600), true, 'first request passes');
select is(public.rate_limit_hit('test-bucket', '203.0.113.7', 2, 600), true, 'second request passes');
select is(public.rate_limit_hit('test-bucket', '203.0.113.7', 2, 600), false, 'third request is refused');
select is(public.rate_limit_hit('test-bucket', '203.0.113.8', 2, 600), true, 'another caller has its own count');
select is(public.rate_limit_hit('other-bucket', '203.0.113.7', 2, 600), true, 'another bucket has its own count');
select is((select count(*)::int from public.rate_limits where key_hash ~ '^[0-9a-f]{64}$' and bucket in ('test-bucket', 'other-bucket')), 3, 'callers are stored as hashes');
select is((select count(*)::int from public.rate_limits where key_hash like '%203.0.113%'), 0, 'no raw address is stored');

select throws_ok($$select public.rate_limit_hit('Bad Bucket', 'k', 2, 600)$$, 'limit/invalid-input', 'a bad bucket name is refused');
select throws_ok($$select public.rate_limit_hit('b', '', 2, 600)$$, 'limit/invalid-input', 'an empty key is refused');
select throws_ok($$select public.rate_limit_hit('b', 'k', 0, 600)$$, 'limit/invalid-input', 'a zero limit is refused');
select throws_ok($$select public.rate_limit_hit('b', 'k', 2, 0)$$, 'limit/invalid-input', 'a zero window is refused');
select throws_ok($$select public.rate_limit_hit('b', 'k', 2, 90000)$$, 'limit/invalid-input', 'a window over a day is refused');

-- A window that has passed no longer counts.
update public.rate_limits set window_start = window_start - interval '601 seconds' where bucket = 'test-bucket';
select is(public.rate_limit_hit('test-bucket', '203.0.113.7', 2, 600), true, 'a new window starts a new count');

-- Housekeeping ------------------------------------------------------------------
update public.rate_limits set window_start = now() - interval '2 days' where bucket = 'other-bucket';
insert into public.legacy_credentials (email, password_sha1, salt, expires_at) values
  ('expired-hk@example.test', repeat('a', 40), 's', now() - interval '1 minute'),
  ('valid-hk@example.test', repeat('b', 40), 's', now() + interval '1 day');
select cmp_ok(public.scheduler_housekeeping(), '>=', 2, 'housekeeping removes old rows');
select is((select count(*)::int from public.rate_limits where bucket = 'other-bucket'), 0, 'counters older than a day are gone');
select is((select count(*)::int from public.rate_limits where bucket = 'test-bucket'), 3, 'counters younger than a day stay');
select is((select count(*)::int from public.legacy_credentials where email = 'expired-hk@example.test'), 0, 'expired old-system hashes are gone');
select is((select count(*)::int from public.legacy_credentials where email = 'valid-hk@example.test'), 1, 'hashes still valid stay');

select * from finish();
rollback;
