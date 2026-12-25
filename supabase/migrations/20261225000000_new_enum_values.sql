-- New enum values (client brief 2026-12-24). They live in their own migration
-- because Postgres does not let a transaction use an enum value it has added.

-- A stay that has ended: the guest checked out, or the stay was closed after
-- its last day.
alter type public.booking_status add value if not exists 'checked_out' after 'checked_in';

-- Kind of employee. A "sales" member may book only inside travel windows set
-- by the company admin or by staff.
create type public.member_position as enum ('staff', 'sales');
