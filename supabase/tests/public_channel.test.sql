-- Database tests for bookings without an account and their PromptPay payment.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into public.provinces (id, code, name_th, name_en) values (961, 'P1', 'จังหวัดทั่วไป', 'Public 1');
insert into public.staff (id, email, name) values (960001, 'p-ops@test.local', 'Ops');
insert into public.companies (id, name) values (960001, 'Public Co');
insert into public.members (id, company_id, email, first_name, role) values (960001, 960001, 'p-alice@test.local', 'Alice', 'member');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000a001', 'p-ops@test.local'),
  ('00000000-0000-0000-0000-00000000a002', 'p-alice@test.local');
update public.staff set auth_user_id = '00000000-0000-0000-0000-00000000a001' where id = 960001;
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000a002' where id = 960001;
insert into public.hotels (id, slug, name, province_id, price_start) values (960001, 'public-hotel-1', 'Public Hotel', 961, 600);
insert into public.rooms (id, hotel_id, name, total_units) values (960001, 960001, 'Two units', 2), (960002, 960001, 'No price', 2);
insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun) values (960001, 600, 600, 600, 600, 600, 600, 600);

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;
-- Book room 960001 for one night, p_day days from today, with a token made of one hex digit.
create function pg_temp.book(p_digit text, p_day integer, p_phone text default '0811111111', p_email text default 'guest@test.local', p_units integer default 1)
returns bigint language sql as $$
  select (public.create_public_booking(960001, current_date + p_day, current_date + p_day + 1, p_units, 2, 0,
    'Guest One', p_phone, p_email, repeat(p_digit, 64), false, null, null, null, null)).id;
$$;

-- Closed until a PromptPay account is saved
update public.payment_settings set promptpay_id = '', promptpay_name = '';
select throws_ok($$select pg_temp.book('a', 40)$$, 'P0001', 'public/not-open', 'no booking before PromptPay is set');
select throws_ok($$update public.payment_settings set promptpay_id = '12345'$$, '23514', null, 'a PromptPay id has 10, 13 or 15 digits');
select throws_ok($$update public.payment_settings set pay_minutes = 5$$, '23514', null, 'the payment window is at least 15 minutes');
update public.payment_settings set promptpay_id = '0812345678', promptpay_name = 'Test Co', pay_minutes = 60;

-- Availability
select ok(960001 in (select public.public_available_hotel_ids(current_date + 40, current_date + 42)), 'the hotel is offered');
select is((select stay_price from public.public_room_offers(960001, current_date + 40, current_date + 42) where room_id = 960001), 1200, 'two nights cost 1200');
select is((select units_left from public.public_room_offers(960001, current_date + 40, current_date + 42) where room_id = 960001), 2, 'two units free');
select is((select stay_price from public.public_room_offers(960001, current_date + 40, current_date + 42) where room_id = 960002), null, 'a room without a price has no offer price');
select is((select count(*)::int from public.public_room_offers(960001, current_date + 42, current_date + 40)), 0, 'reversed dates give nothing');

-- Input
select throws_ok($$select public.create_public_booking(960001, current_date + 40, current_date + 41, 1, 2, 0, 'G', '0811111111', 'g@test.local', 'short', false, null, null, null, null)$$, 'P0001', 'booking/invalid-input', 'a bad token is refused');
select throws_ok($$select pg_temp.book('a', 40, '021234567')$$, 'P0001', 'booking/invalid-input', 'a land line is refused');
select throws_ok($$select pg_temp.book('a', 40, '0811111111', 'nope')$$, 'P0001', 'booking/invalid-input', 'a bad e-mail is refused');
select throws_ok($$select pg_temp.book('a', 40, '0811111111', 'g@test.local', 6)$$, 'P0001', 'booking/invalid-input', 'more than five rooms are refused');
select throws_ok($$select public.create_public_booking(960001, current_date + 40, current_date + 41, 1, 2, 0, '  ', '0811111111', 'g@test.local', repeat('a', 64), false, null, null, null, null)$$, 'P0001', 'booking/guest-name-required', 'a guest name is needed');
select throws_ok($$select public.create_public_booking(960001, current_date + 40, current_date + 41, 1, 2, 0, 'G', '0811111111', 'g@test.local', repeat('a', 64), true, 'Co', '123', null, 'Addr')$$, 'P0001', 'public/invalid-tax', 'tax invoice data must be complete');
select throws_ok($$select pg_temp.book('a', -1)$$, 'P0001', 'booking/invalid-dates', 'no booking in the past');
select throws_ok($$select public.create_public_booking(960002, current_date + 40, current_date + 41, 1, 2, 0, 'G', '0811111111', 'g@test.local', repeat('a', 64), false, null, null, null, null)$$, 'P0001', 'booking/no-price', 'no booking without a price');
select throws_ok($$select pg_temp.book('a', 40, '0811111111', 'g@test.local', 3)$$, 'P0001', 'booking/sold-out', 'no more rooms than are free');

-- A booking
create temp table t as select pg_temp.book('a', 40) as id;
grant select on t to authenticated;
select is((select status::text from public.bookings where id = (select id from t)), 'pending', 'the booking waits');
select is((select member_id from public.bookings where id = (select id from t)), null, 'it belongs to no member');
select is((select price_total from public.bookings where id = (select id from t)), 600, 'the price is the selling price');
select matches((select code from public.bookings where id = (select id from t)), '^[0-9]{8}/[0-9]+$', 'it has a normal booking number');
select is((select payment_status from public.public_bookings where booking_id = (select id from t)), 'awaiting', 'payment is awaited');
select ok((select due_at between now() + interval '59 minutes' and now() + interval '61 minutes' from public.public_bookings where booking_id = (select id from t)), 'payment is due in 60 minutes');
select is((select units_left from public.public_room_offers(960001, current_date + 40, current_date + 41) where room_id = 960001), 1, 'the room is held');
select throws_ok($$select pg_temp.book('a', 50)$$, '23505', null, 'a token is used once');

-- Slip
select throws_ok($$select public.submit_public_slip((select id from t), repeat('b', 64), 'bookings/' || (select id from t) || '/slip-0b1d2c3e-1111-2222-3333-444455556666.webp')$$, 'P0001', 'booking/not-found', 'a wrong token finds nothing');
select throws_ok($$select public.submit_public_slip((select id from t), repeat('a', 64), 'elsewhere/x.webp')$$, 'P0001', 'payment/invalid-slip', 'a strange path is refused');
select is(public.submit_public_slip((select id from t), repeat('a', 64), 'bookings/' || (select id from t) || '/slip-0b1d2c3e-1111-2222-3333-444455556666.webp'), null, 'the first slip replaces nothing');
select is((select payment_status from public.public_bookings where booking_id = (select id from t)), 'submitted', 'the slip waits for staff');
select throws_ok($$select public.cancel_public_booking((select id from t), repeat('a', 64))$$, 'P0001', 'public/cannot-cancel', 'no self cancel after the slip');
select matches(public.submit_public_slip((select id from t), repeat('a', 64), 'bookings/' || (select id from t) || '/slip-1b1d2c3e-1111-2222-3333-444455556666.webp'), 'slip-0b1d', 'a second slip returns the replaced path');

-- A slip keeps the room after the due time
update public.public_bookings set due_at = now() - interval '1 hour' where booking_id = (select id from t);
select is(public.expire_unpaid_bookings(), 0, 'a booking with a slip does not expire');

-- Who may see and review
select pg_temp.login('00000000-0000-0000-0000-00000000a002');
select is((select count(*)::int from public.public_bookings), 0, 'a member sees no public payments');
select is((select count(*)::int from public.payment_settings), 0, 'a member sees no payment settings');
select throws_ok($$select public.staff_review_payment((select id from t), 'approve')$$, '42501', null, 'a member cannot accept a payment');
select throws_ok($$select public.create_public_booking(960001, current_date + 60, current_date + 61, 1, 2, 0, 'G', '0811111111', 'g@test.local', repeat('c', 64), false, null, null, null, null)$$, '42501', null, 'a signed-in user cannot call the public booking function');
select pg_temp.logout();

select pg_temp.login('00000000-0000-0000-0000-00000000a001');
select is((select count(*)::int from public.public_bookings where booking_id = (select id from t)), 1, 'staff see the payment');
select throws_ok($$update public.public_bookings set payment_status = 'paid'$$, '42501', null, 'staff cannot change a payment directly');
select throws_ok($$select public.staff_set_booking_status((select id from t), 'confirmed')$$, 'P0001', 'payment/not-paid', 'no plain confirm before the payment');
select lives_ok($$select public.staff_review_payment((select id from t), 'reject', 'unreadable')$$, 'staff refuse the slip');
select is((select payment_status || ':' || coalesce(slip_path, '-') from public.public_bookings where booking_id = (select id from t)), 'awaiting:-', 'the customer must attach again');
select ok((select due_at > now() from public.public_bookings where booking_id = (select id from t)), 'a new due time is set');
select throws_ok($$select public.staff_review_payment((select id from t), 'refunded')$$, 'P0001', 'payment/closed', 'nothing to refund yet');
select throws_ok($$select public.staff_review_payment((select id from t), 'burn')$$, 'P0001', 'booking/invalid-input', 'unknown action is refused');
select lives_ok($$select public.staff_review_payment((select id from t), 'approve')$$, 'staff accept the payment');
select is((select status::text from public.bookings where id = (select id from t)), 'confirmed', 'accepting confirms the booking');
select is((select payment_status from public.public_bookings where booking_id = (select id from t)), 'paid', 'the payment is paid');
select ok((select paid_by = 960001 and paid_at is not null from public.public_bookings where booking_id = (select id from t)), 'who and when is kept');
select throws_ok($$select public.staff_review_payment((select id from t), 'approve')$$, 'P0001', 'payment/closed', 'no second accept');
select lives_ok($$select public.staff_set_booking_status((select id from t), 'cancelled', 'customer asked')$$, 'staff cancel a paid booking');
select is((select payment_status from public.public_bookings where booking_id = (select id from t)), 'refund_due', 'a paid booking that is cancelled needs a refund');
select lives_ok($$select public.staff_review_payment((select id from t), 'refunded', 'sent back')$$, 'staff record the refund');
select is((select payment_status from public.public_bookings where booking_id = (select id from t)), 'refunded', 'the refund is recorded');
select pg_temp.logout();

select throws_ok($$select public.submit_public_slip((select id from t), repeat('a', 64), 'bookings/' || (select id from t) || '/slip-2b1d2c3e-1111-2222-3333-444455556666.webp')$$, 'P0001', 'payment/closed', 'no slip on a closed booking');

-- Self cancel before paying
create temp table t2 as select pg_temp.book('d', 44) as id;
select throws_ok($$select public.cancel_public_booking((select id from t2), repeat('e', 64))$$, 'P0001', 'booking/not-found', 'a wrong token cannot cancel');
select lives_ok($$select public.cancel_public_booking((select id from t2), repeat('d', 64))$$, 'the customer cancels before paying');
select is((select b.status::text || ':' || p.payment_status from public.bookings b join public.public_bookings p on p.booking_id = b.id where b.id = (select id from t2)), 'cancelled:void', 'the booking and payment are closed');
select is((select units_left from public.public_room_offers(960001, current_date + 44, current_date + 45) where room_id = 960001), 2, 'the room is free again');

-- Not paid in time
create temp table t3 as select pg_temp.book('f', 46) as id;
update public.public_bookings set due_at = now() - interval '1 minute' where booking_id = (select id from t3);
select is(public.expire_unpaid_bookings(), 1, 'one unpaid booking expires');
select is((select b.status::text || ':' || p.payment_status from public.bookings b join public.public_bookings p on p.booking_id = b.id where b.id = (select id from t3)), 'cancelled:expired', 'it is cancelled as expired');
select is((select units_left from public.public_room_offers(960001, current_date + 46, current_date + 47) where room_id = 960001), 2, 'its room is free again');
select throws_ok($$select public.submit_public_slip((select id from t3), repeat('f', 64), 'bookings/' || (select id from t3) || '/slip-3b1d2c3e-1111-2222-3333-444455556666.webp')$$, 'P0001', 'payment/closed', 'no slip after the time ran out');

-- One contact cannot hold many unpaid rooms
select lives_ok($$select pg_temp.book('1', 70, '0822222222', 'h1@test.local')$$, 'first open booking');
select lives_ok($$select pg_temp.book('2', 71, '0822222222', 'h1@test.local')$$, 'second open booking');
select lives_ok($$select pg_temp.book('3', 72, '0822222222', 'H1@test.local')$$, 'third open booking, same e-mail in other case');
select throws_ok($$select pg_temp.book('4', 73, '0822222222', 'h9@test.local')$$, 'P0001', 'public/too-many-open', 'a fourth for the same phone is refused');
select throws_ok($$select pg_temp.book('4', 73, '0899999999', 'h1@test.local')$$, 'P0001', 'public/too-many-open', 'a fourth for the same e-mail is refused');
select lives_ok($$select pg_temp.book('4', 73, '0899999999', 'other@test.local')$$, 'another contact still books');

-- New events are allowed where notifications are stored
select lives_ok($$insert into public.inbox_items (audience, member_id, event, booking_id) values ('staff', null, 'slip', (select id from t))$$, 'the bell takes the slip event');
select lives_ok($$insert into public.notification_log (event, channel, recipient_kind, recipient, status) values ('slipfail', 'email', 'guest', 'pgtap-public-row', 'sent')$$, 'the log takes the slipfail event');

-- Members' bookings are untouched by the payment guard
insert into public.bookings (id, code, member_id, hotel_id, room_id, check_in, check_out, price_total) values (960009, 'PUB-M1', 960001, 960001, 960001, current_date + 90, current_date + 91, 600);
select pg_temp.login('00000000-0000-0000-0000-00000000a001');
select lives_ok($$select public.staff_set_booking_status(960009, 'confirmed')$$, 'a member booking is confirmed without a payment');
select pg_temp.logout();

select * from finish();
rollback;
