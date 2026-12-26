-- Database tests for the travel window tools: overlap check, changing a
-- window, monthly rules, adding for many members and the history.
-- Run with: supabase test db. Everything is rolled back.
begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

-- Fixtures (ids far above imported data)
insert into public.provinces (id, code, name_th, name_en) values (941, 'W1', 'จังหวัดทริป', 'Trip 1');
insert into public.companies (id, name) values (940001, 'Trip Co'), (940002, 'Trip Other Co');
insert into public.groups (id, company_id, name, province_mode) values (940001, 940001, 'All', 'all'), (940002, 940002, 'All', 'all');
insert into public.group_quotas (group_id, month, per_night, per_month)
  select g, m, 700, 50000 from unnest(array[940001, 940002]) g, generate_series(1, 12) m;
insert into public.members (id, company_id, group_id, email, first_name, role, position) values
  (940001, 940001, 940001, 'w-bob@test.local', 'Bob', 'admin', 'staff'),
  (940002, 940001, 940001, 'w-sam@test.local', 'Sam', 'member', 'sales'),
  (940003, 940001, 940001, 'w-sue@test.local', 'Sue', 'member', 'sales'),
  (940004, 940002, 940002, 'w-erin@test.local', 'Erin', 'admin', 'staff'),
  (940005, 940002, 940002, 'w-zed@test.local', 'Zed', 'member', 'sales');
insert into public.staff (id, email, name) values (940001, 'w-ops@test.local', 'Ops');
insert into public.hotels (id, slug, name, province_id, price_start) values (940001, 'trip-hotel-1', 'Trip Hotel 1', 941, 600);
insert into public.rooms (id, hotel_id, name, total_units) values (940001, 940001, 'Plenty', 50);
insert into public.room_rates (room_id, mon, tue, wed, thu, fri, sat, sun) values (940001, 600, 600, 600, 600, 600, 600, 600);
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000e001', 'w-bob@test.local'),
  ('00000000-0000-0000-0000-00000000e002', 'w-sam@test.local'),
  ('00000000-0000-0000-0000-00000000e003', 'w-sue@test.local'),
  ('00000000-0000-0000-0000-00000000e004', 'w-erin@test.local'),
  ('00000000-0000-0000-0000-00000000e006', 'w-ops@test.local');

create function pg_temp.login(p_uid text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  select set_config('role', 'authenticated', true);
$$;
create function pg_temp.logout() returns void language sql as $$
  select set_config('role', 'postgres', true);
  select set_config('request.jwt.claims', '', true);
$$;
create function pg_temp.d(p_offset integer) returns date language sql as $$ select public.bkk_today() + p_offset $$;

-- ---------------------------------------------------------------------------
-- Overlap
-- ---------------------------------------------------------------------------
select pg_temp.login('00000000-0000-0000-0000-00000000e001');
select lives_ok(format('select public.add_travel_window(940002, %L, %L, %L)', pg_temp.d(10), pg_temp.d(12), 'North'), 'the company admin adds a window');
select throws_ok(format('select public.add_travel_window(940002, %L, %L)', pg_temp.d(12), pg_temp.d(15)), 'window/overlap', 'a window that shares a night is refused');
select throws_ok(format('select public.add_travel_window(940002, %L, %L)', pg_temp.d(5), pg_temp.d(20)), 'window/overlap', 'a window around another is refused');
select lives_ok(format('select public.add_travel_window(940002, %L, %L)', pg_temp.d(13), pg_temp.d(14)), 'a window that only touches is accepted');
select lives_ok(format('select public.add_travel_window(940003, %L, %L)', pg_temp.d(10), pg_temp.d(12)), 'the same dates for another member are accepted');

-- ---------------------------------------------------------------------------
-- Change a window
-- ---------------------------------------------------------------------------
select throws_ok(
  format('select public.update_travel_window((select id from public.member_travel_windows where member_id = 940002 and note = %L), %L, %L, %L)', 'North', pg_temp.d(10), pg_temp.d(13), 'North'),
  'window/overlap', 'a change that runs into another window is refused');
select throws_ok(
  format('select public.update_travel_window((select id from public.member_travel_windows where member_id = 940002 and note = %L), %L, %L)', 'North', pg_temp.d(12), pg_temp.d(10)),
  'window/invalid-dates', 'a reversed change is refused');
select throws_ok(
  format('select public.update_travel_window((select id from public.member_travel_windows where member_id = 940002 and note = %L), %L, %L)', 'North', pg_temp.d(-9), pg_temp.d(-2)),
  'window/invalid-dates', 'a change into the past is refused');
select lives_ok(
  format('select public.update_travel_window((select id from public.member_travel_windows where member_id = 940002 and note = %L), %L, %L, %L)', 'North', pg_temp.d(8), pg_temp.d(12), 'North 2'),
  'the company admin changes a window, overlapping only itself');
select pg_temp.logout();
select results_eq(
  $$select date_from, date_to from public.member_travel_windows where member_id = 940002 and note = 'North 2'$$,
  format('values (%L::date, %L::date)', pg_temp.d(8), pg_temp.d(12)), 'the change is stored');

select pg_temp.login('00000000-0000-0000-0000-00000000e004');
select throws_ok(
  format('select public.update_travel_window((select min(id) from public.member_travel_windows), %L, %L)', pg_temp.d(8), pg_temp.d(9)),
  'member/not-allowed', 'an admin of another company cannot change a window');
select pg_temp.login('00000000-0000-0000-0000-00000000e002');
select throws_ok(
  format('select public.update_travel_window((select min(id) from public.member_travel_windows), %L, %L)', pg_temp.d(8), pg_temp.d(30)),
  'member/not-allowed', 'a sales member cannot change the own window');
select throws_ok($$select public.update_travel_window(-1, current_date, current_date)$$, 'member/not-allowed', 'an unknown window is refused');

-- ---------------------------------------------------------------------------
-- Monthly rules
-- ---------------------------------------------------------------------------
select throws_ok($$select public.add_travel_rule(940003, 1, 15)$$, 'member/not-allowed', 'a member cannot add a rule');
select pg_temp.login('00000000-0000-0000-0000-00000000e004');
select throws_ok($$select public.add_travel_rule(940003, 1, 15)$$, 'member/not-allowed', 'an admin of another company cannot add a rule');
select pg_temp.login('00000000-0000-0000-0000-00000000e001');
select throws_ok($$select public.add_travel_rule(940003, 0, 15)$$, 'window/invalid-days', 'day 0 is refused');
select throws_ok($$select public.add_travel_rule(940003, 1, 32)$$, 'window/invalid-days', 'day 32 is refused');
select throws_ok($$select public.add_travel_rule(940003, null, 5)$$, 'window/invalid-days', 'a missing day is refused');
select lives_ok($$select public.add_travel_rule(940003, 1, 15, 'First half')$$, 'the company admin adds a rule');
select pg_temp.logout();

-- The rule opens nights 1 to 15 of any month; the window of Sue (d10..d12) is removed first.
delete from public.member_travel_windows where member_id = 940003;
select is(public.stay_in_travel_window(940003, date '2031-03-01', date '2031-03-16'), true, 'nights 1 to 15 are inside the rule');
select is(public.stay_in_travel_window(940003, date '2031-03-15', date '2031-03-17'), false, 'night 16 is outside the rule');
select is(public.stay_in_travel_window(940003, date '2031-02-28', date '2031-03-02'), false, 'the night before day 1 is outside');
select is(public.stay_in_travel_window(940003, date '2031-07-03', date '2031-07-05'), true, 'the rule holds in every month');
select is(public.stay_in_travel_window(940003, date '2031-03-05', date '2031-03-05'), false, 'a stay without nights is never inside');

-- A rule that runs over the end of the month, and a window that fills a gap.
insert into public.member_travel_rules (member_id, day_from, day_to) values (940005, 25, 5);
select is(public.stay_in_travel_window(940005, date '2031-01-25', date '2031-02-06'), true, 'a rule from 25 to 5 covers the turn of the month');
select is(public.stay_in_travel_window(940005, date '2031-02-05', date '2031-02-07'), false, 'day 6 is outside a rule from 25 to 5');
select is(public.stay_in_travel_window(940005, date '2031-02-24', date '2031-02-26'), false, 'day 24 is outside a rule from 25 to 5');
insert into public.member_travel_windows (member_id, date_from, date_to) values (940005, date '2031-02-06', date '2031-02-10');
select is(public.stay_in_travel_window(940005, date '2031-02-01', date '2031-02-11'), true, 'a rule and a window together cover a stay');

-- A sales member books with a rule only.
insert into public.member_travel_rules (member_id, day_from, day_to) values (940003, 16, 31);
select pg_temp.login('00000000-0000-0000-0000-00000000e003');
select lives_ok(format('select public.create_booking(940001, %L, %L, 1, 1, 0, %L, null)', pg_temp.d(20), pg_temp.d(21), 'Sue'), 'a sales member with rules for every day books');
select is((select count(*)::int from public.member_travel_rules), 2, 'a member reads the own rules');
select is((select count(*)::int from public.travel_window_events), 0, 'a member does not read the history');
select throws_ok('select public.delete_travel_rule((select min(id) from public.member_travel_rules))', 'member/not-allowed', 'a member cannot delete a rule');
select pg_temp.login('00000000-0000-0000-0000-00000000e002');
select is((select count(*)::int from public.member_travel_rules), 0, 'another member does not see the rules');

select pg_temp.login('00000000-0000-0000-0000-00000000e001');
select lives_ok($$select public.add_travel_rule(940003, 2, 3)$$, 'rule 3');
select lives_ok($$select public.add_travel_rule(940003, 4, 5)$$, 'rule 4');
select lives_ok($$select public.add_travel_rule(940003, 6, 7)$$, 'rule 5');
select lives_ok($$select public.add_travel_rule(940003, 8, 9)$$, 'rule 6');
select throws_ok($$select public.add_travel_rule(940003, 10, 11)$$, 'window/too-many-rules', 'a seventh rule is refused');
select lives_ok($$select public.delete_travel_rule((select id from public.member_travel_rules where member_id = 940003 and day_from = 8))$$, 'the company admin deletes a rule');
select throws_ok($$select public.delete_travel_rule(-1)$$, 'member/not-allowed', 'an unknown rule is refused');

-- ---------------------------------------------------------------------------
-- Many members at once
-- ---------------------------------------------------------------------------
select throws_ok(format('select public.add_travel_windows_bulk(array[]::bigint[], %L, %L)', pg_temp.d(40), pg_temp.d(42)), 'window/invalid-members', 'an empty list is refused');
select throws_ok(format('select public.add_travel_windows_bulk(null, %L, %L)', pg_temp.d(40), pg_temp.d(42)), 'window/invalid-members', 'a missing list is refused');
select throws_ok(
  format('select public.add_travel_windows_bulk(array[940002, 940005]::bigint[], %L, %L)', pg_temp.d(40), pg_temp.d(42)),
  'member/not-allowed', 'a list with a member of another company is refused');
select is((select count(*)::int from public.member_travel_windows where date_from = pg_temp.d(40)), 0, 'and nothing of that list is saved');
select throws_ok(
  format('select public.add_travel_windows_bulk(array[940002, 940003]::bigint[], %L, %L)', pg_temp.d(42), pg_temp.d(40)),
  'window/invalid-dates', 'reversed dates are refused for a list');
select is(
  (select public.add_travel_windows_bulk(array[940002, 940003, 940003]::bigint[], pg_temp.d(40), pg_temp.d(42), 'Team trip')), 2,
  'a window is added for every member of the list, once each');
select is(
  (select public.add_travel_windows_bulk(array[940002, 940003]::bigint[], pg_temp.d(11), pg_temp.d(11), 'Day trip')), 1,
  'a member whose windows overlap is skipped');
select is((select count(*)::int from public.member_travel_windows where note = 'Day trip' and member_id = 940003), 1, 'the other member got it');

select is((select public.add_travel_rules_bulk(array[940002, 940003]::bigint[], 1, 15, 'First half')), 1, 'a member who already has the same rule is skipped');
select throws_ok($$select public.add_travel_rules_bulk(array[940002]::bigint[], 0, 15)$$, 'window/invalid-days', 'bad days are refused for a list');
select throws_ok($$select public.add_travel_rules_bulk(array[940002, 940005]::bigint[], 20, 22)$$, 'member/not-allowed', 'rules for a member of another company are refused');
select throws_ok($$select public.add_travel_rules_bulk(array[]::bigint[], 20, 22)$$, 'window/invalid-members', 'an empty list of rules is refused');
select pg_temp.login('00000000-0000-0000-0000-00000000e006');
select is((select public.add_travel_rules_bulk(array[940002, 940005]::bigint[], 20, 22)), 2, 'staff add a rule across companies');

-- ---------------------------------------------------------------------------
-- History
-- ---------------------------------------------------------------------------
select lives_ok($$select public.delete_travel_window((select id from public.member_travel_windows where member_id = 940002 and note = 'Team trip'))$$, 'staff delete a window');
select results_eq(
  $$select action, note, staff_id, actor_member_id from public.travel_window_events where member_id = 940002 order by id$$,
  $$values ('window_add', 'North', null::bigint, 940001::bigint), ('window_add', null, null, 940001), ('window_update', 'North 2', null, 940001),
           ('window_add', 'Team trip', null, 940001), ('rule_add', 'First half', null, 940001), ('rule_add', null, 940001, null),
           ('window_delete', 'Team trip', 940001, null)$$,
  'every change of a member is in the history with who made it');
select results_eq(
  $$select day_from::int, day_to::int from public.travel_window_events where member_id = 940003 and action = 'rule_delete'$$,
  $$values (8, 9)$$, 'a deleted rule keeps its days in the history');
select pg_temp.login('00000000-0000-0000-0000-00000000e001');
select isnt_empty('select 1 from public.travel_window_events where member_id = 940002', 'the company admin reads the history of the company');
select is_empty('select 1 from public.travel_window_events where member_id = 940005', 'but not the history of another company');
select pg_temp.logout();

-- The helpers are not callable through the API.
select is(has_function_privilege('authenticated', 'public.log_travel_event(bigint, text, date, date, integer, integer, text)', 'execute'), false, 'the history writer is closed');
select is(has_function_privilege('authenticated', 'public.travel_window_overlaps(bigint, date, date, bigint)', 'execute'), false, 'the overlap helper is closed');
select is(has_function_privilege('anon', 'public.add_travel_windows_bulk(bigint[], date, date, text)', 'execute'), false, 'anon cannot add windows');
select is(has_function_privilege('anon', 'public.update_travel_window(bigint, date, date, text)', 'execute'), false, 'anon cannot change a window');
select is(has_function_privilege('anon', 'public.add_travel_rule(bigint, integer, integer, text)', 'execute'), false, 'anon cannot add a rule');

select * from finish();
rollback;
