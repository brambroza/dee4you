-- Booking rules enforced in the database.
-- Every write a signed-in user can make goes through one of these functions;
-- the tables themselves stay read-only under row level security.
--
-- Error messages are stable codes ("booking/over-month-quota"); the app maps
-- them to Thai text.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
-- Today's date in Thailand.
create or replace function public.bkk_today()
returns date
language sql
stable
set search_path = ''
as $$ select (now() at time zone 'Asia/Bangkok')::date $$;

-- Start of the current calendar month in Thailand, as a timestamptz.
create or replace function public.bkk_month_start()
returns timestamptz
language sql
stable
set search_path = ''
as $$ select date_trunc('month', now() at time zone 'Asia/Bangkok') at time zone 'Asia/Bangkok' $$;

-- Price of one unit of a room for the night of p_date. A dated rate plan that
-- covers the date wins over the default plan. Null when the room has no rate.
create or replace function public.room_price_on(p_room_id bigint, p_date date)
returns integer
language sql
stable
set search_path = ''
as $$
  select case extract(isodow from p_date)::int
           when 1 then r.mon when 2 then r.tue when 3 then r.wed when 4 then r.thu
           when 5 then r.fri when 6 then r.sat else r.sun end
  from public.room_rates r
  where r.room_id = p_room_id
    and (r.valid_from is null or p_date between r.valid_from and r.valid_to)
  order by (r.valid_from is not null) desc, r.valid_from desc, r.id desc
  limit 1
$$;

-- Units of a room still free for the night of p_date. SECURITY DEFINER because
-- it must count bookings of every company; it exposes only the count.
create or replace function public.room_units_left(p_room_id bigint, p_date date)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select greatest(r.total_units - coalesce((
           select sum(b.units) from public.bookings b
           where b.room_id = r.id
             and b.status in ('pending', 'confirmed', 'checked_in')
             and b.check_in <= p_date and b.check_out > p_date), 0), 0)::integer
  from public.rooms r
  where r.id = p_room_id
$$;
revoke all on function public.room_units_left(bigint, date) from public, anon;
grant execute on function public.room_units_left(bigint, date) to authenticated;

-- Baht already used from the monthly quota by a member: bookings created in
-- the current month. A cancellation without fee frees its amount, a 50% fee
-- keeps half, a 100% fee keeps all.
create or replace function public.member_month_used(p_member_id bigint)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(case b.status
                        when 'cancelled' then 0
                        when 'cancelled_fee_50' then (b.price_total + 1) / 2
                        else b.price_total end), 0)::integer
  from public.bookings b
  where b.member_id = p_member_id and b.created_at >= public.bkk_month_start()
$$;
revoke all on function public.member_month_used(bigint) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Read models for the booking pages
-- ---------------------------------------------------------------------------
-- Quota of the signed-in member for the current month.
create or replace function public.my_quota()
returns table (
  group_id bigint, group_name text, province_mode public.province_mode,
  per_night integer, per_month integer, used integer, remaining integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select g.id, g.name, g.province_mode,
         coalesce(q.per_night, 0), coalesce(q.per_month, 0),
         public.member_month_used(m.id),
         greatest(coalesce(q.per_month, 0) - public.member_month_used(m.id), 0)
  from public.current_member() m
  join public.groups g on g.id = m.group_id
  left join public.group_quotas q
    on q.group_id = g.id
   and q.month = extract(month from now() at time zone 'Asia/Bangkok')::int
  where m.id is not null
$$;
revoke all on function public.my_quota() from public, anon;
grant execute on function public.my_quota() to authenticated;

-- Rooms of a hotel with the price and availability for a stay.
create or replace function public.hotel_room_offers(p_hotel_id bigint, p_check_in date, p_check_out date)
returns table (
  room_id bigint, stay_price integer, max_night_price integer, units_left integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id,
         (select sum(public.room_price_on(r.id, d::date))::integer
            from generate_series(p_check_in, p_check_out - 1, interval '1 day') d),
         (select max(public.room_price_on(r.id, d::date))::integer
            from generate_series(p_check_in, p_check_out - 1, interval '1 day') d),
         (select min(public.room_units_left(r.id, d::date))::integer
            from generate_series(p_check_in, p_check_out - 1, interval '1 day') d)
  from public.rooms r
  join public.hotels h on h.id = r.hotel_id and h.is_active
  where r.hotel_id = p_hotel_id and r.is_active
    and p_check_out > p_check_in and p_check_out - p_check_in <= 30
    and (select auth.uid()) is not null
  order by r.id
$$;
revoke all on function public.hotel_room_offers(bigint, date, date) from public, anon;
grant execute on function public.hotel_room_offers(bigint, date, date) to authenticated;

-- ---------------------------------------------------------------------------
-- Create a booking
-- ---------------------------------------------------------------------------
-- Checks, in order: member and group, dates, room, allowed province, price,
-- per-night quota, monthly quota, one booking per night per member, free
-- units. The room row is locked so two requests cannot take the same unit.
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
  v_member  public.members := public.current_member();
  v_group   public.groups;
  v_room    public.rooms;
  v_hotel   public.hotels;
  v_quota   public.group_quotas;
  v_month   integer := extract(month from now() at time zone 'Asia/Bangkok')::int;
  v_nights  integer;
  v_night   date;
  v_price   integer;
  v_total   integer := 0;
  v_name    text := nullif(btrim(left(coalesce(p_guest_name, ''), 200)), '');
  v_phone   text := nullif(btrim(left(coalesce(p_guest_phone, ''), 30)), '');
  v_booking public.bookings;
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

  for i in 0 .. v_nights - 1 loop
    v_night := p_check_in + i;
    v_price := public.room_price_on(v_room.id, v_night);
    if v_price is null or v_price <= 0 then
      raise exception 'booking/no-price';
    end if;
    if v_price > coalesce(v_quota.per_night, 0) then
      raise exception 'booking/over-night-quota';
    end if;
    if public.room_units_left(v_room.id, v_night) < p_units then
      raise exception 'booking/sold-out';
    end if;
    v_total := v_total + v_price * p_units;
  end loop;

  if public.member_month_used(v_member.id) + v_total > coalesce(v_quota.per_month, 0) then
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

  insert into public.booking_events (booking_id, from_status, to_status, member_id)
  values (v_booking.id, null, 'pending', v_member.id);
  return v_booking;
end;
$$;
revoke all on function public.create_booking(bigint, date, date, integer, integer, integer, text, text) from public, anon;
grant execute on function public.create_booking(bigint, date, date, integer, integer, integer, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Cancel by the member
-- ---------------------------------------------------------------------------
-- A member may cancel an own booking before the check-in day, without a fee.
-- From the check-in day on, or when a fee applies, staff cancel it.
create or replace function public.cancel_my_booking(p_booking_id bigint, p_note text default null)
returns public.bookings
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member  public.members := public.current_member();
  v_booking public.bookings;
  v_old     public.booking_status;
  v_note    text := nullif(btrim(left(coalesce(p_note, ''), 500)), '');
begin
  if v_member.id is null then
    raise exception 'booking/not-a-member' using errcode = '42501';
  end if;
  select * into v_booking from public.bookings
   where id = p_booking_id and member_id = v_member.id for update;
  if not found then
    raise exception 'booking/not-found';
  end if;
  if v_booking.status not in ('pending', 'confirmed') or v_booking.check_in <= public.bkk_today() then
    raise exception 'booking/cannot-cancel';
  end if;
  v_old := v_booking.status;

  update public.bookings
     set status = 'cancelled', cancelled_at = now(), cancel_note = v_note
   where id = v_booking.id
  returning * into v_booking;

  insert into public.booking_events (booking_id, from_status, to_status, member_id, note)
  values (v_booking.id, v_old, 'cancelled', v_member.id, v_note);
  return v_booking;
end;
$$;
revoke all on function public.cancel_my_booking(bigint, text) from public, anon;
grant execute on function public.cancel_my_booking(bigint, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Company admin: groups and quota
-- ---------------------------------------------------------------------------
-- Create (p_group_id null) or update a group of the admin's own company,
-- with twelve monthly quotas and the province rule, in one transaction.
create or replace function public.save_group(
  p_group_id      bigint,
  p_name          text,
  p_province_mode public.province_mode,
  p_province_ids  smallint[],
  p_per_night     integer[],
  p_per_month     integer[]
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member public.members := public.current_member();
  v_name   text := nullif(btrim(left(coalesce(p_name, ''), 100)), '');
  v_id     bigint := p_group_id;
begin
  if v_member.id is null or v_member.role <> 'admin' then
    raise exception 'group/not-company-admin' using errcode = '42501';
  end if;
  if v_name is null or p_province_mode is null
     or array_length(p_per_night, 1) is distinct from 12
     or array_length(p_per_month, 1) is distinct from 12 then
    raise exception 'group/invalid-input';
  end if;
  if exists (select 1 from unnest(p_per_night || p_per_month) v where v is null or v < 0 or v > 100000000) then
    raise exception 'group/invalid-input';
  end if;
  if p_province_mode = 'some' and coalesce(array_length(p_province_ids, 1), 0) = 0 then
    raise exception 'group/province-required';
  end if;

  if v_id is null then
    insert into public.groups (company_id, name, province_mode)
    values (v_member.company_id, v_name, p_province_mode)
    returning id into v_id;
  else
    update public.groups set name = v_name, province_mode = p_province_mode
     where id = v_id and company_id = v_member.company_id;
    if not found then
      raise exception 'group/not-found';
    end if;
  end if;

  insert into public.group_quotas (group_id, month, per_night, per_month)
  select v_id, m, p_per_night[m], p_per_month[m] from generate_series(1, 12) m
  on conflict (group_id, month) do update
    set per_night = excluded.per_night, per_month = excluded.per_month;

  delete from public.group_provinces where group_id = v_id;
  if p_province_mode = 'some' then
    insert into public.group_provinces (group_id, province_id)
    select distinct v_id, p.id from public.provinces p where p.id = any (p_province_ids);
    if not found then
      raise exception 'group/province-required';
    end if;
  end if;
  return v_id;
end;
$$;
revoke all on function public.save_group(bigint, text, public.province_mode, smallint[], integer[], integer[]) from public, anon;
grant execute on function public.save_group(bigint, text, public.province_mode, smallint[], integer[], integer[]) to authenticated;

-- Delete an empty group of the admin's own company.
create or replace function public.delete_group(p_group_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member public.members := public.current_member();
begin
  if v_member.id is null or v_member.role <> 'admin' then
    raise exception 'group/not-company-admin' using errcode = '42501';
  end if;
  if exists (select 1 from public.members where group_id = p_group_id) then
    raise exception 'group/has-members';
  end if;
  delete from public.groups where id = p_group_id and company_id = v_member.company_id;
  if not found then
    raise exception 'group/not-found';
  end if;
end;
$$;
revoke all on function public.delete_group(bigint) from public, anon;
grant execute on function public.delete_group(bigint) to authenticated;

-- ---------------------------------------------------------------------------
-- Staff: room with its default price
-- ---------------------------------------------------------------------------
-- Create (p_room_id null) or update a room, set its default weekday prices
-- (array of 7: Monday first) and refresh the hotel's "price from".
create or replace function public.staff_save_room(
  p_room_id      bigint,
  p_hotel_id     bigint,
  p_name         text,
  p_description  text,
  p_max_adults   integer,
  p_max_children integer,
  p_total_units  integer,
  p_is_active    boolean,
  p_prices       integer[]
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := nullif(btrim(left(coalesce(p_name, ''), 200)), '');
  v_desc text := nullif(btrim(left(coalesce(p_description, ''), 2000)), '');
  v_id   bigint := p_room_id;
begin
  if public.current_staff_id() is null then
    raise exception 'staff/not-staff' using errcode = '42501';
  end if;
  if v_name is null or p_is_active is null
     or p_max_adults is null or p_max_adults < 1 or p_max_adults > 50
     or p_max_children is null or p_max_children < 0 or p_max_children > 50
     or p_total_units is null or p_total_units < 0 or p_total_units > 1000
     or array_length(p_prices, 1) is distinct from 7
     or exists (select 1 from unnest(p_prices) v where v is null or v < 1 or v > 1000000) then
    raise exception 'room/invalid-input';
  end if;

  if v_id is null then
    insert into public.rooms (hotel_id, name, description, max_adults, max_children, total_units, is_active)
    values (p_hotel_id, v_name, v_desc, p_max_adults, p_max_children, p_total_units, p_is_active)
    returning id into v_id;
  else
    update public.rooms
       set name = v_name, description = v_desc, max_adults = p_max_adults, max_children = p_max_children,
           total_units = p_total_units, is_active = p_is_active, updated_at = now()
     where id = v_id and hotel_id = p_hotel_id;
    if not found then
      raise exception 'room/not-found';
    end if;
  end if;

  update public.room_rates
     set mon = p_prices[1], tue = p_prices[2], wed = p_prices[3], thu = p_prices[4],
         fri = p_prices[5], sat = p_prices[6], sun = p_prices[7]
   where room_id = v_id and valid_from is null;
  if not found then
    insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun)
    values (v_id, p_prices[1], p_prices[2], p_prices[3], p_prices[4], p_prices[5], p_prices[6], p_prices[7]);
  end if;

  update public.hotels h
     set updated_at = now(),
         price_start = coalesce((
           select min(least(x.mon, x.tue, x.wed, x.thu, x.fri, x.sat, x.sun))
           from public.rooms r
           join public.room_rates x on x.room_id = r.id and x.valid_from is null
           where r.hotel_id = h.id and r.is_active and r.total_units > 0), 0)
   where h.id = p_hotel_id;
  return v_id;
end;
$$;
revoke all on function public.staff_save_room(bigint, bigint, text, text, integer, integer, integer, boolean, integer[]) from public, anon;
grant execute on function public.staff_save_room(bigint, bigint, text, text, integer, integer, integer, boolean, integer[]) to authenticated;

-- ---------------------------------------------------------------------------
-- Link a new sign-in to its member or staff row
-- ---------------------------------------------------------------------------
-- Public sign-up is off; auth users are created only by an invitation sent
-- from the app, so matching on the email address is safe.
create or replace function public.link_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is not null then
    update public.members set auth_user_id = new.id
     where lower(email::text) = lower(new.email) and auth_user_id is null;
    update public.staff set auth_user_id = new.id
     where lower(email::text) = lower(new.email) and auth_user_id is null;
  end if;
  return new;
end;
$$;
revoke all on function public.link_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.link_auth_user();
