-- Price per night, cancellation of single nights, and check-in / check-out by
-- the guest (client brief 2026-12-24).

-- ---------------------------------------------------------------------------
-- Nights of a booking
-- ---------------------------------------------------------------------------
-- One row per night that is still booked, with the price of that night for
-- all units. bookings.price_total is always the sum of these rows.
create table public.booking_nights (
  booking_id bigint not null references public.bookings (id) on delete cascade,
  night      date not null,
  price      integer not null check (price >= 0),
  primary key (booking_id, night)
);
alter table public.booking_nights enable row level security;
-- Visible with the booking: the bookings policies decide.
create policy booking_nights_read on public.booking_nights for select to authenticated
  using (exists (select 1 from public.bookings b where b.id = booking_nights.booking_id));
grant select on table public.booking_nights to authenticated;

-- Bookings imported from the old system, or made before this migration, have
-- no night rows. Create them on first need, splitting the total evenly (the
-- first nights carry the remainder).
create or replace function public.ensure_booking_nights(p_booking_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings;
begin
  select * into v_booking from public.bookings where id = p_booking_id;
  if not found or exists (select 1 from public.booking_nights where booking_id = p_booking_id) then
    return;
  end if;
  insert into public.booking_nights (booking_id, night, price)
  select v_booking.id, v_booking.check_in + i,
         v_booking.price_total / v_booking.nights
           + case when i < v_booking.price_total % v_booking.nights then 1 else 0 end
  from generate_series(0, v_booking.nights - 1) i;
end;
$$;
revoke all on function public.ensure_booking_nights(bigint) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Check-in and check-out data
-- ---------------------------------------------------------------------------
-- Position of the guest's device when they pressed the button (may be null
-- when the device gave none) and an optional photo in the private bucket.
alter table public.bookings
  add column checkin_lat     numeric(9, 6) check (checkin_lat between -90 and 90),
  add column checkin_lng     numeric(9, 6) check (checkin_lng between -180 and 180),
  add column checkin_photo   text,
  add column checked_out_at  timestamptz,
  add column checkout_lat    numeric(9, 6) check (checkout_lat between -90 and 90),
  add column checkout_lng    numeric(9, 6) check (checkout_lng between -180 and 180),
  add column checkout_photo  text;

-- Private bucket: check-in photos show people, so they are read only through
-- signed links made by the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('stay-photos', 'stay-photos', false, 5242880, array['image/webp'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Create a booking (replaces the first version)
-- ---------------------------------------------------------------------------
-- Checks, in order: member and group, dates, travel window (sales), room,
-- allowed province, price, per-night limit, monthly limit, one booking per
-- night per member, free units. A personal limit of the member wins over the
-- group's quota.
create or replace function public.create_booking(
  p_room_id     bigint,
  p_check_in    date,
  p_check_out   date,
  p_units       integer,
  p_adults      integer,
  p_children    integer,
  p_guest_name  text,
  p_guest_phone text
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member    public.members := public.current_member();
  v_group     public.groups;
  v_room      public.rooms;
  v_hotel     public.hotels;
  v_quota     public.group_quotas;
  v_month     integer := extract(month from now() at time zone 'Asia/Bangkok')::int;
  v_per_night integer;
  v_per_month integer;
  v_nights    integer;
  v_night     date;
  v_price     integer;
  v_prices    integer[] := '{}';
  v_total     integer := 0;
  v_name      text := nullif(btrim(left(coalesce(p_guest_name, ''), 200)), '');
  v_phone     text := nullif(btrim(left(coalesce(p_guest_phone, ''), 30)), '');
  v_booking   public.bookings;
begin
  if v_member.id is null then
    raise exception 'booking/not-a-member' using errcode = '42501';
  end if;
  if v_member.group_id is null then
    raise exception 'booking/no-group';
  end if;
  select * into v_group from public.groups where id = v_member.group_id;

  if p_room_id is null or p_check_in is null or p_check_out is null then
    raise exception 'booking/invalid-input';
  end if;
  v_nights := p_check_out - p_check_in;
  if p_check_in < public.bkk_today() or v_nights < 1 or v_nights > 30 then
    raise exception 'booking/invalid-dates';
  end if;
  if p_units is null or p_units < 1 or p_units > 20
     or p_adults is null or p_adults < 1 or p_adults > 50
     or p_children is null or p_children < 0 or p_children > 50 then
    raise exception 'booking/invalid-input';
  end if;
  if v_name is null then
    raise exception 'booking/guest-name-required';
  end if;
  if v_member.position = 'sales' and not public.stay_in_travel_window(v_member.id, p_check_in, p_check_out) then
    raise exception 'booking/outside-travel-window';
  end if;

  -- Lock the member (quota) and the room (availability) for this transaction.
  perform 1 from public.members where id = v_member.id for update;
  select * into v_room from public.rooms where id = p_room_id for update;
  if not found or not v_room.is_active then
    raise exception 'booking/room-unavailable';
  end if;
  select * into v_hotel from public.hotels where id = v_room.hotel_id;
  if not v_hotel.is_active then
    raise exception 'booking/room-unavailable';
  end if;

  if v_group.province_mode = 'some' and not exists (
    select 1 from public.group_provinces gp
    where gp.group_id = v_group.id and gp.province_id = v_hotel.province_id
  ) then
    raise exception 'booking/province-not-allowed';
  end if;

  select * into v_quota from public.group_quotas where group_id = v_group.id and month = v_month;
  v_per_night := coalesce(v_member.per_night_limit, v_quota.per_night, 0);
  v_per_month := coalesce(v_member.per_month_limit, v_quota.per_month, 0);

  for i in 0 .. v_nights - 1 loop
    v_night := p_check_in + i;
    v_price := public.room_price_on(v_room.id, v_night);
    if v_price is null or v_price <= 0 then
      raise exception 'booking/no-price';
    end if;
    if v_price > v_per_night then
      raise exception 'booking/over-night-quota';
    end if;
    if public.room_units_left(v_room.id, v_night) < p_units then
      raise exception 'booking/sold-out';
    end if;
    v_prices := v_prices || (v_price * p_units);
    v_total := v_total + v_price * p_units;
  end loop;

  if public.member_month_used(v_member.id) + v_total > v_per_month then
    raise exception 'booking/over-month-quota';
  end if;

  if exists (
    select 1 from public.bookings b
    where b.member_id = v_member.id
      and b.status in ('pending', 'confirmed', 'checked_in')
      and b.check_in < p_check_out and b.check_out > p_check_in
  ) then
    raise exception 'booking/already-booked';
  end if;

  insert into public.bookings (
    code, member_id, hotel_id, room_id, check_in, check_out, units, adults, children,
    price_total, status, guest_name, guest_email, guest_phone)
  values (
    'tmp-' || gen_random_uuid(), v_member.id, v_hotel.id, v_room.id, p_check_in, p_check_out,
    p_units, p_adults, p_children, v_total, 'pending', v_name, v_member.email::text, v_phone)
  returning * into v_booking;

  update public.bookings
     set code = to_char(now() at time zone 'Asia/Bangkok', 'YYYYMMDD') || '/' || v_booking.id
   where id = v_booking.id
  returning * into v_booking;

  insert into public.booking_nights (booking_id, night, price)
  select v_booking.id, p_check_in + (i - 1), v_prices[i] from generate_series(1, v_nights) i;

  insert into public.booking_events (booking_id, from_status, to_status, member_id)
  values (v_booking.id, null, 'pending', v_member.id);
  return v_booking;
end;
$$;

-- ---------------------------------------------------------------------------
-- Cancel single nights
-- ---------------------------------------------------------------------------
-- The owner may cancel nights that have not started yet (after today), with
-- no fee. The nights that remain must be one unbroken stay, so nights are
-- cancelled from the start or from the end. To cancel every night, the whole
-- booking is cancelled instead (cancel_my_booking).
create or replace function public.cancel_my_booking_nights(p_booking_id bigint, p_nights date[], p_note text default null)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member  public.members := public.current_member();
  v_booking public.bookings;
  v_note    text := nullif(btrim(left(coalesce(p_note, ''), 300)), '');
  v_count   integer;
  v_first   date;
  v_last    date;
  v_left    integer;
  v_total   integer;
  v_list    text;
begin
  if v_member.id is null then
    raise exception 'booking/not-a-member' using errcode = '42501';
  end if;
  select * into v_booking from public.bookings
   where id = p_booking_id and member_id = v_member.id for update;
  if not found then
    raise exception 'booking/not-found';
  end if;
  if v_booking.status not in ('pending', 'confirmed', 'checked_in') then
    raise exception 'booking/cannot-cancel';
  end if;
  v_count := coalesce(array_length(p_nights, 1), 0);
  if v_count < 1 or v_count > 30 or exists (select 1 from unnest(p_nights) n where n is null)
     or v_count <> (select count(distinct n) from unnest(p_nights) n) then
    raise exception 'nights/invalid-input';
  end if;

  perform public.ensure_booking_nights(v_booking.id);

  if exists (
    select 1 from unnest(p_nights) n
    where n <= public.bkk_today()
       or not exists (select 1 from public.booking_nights bn where bn.booking_id = v_booking.id and bn.night = n)
  ) then
    raise exception 'nights/not-cancellable';
  end if;

  select min(night), max(night), count(*), coalesce(sum(price), 0)
    into v_first, v_last, v_left, v_total
    from public.booking_nights
   where booking_id = v_booking.id and night <> all (p_nights);
  if v_left = 0 then
    raise exception 'nights/none-left';
  end if;
  if v_last - v_first + 1 <> v_left then
    raise exception 'nights/gap';
  end if;

  delete from public.booking_nights where booking_id = v_booking.id and night = any (p_nights);
  update public.bookings
     set check_in = v_first, check_out = v_last + 1, price_total = v_total
   where id = v_booking.id
  returning * into v_booking;

  select string_agg(to_char(n, 'DD/MM/YYYY'), ', ' order by n) into v_list from unnest(p_nights) n;
  insert into public.booking_events (booking_id, from_status, to_status, member_id, note)
  values (v_booking.id, v_booking.status, v_booking.status, v_member.id,
          'ยกเลิก ' || v_count || ' คืน: ' || v_list || coalesce(' · ' || v_note, ''));
  return v_booking;
end;
$$;
revoke all on function public.cancel_my_booking_nights(bigint, date[], text) from public, anon;
grant execute on function public.cancel_my_booking_nights(bigint, date[], text) to authenticated;

-- ---------------------------------------------------------------------------
-- Check-in and check-out by the guest
-- ---------------------------------------------------------------------------
-- Check in: own booking, confirmed, on a day of the stay.
create or replace function public.check_in_my_booking(p_booking_id bigint, p_lat numeric default null, p_lng numeric default null)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member  public.members := public.current_member();
  v_booking public.bookings;
  v_today   date := public.bkk_today();
begin
  if v_member.id is null then
    raise exception 'booking/not-a-member' using errcode = '42501';
  end if;
  if (p_lat is null) <> (p_lng is null) or p_lat not between -90 and 90 or p_lng not between -180 and 180 then
    raise exception 'stay/invalid-location';
  end if;
  select * into v_booking from public.bookings
   where id = p_booking_id and member_id = v_member.id for update;
  if not found then
    raise exception 'booking/not-found';
  end if;
  if v_booking.status = 'pending' then
    raise exception 'stay/not-confirmed';
  end if;
  if v_booking.status <> 'confirmed' then
    raise exception 'stay/cannot-check-in';
  end if;
  if v_today < v_booking.check_in then
    raise exception 'stay/too-early';
  end if;
  if v_today >= v_booking.check_out then
    raise exception 'stay/too-late';
  end if;

  update public.bookings
     set status = 'checked_in', checked_in_at = now(),
         checkin_lat = round(p_lat, 6), checkin_lng = round(p_lng, 6)
   where id = v_booking.id
  returning * into v_booking;
  insert into public.booking_events (booking_id, from_status, to_status, member_id, note)
  values (v_booking.id, 'confirmed', 'checked_in', v_member.id,
          case when p_lat is null then 'เช็คอินเอง · ไม่มีพิกัด' else 'เช็คอินเอง' end);
  return v_booking;
end;
$$;
revoke all on function public.check_in_my_booking(bigint, numeric, numeric) from public, anon;
grant execute on function public.check_in_my_booking(bigint, numeric, numeric) to authenticated;

-- Check out: own booking that is checked in. Leaving before the last day
-- with p_release = true gives back the nights not used (from tonight on, but
-- at least one night is kept) and their amount.
create or replace function public.check_out_my_booking(
  p_booking_id bigint,
  p_lat        numeric default null,
  p_lng        numeric default null,
  p_release    boolean default true
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member  public.members := public.current_member();
  v_booking public.bookings;
  v_out     date;
  v_freed   integer := 0;
  v_note    text := 'เช็คเอาท์เอง';
begin
  if v_member.id is null then
    raise exception 'booking/not-a-member' using errcode = '42501';
  end if;
  if (p_lat is null) <> (p_lng is null) or p_lat not between -90 and 90 or p_lng not between -180 and 180 then
    raise exception 'stay/invalid-location';
  end if;
  select * into v_booking from public.bookings
   where id = p_booking_id and member_id = v_member.id for update;
  if not found then
    raise exception 'booking/not-found';
  end if;
  if v_booking.status <> 'checked_in' then
    raise exception 'stay/cannot-check-out';
  end if;

  v_out := greatest(public.bkk_today(), v_booking.check_in + 1);
  if coalesce(p_release, true) and v_out < v_booking.check_out then
    perform public.ensure_booking_nights(v_booking.id);
    delete from public.booking_nights where booking_id = v_booking.id and night >= v_out;
    get diagnostics v_freed = row_count;
    update public.bookings
       set check_out = v_out,
           price_total = (select coalesce(sum(price), 0) from public.booking_nights where booking_id = v_booking.id)
     where id = v_booking.id;
    v_note := v_note || ' · ออกก่อนกำหนด คืน ' || v_freed || ' คืน';
  end if;
  if p_lat is null then
    v_note := v_note || ' · ไม่มีพิกัด';
  end if;

  update public.bookings
     set status = 'checked_out', checked_out_at = now(),
         checkout_lat = round(p_lat, 6), checkout_lng = round(p_lng, 6)
   where id = v_booking.id
  returning * into v_booking;
  insert into public.booking_events (booking_id, from_status, to_status, member_id, note)
  values (v_booking.id, 'checked_in', 'checked_out', v_member.id, v_note);
  return v_booking;
end;
$$;
revoke all on function public.check_out_my_booking(bigint, numeric, numeric, boolean) from public, anon;
grant execute on function public.check_out_my_booking(bigint, numeric, numeric, boolean) to authenticated;

-- Close stays whose last day has passed and that were checked in through the
-- new system (imported rows have no check-in time and are left alone).
-- Returns the number of bookings closed. Server only.
create or replace function public.close_past_stays()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  with closed as (
    update public.bookings
       set status = 'checked_out', checked_out_at = now()
     where status = 'checked_in' and checked_in_at is not null and check_out < public.bkk_today()
    returning id
  ), logged as (
    insert into public.booking_events (booking_id, from_status, to_status, note)
    select id, 'checked_in', 'checked_out', 'ปิดอัตโนมัติหลังวันออก' from closed
    returning 1
  )
  select count(*) into v_count from logged;
  return v_count;
end;
$$;
revoke all on function public.close_past_stays() from public, anon, authenticated;
grant execute on function public.close_past_stays() to service_role;

-- ---------------------------------------------------------------------------
-- Status change by staff (adds checked_in -> checked_out)
-- ---------------------------------------------------------------------------
-- Allowed moves:
--   pending    -> confirmed | cancelled | cancelled_fee_50 | cancelled_fee_100
--   confirmed  -> checked_in | cancelled | cancelled_fee_50 | cancelled_fee_100
--   checked_in -> checked_out
-- Checked-out and cancelled bookings are final.
create or replace function public.staff_set_booking_status(
  p_booking_id bigint,
  p_status     public.booking_status,
  p_note       text default null
)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_staff_id bigint := public.current_staff_id();
  v_booking  public.bookings;
  v_old      public.booking_status;
  v_note     text := nullif(btrim(left(coalesce(p_note, ''), 500)), '');
  v_cancel   boolean := p_status in ('cancelled', 'cancelled_fee_50', 'cancelled_fee_100');
begin
  if v_staff_id is null then
    raise exception 'Only staff may change a booking status' using errcode = '42501';
  end if;
  if p_booking_id is null or p_status is null then
    raise exception 'Booking id and status are required' using errcode = '22023';
  end if;

  select * into v_booking from public.bookings where id = p_booking_id for update;
  if not found then
    raise exception 'Booking % not found', p_booking_id using errcode = 'P0002';
  end if;

  v_old := v_booking.status;

  if not (
    (v_booking.status = 'pending' and (p_status = 'confirmed' or v_cancel))
    or (v_booking.status = 'confirmed' and (p_status = 'checked_in' or v_cancel))
    or (v_booking.status = 'checked_in' and p_status = 'checked_out')
  ) then
    raise exception 'Cannot change booking % from % to %', p_booking_id, v_booking.status, p_status
      using errcode = '22023';
  end if;

  update public.bookings set
    status         = p_status,
    confirmed_at   = case when p_status = 'confirmed' then now() else confirmed_at end,
    confirmed_by   = case when p_status = 'confirmed' then v_staff_id else confirmed_by end,
    checked_in_at  = case when p_status = 'checked_in' then now() else checked_in_at end,
    checked_out_at = case when p_status = 'checked_out' then now() else checked_out_at end,
    cancelled_at   = case when v_cancel then now() else cancelled_at end,
    cancel_note    = case when v_cancel then v_note else cancel_note end
  where id = p_booking_id
  returning * into v_booking;

  if v_cancel then
    delete from public.booking_nights where booking_id = p_booking_id;
  end if;

  insert into public.booking_events (booking_id, from_status, to_status, staff_id, note)
  values (p_booking_id, v_old, p_status, v_staff_id, v_note);
  return v_booking;
end;
$$;
