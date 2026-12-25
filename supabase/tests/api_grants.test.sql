-- Database tests for the privileges of the API roles.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
      and (has_table_privilege('anon', c.oid, 'select') or has_table_privilege('anon', c.oid, 'insert')
        or has_table_privilege('anon', c.oid, 'update') or has_table_privilege('anon', c.oid, 'delete'))),
  0, 'anon has no table privileges');

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
      and (has_table_privilege('authenticated', c.oid, 'insert') or has_table_privilege('authenticated', c.oid, 'update')
        or has_table_privilege('authenticated', c.oid, 'delete') or has_table_privilege('authenticated', c.oid, 'truncate'))),
  0, 'signed-in users cannot write any table directly');

select is(
  (select string_agg(c.relname, ',' order by c.relname) from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not has_table_privilege('authenticated', c.oid, 'select')),
  'legacy_credentials,notification_secrets,rate_limits,tax_counters', 'signed-in users may select every table except the old password hashes, the provider secrets, the request counters and the tax number counters');

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
      and not (has_table_privilege('service_role', c.oid, 'select') and has_table_privilege('service_role', c.oid, 'insert')
        and has_table_privilege('service_role', c.oid, 'update') and has_table_privilege('service_role', c.oid, 'delete'))),
  0, 'service role can read and write every table');

select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and not has_function_privilege('service_role', p.oid, 'execute')),
  0, 'service role can call every function');

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0, 'row level security is on for every table');

-- A table made by a later migration starts closed.
create table public.grant_probe (id int primary key);
select is(has_table_privilege('authenticated', 'public.grant_probe', 'select'), false, 'a new table is closed to signed-in users');
select is(has_table_privilege('anon', 'public.grant_probe', 'select'), false, 'a new table is closed to anon');
select is(has_table_privilege('service_role', 'public.grant_probe', 'select'), true, 'a new table is open to the service role');

select * from finish();
rollback;
