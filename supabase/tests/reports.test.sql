-- Database tests for availability search and the report functions.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- Fixtures (ids far above imported data)
insert into public.provinces (id, code, name_th, name_en) values (911, 'R1', 'จังหวัดรายงาน', 'Report 1');
insert into public.companies (id, name) values (910001, 'Report Co'), (910002, 'Report Other Co');
insert into public.groups (id, company_id, name, province_mode) values (910001, 910001, 'All', 'all'), (910002, 910002, 'All', 'all');
insert into public.group_quotas (group_id, month, per_night, per_month)
  select g, m, 1000, 5000 from unnest(array[910001, 910002]) g, generate_series(1, 12) m;
insert into public.members (id, company_id, group_id, email, first_name, role) values
  (910001, 910001, 910001, 'r-alice@test.local', 'Alice', 'member'),
  (910002, 910001, 910001, 'r-bob@test.local', 'Bob', 'admin'),
  (910003, 910002, 910002, 'r-erin@test.local', 'Erin', 'admin');
insert into public.staff (id, email, name) values (910001, 'r-ops@test.local', 'Ops');
insert into public.hotels (id, slug, name, province_id, price_start) values
  (910001, 'report-hotel-1', 'Report Hotel 1', 911, 600),
  (910002, 'report-hotel-2', 'Report Hotel 2', 911, 600),
  (910003, 'report-hotel-3', 'Report Hotel 3 (no price)', 911, 0);
insert into public.rooms (id, hotel_id, name, total_units) values
  (910001, 910001, 'Single unit', 1), (910002, 910002, 'Five units', 5), (910003, 910003, 'No price', 5);
insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun) values
  (910001, 600, 600, 600, 600, 600, 600, 600),
  (910002, 600, 600, 600, 600, 600, 600, 600),
  (910003, 0, 0, 0, 0, 0, 0, 0);
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000b001', 'r-alice@test.local'),
  ('00000000-0000-0000-0000-00000000b002', 'r-bob@test.local'),
  ('00000000-0000-0000-0000-00000000b003', 'r-erin@test.local'),
  ('00000000-0000-0000-0000-00000000b006', 'r-ops@test.local');

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;

-- ---------------------------------------------------------------------------
-- available_hotel_ids
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000b001');
select results_eq(
  format('select id from public.available_hotel_ids(%L, %L) id where id >= 910000 order by 1', public.bkk_today() + 5, public.bkk_today() + 7),
  $$values (910001::bigint), (910002::bigint)$$, 'hotels with a free, priced room are available; a hotel without a price is not');
select lives_ok(
  format('select public.create_booking(910001, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 6, public.bkk_today() + 7, 'Alice'),
  'alice books the only unit of hotel 1');
select results_eq(
  format('select id from public.available_hotel_ids(%L, %L) id where id >= 910000 order by 1', public.bkk_today() + 5, public.bkk_today() + 7),
  $$values (910002::bigint)$$, 'a hotel whose only room is taken on one night of the stay is not available');
select results_eq(
  format('select id from public.available_hotel_ids(%L, %L) id where id >= 910000 order by 1', public.bkk_today() + 5, public.bkk_today() + 6),
  $$values (910001::bigint), (910002::bigint)$$, 'the same hotel is available on a night that is still free');
select is_empty(
  format('select * from public.available_hotel_ids(%L, %L)', public.bkk_today() + 7, public.bkk_today() + 5),
  'a reversed date range gives nothing');
select is_empty(
  format('select * from public.available_hotel_ids(%L, %L)', public.bkk_today() + 1, public.bkk_today() + 40),
  'a stay over 30 nights gives nothing');

-- ---------------------------------------------------------------------------
-- company_month_usage
-- ---------------------------------------------------------------------------
select is_empty('select * from public.company_month_usage(910001)', 'an ordinary member sees no usage of the company');
select pg_temp.login('00000000-0000-0000-0000-00000000b002');
select results_eq(
  'select member_id, used from public.company_month_usage(910001) order by 1',
  $$values (910001::bigint, 600), (910002::bigint, 0)$$, 'the company admin sees the usage of every member');
select is_empty('select * from public.company_month_usage(910002)', 'a company admin sees nothing of another company');
select pg_temp.login('00000000-0000-0000-0000-00000000b003');
select is_empty('select * from public.company_month_usage(910001)', 'the admin of another company sees nothing');
select pg_temp.login('00000000-0000-0000-0000-00000000b006');
select results_eq(
  'select count(*)::int from public.company_month_usage(910001)', $$values (2)$$, 'staff see the usage of any company');

-- ---------------------------------------------------------------------------
-- staff_month_summary
-- ---------------------------------------------------------------------------
select results_eq(
  'select bookings, amount from public.staff_month_summary() where company_id = 910001',
  $$values (1, 600)$$, 'staff see bookings and amount of the month per company');
select pg_temp.login('00000000-0000-0000-0000-00000000b002');
select is_empty('select * from public.staff_month_summary()', 'the summary is empty for anyone who is not staff');
select pg_temp.logout();

select * from finish();
rollback;
