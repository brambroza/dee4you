-- Explicit privileges for the API roles.
--
-- A new Supabase cloud project no longer grants table privileges to the API
-- roles by default, while the local stack still grants everything. The schema
-- must not depend on either default, so the privileges are stated here:
--
--   anon          nothing (every page needs a sign-in)
--   authenticated SELECT only, narrowed by row level security; all writes go
--                 through SECURITY DEFINER functions or the server
--   service_role  everything (server only, after the app has checked the caller)

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant select on all tables in schema public to authenticated;
-- Old password hashes are never readable through the API.
revoke all on table public.legacy_credentials from authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Objects created by later migrations: same rule, so a new table is closed
-- until its migration grants access.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public grant all on tables to service_role;
alter default privileges for role postgres in schema public grant all on sequences to service_role;
alter default privileges for role postgres in schema public grant execute on functions to service_role;
