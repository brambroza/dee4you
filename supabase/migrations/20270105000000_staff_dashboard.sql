-- Figures for the charts on the back office overview. Read only: no table changes.
--
-- A booking belongs to one channel:
--   public   it has a row in public_bookings (a general customer booked on /stay)
--   company  a salesperson (member) of a company made it
--   other    neither (old bookings whose member was removed)
-- The amount follows the cancellation rule used elsewhere: nothing for a free
-- cancellation, half for a 50% fee, the full price otherwise. Days and months
-- are counted in Bangkok time, by the day the booking was made.

create or replace function public.staff_dashboard(p_from date, p_to date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with bounds as (
    select (p_from::timestamp at time zone 'Asia/Bangkok') as t_from,
           ((p_to + 1)::timestamp at time zone 'Asia/Bangkok') as t_to,
           ((p_from - (p_to - p_from + 1))::timestamp at time zone 'Asia/Bangkok') as t_prev,
           (date_trunc('month', now() at time zone 'Asia/Bangkok') - interval '11 months') at time zone 'Asia/Bangkok' as t_year
  ),
  picked as (
    select b.id, b.created_at, b.member_id, b.hotel_id,
           (case b.status
              when 'cancelled' then 0
              when 'cancelled_fee_50' then (b.price_total + 1) / 2
              else b.price_total end)::bigint as amount,
           case when pb.booking_id is not null then 'public'
                when b.member_id is not null then 'company'
                else 'other' end as channel,
           b.created_at >= bounds.t_from and b.created_at < bounds.t_to as in_range,
           b.created_at >= bounds.t_prev and b.created_at < bounds.t_from as in_previous,
           b.created_at >= bounds.t_year as in_year
    from public.bookings b
    left join public.public_bookings pb on pb.booking_id = b.id
    cross join bounds
    where b.created_at >= least(bounds.t_prev, bounds.t_year)
  )
  select case
    when public.current_staff_id() is null then null
    when p_from is null or p_to is null or p_to < p_from or p_to - p_from > 400 then null
    else jsonb_build_object(
      'months', (
        select coalesce(jsonb_agg(to_jsonb(x) order by x.month, x.channel), '[]'::jsonb)
        from (select to_char(created_at at time zone 'Asia/Bangkok', 'YYYY-MM') as month, channel, count(*) as bookings, sum(amount) as amount
              from picked where in_year group by 1, 2) x),
      'totals', (
        select coalesce(jsonb_agg(to_jsonb(x) order by x.period, x.channel), '[]'::jsonb)
        from (select case when in_range then 'current' else 'previous' end as period, channel, count(*) as bookings, sum(amount) as amount
              from picked where in_range or in_previous group by 1, 2) x),
      'companies', (
        select coalesce(jsonb_agg(to_jsonb(x) order by x.amount desc, x.company_name), '[]'::jsonb)
        from (select c.id as company_id, c.name as company_name, count(*) as bookings, sum(p.amount) as amount, count(distinct p.member_id) as members
              from picked p
              join public.members m on m.id = p.member_id
              join public.companies c on c.id = m.company_id
              where p.in_range and p.channel = 'company'
              group by c.id, c.name
              order by 4 desc, c.name
              limit 30) x),
      'members', (
        select coalesce(jsonb_agg(to_jsonb(x) order by x.amount desc, x.member_name), '[]'::jsonb)
        from (select m.id as member_id, trim(m.first_name || ' ' || m.last_name) as member_name, c.id as company_id, c.name as company_name,
                     count(*) as bookings, sum(p.amount) as amount
              from picked p
              join public.members m on m.id = p.member_id
              join public.companies c on c.id = m.company_id
              where p.in_range and p.channel = 'company'
              group by m.id, m.first_name, m.last_name, c.id, c.name
              order by 6 desc, 2
              limit 10) x),
      'public_hotels', (
        select coalesce(jsonb_agg(to_jsonb(x) order by x.amount desc, x.hotel_name), '[]'::jsonb)
        from (select h.id as hotel_id, h.name as hotel_name, count(*) as bookings, sum(p.amount) as amount
              from picked p
              join public.hotels h on h.id = p.hotel_id
              where p.in_range and p.channel = 'public'
              group by h.id, h.name
              order by 4 desc, h.name
              limit 5) x)
    )
  end
$$;
revoke all on function public.staff_dashboard(date, date) from public, anon;
grant execute on function public.staff_dashboard(date, date) to authenticated;
