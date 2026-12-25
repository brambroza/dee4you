-- Public channel: anyone books without an account and pays by PromptPay.
--
-- Flow of a public booking:
--   created            booking "pending",  payment "awaiting"  (room held until due_at)
--   slip uploaded      booking "pending",  payment "submitted" (waits for staff, no time limit)
--   staff approve      booking "confirmed", payment "paid"
--   staff reject slip  payment back to "awaiting" with a new due time
--   not paid in time   booking "cancelled", payment "expired"
--   cancelled unpaid   booking "cancelled", payment "void"
--   cancelled paid     booking "cancelled", payment "refund_due" -> staff mark "refunded"
--
-- The public pages are rendered by the server with the service role, so the
-- API roles get nothing new: anon stays without any privilege.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.payment_settings (
  id             boolean primary key default true check (id),
  promptpay_id   text not null default '' check (promptpay_id ~ '^([0-9]{10}|[0-9]{13}|[0-9]{15})?$'),
  promptpay_name text not null default '' check (char_length(promptpay_name) <= 100),
  pay_minutes    integer not null default 60 check (pay_minutes between 15 and 1440),
  updated_at     timestamptz not null default now()
);
insert into public.payment_settings (id) values (true);

create table public.public_bookings (
  booking_id       bigint primary key references public.bookings (id) on delete cascade,
  access_token     text not null unique check (access_token ~ '^[0-9a-f]{64}$'),
  payment_status   text not null default 'awaiting'
                   check (payment_status in ('awaiting', 'submitted', 'paid', 'expired', 'void', 'refund_due', 'refunded')),
  due_at           timestamptz not null,
  slip_path        text,
  slip_count       integer not null default 0,
  submitted_at     timestamptz,
  paid_at          timestamptz,
  paid_by          bigint references public.staff (id) on delete set null,
  refunded_at      timestamptz,
  want_tax_invoice boolean not null default false,
  tax_name         text check (char_length(tax_name) <= 200),
  tax_id           text check (tax_id ~ '^[0-9]{13}$'),
  tax_branch       text check (char_length(tax_branch) <= 100),
  tax_address      text check (char_length(tax_address) <= 500),
  created_at       timestamptz not null default now()
);
create index public_bookings_status_idx on public.public_bookings (payment_status, due_at);

alter table public.payment_settings enable row level security;
alter table public.public_bookings enable row level security;
create policy payment_settings_staff_read on public.payment_settings for select to authenticated
  using ((select public.current_staff_id()) is not null);
create policy public_bookings_staff_read on public.public_bookings for select to authenticated
  using ((select public.current_staff_id()) is not null);
grant select on table public.payment_settings, public.public_bookings to authenticated;

-- Payment slips: private, read only through signed links made by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-slips', 'payment-slips', false, 5242880, array['image/webp'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Two more notification events: a slip arrived, a slip was refused
-- ---------------------------------------------------------------------------
alter table public.notification_rules drop constraint notification_rules_event_check;
alter table public.notification_rules add constraint notification_rules_event_check
  check (event in ('new', 'confirmed', 'rejected', 'cancelled', 'checkin', 'checkout', 'slip', 'slipfail'));
alter table public.notification_templates drop constraint notification_templates_event_check;
alter table public.notification_templates add constraint notification_templates_event_check
  check (event in ('new', 'confirmed', 'rejected', 'cancelled', 'checkin', 'checkout', 'slip', 'slipfail'));
alter table public.notification_log drop constraint notification_log_event_check;
alter table public.notification_log add constraint notification_log_event_check
  check (event in ('new', 'confirmed', 'rejected', 'cancelled', 'checkin', 'checkout', 'slip', 'slipfail', 'test'));
alter table public.inbox_items drop constraint inbox_items_event_check;
alter table public.inbox_items add constraint inbox_items_event_check
  check (event in ('new', 'confirmed', 'rejected', 'cancelled', 'checkin', 'checkout', 'slip', 'slipfail'));

-- ---------------------------------------------------------------------------
-- Availability for the public pages (same rules as for members, no sign-in)
-- ---------------------------------------------------------------------------
create or replace function public.public_available_hotel_ids(p_check_in date, p_check_out date)
returns setof bigint
language sql
stable
security definer
set search_path = ''
as $$
  select distinct r.hotel_id
  from public.rooms r
  join public.hotels h on h.id = r.hotel_id and h.is_active
  where r.is_active and r.total_units > 0
    and p_check_out > p_check_in and p_check_out - p_check_in <= 30
    and not exists (
      select 1
      from generate_series(p_check_in, p_check_out - 1, interval '1 day') d
      where public.room_units_left(r.id, d::date) < 1
         or coalesce(public.room_price_on(r.id, d::date), 0) <= 0
    )
$$;
revoke all on function public.public_available_hotel_ids(date, date) from public, anon, authenticated;
grant execute on function public.public_available_hotel_ids(date, date) to service_role;

create or replace function public.public_room_offers(p_hotel_id bigint, p_check_in date, p_check_out date)
returns table (room_id bigint, stay_price integer, units_left integer)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id,
         case when bool_and(coalesce(public.room_price_on(r.id, d::date), 0) > 0)
              then sum(public.room_price_on(r.id, d::date))::integer end,
         min(public.room_units_left(r.id, d::date))::integer
  from public.rooms r
  join public.hotels h on h.id = r.hotel_id and h.is_active
  cross join generate_series(p_check_in, p_check_out - 1, interval '1 day') d
  where r.hotel_id = p_hotel_id and r.is_active
    and p_check_out > p_check_in and p_check_out - p_check_in <= 30
  group by r.id
  order by r.id
$$;
revoke all on function public.public_room_offers(bigint, date, date) from public, anon, authenticated;
grant execute on function public.public_room_offers(bigint, date, date) to service_role;

-- ---------------------------------------------------------------------------
-- Release rooms of bookings that were not paid in time
-- ---------------------------------------------------------------------------
create or replace function public.expire_unpaid_bookings()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids bigint[];
begin
  select array_agg(p.booking_id) into v_ids
  from public.public_bookings p
  join public.bookings b on b.id = p.booking_id
  where p.payment_status = 'awaiting' and p.due_at < now() and b.status = 'pending';
  if v_ids is null then
    return 0;
  end if;
  update public.public_bookings set payment_status = 'expired' where booking_id = any (v_ids);
  update public.bookings
     set status = 'cancelled', cancelled_at = now(), cancel_note = 'ไม่ได้ชำระเงินภายในเวลาที่กำหนด'
   where id = any (v_ids);
  delete from public.booking_nights where booking_id = any (v_ids);
  insert into public.booking_events (booking_id, from_status, to_status, note)
  select id, 'pending', 'cancelled', 'ไม่ได้ชำระเงินภายในเวลาที่กำหนด' from unnest(v_ids) id;
  return cardinality(v_ids);
end;
$$;
revoke all on function public.expire_unpaid_bookings() from public, anon, authenticated;
grant execute on function public.expire_unpaid_bookings() to service_role;

-- ---------------------------------------------------------------------------
-- Create a public booking
-- ---------------------------------------------------------------------------
-- Checks, in order: payments are set up, input, dates, open bookings of the
-- same contact, room, price and free units. The room row is locked so two
-- requests cannot take the same unit. p_token is a random secret made by the
-- server; whoever holds it may see and pay the booking.
create or replace function public.create_public_booking(
  p_room_id     bigint,
  p_check_in    date,
  p_check_out   date,
  p_units       integer,
  p_adults      integer,
  p_children    integer,
  p_guest_name  text,
  p_guest_phone text,
  p_guest_email text,
  p_token       text,
  p_want_tax    boolean default false,
  p_tax_name    text default null,
  p_tax_id      text default null,
  p_tax_branch  text default null,
  p_tax_address text default null
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_settings public.payment_settings;
  v_room     public.rooms;
  v_hotel    public.hotels;
  v_booking  public.bookings;
  v_name     text := nullif(btrim(left(coalesce(p_guest_name, ''), 200)), '');
  v_phone    text := btrim(coalesce(p_guest_phone, ''));
  v_email    text := lower(btrim(coalesce(p_guest_email, '')));
  v_nights   integer;
  v_night    date;
  v_price    integer;
  v_prices   integer[] := '{}';
  v_total    integer := 0;
begin
  select * into v_settings from public.payment_settings where id;
  if v_settings.promptpay_id is null or v_settings.promptpay_id = '' then
    raise exception 'public/not-open';
  end if;
  if p_room_id is null or p_check_in is null or p_check_out is null
     or p_token is null or p_token !~ '^[0-9a-f]{64}$'
     or v_phone !~ '^0[689][0-9]{8}$'
     or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or char_length(v_email) > 200
     or p_units is null or p_units < 1 or p_units > 5
     or p_adults is null or p_adults < 1 or p_adults > 50
     or p_children is null or p_children < 0 or p_children > 50 then
    raise exception 'booking/invalid-input';
  end if;
  if v_name is null then
    raise exception 'booking/guest-name-required';
  end if;
  if coalesce(p_want_tax, false) and (
       nullif(btrim(coalesce(p_tax_name, '')), '') is null
       or coalesce(p_tax_id, '') !~ '^[0-9]{13}$'
       or nullif(btrim(coalesce(p_tax_address, '')), '') is null) then
    raise exception 'public/invalid-tax';
  end if;
  v_nights := p_check_out - p_check_in;
  if p_check_in < public.bkk_today() or v_nights < 1 or v_nights > 30 then
    raise exception 'booking/invalid-dates';
  end if;

  perform public.expire_unpaid_bookings();
  -- One person cannot hold many rooms without paying.
  if (select count(*) from public.public_bookings p join public.bookings b on b.id = p.booking_id
       where p.payment_status = 'awaiting' and b.status = 'pending'
         and (b.guest_phone = v_phone or lower(b.guest_email) = v_email)) >= 3 then
    raise exception 'public/too-many-open';
  end if;

  select * into v_room from public.rooms where id = p_room_id for update;
  if not found or not v_room.is_active then
    raise exception 'booking/room-unavailable';
  end if;
  select * into v_hotel from public.hotels where id = v_room.hotel_id;
  if not v_hotel.is_active then
    raise exception 'booking/room-unavailable';
  end if;

  for i in 0 .. v_nights - 1 loop
    v_night := p_check_in + i;
    v_price := public.room_price_on(v_room.id, v_night);
    if v_price is null or v_price <= 0 then
      raise exception 'booking/no-price';
    end if;
    if public.room_units_left(v_room.id, v_night) < p_units then
      raise exception 'booking/sold-out';
    end if;
    v_prices := v_prices || (v_price * p_units);
    v_total := v_total + v_price * p_units;
  end loop;

  insert into public.bookings (
    code, member_id, hotel_id, room_id, check_in, check_out, units, adults, children,
    price_total, status, guest_name, guest_email, guest_phone)
  values (
    'tmp-' || gen_random_uuid(), null, v_hotel.id, v_room.id, p_check_in, p_check_out,
    p_units, p_adults, p_children, v_total, 'pending', v_name, v_email, v_phone)
  returning * into v_booking;

  update public.bookings
     set code = to_char(now() at time zone 'Asia/Bangkok', 'YYYYMMDD') || '/' || v_booking.id
   where id = v_booking.id
  returning * into v_booking;

  insert into public.booking_nights (booking_id, night, price)
  select v_booking.id, p_check_in + (i - 1), v_prices[i] from generate_series(1, v_nights) i;

  insert into public.public_bookings (
    booking_id, access_token, due_at, want_tax_invoice, tax_name, tax_id, tax_branch, tax_address)
  values (
    v_booking.id, p_token, now() + make_interval(mins => v_settings.pay_minutes), coalesce(p_want_tax, false),
    case when p_want_tax then btrim(left(p_tax_name, 200)) end,
    case when p_want_tax then p_tax_id end,
    case when p_want_tax then nullif(btrim(left(coalesce(p_tax_branch, ''), 100)), '') end,
    case when p_want_tax then btrim(left(p_tax_address, 500)) end);

  insert into public.booking_events (booking_id, from_status, to_status, note)
  values (v_booking.id, null, 'pending', 'จองผ่านช่องทางบุคคลทั่วไป รอชำระเงิน');
  return v_booking;
end;
$$;
revoke all on function public.create_public_booking(bigint, date, date, integer, integer, integer, text, text, text, text, boolean, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_public_booking(bigint, date, date, integer, integer, integer, text, text, text, text, boolean, text, text, text, text) to service_role;

-- ---------------------------------------------------------------------------
-- The customer attaches a payment slip
-- ---------------------------------------------------------------------------
-- Returns the path of the slip it replaces, so the server can delete the file.
create or replace function public.submit_public_slip(p_booking_id bigint, p_token text, p_path text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row     public.public_bookings;
  v_booking public.bookings;
begin
  if p_path is null or p_path !~ ('^bookings/' || p_booking_id || '/slip-[0-9a-f-]{36}\.webp$') then
    raise exception 'payment/invalid-slip';
  end if;
  perform public.expire_unpaid_bookings();
  select * into v_row from public.public_bookings
   where booking_id = p_booking_id and access_token = p_token for update;
  if not found then
    raise exception 'booking/not-found';
  end if;
  select * into v_booking from public.bookings where id = p_booking_id;
  if v_booking.status <> 'pending' or v_row.payment_status not in ('awaiting', 'submitted') then
    raise exception 'payment/closed';
  end if;
  if v_row.slip_count >= 5 then
    raise exception 'payment/too-many-slips';
  end if;
  update public.public_bookings
     set slip_path = p_path, slip_count = slip_count + 1, payment_status = 'submitted', submitted_at = now()
   where booking_id = p_booking_id;
  insert into public.booking_events (booking_id, from_status, to_status, note)
  values (p_booking_id, 'pending', 'pending', 'ลูกค้าแนบสลิปการโอนเงิน');
  return v_row.slip_path;
end;
$$;
revoke all on function public.submit_public_slip(bigint, text, text) from public, anon, authenticated;
grant execute on function public.submit_public_slip(bigint, text, text) to service_role;

-- ---------------------------------------------------------------------------
-- The customer cancels before paying
-- ---------------------------------------------------------------------------
create or replace function public.cancel_public_booking(p_booking_id bigint, p_token text)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row     public.public_bookings;
  v_booking public.bookings;
begin
  select * into v_row from public.public_bookings
   where booking_id = p_booking_id and access_token = p_token for update;
  if not found then
    raise exception 'booking/not-found';
  end if;
  select * into v_booking from public.bookings where id = p_booking_id for update;
  if v_booking.status <> 'pending' or v_row.payment_status <> 'awaiting' then
    raise exception 'public/cannot-cancel';
  end if;
  update public.bookings
     set status = 'cancelled', cancelled_at = now(), cancel_note = 'ลูกค้ายกเลิกก่อนชำระเงิน'
   where id = p_booking_id
  returning * into v_booking;
  delete from public.booking_nights where booking_id = p_booking_id;
  insert into public.booking_events (booking_id, from_status, to_status, note)
  values (p_booking_id, 'pending', 'cancelled', 'ลูกค้ายกเลิกก่อนชำระเงิน');
  return v_booking;
end;
$$;
revoke all on function public.cancel_public_booking(bigint, text) from public, anon, authenticated;
grant execute on function public.cancel_public_booking(bigint, text) to service_role;

-- ---------------------------------------------------------------------------
-- Payment follows the booking status
-- ---------------------------------------------------------------------------
-- A public booking cannot be confirmed before it is paid, and a cancellation
-- closes the payment: nothing owed when unpaid, a refund owed when paid.
create or replace function public.public_booking_status_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payment text;
begin
  select payment_status into v_payment from public.public_bookings where booking_id = new.id;
  if v_payment is null then
    return new;
  end if;
  if new.status = 'confirmed' and old.status = 'pending' and v_payment <> 'paid' then
    raise exception 'payment/not-paid';
  end if;
  if new.status in ('cancelled', 'cancelled_fee_50', 'cancelled_fee_100')
     and old.status not in ('cancelled', 'cancelled_fee_50', 'cancelled_fee_100') then
    update public.public_bookings
       set payment_status = case when payment_status = 'paid' then 'refund_due' else 'void' end
     where booking_id = new.id and payment_status in ('awaiting', 'submitted', 'paid');
  end if;
  return new;
end;
$$;
revoke all on function public.public_booking_status_guard() from public, anon, authenticated;
create trigger bookings_public_status_guard
  before update of status on public.bookings
  for each row execute function public.public_booking_status_guard();

-- ---------------------------------------------------------------------------
-- Staff check a payment
-- ---------------------------------------------------------------------------
--   approve   awaiting | submitted -> paid, booking pending -> confirmed
--   reject    submitted -> awaiting, new due time, slip dropped
--   refunded  refund_due -> refunded
create or replace function public.staff_review_payment(p_booking_id bigint, p_action text, p_note text default null)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_staff_id bigint := public.current_staff_id();
  v_row      public.public_bookings;
  v_booking  public.bookings;
  v_note     text := nullif(btrim(left(coalesce(p_note, ''), 300)), '');
  v_minutes  integer;
begin
  if v_staff_id is null then
    raise exception 'staff/not-staff' using errcode = '42501';
  end if;
  select * into v_row from public.public_bookings where booking_id = p_booking_id for update;
  if not found then
    raise exception 'booking/not-found';
  end if;
  select * into v_booking from public.bookings where id = p_booking_id for update;

  if p_action = 'approve' then
    if v_booking.status <> 'pending' or v_row.payment_status not in ('awaiting', 'submitted') then
      raise exception 'payment/closed';
    end if;
    update public.public_bookings set payment_status = 'paid', paid_at = now(), paid_by = v_staff_id
     where booking_id = p_booking_id;
    update public.bookings set status = 'confirmed', confirmed_at = now(), confirmed_by = v_staff_id
     where id = p_booking_id
    returning * into v_booking;
    insert into public.booking_events (booking_id, from_status, to_status, staff_id, note)
    values (p_booking_id, 'pending', 'confirmed', v_staff_id, coalesce('รับชำระเงินแล้ว: ' || v_note, 'รับชำระเงินแล้ว'));
  elsif p_action = 'reject' then
    if v_booking.status <> 'pending' or v_row.payment_status <> 'submitted' then
      raise exception 'payment/closed';
    end if;
    select pay_minutes into v_minutes from public.payment_settings where id;
    update public.public_bookings
       set payment_status = 'awaiting', slip_path = null, due_at = now() + make_interval(mins => coalesce(v_minutes, 60))
     where booking_id = p_booking_id;
    insert into public.booking_events (booking_id, from_status, to_status, staff_id, note)
    values (p_booking_id, 'pending', 'pending', v_staff_id, coalesce('สลิปไม่ผ่าน: ' || v_note, 'สลิปไม่ผ่าน'));
  elsif p_action = 'refunded' then
    if v_row.payment_status <> 'refund_due' then
      raise exception 'payment/closed';
    end if;
    update public.public_bookings set payment_status = 'refunded', refunded_at = now() where booking_id = p_booking_id;
    insert into public.booking_events (booking_id, from_status, to_status, staff_id, note)
    values (p_booking_id, v_booking.status, v_booking.status, v_staff_id, coalesce('คืนเงินแล้ว: ' || v_note, 'คืนเงินแล้ว'));
  else
    raise exception 'booking/invalid-input';
  end if;
  return v_booking;
end;
$$;
revoke all on function public.staff_review_payment(bigint, text, text) from public, anon;
grant execute on function public.staff_review_payment(bigint, text, text) to authenticated;
