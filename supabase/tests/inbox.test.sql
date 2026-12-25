-- Database tests for the bell notifications: who sees which row and how
-- "seen" is remembered. Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into public.provinces (id, code, name_th, name_en) values (951, 'I1', 'จังหวัดกระดิ่ง', 'Inbox 1');
insert into public.companies (id, name) values (950001, 'Inbox Co');
insert into public.members (id, company_id, email, first_name, role) values
  (950001, 950001, 'i-alice@test.local', 'Alice', 'member'),
  (950002, 950001, 'i-bob@test.local', 'Bob', 'admin');
insert into public.staff (id, email, name) values (950001, 'i-ops@test.local', 'Ops');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000f001', 'i-alice@test.local'),
  ('00000000-0000-0000-0000-00000000f002', 'i-bob@test.local'),
  ('00000000-0000-0000-0000-00000000f003', 'i-ops@test.local');
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000f001' where id = 950001;
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000f002' where id = 950002;
update public.staff set auth_user_id = '00000000-0000-0000-0000-00000000f003' where id = 950001;
insert into public.hotels (id, slug, name, province_id, price_start) values (950001, 'inbox-hotel-1', 'Inbox Hotel', 951, 600);
insert into public.rooms (id, hotel_id, name, total_units) values (950001, 950001, 'Room', 3);
insert into public.bookings (id, code, member_id, hotel_id, room_id, check_in, check_out, price_total)
  values (950001, 'INBOX-1', 950001, 950001, 950001, current_date + 30, current_date + 31, 600);

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;

insert into public.inbox_items (audience, member_id, event, booking_id) values
  ('staff', null, 'new', 950001),
  ('member', 950001, 'confirmed', 950001);

select throws_ok($$insert into public.inbox_items (audience, member_id, event, booking_id) values ('staff', 950001, 'new', 950001)$$, '23514', null, 'a staff row cannot name a member');
select throws_ok($$insert into public.inbox_items (audience, member_id, event, booking_id) values ('member', null, 'confirmed', 950001)$$, '23514', null, 'a member row needs a member');
select throws_ok($$insert into public.inbox_items (audience, member_id, event, booking_id) values ('staff', null, 'refund', 950001)$$, '23514', null, 'unknown event is refused');

-- The member who booked
select pg_temp.login('00000000-0000-0000-0000-00000000f001');
select is((select string_agg(event, ',') from public.inbox_items), 'confirmed', 'the member sees only the own row');
select is((select count(*)::int from public.inbox_seen), 0, 'nothing seen yet');
select lives_ok($$select public.mark_inbox_seen()$$, 'the member marks the bell as seen');
select is((select count(*)::int from public.inbox_seen), 1, 'the own seen row exists');
select lives_ok($$select public.mark_inbox_seen()$$, 'marking again updates the row');
select is((select count(*)::int from public.inbox_seen), 1, 'still one seen row');
select throws_ok($$insert into public.inbox_items (audience, member_id, event, booking_id) values ('member', 950001, 'confirmed', 950001)$$, '42501', null, 'a member cannot write rows');
select throws_ok($$update public.inbox_seen set seen_at = now() - interval '1 year'$$, '42501', null, 'a member cannot change the seen row directly');
select pg_temp.logout();

-- Another member of the same company, even its admin
select pg_temp.login('00000000-0000-0000-0000-00000000f002');
select is((select count(*)::int from public.inbox_items), 0, 'another member sees no rows');
select is((select count(*)::int from public.inbox_seen), 0, 'another member does not see the seen row of someone else');
select pg_temp.logout();

-- Staff
select pg_temp.login('00000000-0000-0000-0000-00000000f003');
select is((select string_agg(event, ',') from public.inbox_items where booking_id = 950001), 'new', 'staff see the back office rows only');
select lives_ok($$select public.mark_inbox_seen()$$, 'staff mark the bell as seen');
select pg_temp.logout();
select is((select count(*)::int from public.inbox_seen where auth_user_id in ('00000000-0000-0000-0000-00000000f001', '00000000-0000-0000-0000-00000000f003')), 2, 'each user has an own seen row');

-- Not signed in
select set_config('role', 'anon', true);
select throws_ok($$select * from public.inbox_items$$, '42501', null, 'anon cannot read rows');
select throws_ok($$select public.mark_inbox_seen()$$, '42501', null, 'anon cannot mark');
select set_config('role', 'postgres', true);

-- Rows go with the booking
delete from public.bookings where id = 950001;
select is((select count(*)::int from public.inbox_items where booking_id = 950001), 0, 'rows are removed with the booking');

select * from finish();
rollback;
