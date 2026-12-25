-- Database tests for cost prices, markup, promotions, company discounts and
-- coupons. Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- Rules that exist in this database must not change the numbers below.
update public.promotions set is_active = false;
update public.price_markups set kind = 'percent', value = 10 where hotel_id is null and room_id is null;
update public.payment_settings set promptpay_id = '0812345678', promptpay_name = 'Test Co';

insert into public.provinces (id, code, name_th, name_en) values (971, 'R1', 'จังหวัดราคา', 'Price 1');
insert into public.companies (id, name) values (970001, 'Price Co'), (970002, 'Plain Co');
insert into public.groups (id, company_id, name, province_mode) values (970001, 970001, 'All', 'all'), (970002, 970002, 'All', 'all');
insert into public.group_quotas (group_id, month, per_night, per_month)
  select g, m, 1000, 20000 from unnest(array[970001, 970002]) g, generate_series(1, 12) m;
insert into public.members (id, company_id, group_id, email, first_name, role) values
  (970001, 970001, 970001, 'r-alice@test.local', 'Alice', 'member'),
  (970002, 970002, 970002, 'r-bob@test.local', 'Bob', 'member');
insert into public.staff (id, email, name) values (970001, 'r-ops@test.local', 'Ops');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000b001', 'r-alice@test.local'),
  ('00000000-0000-0000-0000-00000000b002', 'r-bob@test.local'),
  ('00000000-0000-0000-0000-00000000b003', 'r-ops@test.local');
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000b001' where id = 970001;
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000b002' where id = 970002;
update public.staff set auth_user_id = '00000000-0000-0000-0000-00000000b003' where id = 970001;
insert into public.hotels (id, slug, name, province_id, price_start) values (970001, 'price-hotel-1', 'Price Hotel', 971, 900), (970002, 'price-hotel-2', 'Other Hotel', 971, 900);
insert into public.rooms (id, hotel_id, name, total_units) values
  (970001, 970001, 'With cost', 5), (970002, 970001, 'No cost', 5), (970003, 970002, 'Other', 5);
insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun) values
  (970001, 900, 900, 900, 900, 900, 900, 900), (970002, 900, 900, 900, 900, 900, 900, 900), (970003, 900, 900, 900, 900, 900, 900, 900);

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;

-- ---------------------------------------------------------------------------
-- Selling price from cost and markup
-- ---------------------------------------------------------------------------
select is(public.room_price_on(970001, current_date + 40), 900, 'without a cost the stored selling price is used');
insert into public.room_costs (room_id, mon, tue, wed, thu, fri, sat, sun) values (970001, 500, 500, 500, 500, 500, 500, 500);
select is(public.room_price_on(970001, current_date + 40), 550, 'cost plus the global markup of 10%');
select is(public.room_price_on(970002, current_date + 40), 900, 'a room without a cost keeps its selling price');
insert into public.price_markups (hotel_id, kind, value) values (970001, 'baht', 200);
select is(public.room_price_on(970001, current_date + 40), 700, 'the hotel markup wins over the global one');
insert into public.price_markups (room_id, kind, value) values (970001, 'percent', 25);
select is(public.room_price_on(970001, current_date + 40), 625, 'the room markup wins over the hotel one');
select is(public.price_part(333, 'percent', 10), 33, 'percentages round to whole baht');
select is(public.price_part(335, 'percent', 10), 34, 'half a baht rounds up');
select throws_ok($$insert into public.price_markups (hotel_id, kind, value) values (970001, 'baht', 1)$$, '23505', null, 'one markup per hotel');
select throws_ok($$insert into public.price_markups (kind, value) values ('baht', 1)$$, '23505', null, 'one global markup');
select throws_ok($$insert into public.price_markups (hotel_id, kind, value) values (970002, 'percent', 501)$$, '23514', null, 'a markup is at most 500%');
select throws_ok($$insert into public.room_costs (room_id, mon, tue, wed, thu, fri, sat, sun) values (970001, 1, 1, 1, 1, 1, 1, 1)$$, '23505', null, 'one default cost per room');

-- A dated selling price is more specific than the default cost; a dated cost is the most specific.
insert into public.room_rates (room_id, valid_from, valid_to, mon, tue, wed, thu, fri, sat, sun)
  values (970001, current_date + 50, current_date + 51, 1500, 1500, 1500, 1500, 1500, 1500, 1500);
select is(public.room_price_on(970001, current_date + 50), 1500, 'a dated selling price wins over the default cost');
insert into public.room_costs (room_id, valid_from, valid_to, mon, tue, wed, thu, fri, sat, sun)
  values (970001, current_date + 51, current_date + 51, 1000, 1000, 1000, 1000, 1000, 1000, 1000);
select is(public.room_price_on(970001, current_date + 51), 1250, 'a dated cost wins over a dated selling price');
select is(public.room_cost_on(970001, current_date + 51), 1000, 'the dated cost is the cost of that night');
select is(public.room_cost_on(970002, current_date + 40), null, 'no cost is null');

select public.refresh_price_start(970001);
select is((select price_start from public.hotels where id = 970001), 625, '"price from" follows cost plus markup');
select is((select price_start from public.hotels where id = 970002), 900, 'other hotels are untouched');

-- ---------------------------------------------------------------------------
-- Promotions and company discount
-- ---------------------------------------------------------------------------
select is(public.room_offer_on(970001, current_date + 40, null, 'public'), 625, 'no discount: the offer is the selling price');
insert into public.promotions (name, hotel_id, date_from, date_to, kind, value) values ('Hotel 20%', 970001, current_date + 40, current_date + 41, 'percent', 20);
select is(public.room_offer_on(970001, current_date + 40, null, 'public'), 500, 'a hotel promotion takes 20%');
select is(public.room_offer_on(970001, current_date + 42, null, 'public'), 625, 'outside its dates the promotion does nothing');
select is(public.room_offer_on(970003, current_date + 40, null, 'public'), 900, 'another hotel is not discounted');
insert into public.promotions (name, room_id, date_from, date_to, kind, value) values ('Room 200', 970001, current_date + 40, current_date + 40, 'baht', 200);
select is(public.room_offer_on(970001, current_date + 40, null, 'public'), 425, 'the bigger promotion applies, promotions do not add up');
select is(public.room_offer_on(970002, current_date + 40, null, 'public'), 720, 'a room promotion is for its room only');
insert into public.promotions (name, date_from, date_to, kind, value, audience) values ('Members 50%', current_date + 41, current_date + 41, 'percent', 50, 'member');
select is(public.room_offer_on(970001, current_date + 41, null, 'public'), 500, 'a member promotion is not for the public');
select is(public.room_offer_on(970001, current_date + 41, null, 'member'), 312, 'a member promotion is for members');
insert into public.promotions (name, room_id, date_from, date_to, kind, value) values ('Too much', 970002, current_date + 45, current_date + 45, 'baht', 5000);
select is(public.room_offer_on(970002, current_date + 45, null, 'public'), 1, 'a price never goes below 1 baht');
update public.promotions set is_active = false where name = 'Too much';
select is(public.room_offer_on(970002, current_date + 45, null, 'public'), 900, 'a promotion switched off does nothing');
select throws_ok($$insert into public.promotions (name, date_from, date_to, kind, value) values ('x', current_date, current_date, 'percent', 91)$$, '23514', null, 'a promotion is at most 90%');

update public.companies set discount_kind = 'percent', discount_value = 10 where id = 970001;
select is(public.room_offer_on(970001, current_date + 42, 970001, 'member'), 562, 'the company discount takes 10%');
select is(public.room_offer_on(970001, current_date + 40, 970001, 'member'), 382, 'the company discount comes after the promotion');
select is(public.room_offer_on(970001, current_date + 42, 970002, 'member'), 625, 'another company has no discount');
select throws_ok($$update public.companies set discount_kind = 'percent', discount_value = 0 where id = 970002$$, '23514', null, 'a discount needs a value');
select throws_ok($$update public.companies set discount_kind = null, discount_value = 5 where id = 970002$$, '23514', null, 'a value needs a kind');

-- ---------------------------------------------------------------------------
-- Coupons
-- ---------------------------------------------------------------------------
insert into public.coupons (code, kind, value, valid_from, valid_to, max_uses, min_total) values
  ('SAVE100', 'baht', 100, public.bkk_today(), public.bkk_today() + 30, 1, 1000),
  ('TENOFF', 'percent', 10, public.bkk_today(), public.bkk_today() + 30, null, 0),
  ('OLDONE', 'baht', 100, public.bkk_today() - 30, public.bkk_today() - 1, null, 0),
  ('PUBONLY', 'baht', 50, public.bkk_today(), public.bkk_today() + 30, null, 0),
  ('HUGE', 'baht', 99999, public.bkk_today(), public.bkk_today() + 30, null, 0),
  ('SWITCHEDOFF', 'baht', 50, public.bkk_today(), public.bkk_today() + 30, null, 0);
update public.coupons set audience = 'public' where code = 'PUBONLY';
update public.coupons set is_active = false where code = 'SWITCHEDOFF';
select throws_ok($$insert into public.coupons (code, kind, value, valid_from, valid_to) values ('lower', 'baht', 1, current_date, current_date)$$, '23514', null, 'codes are upper case');
select is((select amount from public.coupon_check(' tenoff ', 2000, 'member')), 200, 'a code is found in any case and takes 10%');
select is((select count(*)::int from public.coupon_check('', 2000, 'member')), 0, 'no code gives no row');
select throws_ok($$select * from public.coupon_check('NOPE', 2000, 'member')$$, 'P0001', 'coupon/not-found', 'unknown code');
select throws_ok($$select * from public.coupon_check('SWITCHEDOFF', 2000, 'member')$$, 'P0001', 'coupon/not-found', 'a code switched off');
select throws_ok($$select * from public.coupon_check('OLDONE', 2000, 'member')$$, 'P0001', 'coupon/expired', 'an expired code');
select throws_ok($$select * from public.coupon_check('PUBONLY', 2000, 'member')$$, 'P0001', 'coupon/wrong-channel', 'a public code used by a member');
select throws_ok($$select * from public.coupon_check('SAVE100', 999, 'member')$$, 'P0001', 'coupon/min-total', 'below the minimum total');
select is((select amount from public.coupon_check('HUGE', 700, 'public')), 699, 'a coupon leaves at least 1 baht to pay');

-- ---------------------------------------------------------------------------
-- Pricing a stay
-- ---------------------------------------------------------------------------
-- Room 970001, nights +42 and +43 at 625, two units, no discount.
select is((select total from public.price_stay(970001, current_date + 42, current_date + 44, 2, null, 'public', null)), 2500, 'two nights, two units');
select is((select prices from public.price_stay(970001, current_date + 42, current_date + 44, 2, null, 'public', null)), '{1250,1250}'::integer[], 'one price per night for all units');
select is((select costs from public.price_stay(970001, current_date + 42, current_date + 44, 2, null, 'public', null)), '{1000,1000}'::integer[], 'the cost of each night');
select is((select costs from public.price_stay(970002, current_date + 42, current_date + 44, 1, null, 'public', null)), '{0,0}'::integer[], 'cost 0 when unknown');
-- Nights +40 (425) and +41 (500): list 1250, before coupon 925, SAVE100 needs 1000.
select throws_ok($$select * from public.price_stay(970001, current_date + 40, current_date + 42, 1, null, 'public', 'SAVE100')$$, 'P0001', 'coupon/min-total', 'the minimum is checked after the other discounts');
select is((select total from public.price_stay(970001, current_date + 40, current_date + 42, 1, null, 'public', 'TENOFF')), 832, '925 less 10% (93) is 832');
select is((select coupon_amount from public.price_stay(970001, current_date + 40, current_date + 42, 1, null, 'public', 'TENOFF')), 93, 'the coupon amount');
select is((select (select sum(p) from unnest(prices) p)::int from public.price_stay(970001, current_date + 40, current_date + 42, 1, null, 'public', 'TENOFF')), 832, 'the nights add up to the total');
select is((select list_total from public.price_stay(970001, current_date + 40, current_date + 42, 1, null, 'public', 'TENOFF')), 1250, 'the price before discounts');
select is((select (select sum(p) from unnest(prices) p)::int from public.price_stay(970002, current_date + 60, current_date + 67, 1, null, 'public', 'SAVE100')), 6200, 'a baht coupon spread over seven nights still adds up');
select ok((select bool_and(p >= 0) from public.price_stay(970001, current_date + 40, current_date + 42, 1, null, 'public', 'HUGE'), unnest(prices) p), 'no night goes below zero');
select is((select total from public.price_stay(970001, current_date + 40, current_date + 42, 1, null, 'public', 'HUGE')), 1, 'the biggest coupon leaves 1 baht');
select throws_ok($$select * from public.price_stay(970001, current_date + 40, current_date + 40, 1, null, 'public', null)$$, 'P0001', 'booking/invalid-input', 'a stay needs a night');

-- JSON for the pages
select is(public.public_stay_quote(970001, current_date + 40, current_date + 42, 1, 'TENOFF')->>'total', '832', 'the quote has the total');
select is(public.public_stay_quote(970001, current_date + 40, current_date + 42, 1, 'OLDONE')->>'coupon_error', 'coupon/expired', 'a bad coupon is reported, not fatal');
select is(public.public_stay_quote(970001, current_date + 40, current_date + 42, 1, 'OLDONE')->>'total', '925', 'the quote is then without the coupon');
select is(jsonb_array_length(public.public_stay_quote(970001, current_date + 40, current_date + 42, 1)->'nights'), 2, 'the quote lists the nights');
insert into public.rooms (id, hotel_id, name, total_units) values (970009, 970001, 'Unpriced', 1);
select is(public.public_stay_quote(970009, current_date + 40, current_date + 42, 1)->>'error', 'booking/no-price', 'a room without a price gives an error');

-- ---------------------------------------------------------------------------
-- Offers and bookings
-- ---------------------------------------------------------------------------
select is((select stay_price from public.public_room_offers(970001, current_date + 40, current_date + 42) where room_id = 970001), 925, 'the public offer is discounted');
select is((select list_price from public.public_room_offers(970001, current_date + 40, current_date + 42) where room_id = 970001), 1250, 'the public offer carries the normal price');

-- Member of the company with a 10% discount: +40 = 425 - 43 = 382, +41 = 312 - 31 = 281.
select pg_temp.login('00000000-0000-0000-0000-00000000b001');
select is((select stay_price from public.hotel_room_offers(970001, current_date + 40, current_date + 42) where room_id = 970001), 663, 'the member offer has promotion and company discount');
select is((select max_night_price from public.hotel_room_offers(970001, current_date + 40, current_date + 42) where room_id = 970001), 382, 'the dearest night after discounts');
select is((select list_price from public.hotel_room_offers(970001, current_date + 40, current_date + 42) where room_id = 970001), 1250, 'the member offer carries the normal price');
select is(public.my_stay_quote(970001, current_date + 40, current_date + 42, 1, 'TENOFF')->>'total', '597', 'the member quote: 663 less 10% (66)');
select is(public.my_stay_quote(970001, current_date + 40, current_date + 42, 1, 'PUBONLY')->>'coupon_error', 'coupon/wrong-channel', 'a public coupon is refused for a member');
select is_empty('select * from public.room_costs', 'a member cannot read costs');
select is_empty('select * from public.price_markups', 'a member cannot read markups');
select is_empty('select * from public.promotions', 'a member cannot read promotions');
select is_empty('select * from public.coupons', 'a member cannot read coupons');
select throws_ok($$select public.room_cost_on(970001, current_date + 40)$$, '42501', null, 'a member cannot ask for a cost');
select throws_ok($$select public.room_offer_on(970001, current_date + 40, 970002, 'member')$$, '42501', null, 'a member cannot price for another company');
select throws_ok($$select * from public.coupon_check('TENOFF', 1000, 'member')$$, '42501', null, 'a member cannot probe coupons directly');
select throws_ok($$select public.refresh_price_start(null)$$, '42501', null, 'a member cannot refresh prices');
select throws_ok($$select public.public_stay_quote(970001, current_date + 40, current_date + 42, 1)$$, '42501', null, 'a member cannot call the public quote');
select throws_ok($$select public.create_booking(970001, current_date + 40, current_date + 42, 1, 2, 0, 'Alice', '081', 'OLDONE')$$, 'P0001', 'coupon/expired', 'a bad coupon stops the booking');
create temp table t as select (public.create_booking(970001, current_date + 40, current_date + 42, 1, 2, 0, 'Alice', '081', 'tenoff')).id;
grant select on t to authenticated;
select is((select price_total from public.bookings where id = (select id from t)), 597, 'the booking is charged the quoted total');
select is((select coupon_code || ':' || coupon_amount from public.bookings where id = (select id from t)), 'TENOFF:66', 'the coupon is kept on the booking');
select is((select sum(price)::int from public.booking_nights where booking_id = (select id from t)), 597, 'the nights add up to the total');
select is((select sum(list_price)::int from public.booking_nights where booking_id = (select id from t)), 1250, 'the nights keep the normal price');
select is_empty('select * from public.booking_night_costs', 'a member cannot read the cost of a booking');
select pg_temp.logout();
select is((select sum(cost)::int from public.booking_night_costs where booking_id = (select id from t)), 1000, 'the cost of the booked nights is kept');

-- The per-night limit looks at the price after discounts.
update public.group_quotas set per_night = 400 where group_id in (970001, 970002);
select pg_temp.login('00000000-0000-0000-0000-00000000b002');
select throws_ok($$select public.create_booking(970001, current_date + 40, current_date + 41, 1, 2, 0, 'Bob', '081')$$, 'P0001', 'booking/over-night-quota', '425 is over a limit of 400 without the company discount');
select pg_temp.logout();
update public.group_quotas set per_night = 1000 where group_id in (970001, 970002);

-- Coupon with one use
select pg_temp.login('00000000-0000-0000-0000-00000000b002');
create temp table t2 as select (public.create_booking(970002, current_date + 60, current_date + 62, 1, 2, 0, 'Bob', '081', 'SAVE100')).id;
grant select on t2 to authenticated;
select is((select price_total from public.bookings where id = (select id from t2)), 1700, '1800 less 100');
select pg_temp.logout();
select throws_ok($$select * from public.coupon_check('SAVE100', 2000, 'public')$$, 'P0001', 'coupon/used-up', 'the only use is taken');
update public.bookings set status = 'cancelled' where id = (select id from t2);
select is((select amount from public.coupon_check('SAVE100', 2000, 'public')), 100, 'a cancelled booking gives the use back');

-- Public booking with a coupon
create temp table t3 as select (public.create_public_booking(970001, current_date + 40, current_date + 42, 1, 2, 0, 'Guest', '0811111111', 'r-guest@test.local', repeat('9', 64), false, null, null, null, null, 'PUBONLY')).id;
select is((select price_total from public.bookings where id = (select id from t3)), 875, 'public: 925 less 50');
select is((select coupon_code from public.bookings where id = (select id from t3)), 'PUBONLY', 'the public booking keeps its coupon');
select is((select sum(price)::int from public.booking_nights where booking_id = (select id from t3)), 875, 'its nights add up');

-- Staff
select pg_temp.login('00000000-0000-0000-0000-00000000b003');
select isnt_empty('select * from public.room_costs where room_id = 970001', 'staff read costs');
select isnt_empty('select * from public.price_markups', 'staff read markups');
select isnt_empty('select * from public.promotions', 'staff read promotions');
select isnt_empty('select * from public.coupons', 'staff read coupons');
select isnt_empty('select * from public.booking_night_costs', 'staff read booking costs');
select throws_ok($$update public.room_costs set mon = 1$$, '42501', null, 'staff cannot write costs directly');
select throws_ok($$insert into public.coupons (code, kind, value, valid_from, valid_to) values ('FREEBIE', 'percent', 90, current_date, current_date)$$, '42501', null, 'staff cannot write coupons directly');
select lives_ok($$select public.staff_save_room(970002, 970001, 'No cost', null, 2, 0, 5, true, array[800, 800, 800, 800, 800, 800, 800])$$, 'staff save a room');
select pg_temp.logout();
select is((select price_start from public.hotels where id = 970001), 625, 'saving a room keeps "price from" on the cost rules');

-- Not signed in
select set_config('role', 'anon', true);
select throws_ok($$select public.room_price_on(970001, current_date + 40)$$, '42501', null, 'anon cannot ask for a price');
select throws_ok($$select public.my_stay_quote(970001, current_date + 40, current_date + 42, 1)$$, '42501', null, 'anon cannot ask for a quote');
select set_config('role', 'postgres', true);

select * from finish();
rollback;
