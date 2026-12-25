-- Read models added after the UX survey: availability in the search results,
-- quota used per member, and the monthly summary of the back office.
-- Only functions are added; no table changes.

-- ---------------------------------------------------------------------------
-- Hotels with at least one room free and priced for every night of a stay
-- ---------------------------------------------------------------------------
-- SECURITY DEFINER because free units depend on bookings of every company;
-- it exposes only hotel ids.
create or replace function public.available_hotel_ids(p_check_in date, p_check_out date)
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
    and (select auth.uid()) is not null
    and p_check_out > p_check_in and p_check_out - p_check_in <= 30
    and not exists (
      select 1
      from generate_series(p_check_in, p_check_out - 1, interval '1 day') d
      where public.room_units_left(r.id, d::date) < 1
         or coalesce(public.room_price_on(r.id, d::date), 0) <= 0
    )
$$;
revoke all on function public.available_hotel_ids(date, date) from public, anon;
grant execute on function public.available_hotel_ids(date, date) to authenticated;

-- ---------------------------------------------------------------------------
-- Baht used this month by every member of one company
-- ---------------------------------------------------------------------------
-- Allowed for system staff and for the admin of that company; anyone else
-- gets no rows.
create or replace function public.company_month_usage(p_company_id bigint)
returns table (member_id bigint, used integer)
language sql
stable
security definer
set search_path = ''
as $$
  select m.id, public.member_month_used(m.id)
  from public.members m
  where m.company_id = p_company_id
    and (
      public.current_staff_id() is not null
      or exists (
        select 1 from public.current_member() me
        where me.role = 'admin' and me.company_id = p_company_id
      )
    )
$$;
revoke all on function public.company_month_usage(bigint) from public, anon;
grant execute on function public.company_month_usage(bigint) to authenticated;

-- ---------------------------------------------------------------------------
-- Back office: bookings created this month, per company
-- ---------------------------------------------------------------------------
-- Cancelled bookings count with the amount that is still charged (the same
-- rule as the monthly quota).
create or replace function public.staff_month_summary()
returns table (company_id bigint, company_name text, bookings integer, amount integer)
language sql
stable
security definer
set search_path = ''
as $$
  select c.id, c.name, count(b.id)::integer,
         coalesce(sum(case b.status
                        when 'cancelled' then 0
                        when 'cancelled_fee_50' then (b.price_total + 1) / 2
                        else b.price_total end), 0)::integer
  from public.bookings b
  join public.members m on m.id = b.member_id
  join public.companies c on c.id = m.company_id
  where b.created_at >= public.bkk_month_start()
    and public.current_staff_id() is not null
  group by c.id, c.name
  order by 4 desc, c.name
$$;
revoke all on function public.staff_month_summary() from public, anon;
grant execute on function public.staff_month_summary() to authenticated;
