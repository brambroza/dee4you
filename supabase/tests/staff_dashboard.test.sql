-- Database tests for the figures behind the back office overview charts.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into public.staff (id, email, name) values (960001, 'd-ops@test.local', 'Ops');
insert into public.companies (id, name) values (960001, 'Dash Co A'), (960002, 'Dash Co B');
insert into public.members (id, company_id, email, first_name, last_name, role) values
  (960001, 960001, 'd-alice@test.local', 'Alice', 'A', 'admin'),
  (960002, 960001, 'd-bob@test.local', 'Bob', 'B', 'member'),
  (960003, 960002, 'd-carol@test.local', 'Carol', 'C', 'member');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000d001', 'd-ops@test.local'),
  ('00000000-0000-0000-0000-00000000d002', 'd-alice@test.local');
update public.staff set auth_user_id = '00000000-0000-0000-0000-00000000d001' where id = 960001;
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000d002' where id = 960001;
insert into public.provinces (id, code, name_th, name_en) values (961, 'D1', 'จังหวัดทดสอบ', 'Dash 1');
insert into public.hotels (id, slug, name, province_id, price_start, is_active) values (960001, 'dash-hotel', 'Dash Hotel', 961, 900, true);
insert into public.rooms (id, hotel_id, name, total_units, is_active) values (960001, 960001, 'Room', 50, true);

-- Only the test bookings may count: move every other booking out of the windows.
update public.bookings set created_at = '2019-01-01' where id < 960000 or id > 969999;

-- Period under test: 2026-06-01 to 2026-06-30 (Bangkok). The 30 days before it are the previous period.
insert into public.bookings (id, code, member_id, hotel_id, room_id, check_in, check_out, units, price_total, status, created_at) values
  (960001, 'DASH-1', 960001, 960001, 960001, '2026-07-10', '2026-07-11', 1, 1000, 'confirmed',        '2026-06-10 12:00+07'),
  (960002, 'DASH-2', 960002, 960001, 960001, '2026-07-10', '2026-07-11', 1, 3000, 'confirmed',        '2026-06-11 12:00+07'),
  (960003, 'DASH-3', 960002, 960001, 960001, '2026-07-10', '2026-07-11', 1,  999, 'cancelled_fee_50', '2026-06-12 12:00+07'),
  (960004, 'DASH-4', 960003, 960001, 960001, '2026-07-10', '2026-07-11', 1,  700, 'cancelled',        '2026-06-13 12:00+07'),
  (960005, 'DASH-5', null,   960001, 960001, '2026-07-10', '2026-07-11', 1, 2000, 'confirmed',        '2026-06-14 12:00+07'),
  (960006, 'DASH-6', null,   960001, 960001, '2026-07-10', '2026-07-11', 1,  400, 'confirmed',        '2026-06-15 12:00+07'),
  -- edges of the period, in Bangkok time
  (960007, 'DASH-7', 960001, 960001, 960001, '2026-07-10', '2026-07-11', 1,   10, 'confirmed',        '2026-06-01 00:00+07'),
  (960008, 'DASH-8', 960001, 960001, 960001, '2026-07-10', '2026-07-11', 1,   20, 'confirmed',        '2026-06-30 23:59+07'),
  (960009, 'DASH-9', 960001, 960001, 960001, '2026-07-10', '2026-07-11', 1, 5000, 'confirmed',        '2026-07-01 00:00+07'),
  -- previous period
  (960010, 'DASH-10', 960001, 960001, 960001, '2026-07-10', '2026-07-11', 1, 600, 'confirmed',        '2026-05-31 23:59+07'),
  (960011, 'DASH-11', 960001, 960001, 960001, '2026-07-10', '2026-07-11', 1, 800, 'confirmed',        '2026-05-02 00:00+07'),
  (960012, 'DASH-12', 960001, 960001, 960001, '2026-07-10', '2026-07-11', 1, 900, 'confirmed',        '2026-05-01 23:59+07');
insert into public.public_bookings (booking_id, access_token, due_at) values (960005, repeat('d', 64), now() + interval '1 day');

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.total(p_data jsonb, p_period text, p_channel text, p_key text) returns bigint language sql as $$
  select coalesce((select (x->>p_key)::bigint from jsonb_array_elements(p_data->'totals') x where x->>'period' = p_period and x->>'channel' = p_channel), 0);
$$;

-- Who may read
select pg_temp.login('00000000-0000-0000-0000-00000000d002');
select is(public.staff_dashboard('2026-06-01', '2026-06-30'), null, 'a company admin gets nothing');
select pg_temp.logout();
select is(has_function_privilege('anon', 'public.staff_dashboard(date, date)', 'execute'), false, 'a visitor may not call it');

select pg_temp.login('00000000-0000-0000-0000-00000000d001');
create temp table board as select public.staff_dashboard('2026-06-01', '2026-06-30') as d;
grant select on board to authenticated;

-- Channels and amounts of the period
select is(pg_temp.total((select d from board), 'current', 'company', 'bookings'), 6::bigint, 'company channel: six bookings in the period, edges included');
select is(pg_temp.total((select d from board), 'current', 'company', 'amount'), (1000 + 3000 + 500 + 0 + 10 + 20)::bigint, 'company amount: free cancellation counts nothing, a 50% fee counts half rounded up');
select is(pg_temp.total((select d from board), 'current', 'public', 'bookings'), 1::bigint, 'a booking with a public record is a general customer');
select is(pg_temp.total((select d from board), 'current', 'public', 'amount'), 2000::bigint, 'general customer amount');
select is(pg_temp.total((select d from board), 'current', 'other', 'bookings'), 1::bigint, 'a booking with no member and no public record is "other"');

-- Period before
select is(pg_temp.total((select d from board), 'previous', 'company', 'bookings'), 2::bigint, 'previous period: the 30 days before, not the day before those');
select is(pg_temp.total((select d from board), 'previous', 'company', 'amount'), 1400::bigint, 'previous period amount');

-- Rankings
select is(jsonb_array_length((select d->'companies' from board)), 2, 'two companies booked in the period');
select is((select d->'companies'->0->>'company_name' from board), 'Dash Co A', 'the company with the largest amount is first');
select is((select (d->'companies'->0->>'members')::int from board), 2, 'two salespeople of that company booked');
select is((select (d->'companies'->1->>'amount')::int from board), 0, 'a company whose only booking was cancelled shows zero');
select is((select d->'members'->0->>'member_name' from board), 'Bob B', 'the salesperson with the largest amount is first');
select is((select (d->'members'->0->>'amount')::int from board), 3500, 'salesperson amount');
select is((select d->'members'->0->>'company_name' from board), 'Dash Co A', 'the salesperson carries the company name');
select is((select d->'public_hotels'->0->>'hotel_name' from board), 'Dash Hotel', 'hotel booked by general customers');
select is((select (d->'public_hotels'->0->>'bookings')::int from board), 1, 'only the public booking counts for that hotel');

-- Refused periods
select is(public.staff_dashboard('2026-06-30', '2026-06-01'), null, 'an end before the start is refused');
select is(public.staff_dashboard('2020-01-01', '2026-06-30'), null, 'a period over 400 days is refused');
select is(public.staff_dashboard(null, '2026-06-30'), null, 'a missing day is refused');

-- Months: a booking made this month shows in the month list
select pg_temp.logout();
insert into public.bookings (id, code, member_id, hotel_id, room_id, check_in, check_out, units, price_total, status, created_at) values
  (960020, 'DASH-20', 960001, 960001, 960001, current_date + 30, current_date + 31, 1, 1234, 'confirmed', now());
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select is(
  (select (x->>'amount')::int from jsonb_array_elements(public.staff_dashboard(current_date, current_date)->'months') x
   where x->>'month' = to_char(now() at time zone 'Asia/Bangkok', 'YYYY-MM') and x->>'channel' = 'company'),
  1234, 'the month list has this month in Bangkok time');
select cmp_ok(jsonb_array_length(public.staff_dashboard(current_date, current_date)->'months'), '<=', 36, 'the month list covers at most twelve months of three channels');
select pg_temp.logout();

select * from finish();
rollback;
