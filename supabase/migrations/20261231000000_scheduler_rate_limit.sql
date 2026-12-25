-- Scheduler and request limits (2026-12-25).
--
-- 1. Scheduler: pg_cron runs the two clean-up functions that so far only ran
--    when somebody opened a page, plus an hourly housekeeping job.
-- 2. Request limits: a small counter table used by the public forms (booking
--    without an account, finding a booking, asking for a password link) to
--    slow down scripts. Callers are identified by a hash, never by a raw
--    address.

-- ---------------------------------------------------------------------------
-- Request limits
-- ---------------------------------------------------------------------------
create table public.rate_limits (
  bucket       text not null check (bucket ~ '^[a-z][a-z0-9-]{0,39}$'),
  key_hash     text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  window_start timestamptz not null,
  hits         integer not null default 1 check (hits > 0),
  primary key (bucket, key_hash, window_start)
);
create index rate_limits_window_start_idx on public.rate_limits (window_start);

-- No policies: nobody reads or writes this table through the API. The service
-- role (server only) reaches it through rate_limit_hit.
alter table public.rate_limits enable row level security;
revoke all on table public.rate_limits from public, anon, authenticated;
grant all on table public.rate_limits to service_role;

-- Count one request and tell whether it is still within the limit.
-- Fixed windows: at most p_limit requests per bucket and key in each window
-- of p_window_seconds. The key (an address, for example) is stored only as a
-- SHA-256 hash. Returns true when the request may go on.
create or replace function public.rate_limit_hit(p_bucket text, p_key text, p_limit integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz;
  v_hits  integer;
begin
  if p_bucket is null or p_bucket !~ '^[a-z][a-z0-9-]{0,39}$'
     or p_key is null or length(p_key) = 0 or length(p_key) > 300
     or p_limit is null or p_limit < 1 or p_limit > 100000
     or p_window_seconds is null or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'limit/invalid-input';
  end if;
  v_start := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  insert into public.rate_limits as r (bucket, key_hash, window_start, hits)
  values (p_bucket, encode(extensions.digest(convert_to(p_key, 'UTF8'), 'sha256'), 'hex'), v_start, 1)
  on conflict (bucket, key_hash, window_start) do update set hits = r.hits + 1
  returning r.hits into v_hits;
  return v_hits <= p_limit;
end;
$$;
revoke all on function public.rate_limit_hit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, text, integer, integer) to service_role;

-- ---------------------------------------------------------------------------
-- Scheduler
-- ---------------------------------------------------------------------------
create extension if not exists pg_cron with schema pg_catalog;

-- Hourly housekeeping: drop request counters older than a day, old-system
-- password hashes that have expired, and scheduler history older than 14 days.
-- Returns the number of rows removed.
create or replace function public.scheduler_housekeeping()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_total integer := 0;
  v_count integer;
begin
  delete from public.rate_limits where window_start < now() - interval '1 day';
  get diagnostics v_count = row_count;
  v_total := v_total + v_count;
  delete from public.legacy_credentials where expires_at <= now();
  get diagnostics v_count = row_count;
  v_total := v_total + v_count;
  delete from cron.job_run_details where end_time < now() - interval '14 days';
  get diagnostics v_count = row_count;
  return v_total + v_count;
end;
$$;
revoke all on function public.scheduler_housekeeping() from public, anon, authenticated;
grant execute on function public.scheduler_housekeeping() to service_role;

-- The jobs. pg_cron keeps time in UTC: 17:05 UTC is 00:05 in Bangkok, just
-- after the day changes. Scheduling by name replaces a job of the same name.
select cron.schedule('expire-unpaid-bookings', '*/5 * * * *', 'select public.expire_unpaid_bookings()');
select cron.schedule('close-past-stays', '5 17 * * *', 'select public.close_past_stays()');
select cron.schedule('housekeeping', '20 * * * *', 'select public.scheduler_housekeeping()');

-- What the back office shows about the scheduler: each job with its last run.
create or replace function public.scheduler_status()
returns table (job_name text, schedule text, active boolean, last_run timestamptz, last_status text)
language sql
stable
security definer
set search_path = ''
as $$
  select j.jobname::text, j.schedule::text, j.active, d.start_time, d.status::text
  from cron.job j
  left join lateral (
    select r.start_time, r.status from cron.job_run_details r
     where r.jobid = j.jobid order by r.start_time desc limit 1
  ) d on true
  where j.jobname in ('expire-unpaid-bookings', 'close-past-stays', 'housekeeping')
  order by j.jobname;
$$;
revoke all on function public.scheduler_status() from public, anon, authenticated;
grant execute on function public.scheduler_status() to service_role;
