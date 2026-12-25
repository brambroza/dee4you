-- Database tests for the questions and the contact details of the public site.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

insert into public.staff (id, email, name) values (970001, 'c-ops@test.local', 'Ops');
insert into public.companies (id, name) values (970001, 'Content Co');
insert into public.members (id, company_id, email, first_name, role) values (970001, 970001, 'c-alice@test.local', 'Alice', 'admin');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000c001', 'c-ops@test.local'),
  ('00000000-0000-0000-0000-00000000c002', 'c-alice@test.local');
update public.staff set auth_user_id = '00000000-0000-0000-0000-00000000c001' where id = 970001;
update public.members set auth_user_id = '00000000-0000-0000-0000-00000000c002' where id = 970001;

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;

-- Starting content
select cmp_ok((select count(*) from public.faq_items), '>=', 6::bigint, 'the questions of the landing page are seeded');
select is((select count(*) from public.contact_settings), 1::bigint, 'there is one row of contact details');
select throws_ok($$insert into public.contact_settings (id) values (true)$$, '23505', null, 'a second row of contact details is refused');
select throws_ok($$insert into public.contact_settings (id) values (false)$$, '23514', null, 'the row id must be true');

-- Rules on the content
select throws_ok($$insert into public.faq_items (question, answer) values ('   ', 'a')$$, '23514', null, 'a blank question is refused');
select throws_ok($$insert into public.faq_items (question, answer) values ('q', '')$$, '23514', null, 'a blank answer is refused');
select throws_ok($$insert into public.faq_items (question, answer, sort_order) values ('q', 'a', -1)$$, '23514', null, 'a negative order is refused');
select throws_ok($$update public.contact_settings set phone = 'call me'$$, '23514', null, 'a phone with letters is refused');
select throws_ok($$update public.contact_settings set email = 'not-an-email'$$, '23514', null, 'a broken e-mail is refused');
select throws_ok($$update public.contact_settings set map_url = 'javascript:alert(1)'$$, '23514', null, 'a map link that is not https is refused');
select throws_ok($$update public.contact_settings set facebook = 'http://example.com'$$, '23514', null, 'a Facebook link that is not https is refused');
select throws_ok($$update public.contact_settings set line_id = 'bad id!'$$, '23514', null, 'a LINE id with spaces is refused');
select lives_ok($$update public.contact_settings set phone = '02-123-4567', email = 'hello@example.com', line_id = '@hotelfleet', map_url = 'https://maps.example.com/x', facebook = 'https://facebook.com/x'$$, 'valid contact details are saved');
select lives_ok($$update public.contact_settings set phone = '', email = '', line_id = '', map_url = '', facebook = ''$$, 'every contact detail may be left empty');

-- Staff read, others do not
select pg_temp.login('00000000-0000-0000-0000-00000000c001');
select cmp_ok((select count(*) from public.faq_items), '>=', 6::bigint, 'staff read the questions');
select is((select count(*) from public.contact_settings), 1::bigint, 'staff read the contact details');
select throws_ok($$insert into public.faq_items (question, answer) values ('q', 'a')$$, '42501', null, 'staff cannot write questions through the API');
select throws_ok($$update public.contact_settings set hours = 'x'$$, '42501', null, 'staff cannot write contact details through the API');
select pg_temp.logout();

select pg_temp.login('00000000-0000-0000-0000-00000000c002');
select is((select count(*) from public.faq_items), 0::bigint, 'a company admin reads no questions through the API');
select is((select count(*) from public.contact_settings), 0::bigint, 'a company admin reads no contact details through the API');
select pg_temp.logout();

select set_config('role', 'anon', true);
select throws_ok($$select count(*) from public.faq_items$$, '42501', null, 'a visitor cannot read questions through the API');
select throws_ok($$select count(*) from public.contact_settings$$, '42501', null, 'a visitor cannot read contact details through the API');
select set_config('role', 'postgres', true);

select * from finish();
rollback;
