-- Settings of the public site that staff change in the back office.
-- For now one setting: which design the landing page (/stay) uses.
-- 'classic' is the design the site had before the others were added.
-- The server reads and writes the row with the service role after checking
-- the caller; signed-in staff may read it directly, nobody else.

create table public.site_settings (
  id               boolean primary key default true check (id),
  landing_template text not null default 'classic'
                   check (landing_template in ('classic', 'route', 'ticket', 'sunrise', 'bento')),
  updated_at       timestamptz not null default now()
);
insert into public.site_settings (id) values (true);

alter table public.site_settings enable row level security;
create policy site_settings_staff_read on public.site_settings for select to authenticated
  using ((select public.current_staff_id()) is not null);
revoke all on table public.site_settings from anon, authenticated;
grant select on table public.site_settings to authenticated;
grant all on table public.site_settings to service_role;
