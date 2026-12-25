-- room_price_on became SECURITY DEFINER with the cost rules, so whoever may
-- call it gets a price. Visitors who are not signed in get prices only
-- through the server; they must not call it through the API.
revoke all on function public.room_price_on(bigint, date) from public, anon;
grant execute on function public.room_price_on(bigint, date) to authenticated, service_role;
revoke all on function public.price_part(integer, text, integer) from public, anon;
grant execute on function public.price_part(integer, text, integer) to authenticated, service_role;
