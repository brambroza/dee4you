-- Database tests for the notification tables: who may read them and what
-- they accept. Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into public.companies (id, name) values (940001, 'Notify Co');
insert into public.members (id, company_id, email, first_name, role) values (940001, 940001, 'n-alice@test.local', 'Alice', 'admin');
insert into public.staff (id, email, name) values (940001, 'n-ops@test.local', 'Ops');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000e001', 'n-alice@test.local'),
  ('00000000-0000-0000-0000-00000000e002', 'n-ops@test.local');
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000e001' where id = 940001;
update public.staff set auth_user_id = '00000000-0000-0000-0000-00000000e002' where id = 940001;

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;

-- Starting state
select is((select count(*)::int from public.notification_settings), 1, 'one settings row exists');
select is((select count(*)::int from public.notification_secrets), 1, 'one secrets row exists');
select throws_ok($$insert into public.notification_settings (id) values (false)$$, '23514', null, 'a second settings row is refused');
select throws_ok($$insert into public.notification_secrets (id) values (true)$$, '23505', null, 'a duplicate secrets row is refused');

insert into public.notification_rules (event, recipient, email, sms) values ('new', 'admin', true, false) on conflict (event, recipient) do nothing;
insert into public.notification_templates (event, channel, body) values ('new', 'sms', 'hello') on conflict (event, channel) do nothing;
insert into public.notification_log (event, channel, recipient_kind, recipient, status, detail)
  values ('test', 'sms', 'test', 'pgtap-only-row', 'skipped', 'not-configured');
update public.notification_secrets set sms_api_key = 'k', sms_api_secret = 's', smtp_password = 'p';

-- Constraints
select throws_ok($$insert into public.notification_rules (event, recipient) values ('refund', 'admin')$$, '23514', null, 'unknown event is refused');
select throws_ok($$insert into public.notification_rules (event, recipient) values ('new', 'press')$$, '23514', null, 'unknown recipient is refused');
select throws_ok($$insert into public.notification_templates (event, channel, body) values ('new', 'fax', 'x')$$, '23514', null, 'unknown channel is refused');
select throws_ok($$insert into public.notification_templates (event, channel, body) values ('confirmed', 'sms', '')$$, '23514', null, 'empty wording is refused');
select throws_ok($$update public.notification_settings set smtp_port = 22$$, '23514', null, 'other ports are refused');
select throws_ok($$update public.notification_settings set admin_emails = array_fill('a@b.c'::text, array[11])$$, '23514', null, 'more than ten addresses are refused');
select throws_ok($$insert into public.notification_log (event, channel, recipient_kind, recipient, status) values ('new', 'sms', 'guest', 'x', 'queued')$$, '23514', null, 'unknown log status is refused');

-- A member sees nothing
select pg_temp.login('00000000-0000-0000-0000-00000000e001');
select is((select count(*)::int from public.notification_rules), 0, 'member sees no rules');
select is((select count(*)::int from public.notification_templates), 0, 'member sees no templates');
select is((select count(*)::int from public.notification_settings), 0, 'member sees no settings');
select is((select count(*)::int from public.notification_log), 0, 'member sees no log');
select throws_ok($$select * from public.notification_secrets$$, '42501', null, 'member cannot read secrets');
select throws_ok($$update public.notification_rules set sms = true$$, '42501', null, 'member cannot change rules');
select pg_temp.logout();

-- Staff read everything but the secrets, and write nothing directly
select pg_temp.login('00000000-0000-0000-0000-00000000e002');
select is((select count(*)::int from public.notification_rules where event = 'new' and recipient = 'admin'), 1, 'staff see rules');
select is((select count(*)::int from public.notification_templates where event = 'new' and channel = 'sms'), 1, 'staff see templates');
select is((select count(*)::int from public.notification_settings), 1, 'staff see settings');
select is((select count(*)::int from public.notification_log where recipient = 'pgtap-only-row'), 1, 'staff see the log');
select throws_ok($$select * from public.notification_secrets$$, '42501', null, 'staff cannot read secrets through the API');
select throws_ok($$update public.notification_secrets set sms_api_key = 'x'$$, '42501', null, 'staff cannot write secrets through the API');
select throws_ok($$update public.notification_settings set sms_sender = 'X'$$, '42501', null, 'staff cannot write settings directly');
select throws_ok($$insert into public.notification_log (event, channel, recipient_kind, recipient, status) values ('test', 'sms', 'test', 'x', 'sent')$$, '42501', null, 'staff cannot write the log directly');
select pg_temp.logout();

-- Anonymous callers
select set_config('role', 'anon', true);
select throws_ok($$select * from public.notification_settings$$, '42501', null, 'anon cannot read settings');
select throws_ok($$select * from public.notification_secrets$$, '42501', null, 'anon cannot read secrets');
select set_config('role', 'postgres', true);

-- The server role reads the secrets
select set_config('role', 'service_role', true);
select is((select sms_api_key from public.notification_secrets), 'k', 'service role reads secrets');
select lives_ok($$insert into public.notification_log (event, channel, recipient_kind, recipient, status) values ('new', 'email', 'admin', 'a@b.c', 'sent')$$, 'service role writes the log');
select set_config('role', 'postgres', true);

select * from finish();
rollback;
