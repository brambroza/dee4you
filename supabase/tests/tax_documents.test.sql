-- Database tests for tax invoices and credit notes of public bookings.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

update public.promotions set is_active = false;
delete from public.price_markups where hotel_id is not null or room_id is not null;
insert into public.provinces (id, code, name_th, name_en) values (971, 'T1', 'จังหวัดภาษี', 'Tax 1');
insert into public.staff (id, email, name) values (970001, 't-ops@test.local', 'Tax Ops');
insert into public.companies (id, name) values (970001, 'Tax Co');
insert into public.members (id, company_id, email, first_name, role) values (970001, 970001, 't-alice@test.local', 'Alice', 'member');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000d001', 't-ops@test.local'),
  ('00000000-0000-0000-0000-00000000d002', 't-alice@test.local');
update public.staff set auth_user_id = '00000000-0000-0000-0000-00000000d001' where id = 970001;
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000d002' where id = 970001;
insert into public.hotels (id, slug, name, province_id, price_start) values (970001, 'tax-hotel-1', 'Tax Hotel', 971, 1070);
insert into public.rooms (id, hotel_id, name, total_units) values (970001, 970001, 'Deluxe', 20);
insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun) values (970001, 1070, 1070, 1070, 1070, 1070, 1070, 1070);
update public.payment_settings set promptpay_id = '0812345678', promptpay_name = 'Test Co', pay_minutes = 60;
update public.tax_settings set seller_name = '', seller_tax_id = '', seller_address = '', seller_branch = 'สำนักงานใหญ่', vat_rate = 7, invoice_prefix = 'INV', credit_prefix = 'CN';

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;
-- Book one night p_day days from today; the token is one hex digit repeated.
create function pg_temp.book(p_digit text, p_day integer, p_want boolean) returns bigint language sql as $$
  select (public.create_public_booking(970001, current_date + p_day, current_date + p_day + 1, 1, 2, 0,
    'Guest', '08' || lpad(p_day::text, 8, '0'), 'tax' || p_day || '@test.local', repeat(p_digit, 64), p_want,
    case when p_want then 'บริษัท ผู้ซื้อ จำกัด' end, case when p_want then '0105500000001' end,
    case when p_want then 'สำนักงานใหญ่' end, case when p_want then '1 ถนนทดสอบ กรุงเทพฯ' end)).id;
$$;
-- Accept the payment as staff.
create function pg_temp.pay(p_booking bigint) returns void language plpgsql as $$
begin
  perform pg_temp.login('00000000-0000-0000-0000-00000000d001');
  perform public.staff_review_payment(p_booking, 'approve');
  perform pg_temp.logout();
end;
$$;
create temp table base as
  select coalesce((select last_seq from public.tax_counters where kind = 'invoice' and year = extract(year from public.bkk_today())), 0) as inv,
         coalesce((select last_seq from public.tax_counters where kind = 'credit' and year = extract(year from public.bkk_today())), 0) as cn,
         extract(year from public.bkk_today())::integer as y;
grant select on base to authenticated;

create temp table b as select pg_temp.book('a', 40, true) as a, pg_temp.book('b', 41, false) as plain, pg_temp.book('c', 42, true) as c, pg_temp.book('d', 43, true) as d;
grant select on b to authenticated;

-- ---------------------------------------------------------------------------
-- Settings
-- ---------------------------------------------------------------------------
select throws_ok($$update public.tax_settings set seller_tax_id = '123'$$, '23514', null, 'a seller tax id has 13 digits');
select throws_ok($$update public.tax_settings set credit_prefix = 'INV'$$, '23514', null, 'the two prefixes differ');
select throws_ok($$update public.tax_settings set invoice_prefix = 'inv-1'$$, '23514', null, 'a prefix is capital letters only');
select throws_ok($$update public.tax_settings set vat_rate = 40$$, '23514', null, 'the VAT rate is at most 30');
select throws_ok($$insert into public.tax_settings (id) values (false)$$, '23514', null, 'there is one settings row');

-- ---------------------------------------------------------------------------
-- Seller details missing: the payment still goes through, no invoice
-- ---------------------------------------------------------------------------
select is(public.tax_invoice_blocker((select a from b)), 'tax/not-paid', 'nothing before the payment');
select lives_ok($$select pg_temp.pay((select a from b))$$, 'a payment is accepted although the seller details are missing');
select is((select count(*)::int from public.tax_documents where booking_id = (select a from b)), 0, 'no invoice without seller details');
select is(public.tax_invoice_blocker((select a from b)), 'tax/not-ready', 'the reason is the missing seller');
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select throws_ok($$select public.staff_issue_tax_invoice((select a from b))$$, 'P0001', 'tax/not-ready', 'staff cannot issue either');
select pg_temp.logout();
update public.tax_settings set seller_name = 'บริษัท ผู้ขาย จำกัด', seller_tax_id = '0105561000001', seller_address = '99 ถนนผู้ขาย กรุงเทพฯ 10110', seller_phone = '02-000-0000';

-- ---------------------------------------------------------------------------
-- Staff issue by hand
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000d002');
select throws_ok($$select public.staff_issue_tax_invoice((select a from b))$$, '42501', null, 'a member cannot issue an invoice');
select is((select count(*)::int from public.tax_documents), 0, 'a member cannot read tax documents');
select is((select count(*)::int from public.tax_settings), 0, 'a member cannot read the seller settings');
select pg_temp.logout();

select pg_temp.login('00000000-0000-0000-0000-00000000d001');
create temp table i1 as select * from public.staff_issue_tax_invoice((select a from b));
grant select on i1 to authenticated;
select is((select number from i1), 'INV' || (select y from base) || '-' || lpad(((select inv from base) + 1)::text, 6, '0'), 'the number is prefix, year and the next sequence');
select is((select total from i1), 1070, 'the total is the price paid');
select is((select vat from i1), 70.00, 'VAT 7% is taken out of the total');
select is((select net from i1), 1000.00, 'the value before tax is the rest');
select is((select buyer_name || '|' || buyer_tax_id || '|' || buyer_branch from i1), 'บริษัท ผู้ซื้อ จำกัด|0105500000001|สำนักงานใหญ่', 'the buyer is copied from the booking');
select is((select seller_name || '|' || seller_tax_id from i1), 'บริษัท ผู้ขาย จำกัด|0105561000001', 'the seller is copied from the settings');
select is((select issued_by from i1), 'Tax Ops', 'who issued it is kept');
select is((select issue_date from i1), public.bkk_today(), 'the date is today in Thailand');
select matches((select description from i1), '^ค่าห้องพัก Tax Hotel ห้อง Deluxe เข้าพัก .* จำนวน 1 คืน 1 ห้อง \(เลขที่จอง .+\)$', 'the line names hotel, room, dates and booking');
select throws_ok($$select public.staff_issue_tax_invoice((select a from b))$$, 'P0001', 'tax/already-issued', 'no second invoice while the first stands');
select throws_ok($$select public.staff_issue_tax_invoice((select plain from b))$$, 'P0001', 'tax/not-paid', 'no invoice before the payment');
select throws_ok($$select public.staff_issue_tax_invoice(999999999)$$, 'P0001', 'booking/not-found', 'unknown booking');
select throws_ok($$select public.issue_tax_invoice((select a from b), 'x')$$, '42501', null, 'the internal function is closed');
select throws_ok($$select public.issue_credit_note((select id from i1), 1, 'x', 'x')$$, '42501', null, 'the internal credit function is closed');
select throws_ok($$select public.tax_next_seq('invoice', current_date)$$, '42501', null, 'the counter is closed');
select throws_ok($$select * from public.tax_counters$$, '42501', null, 'the counter table is closed');
select throws_ok($$insert into public.tax_documents (kind, number, year, seq, booking_id, issue_date, seller_name, seller_tax_id, seller_branch, seller_address, buyer_name, buyer_tax_id, buyer_address, description, vat_rate, total, vat, net) values ('invoice', 'X1', 2026, 999999, (select a from b), current_date, 's', '0105561000001', 'b', 'a', 'n', '0105500000001', 'a', 'd', 7, 107, 7, 100)$$, '42501', null, 'staff cannot insert a document directly');
select throws_ok($$update public.tax_settings set seller_name = 'x'$$, '42501', null, 'staff change settings only through the server');
select pg_temp.logout();

-- Frozen
select throws_ok($$update public.tax_documents set total = 1 where id = (select id from i1)$$, 'P0001', 'tax/immutable', 'a document cannot be changed, even by the owner role');
select throws_ok($$delete from public.tax_documents where id = (select id from i1)$$, 'P0001', 'tax/immutable', 'a document cannot be deleted');
select throws_ok($$truncate public.tax_documents$$, 'P0001', 'tax/immutable', 'the table cannot be emptied');
select throws_ok($$delete from public.bookings where id = (select a from b)$$, '23503', null, 'a booking with documents cannot be deleted');

-- A plain booking (no invoice wanted): nothing is issued
select pg_temp.pay((select plain from b));
select is((select count(*)::int from public.tax_documents where booking_id = (select plain from b)), 0, 'no invoice when the guest did not ask');
select is(public.tax_invoice_blocker((select plain from b)), 'tax/no-buyer', 'the reason is the missing buyer');

-- ---------------------------------------------------------------------------
-- Automatic invoice when the payment is accepted
-- ---------------------------------------------------------------------------
select pg_temp.pay((select c from b));
select is((select count(*)::int from public.tax_documents where booking_id = (select c from b) and kind = 'invoice'), 1, 'accepting the payment issues the invoice');
select is((select seq from public.tax_documents where booking_id = (select c from b)), (select inv from base) + 2, 'numbers run without a gap');
select is((select issued_by from public.tax_documents where booking_id = (select c from b)), 'Tax Ops', 'the staff who accepted the payment is on it');
select is((select status::text from public.bookings where id = (select c from b)), 'confirmed', 'the booking is confirmed as before');

-- ---------------------------------------------------------------------------
-- Credit notes
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select throws_ok($$select public.staff_issue_credit_note((select id from i1), 0, 'x')$$, 'P0001', 'tax/invalid-amount', 'a credit note needs an amount');
select throws_ok($$select public.staff_issue_credit_note((select id from i1), 1071, 'x')$$, 'P0001', 'tax/invalid-amount', 'not more than the invoice');
select throws_ok($$select public.staff_issue_credit_note((select id from i1), 100, '  ')$$, 'P0001', 'tax/invalid-input', 'a reason is needed');
select throws_ok($$select public.staff_issue_credit_note(999999999, 100, 'x')$$, 'P0001', 'tax/not-found', 'unknown invoice');
create temp table c1 as select * from public.staff_issue_credit_note((select id from i1), 321, 'ลดราคาให้ลูกค้า');
grant select on c1 to authenticated;
select is((select number from c1), 'CN' || (select y from base) || '-' || lpad(((select cn from base) + 1)::text, 6, '0'), 'credit notes have their own run of numbers');
select is((select ref_id from c1), (select id from i1), 'it points at its invoice');
select is((select vat from c1), 21.00, 'VAT on the difference (321 x 7/107)');
select is((select net from c1), 300.00, 'value of the difference');
select is((select buyer_name from c1), 'บริษัท ผู้ซื้อ จำกัด', 'the buyer comes from the invoice');
select is(public.tax_invoice_remaining((select id from i1)), 749, 'the invoice still holds the rest');
select throws_ok($$select public.staff_issue_credit_note((select id from c1), 1, 'x')$$, 'P0001', 'tax/not-found', 'no credit note against a credit note');
select throws_ok($$select public.staff_issue_credit_note((select id from i1), 750, 'x')$$, 'P0001', 'tax/invalid-amount', 'not more than what is left');
select throws_ok($$select public.staff_issue_tax_invoice((select a from b))$$, 'P0001', 'tax/already-issued', 'a partly credited invoice still stands');
select lives_ok($$select public.staff_issue_credit_note((select id from i1), 749, 'ข้อมูลผู้ซื้อผิด')$$, 'the rest can be credited');
select is(public.tax_invoice_remaining((select id from i1)), 0, 'nothing is left');
select pg_temp.logout();

-- Wrong buyer: after a full credit a new invoice with corrected details
update public.public_bookings set tax_name = 'บริษัท ผู้ซื้อ (แก้ไข) จำกัด' where booking_id = (select a from b);
update public.tax_settings set invoice_prefix = 'TAX';
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
create temp table i2 as select * from public.staff_issue_tax_invoice((select a from b));
grant select on i2 to authenticated;
select is((select buyer_name from i2), 'บริษัท ผู้ซื้อ (แก้ไข) จำกัด', 'the new invoice has the corrected buyer');
select is((select number from i2), 'TAX' || (select y from base) || '-' || lpad(((select inv from base) + 3)::text, 6, '0'), 'a new prefix keeps the run of numbers');
select is((select buyer_name from public.tax_documents where id = (select id from i1)), 'บริษัท ผู้ซื้อ จำกัด', 'the first invoice is untouched');
select is((select count(*)::int from public.tax_documents where booking_id in (select a from b union select c from b)), 5, 'staff read all documents');
select pg_temp.logout();

-- ---------------------------------------------------------------------------
-- Cancelling a paid booking credits what the invoices still hold
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select lives_ok($$select public.staff_set_booking_status((select a from b), 'cancelled', 'ลูกค้ายกเลิก')$$, 'staff cancel the paid booking');
select pg_temp.logout();
select is((select payment_status from public.public_bookings where booking_id = (select a from b)), 'refund_due', 'the payment waits for the refund');
select is((select count(*)::int from public.tax_documents where booking_id = (select a from b) and kind = 'credit'), 3, 'one automatic credit note, for the invoice that still stood');
select is((select total || '|' || reason from public.tax_documents where ref_id = (select id from i2)), '1070|ยกเลิกการจองและคืนเงิน', 'it covers the full amount and says why');
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select lives_ok($$select public.staff_review_payment((select a from b), 'refunded', 'โอนคืนแล้ว')$$, 'staff record the refund');
select throws_ok($$select public.staff_issue_tax_invoice((select a from b))$$, 'P0001', 'tax/not-paid', 'no invoice for a refunded booking');
select pg_temp.logout();
select is((select count(*)::int from public.tax_documents where booking_id = (select a from b)), 5, 'recording the refund adds no second credit note');
select is((select sum(case kind when 'invoice' then total else -total end)::int from public.tax_documents where booking_id = (select a from b)), 0, 'invoices and credit notes of the cancelled booking sum to zero');

-- A cancelled booking without an invoice gets no credit note
select pg_temp.login('00000000-0000-0000-0000-00000000d001');
select public.staff_set_booking_status((select plain from b), 'cancelled', 'x');
select pg_temp.logout();
select is((select count(*)::int from public.tax_documents where booking_id = (select plain from b)), 0, 'nothing to credit, nothing issued');

-- VAT rounding and the sum rule
update public.room_rates set mon = 999, tue = 999, wed = 999, thu = 999, fri = 999, sat = 999, sun = 999 where room_id = 970001;
create temp table e as select pg_temp.book('e', 50, true) as id;
select pg_temp.pay((select id from e));
select is((select vat || '|' || net from public.tax_documents where booking_id = (select id from e)), '65.36|933.64', '999 splits into 933.64 + 65.36');
select is((select count(*)::int from public.tax_documents where net + vat <> total), 0, 'value plus tax is always the total');
select is((select last_seq from public.tax_counters where kind = 'invoice' and year = (select y from base)), (select inv from base) + 4, 'four invoices used four numbers');
select is((select count(*)::int from public.tax_documents d where d.kind = 'invoice' and d.year = (select y from base) and d.seq > (select inv from base)), 4, 'and each number has its document');

select set_config('role', 'anon', true);
select throws_ok($$select * from public.tax_documents$$, '42501', null, 'anon cannot read tax documents');
select throws_ok($$select * from public.tax_settings$$, '42501', null, 'anon cannot read tax settings');
select throws_ok($$select public.staff_issue_tax_invoice(1)$$, '42501', null, 'anon cannot issue');
select throws_ok($$select public.tax_invoice_remaining(1)$$, '42501', null, 'anon cannot ask for a remainder');
select set_config('role', 'postgres', true);

select * from finish();
rollback;
