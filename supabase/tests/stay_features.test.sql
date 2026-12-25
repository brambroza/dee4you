-- Database tests for date blocks, personal limits, travel windows, night
-- cancellation and check-in / check-out. Run with: supabase test db.
-- Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- Fixtures (ids far above imported data)
insert into public.provinces (id, code, name_th, name_en) values (931, 'S1', 'จังหวัดพัก', 'Stay 1');
insert into public.companies (id, name) values (930001, 'Stay Co'), (930002, 'Stay Other Co');
insert into public.groups (id, company_id, name, province_mode) values (930001, 930001, 'All', 'all'), (930002, 930002, 'All', 'all');
insert into public.group_quotas (group_id, month, per_night, per_month)
  select g, m, 700, 5000 from unnest(array[930001, 930002]) g, generate_series(1, 12) m;
insert into public.members (id, company_id, group_id, email, first_name, role) values
  (930001, 930001, 930001, 's-alice@test.local', 'Alice', 'member'),
  (930002, 930001, 930001, 's-bob@test.local', 'Bob', 'admin'),
  (930003, 930002, 930002, 's-erin@test.local', 'Erin', 'admin'),
  (930004, 930001, 930001, 's-sam@test.local', 'Sam', 'member');
insert into public.staff (id, email, name) values (930001, 's-ops@test.local', 'Ops');
insert into public.hotels (id, slug, name, province_id, price_start) values (930001, 'stay-hotel-1', 'Stay Hotel 1', 931, 600);
insert into public.rooms (id, hotel_id, name, total_units) values (930001, 930001, 'Three units', 3), (930002, 930001, 'Pricey', 3);
insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun) values
  (930001, 600, 600, 600, 600, 600, 600, 600), (930002, 900, 900, 900, 900, 900, 900, 900);
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000d001', 's-alice@test.local'),
  ('00000000-0000-0000-0000-00000000d002', 's-bob@test.local'),
  ('00000000-0000-0000-0000-00000000d003', 's-erin@test.local'),
  ('00000000-0000-0000-0000-00000000d004', 's-sam@test.local'),
  ('00000000-0000-0000-0000-00000000d006', 's-ops@test.local');

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.d(p_offset integer) returns date language sql as $$ select public.bkk_today() + p_offset $$;

-- ---------------------------------------------------------------------------
-- Date blocks
-- ---------------------------------------------------------------------------
insert into public.room_blocks (room_id, date_from, date_to, units) values
  (930001, pg_temp.d(40), pg_temp.d(41), 2), (930001, pg_temp.d(41), pg_temp.d(41), 5);
select is(public.room_units_left(930001, pg_temp.d(39)), 3, 'no block: all units are free');
select is(public.room_units_left(930001, pg_temp.d(40)), 1, 'a block takes its units off sale');
select is(public.room_units_left(930001, pg_temp.d(41)), 0, 'blocks add up and never go below zero');
select is(public.room_units_left(930001, pg_temp.d(42)), 3, 'the block ends after its last night');

select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select throws_ok(format('select public.create_booking(930001, %L, %L, 1, 1, 0, %L, null)', pg_temp.d(41), pg_temp.d(42), 'Alice'), 'booking/sold-out', 'a fully blocked night cannot be booked');
select is_empty(format('select 1 from public.available_hotel_ids(%L, %L) h where h = 930001 and false', pg_temp.d(41), pg_temp.d(42)), 'availability search runs with blocks');
select is_empty('select * from public.room_blocks', 'a member cannot read blocks');
select pg_temp.login('00000000-0000-0000-0000-00000000d006');
select isnt_empty('select * from public.room_blocks where room_id = 930001', 'staff read blocks');
select pg_temp.logout();

-- ---------------------------------------------------------------------------
-- Personal limits
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select throws_ok($$select public.save_member_limits(930004, 'sales', 500, 1000)$$, 'member/not-allowed', 'a plain member cannot set limits');
select pg_temp.login('00000000-0000-0000-0000-00000000d003');
select throws_ok($$select public.save_member_limits(930004, 'sales', 500, 1000)$$, 'member/not-allowed', 'an admin of another company cannot set limits');
select throws_ok(format('select public.add_travel_window(930004, %L, %L)', pg_temp.d(10), pg_temp.d(12)), 'member/not-allowed', 'an admin of another company cannot add a window');
select pg_temp.login('00000000-0000-0000-0000-00000000d002');
select throws_ok($$select public.save_member_limits(930004, 'sales', -1, 1000)$$, 'member/invalid-input', 'a negative limit is refused');
select lives_ok($$select public.save_member_limits(930004, 'sales', 650, 1500)$$, 'the company admin sets position and limits');
select pg_temp.logout();
select results_eq('select position::text, per_night_limit, per_month_limit from public.members where id = 930004', $$values ('sales', 650, 1500)$$, 'limits are stored');

select pg_temp.login('00000000-0000-0000-0000-00000000d004');
select results_eq('select per_night, per_month, remaining, member_position::text from public.my_quota()', $$values (650, 1500, 1500, 'sales')$$, 'my_quota shows the personal limit and the position');
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select results_eq('select per_night, per_month, member_position::text from public.my_quota()', $$values (700, 5000, 'staff')$$, 'without a personal limit the group quota applies');

-- ---------------------------------------------------------------------------
-- Travel windows
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000d004');
select throws_ok(format('select public.create_booking(930001, %L, %L, 1, 1, 0, %L, null)', pg_temp.d(10), pg_temp.d(11), 'Sam'), 'booking/outside-travel-window', 'a sales member with no window cannot book');

select pg_temp.login('00000000-0000-0000-0000-00000000d002');
select throws_ok(format('select public.add_travel_window(930004, %L, %L)', pg_temp.d(12), pg_temp.d(10)), 'window/invalid-dates', 'a reversed window is refused');
select throws_ok(format('select public.add_travel_window(930004, %L, %L)', pg_temp.d(-9), pg_temp.d(-2)), 'window/invalid-dates', 'a window in the past is refused');
select lives_ok(format('select public.add_travel_window(930004, %L, %L, %L)', pg_temp.d(10), pg_temp.d(12), 'ทริปเหนือ'), 'the company admin adds a window');
select pg_temp.login('00000000-0000-0000-0000-00000000d006');
select lives_ok(format('select public.add_travel_window(930004, %L, %L)', pg_temp.d(13), pg_temp.d(14)), 'staff add a window');
select lives_ok($$select public.save_member_limits(930004, 'sales', 650, 1500)$$, 'staff set limits');

select pg_temp.login('00000000-0000-0000-0000-00000000d004');
select is((select count(*)::int from public.member_travel_windows), 2, 'a member reads the own windows');
select throws_ok(format('select public.create_booking(930001, %L, %L, 1, 1, 0, %L, null)', pg_temp.d(9), pg_temp.d(11), 'Sam'), 'booking/outside-travel-window', 'a stay that starts before the window is refused');
select throws_ok(format('select public.create_booking(930001, %L, %L, 1, 1, 0, %L, null)', pg_temp.d(14), pg_temp.d(16), 'Sam'), 'booking/outside-travel-window', 'a stay that runs past the window is refused');
select throws_ok(format('select public.create_booking(930002, %L, %L, 1, 1, 0, %L, null)', pg_temp.d(10), pg_temp.d(11), 'Sam'), 'booking/over-night-quota', 'the personal night limit applies');
select throws_ok(format('select public.create_booking(930001, %L, %L, 1, 1, 0, %L, null)', pg_temp.d(10), pg_temp.d(13), 'Sam'), 'booking/over-month-quota', 'the personal month limit applies');
select lives_ok(format('select public.create_booking(930001, %L, %L, 1, 1, 0, %L, null)', pg_temp.d(12), pg_temp.d(14), 'Sam'), 'a stay across two touching windows is accepted');
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select is((select count(*)::int from public.member_travel_windows), 0, 'another member does not see the windows');
select throws_ok('select public.delete_travel_window((select min(id) from public.member_travel_windows))', 'member/not-allowed', 'a plain member cannot delete a window');
select pg_temp.login('00000000-0000-0000-0000-00000000d002');
select lives_ok('select public.delete_travel_window((select max(id) from public.member_travel_windows where member_id = 930004))', 'the company admin deletes a window');
select pg_temp.logout();
select is((select count(*)::int from public.member_travel_windows where member_id = 930004), 1, 'the window is gone');

-- ---------------------------------------------------------------------------
-- Nights of a booking
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select lives_ok(format('select public.create_booking(930001, %L, %L, 2, 2, 0, %L, null)', pg_temp.d(20), pg_temp.d(24), 'Alice'), 'Alice books four nights, two units');
select pg_temp.logout();
create temp table t_ids as select max(id) as four from public.bookings where member_id = 930001;
grant select on t_ids to authenticated;
select results_eq('select count(*)::int, sum(price)::int from public.booking_nights where booking_id = (select four from t_ids)', $$values (4, 4800)$$, 'a booking stores one priced row per night');

select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select is((select count(*)::int from public.booking_nights where booking_id = (select four from t_ids)), 4, 'the owner reads the nights');
select throws_ok(format('select public.cancel_my_booking_nights((select four from t_ids), array[%L]::date[])', pg_temp.d(21)), 'nights/gap', 'a middle night cannot be cancelled alone');
select throws_ok(format('select public.cancel_my_booking_nights((select four from t_ids), array[%L]::date[])', pg_temp.d(30)), 'nights/not-cancellable', 'a night outside the booking is refused');
select throws_ok(format('select public.cancel_my_booking_nights((select four from t_ids), array[%L, %L, %L, %L]::date[])', pg_temp.d(20), pg_temp.d(21), pg_temp.d(22), pg_temp.d(23)), 'nights/none-left', 'cancelling every night is refused');
select throws_ok('select public.cancel_my_booking_nights((select four from t_ids), array[]::date[])', 'nights/invalid-input', 'an empty list is refused');
select lives_ok(format('select public.cancel_my_booking_nights((select four from t_ids), array[%L]::date[], %L)', pg_temp.d(23), 'กลับก่อน'), 'the last night is cancelled');
select results_eq('select check_in, check_out, nights, price_total, status::text from public.bookings where id = (select four from t_ids)',
  format($$values (%L::date, %L::date, 3, 3600, 'pending')$$, pg_temp.d(20), pg_temp.d(23)), 'dates and total follow the nights that remain');
select lives_ok(format('select public.cancel_my_booking_nights((select four from t_ids), array[%L]::date[])', pg_temp.d(20)), 'the first night is cancelled');
select results_eq('select check_in, nights, price_total from public.bookings where id = (select four from t_ids)',
  format($$values (%L::date, 2, 2400)$$, pg_temp.d(21)), 'the stay now starts a day later');
select is((select used from public.my_quota()), 2400, 'the quota used drops with the cancelled nights');
select is(public.room_units_left(930001, pg_temp.d(20)), 3, 'cancelled nights are free again');
select is(public.room_units_left(930001, pg_temp.d(21)), 1, 'kept nights stay taken');
select pg_temp.login('00000000-0000-0000-0000-00000000d004');
select throws_ok(format('select public.cancel_my_booking_nights((select four from t_ids), array[%L]::date[])', pg_temp.d(22)), 'booking/not-found', 'another member cannot cancel nights');
select is_empty('select * from public.booking_nights where booking_id = (select four from t_ids)', 'another member cannot read the nights');
select pg_temp.logout();
select is((select count(*)::int from public.booking_events where booking_id = (select four from t_ids) and note like 'ยกเลิก 1 คืน%'), 2, 'each night cancellation is in the history');

-- A booking without night rows (imported): rows are made on first need.
insert into public.bookings (id, code, member_id, hotel_id, room_id, check_in, check_out, units, price_total, status)
values (930050, 'LEG/930050', 930001, 930001, 930002, pg_temp.d(50), pg_temp.d(53), 1, 1000, 'confirmed');
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select lives_ok(format('select public.cancel_my_booking_nights(930050, array[%L]::date[])', pg_temp.d(52)), 'nights of an imported booking can be cancelled');
select pg_temp.logout();
select results_eq('select price from public.booking_nights where booking_id = 930050 order by night', $$values (334), (333)$$, 'the imported total is split evenly, remainder first');
select is((select price_total from public.bookings where id = 930050), 667, 'the imported total drops by the cancelled night');

-- ---------------------------------------------------------------------------
-- Check-in and check-out
-- ---------------------------------------------------------------------------
-- Stay that started yesterday and ends in two days (three nights, 600 each).
insert into public.bookings (id, code, member_id, hotel_id, room_id, check_in, check_out, units, price_total, status) values
  (930060, 'CI/930060', 930001, 930001, 930001, pg_temp.d(-1), pg_temp.d(2), 1, 1800, 'confirmed'),
  (930061, 'CI/930061', 930001, 930001, 930001, pg_temp.d(60), pg_temp.d(61), 1, 600, 'confirmed'),
  (930062, 'CI/930062', 930001, 930001, 930001, pg_temp.d(70), pg_temp.d(71), 1, 600, 'pending'),
  (930063, 'CI/930063', 930001, 930001, 930001, pg_temp.d(-5), pg_temp.d(-3), 1, 1200, 'confirmed'),
  (930064, 'CI/930064', 930004, 930001, 930001, pg_temp.d(0), pg_temp.d(1), 1, 600, 'confirmed');
insert into public.booking_nights (booking_id, night, price) select 930060, pg_temp.d(i), 600 from generate_series(-1, 1) i;

select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select throws_ok('select public.check_in_my_booking(930061, 13.7, 100.5)', 'stay/too-early', 'check-in before the first day is refused');
select throws_ok('select public.check_in_my_booking(930062, 13.7, 100.5)', 'stay/not-confirmed', 'check-in of a pending booking is refused');
select throws_ok('select public.check_in_my_booking(930063, 13.7, 100.5)', 'stay/too-late', 'check-in after the stay is refused');
select throws_ok('select public.check_in_my_booking(930064, 13.7, 100.5)', 'booking/not-found', 'check-in of another member''s booking is refused');
select throws_ok('select public.check_in_my_booking(930060, 95, 100.5)', 'stay/invalid-location', 'an impossible latitude is refused');
select throws_ok('select public.check_in_my_booking(930060, 13.7, null)', 'stay/invalid-location', 'half a position is refused');
select throws_ok('select public.check_out_my_booking(930060, 13.7, 100.5)', 'stay/cannot-check-out', 'check-out before check-in is refused');
select lives_ok('select public.check_in_my_booking(930060, 13.7563309, 100.5017651)', 'the guest checks in during the stay');
select pg_temp.logout();
select results_eq('select status::text, checkin_lat, checkin_lng, checked_in_at is not null from public.bookings where id = 930060',
  $$values ('checked_in', 13.756331, 100.501765, true)$$, 'status, time and position are stored');
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select throws_ok('select public.check_in_my_booking(930060, 13.7, 100.5)', 'stay/cannot-check-in', 'a second check-in is refused');
select lives_ok('select public.check_out_my_booking(930060, null, null, true)', 'the guest checks out early without a position');
select pg_temp.logout();
select results_eq('select status::text, check_out, nights, price_total, checkout_lat is null, checked_out_at is not null from public.bookings where id = 930060',
  format($$values ('checked_out', %L::date, 1, 600, true, true)$$, pg_temp.d(0)), 'leaving early gives back the nights not used');
select is(public.room_units_left(930001, pg_temp.d(0)), 2, 'tonight is free again after the early check-out (one unit stays with another guest)');
select is((select note from public.booking_events where booking_id = 930060 and to_status = 'checked_out'), 'เช็คเอาท์เอง · ออกก่อนกำหนด คืน 2 คืน · ไม่มีพิกัด', 'the history says what happened');

-- Keeping the nights when leaving early.
select pg_temp.login('00000000-0000-0000-0000-00000000d004');
select lives_ok('select public.check_in_my_booking(930064)', 'check-in without a position is accepted');
select lives_ok('select public.check_out_my_booking(930064, 13.7, 100.5, false)', 'check-out on the first day');
select pg_temp.logout();
select results_eq('select status::text, nights, price_total, checkout_lat from public.bookings where id = 930064', $$values ('checked_out', 1, 600, 13.700000)$$, 'at least one night is always kept');
select is((select note from public.booking_events where booking_id = 930064 and to_status = 'checked_in'), 'เช็คอินเอง · ไม่มีพิกัด', 'a missing position is flagged in the history');

-- Staff: checked_in -> checked_out, and closing past stays.
insert into public.bookings (id, code, member_id, hotel_id, room_id, check_in, check_out, units, price_total, status, checked_in_at) values
  (930070, 'CO/930070', 930001, 930001, 930001, pg_temp.d(-4), pg_temp.d(-2), 1, 1200, 'checked_in', now() - interval '4 days'),
  (930071, 'CO/930071', 930001, 930001, 930001, pg_temp.d(-9), pg_temp.d(-7), 1, 1200, 'checked_in', null),
  (930072, 'CO/930072', 930004, 930001, 930001, pg_temp.d(-1), pg_temp.d(3), 1, 2400, 'checked_in', now() - interval '1 day');
select pg_temp.login('00000000-0000-0000-0000-00000000d006');
select lives_ok($$select public.staff_set_booking_status(930072, 'checked_out')$$, 'staff check a guest out');
select throws_ok($$select public.staff_set_booking_status(930072, 'checked_in')$$, '22023', null, 'a checked-out booking is final');
select throws_ok('select public.close_past_stays()', '42501', null, 'signed-in users cannot run the closing job');
select pg_temp.logout();
select is((select checked_out_at is not null from public.bookings where id = 930072), true, 'staff check-out stores the time');
select is(public.close_past_stays(), 1, 'only stays checked in through the new system are closed');
select results_eq('select id, status::text from public.bookings where id in (930070, 930071) order by id', $$values (930070::bigint, 'checked_out'), (930071::bigint, 'checked_in')$$, 'imported checked-in rows are left alone');

-- Staff cancellation drops the night rows.
select pg_temp.login('00000000-0000-0000-0000-00000000d006');
select lives_ok($$select public.staff_set_booking_status((select four from t_ids), 'cancelled', 'test')$$, 'staff cancel a booking');
select pg_temp.logout();
select is_empty('select 1 from public.booking_nights where booking_id = (select four from t_ids)', 'night rows of a cancelled booking are removed');

select * from finish();
rollback;
