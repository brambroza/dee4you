-- Storage bucket for hotel and room photos.
-- Public read: the photos were already public on the legacy site and a public
-- bucket lets the CDN cache them. No storage.objects policy is created, so
-- only the service role (server side) can upload, replace or delete.
-- Tables store the object path; the app builds the URL as
--   <SUPABASE_URL>/storage/v1/object/public/hotel-media/<path>

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hotel-media', 'hotel-media', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;
