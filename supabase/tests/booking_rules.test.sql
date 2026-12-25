-- Database tests for the booking rules. Run with: supabase test db
-- Everything runs in one transaction and is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- ---------------------------------------------------------------------------
-- Fixtures (ids far above imported data)
-- ---------------------------------------------------------------------------
insert into public.provinces (id, code, name_th, name_en) values (901, 'T1', 'จังหวัดทดสอบ 1', 'Test 1'), (902, 'T2', 'จังหวัดทดสอบ 2', 'Test 2');
insert into public.companies (id, name) values (900001, 'Test Co'), (900002, 'Other Co');
insert into public.groups (id, company_id, name, province_mode) values
  (900001, 900001, 'Sales', 'all'), (900002, 900001, 'Only province 1', 'some'), (900003, 900002, 'Other', 'all');
insert into public.group_quotas (group_id, month, per_night, per_month)
  select g, m, 700, 2000 from unnest(array[900001, 900002, 900003]) g, generate_series(1, 12) m;
insert into public.group_provinces (group_id, province_id) values (900002, 901);
insert into public.members (id, company_id, group_id, email, first_name, role) values
  (900001, 900001, 900001, 'alice@test.local', 'Alice', 'member'),
  (900002, 900001, 900001, 'bob@test.local', 'Bob', 'admin'),
  (900003, 900001, 900002, 'carol@test.local', 'Carol', 'member'),
  (900004, 900001, null, 'dave@test.local', 'Dave', 'member'),
  (900005, 900002, 900003, 'erin@test.local', 'Erin', 'member');
insert into public.staff (id, email, name) values (900001, 'ops@test.local', 'Ops');
insert into public.hotels (id, slug, name, province_id, price_start) values
  (900001, 'test-hotel-1', 'Test Hotel 1', 901, 600), (900002, 'test-hotel-2', 'Test Hotel 2', 902, 600);
insert into public.rooms (id, hotel_id, name, total_units) values
  (900001, 900001, 'Standard', 1), (900002, 900001, 'Deluxe', 5), (900003, 900002, 'Standard', 5);
insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun) values
  (900001, 600, 600, 600, 600, 600, 600, 600),
  (900002, 900, 900, 900, 900, 900, 900, 900),
  (900003, 600, 600, 600, 600, 600, 600, 600);
-- Dated plan: room 900001 costs 650 on day +20 only.
insert into public.room_rates (room_id, valid_from, valid_to, mon, tue, wed, thu, fri, sat, sun)
  values (900001, public.bkk_today() + 20, public.bkk_today() + 20, 650, 650, 650, 650, 650, 650, 650);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000a001', 'alice@test.local'),
  ('00000000-0000-0000-0000-00000000a002', 'BOB@test.local'),
  ('00000000-0000-0000-0000-00000000a003', 'carol@test.local'),
  ('00000000-0000-0000-0000-00000000a004', 'dave@test.local'),
  ('00000000-0000-0000-0000-00000000a005', 'erin@test.local'),
  ('00000000-0000-0000-0000-00000000a006', 'ops@test.local'),
  ('00000000-0000-0000-0000-00000000a007', 'nobody@test.local');

-- Act as a signed-in user.
create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;

-- ---------------------------------------------------------------------------
-- Sign-in link
-- ---------------------------------------------------------------------------
select is((select auth_user_id::text from public.members where id = 900001), '00000000-0000-0000-0000-00000000a001', 'new auth user is linked to its member by e-mail');
select is((select auth_user_id::text from public.members where id = 900002), '00000000-0000-0000-0000-00000000a002', 'e-mail match ignores letter case');
select is((select auth_user_id::text from public.staff where id = 900001), '00000000-0000-0000-0000-00000000a006', 'new auth user is linked to its staff row');

-- ---------------------------------------------------------------------------
-- Read models
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000a001');
select results_eq('select per_night, per_month, used, remaining from public.my_quota()', $$values (700, 2000, 0, 2000)$$, 'my_quota shows the group quota');
select results_eq(
  format('select room_id, stay_price, max_night_price, units_left from public.hotel_room_offers(900001, %L, %L)', public.bkk_today() + 5, public.bkk_today() + 7),
  $$values (900001::bigint, 1200, 600, 1), (900002::bigint, 1800, 900, 5)$$, 'offers give stay price and free units');
select is(public.room_price_on(900001, public.bkk_today() + 20), 650, 'a dated rate plan wins over the default');
select is_empty(format('select * from public.hotel_room_offers(900001, %L, %L)', public.bkk_today() + 7, public.bkk_today() + 5), 'offers reject a reversed date range');

-- ---------------------------------------------------------------------------
-- create_booking
-- ---------------------------------------------------------------------------
select lives_ok(format('select public.create_booking(900001, %L, %L, 1, 2, 0, %L, %L)', public.bkk_today() + 5, public.bkk_today() + 7, '  Alice A  ', '0800000000'), 'a valid booking is created');
select results_eq(
  'select status::text, price_total, nights, guest_name, member_id from public.bookings where room_id = 900001',
  $$values ('pending', 1200, 2, 'Alice A', 900001::bigint)$$, 'booking is pending with the price computed by the database');
select matches((select code from public.bookings where room_id = 900001), '^\d{8}/\d+$', 'booking code is date/id');
select results_eq('select used, remaining from public.my_quota()', $$values (1200, 800)$$, 'quota used goes up');
select throws_ok(format('select public.create_booking(900003, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 6, public.bkk_today() + 7, 'A'), 'P0001', 'booking/already-booked', 'one booking per night per member');
select throws_ok(format('select public.create_booking(900003, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 10, public.bkk_today() + 12, 'A'), 'P0001', 'booking/over-month-quota', 'monthly quota is enforced');
select throws_ok(format('select public.create_booking(900002, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 10, public.bkk_today() + 11, 'A'), 'P0001', 'booking/over-night-quota', 'per-night quota is enforced');
select throws_ok(format('select public.create_booking(900003, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() - 1, public.bkk_today() + 1, 'A'), 'P0001', 'booking/invalid-dates', 'past check-in is rejected');
select throws_ok(format('select public.create_booking(900003, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 10, public.bkk_today() + 11, '   '), 'P0001', 'booking/guest-name-required', 'guest name is required');
select throws_ok(format('select public.create_booking(900003, %L, %L, 0, 1, 0, %L, null)', public.bkk_today() + 10, public.bkk_today() + 11, 'A'), 'P0001', 'booking/invalid-input', 'zero units is rejected');
select throws_ok($$insert into public.bookings (code, hotel_id, check_in, check_out, price_total) values ('x', 900001, current_date + 1, current_date + 2, 1)$$, '42501', null, 'a member cannot insert a booking directly');
select throws_ok('select public.member_month_used(900005)', '42501', null, 'internal quota helper is not callable by users');

select pg_temp.login('00000000-0000-0000-0000-00000000a005');
select throws_ok(format('select public.create_booking(900001, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 6, public.bkk_today() + 7, 'Erin'), 'P0001', 'booking/sold-out', 'a full room cannot be booked by another company');
select is((select count(*)::int from public.bookings), 0, 'another company sees none of the bookings');

select pg_temp.login('00000000-0000-0000-0000-00000000a003');
select throws_ok(format('select public.create_booking(900003, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 10, public.bkk_today() + 11, 'Carol'), 'P0001', 'booking/province-not-allowed', 'province rule is enforced');
select pg_temp.login('00000000-0000-0000-0000-00000000a004');
select throws_ok(format('select public.create_booking(900003, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 10, public.bkk_today() + 11, 'Dave'), 'P0001', 'booking/no-group', 'a member without a group cannot book');
select pg_temp.login('00000000-0000-0000-0000-00000000a007');
select throws_ok(format('select public.create_booking(900003, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 10, public.bkk_today() + 11, 'X'), '42501', 'booking/not-a-member', 'a login without a member row cannot book');

-- ---------------------------------------------------------------------------
-- Staff status change and fee accounting
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000a006');
select lives_ok('select public.staff_set_booking_status((select id from public.bookings where room_id = 900001), ''confirmed'')', 'staff confirm a booking');
select lives_ok('select public.staff_set_booking_status((select id from public.bookings where room_id = 900001), ''cancelled_fee_50'', ''late'')', 'staff cancel with a 50% fee');
select pg_temp.login('00000000-0000-0000-0000-00000000a001');
select results_eq('select used from public.my_quota()', $$values (600)$$, 'a 50% fee keeps half of the amount in the quota');
select is((select count(*)::int from public.booking_events), 3, 'member sees the history of the own booking');

-- ---------------------------------------------------------------------------
-- cancel_my_booking
-- ---------------------------------------------------------------------------
select lives_ok(format('select public.create_booking(900003, %L, %L, 1, 1, 0, %L, null)', public.bkk_today() + 10, public.bkk_today() + 12, 'Alice'), 'second booking fits the remaining quota');
select throws_ok('select public.cancel_my_booking((select id from public.bookings where room_id = 900001))', 'P0001', 'booking/cannot-cancel', 'a cancelled booking cannot be cancelled again');
select lives_ok('select public.cancel_my_booking((select id from public.bookings where room_id = 900003), ''plan changed'')', 'member cancels an upcoming booking');
select results_eq('select used from public.my_quota()', $$values (600)$$, 'cancelling without fee frees the quota');
select pg_temp.login('00000000-0000-0000-0000-00000000a005');
select throws_ok('select public.cancel_my_booking(1)', 'P0001', 'booking/not-found', 'a member cannot cancel a booking of someone else');

-- ---------------------------------------------------------------------------
-- Groups (company admin)
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000a001');
select throws_ok($$select public.save_group(null, 'X', 'all', null, array_fill(1, array[12]), array_fill(1, array[12]))$$, '42501', 'group/not-company-admin', 'only a company admin saves groups');
select pg_temp.login('00000000-0000-0000-0000-00000000a002');
select lives_ok($$select public.save_group(900001, 'Sales team', 'some', array[901, 9999]::smallint[], array_fill(800, array[12]), array_fill(3000, array[12]))$$, 'company admin updates a group');
select results_eq(
  $$select g.name, g.province_mode::text, (select count(*)::int from public.group_quotas q where q.group_id = g.id and q.per_night = 800 and q.per_month = 3000), (select array_agg(province_id::int) from public.group_provinces p where p.group_id = g.id) from public.groups g where g.id = 900001$$,
  $$values ('Sales team', 'some', 12, array[901])$$, 'group, twelve quotas and known provinces are stored');
select throws_ok($$select public.save_group(900003, 'Hack', 'all', null, array_fill(1, array[12]), array_fill(1, array[12]))$$, 'P0001', 'group/not-found', 'a group of another company cannot be changed');
select throws_ok('select public.delete_group(900001)', 'P0001', 'group/has-members', 'a group with members cannot be deleted');

-- ---------------------------------------------------------------------------
-- Rooms (staff)
-- ---------------------------------------------------------------------------
select throws_ok($$select public.staff_save_room(900001, 900001, 'Standard', null, 2, 0, 1, true, array[500,500,500,500,500,500,500])$$, '42501', 'staff/not-staff', 'only staff save rooms');
select pg_temp.login('00000000-0000-0000-0000-00000000a006');
select lives_ok($$select public.staff_save_room(900001, 900001, 'Standard', null, 2, 0, 3, true, array[500,500,500,500,500,550,550])$$, 'staff update a room and its prices');
select pg_temp.logout();
select results_eq(
  $$select r.total_units, x.mon, x.sun, h.price_start from public.rooms r join public.room_rates x on x.room_id = r.id and x.valid_from is null join public.hotels h on h.id = r.hotel_id where r.id = 900001$$,
  $$values (3, 500, 550, 500)$$, 'room, default prices and the hotel price-from are updated');

select * from finish();
rollback;
