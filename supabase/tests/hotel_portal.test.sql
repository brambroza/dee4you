-- Database tests for hotel accounts: what a hotel may read and change.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

update public.promotions set is_active = false;
update public.price_markups set kind = 'percent', value = 10 where hotel_id is null and room_id is null;
delete from public.price_markups where hotel_id is not null or room_id is not null;

insert into public.provinces (id, code, name_th, name_en) values (981, 'H1', 'จังหวัดโรงแรม', 'Hotel 1');
insert into public.hotels (id, slug, name, province_id, price_start, is_active) values
  (980001, 'portal-hotel-1', 'Portal Hotel', 981, 900, true), (980002, 'portal-hotel-2', 'Other Hotel', 981, 900, true);
insert into public.rooms (id, hotel_id, name, total_units, is_active) values
  (980001, 980001, 'Mine', 3, true), (980002, 980001, 'Mine, off sale', 3, false), (980003, 980002, 'Theirs', 3, true);
insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun) values
  (980001, 900, 900, 900, 900, 900, 900, 900), (980003, 900, 900, 900, 900, 900, 900, 900);
insert into public.room_costs (room_id, mon, tue, wed, thu, fri, sat, sun) values (980003, 700, 700, 700, 700, 700, 700, 700);
insert into public.room_blocks (id, room_id, date_from, date_to, units) values (980003, 980003, current_date + 5, current_date + 6, 1);
insert into public.staff (id, email, name) values (980001, 'h-ops@test.local', 'Ops');
insert into public.companies (id, name) values (980001, 'Portal Co');
insert into public.members (id, company_id, email, first_name, role) values (980001, 980001, 'h-alice@test.local', 'Alice', 'member');
insert into public.hotel_users (id, hotel_id, email, name) values
  (980001, 980001, 'h-front@test.local', 'Front desk'), (980002, 980002, 'h-other@test.local', 'Other'), (980003, 980001, 'h-off@test.local', 'Switched off');
update public.hotel_users set is_active = false where id = 980003;
-- The trigger links sign-ins to their rows by e-mail.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000c001', 'H-FRONT@test.local'),
  ('00000000-0000-0000-0000-00000000c002', 'h-other@test.local'),
  ('00000000-0000-0000-0000-00000000c003', 'h-off@test.local'),
  ('00000000-0000-0000-0000-00000000c004', 'h-ops@test.local'),
  ('00000000-0000-0000-0000-00000000c005', 'h-alice@test.local');
select is((select auth_user_id::text from public.hotel_users where id = 980001), '00000000-0000-0000-0000-00000000c001', 'a new sign-in is linked to its hotel account, whatever the case of the address');
select throws_ok($$insert into public.hotel_users (hotel_id, email) values (980002, 'H-Front@test.local')$$, '23505', null, 'one account per address, so one hotel per account');

-- Bookings of both hotels
insert into public.bookings (id, code, member_id, hotel_id, room_id, check_in, check_out, units, price_total, status, guest_name, guest_phone) values
  (980001, 'PORTAL-1', 980001, 980001, 980001, current_date + 10, current_date + 12, 1, 1800, 'confirmed', 'Guest One', '0811111111'),
  (980002, 'PORTAL-2', 980001, 980001, 980001, current_date + 20, current_date + 21, 1, 900, 'pending', 'Guest Two', null),
  (980003, 'PORTAL-3', 980001, 980002, 980003, current_date + 10, current_date + 12, 1, 1800, 'confirmed', 'Guest Three', null),
  (980004, 'PORTAL-4', 980001, 980001, 980001, current_date + 30, current_date + 31, 1, 900, 'cancelled', 'Guest Four', null);
insert into public.booking_nights (booking_id, night, price) values (980001, current_date + 10, 900), (980001, current_date + 11, 900);
insert into public.booking_night_costs (booking_id, night, cost) values (980001, current_date + 10, 600), (980001, current_date + 11, 600);

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;

-- ---------------------------------------------------------------------------
-- The hotel account
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000c001');
select is(public.current_hotel_id(), 980001::bigint, 'the account knows its hotel');
select is((select string_agg(id::text, ',' order by id) from public.rooms where hotel_id = 980001), '980001,980002', 'it reads its own rooms, also the one off sale');
select pg_temp.logout();
update public.rooms set is_active = false where id = 980003;
select pg_temp.login('00000000-0000-0000-0000-00000000c001');
select is((select count(*)::int from public.rooms where id = 980003), 0, 'it cannot read a room off sale of another hotel');
select pg_temp.logout();
update public.rooms set is_active = true where id = 980003;
select pg_temp.login('00000000-0000-0000-0000-00000000c001');
select is((select count(*)::int from public.hotel_users), 1, 'it reads only its own account row');
select is((select count(*)::int from public.room_costs), 0, 'it cannot read the cost of another hotel');
select is((select count(*)::int from public.room_blocks), 0, 'it cannot read the blocks of another hotel');
select is((select count(*)::int from public.bookings), 0, 'it cannot read the bookings table');
select is((select count(*)::int from public.price_markups), 0, 'it cannot read markups');
select is((select count(*)::int from public.hotel_cost_changes), 0, 'it cannot read the change history');
select is((select count(*)::int from public.promotions) + (select count(*)::int from public.coupons), 0, 'it cannot read promotions or coupons');
select throws_ok($$insert into public.room_costs (room_id, mon, tue, wed, thu, fri, sat, sun) values (980001, 1, 1, 1, 1, 1, 1, 1)$$, '42501', null, 'it cannot write costs directly');
select throws_ok($$select public.refresh_price_start(980001)$$, '42501', null, 'it cannot refresh prices directly');
select throws_ok($$select public.log_hotel_cost_change(980001, 980001, 980001, null, null, null, array[1,1,1,1,1,1,1])$$, '42501', null, 'it cannot write the history directly');

-- Default cost
select throws_ok($$select public.hotel_save_cost(980003, null, null, null, array[1,1,1,1,1,1,1])$$, 'P0001', 'hotel/room-not-found', 'no cost for a room of another hotel');
select throws_ok($$select public.hotel_save_cost(980001, null, null, null, array[1,1,1])$$, 'P0001', 'cost/invalid-input', 'seven amounts are needed');
select throws_ok($$select public.hotel_save_cost(980001, null, null, null, array[1,1,1,1,1,1,-1])$$, 'P0001', 'cost/invalid-input', 'no negative cost');
select throws_ok($$select public.hotel_save_cost(980001, null, current_date + 1, null, array[1,1,1,1,1,1,1])$$, 'P0001', 'cost/invalid-input', 'both dates or none');
select is(public.hotel_save_cost(980001, null, null, null, array[0,0,0,0,0,0,0]), null, 'clearing a cost that does not exist does nothing');
select lives_ok($$select public.hotel_save_cost(980001, null, null, null, array[600,600,600,600,600,800,800])$$, 'the hotel saves its default cost');
select is((select count(*)::int from public.room_costs where room_id = 980001), 1, 'the hotel reads its own cost');
select lives_ok($$select public.hotel_save_cost(980001, null, null, null, array[650,650,650,650,650,800,800])$$, 'the hotel changes its default cost');
select is((select count(*)::int from public.room_costs where room_id = 980001), 1, 'still one default plan');
select lives_ok($$select public.hotel_save_cost(980001, null, null, null, array[650,650,650,650,650,800,800])$$, 'saving the same cost again is fine');
select lives_ok($$select public.hotel_save_cost(980002, null, null, null, array[400,400,400,400,400,400,400])$$, 'a room off sale can get a cost too');

-- Dated cost
select throws_ok($$select public.hotel_save_cost(980001, null, current_date + 12, current_date + 10, array[1,1,1,1,1,1,1])$$, 'P0001', 'cost/invalid-input', 'the range must not run backwards');
select throws_ok($$select public.hotel_save_cost(980001, null, current_date - 10, current_date - 5, array[1,1,1,1,1,1,1])$$, 'P0001', 'cost/invalid-input', 'no plan that is already over');
select throws_ok($$select public.hotel_save_cost(980001, null, current_date + 1, current_date + 500, array[1,1,1,1,1,1,1])$$, 'P0001', 'cost/invalid-input', 'a range is at most a year');
select throws_ok($$select public.hotel_save_cost(980001, null, current_date + 40, current_date + 45, array[0,0,0,0,0,0,0])$$, 'P0001', 'cost/invalid-input', 'a dated plan needs a cost');
create temp table d as select public.hotel_save_cost(980001, null, current_date + 40, current_date + 45, array[1000,1000,1000,1000,1000,1000,1000]) as id;
grant select on d to authenticated;
select ok((select id from d) is not null, 'the hotel adds a dated cost');
select throws_ok($$select public.hotel_save_cost(980001, null, current_date + 45, current_date + 50, array[1,1,1,1,1,1,1])$$, 'P0001', 'cost/overlap', 'dated plans of a room may not overlap');
select lives_ok($$select public.hotel_save_cost(980001, null, current_date + 46, current_date + 50, array[1200,1200,1200,1200,1200,1200,1200])$$, 'the next range is fine');
select lives_ok($$select public.hotel_save_cost(980001, (select id from d), current_date + 41, current_date + 45, array[1100,1100,1100,1100,1100,1100,1100])$$, 'a dated plan can be changed, overlapping only itself');
select throws_ok($$select public.hotel_save_cost(980001, 999999999, current_date + 60, current_date + 61, array[1,1,1,1,1,1,1])$$, 'P0001', 'cost/not-found', 'unknown plan');
select throws_ok($$select public.hotel_delete_cost((select id from public.room_costs where room_id = 980001 and valid_from is null))$$, 'P0001', 'cost/not-found', 'the default plan is not deleted this way');
select pg_temp.logout();

select is(public.room_price_on(980001, current_date + 40), 715, 'outside the dated plan: default cost 650 or 800 plus 10%… here 650 + 65')
  where extract(isodow from current_date + 40) < 6;
select is(public.room_price_on(980001, current_date + 42), 1210, 'the selling price follows the dated cost at once (1100 + 10%)');
select is((select price_start from public.hotels where id = 980001), 715, '"price from" follows the cost of rooms on sale (the room off sale does not count)');
select is((select count(*)::int from public.hotel_cost_changes where hotel_id = 980001), 6, 'each real change is in the history, an unchanged save is not');
select is((select old_costs[1] || '>' || new_costs[1] from public.hotel_cost_changes where hotel_id = 980001 and room_id = 980001 and valid_from is null order by id desc limit 1), '600>650', 'the history keeps the old and the new cost');
select is((select count(*)::int from public.inbox_items where event = 'cost' and hotel_id = 980001), 1, 'the staff bell rings once for a burst of changes');
select throws_ok($$insert into public.inbox_items (audience, event) values ('staff', 'cost')$$, '23514', null, 'a cost notice needs a hotel');
select throws_ok($$insert into public.inbox_items (audience, event, hotel_id) values ('staff', 'new', 980001)$$, '23514', null, 'a booking notice needs a booking');

select pg_temp.login('00000000-0000-0000-0000-00000000c001');
select lives_ok($$select public.hotel_delete_cost((select id from d))$$, 'the hotel removes a dated plan');
select lives_ok($$select public.hotel_save_cost(980002, null, null, null, array[0,0,0,0,0,0,0])$$, 'all zero removes the default cost');
select is((select count(*)::int from public.room_costs where room_id = 980002), 0, 'the default cost is gone');

-- Date blocks
select throws_ok($$select public.hotel_add_block(980003, current_date + 5, current_date + 6, 1)$$, 'P0001', 'hotel/room-not-found', 'no block on a room of another hotel');
select throws_ok($$select public.hotel_add_block(980001, current_date - 1, current_date + 1, 1)$$, 'P0001', 'block/invalid-input', 'no block in the past');
select throws_ok($$select public.hotel_add_block(980001, current_date + 5, current_date + 4, 1)$$, 'P0001', 'block/invalid-input', 'the range must not run backwards');
select throws_ok($$select public.hotel_add_block(980001, current_date + 5, current_date + 6, 4)$$, 'P0001', 'block/invalid-input', 'not more units than the room has');
create temp table k as select public.hotel_add_block(980001, current_date + 5, current_date + 6, 2, '  ซ่อมห้อง  ') as id;
grant select on k to authenticated;
select is((select note || ':' || hotel_user_id from public.room_blocks where id = (select id from k)), 'ซ่อมห้อง:980001', 'the block is saved with who made it');
select throws_ok($$select public.hotel_delete_block(980003)$$, 'P0001', 'block/not-found', 'no deleting a block of another hotel');
select pg_temp.logout();
select is(public.room_units_left(980001, current_date + 5), 1, 'blocked units are off sale');
select is(public.room_units_left(980003, current_date + 5), 2, 'the other hotel keeps its block');
select pg_temp.login('00000000-0000-0000-0000-00000000c001');
select lives_ok($$select public.hotel_delete_block((select id from k))$$, 'the hotel removes its block');

-- Bookings
select is((select string_agg(code, ',') from public.hotel_bookings(current_date, current_date + 60)), 'PORTAL-1', 'only confirmed bookings of the own hotel');
select is((select cost_total from public.hotel_bookings(current_date, current_date + 60)), 1200, 'with the cost the hotel is owed');
select is((select count(*)::int from public.hotel_bookings(current_date + 12, current_date + 60)), 0, 'a stay that ended before the range is left out');
select is((select count(*)::int from public.hotel_bookings(current_date + 11, current_date + 11)), 1, 'a stay that covers the day is in');
select is((select count(*)::int from public.hotel_bookings(current_date + 60, current_date)), 0, 'a backwards range gives nothing');
select pg_temp.logout();

-- ---------------------------------------------------------------------------
-- Everyone else
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000c003');
select is(public.current_hotel_id(), null, 'an account switched off has no hotel');
select throws_ok($$select public.hotel_save_cost(980001, null, null, null, array[1,1,1,1,1,1,1])$$, '42501', null, 'an account switched off cannot save costs');
select is((select count(*)::int from public.hotel_bookings(current_date, current_date + 60)), 0, 'an account switched off sees no bookings');
select pg_temp.logout();

select pg_temp.login('00000000-0000-0000-0000-00000000c005');
select throws_ok($$select public.hotel_save_cost(980001, null, null, null, array[1,1,1,1,1,1,1])$$, '42501', null, 'a member cannot save costs');
select throws_ok($$select public.hotel_add_block(980001, current_date + 5, current_date + 6, 1)$$, '42501', null, 'a member cannot block rooms');
select is((select count(*)::int from public.hotel_bookings(current_date, current_date + 60)), 0, 'a member gets nothing from the hotel list');
select is((select count(*)::int from public.hotel_users), 0, 'a member cannot read hotel accounts');
select is((select count(*)::int from public.rooms where id = 980002), 0, 'a member still cannot read rooms off sale');
select pg_temp.logout();

select pg_temp.login('00000000-0000-0000-0000-00000000c004');
select is((select count(*)::int from public.hotel_users where hotel_id in (980001, 980002)), 3, 'staff read all hotel accounts');
select isnt_empty('select * from public.hotel_cost_changes where hotel_id = 980001', 'staff read the change history');
select is((select count(*)::int from public.inbox_items where event = 'cost' and hotel_id = 980001), 1, 'staff see the cost notice under the bell');
select throws_ok($$update public.hotel_users set hotel_id = 980002 where id = 980001$$, '42501', null, 'staff cannot move an account directly');
select pg_temp.logout();

select set_config('role', 'anon', true);
select throws_ok($$select public.hotel_bookings(current_date, current_date + 60)$$, '42501', null, 'anon cannot call the hotel list');
select throws_ok($$select public.hotel_save_cost(980001, null, null, null, array[1,1,1,1,1,1,1])$$, '42501', null, 'anon cannot save costs');
select throws_ok($$select * from public.hotel_users$$, '42501', null, 'anon cannot read hotel accounts');
select set_config('role', 'postgres', true);

select * from finish();
rollback;
