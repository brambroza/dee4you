'use server';

import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { sendAccessLink } from '@/lib/member-ops';
import { hotelUserSchema, priceItemSchema } from '@/lib/schemas';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * Page of a hotel in the back office.
 * @param form submitted form with hotel_id
 * @returns path of the hotel page, or the hotel list when the id is not a number
 */
function hotelPath(form: FormData): string {
  const hotelId = Number(form.get('hotel_id'));
  return Number.isInteger(hotelId) && hotelId > 0 ? `/admin/hotels/${hotelId}` : '/admin/hotels';
}

/**
 * Add an account for a hotel and e-mail the link to set a password. An
 * address that already signs in as a member, staff or another hotel is refused,
 * so one sign-in always leads to one area.
 * @param form form with hotel_id, email and name
 */
export async function addHotelUser(form: FormData): Promise<void> {
  await requireStaff();
  const back = hotelPath(form);
  const parsed = hotelUserSchema.safeParse({ hotel_id: form.get('hotel_id'), email: form.get('email'), name: form.get('name') });
  if (!parsed.success) redirect(`${back}?error=hotel-user/invalid-input#accounts`);
  const input = parsed.data;
  const admin = createAdminClient();
  const [member, staff, other] = await Promise.all([
    admin.from('members').select('id').eq('email', input.email).maybeSingle(),
    admin.from('staff').select('id').eq('email', input.email).maybeSingle(),
    admin.from('hotel_users').select('id').eq('email', input.email).maybeSingle(),
  ]);
  if (member.data || staff.data || other.data) redirect(`${back}?error=hotel-user/email-taken#accounts`);
  const { error } = await admin.from('hotel_users').insert(input);
  if (error) redirect(`${back}?error=${error.code === '23505' ? 'hotel-user/email-taken' : 'hotel-user/invalid-input'}#accounts`);
  const sent = await sendAccessLink(admin, input.email);
  redirect(`${back}?ok=${sent ? 'ok/invited' : 'ok/saved'}#accounts`);
}

/**
 * Turn a hotel account on or off.
 * @param form form with hotel_id, id and active
 */
export async function setHotelUserActive(form: FormData): Promise<void> {
  await requireStaff();
  const back = hotelPath(form);
  const hotelId = Number(form.get('hotel_id'));
  const parsed = priceItemSchema.safeParse({ id: form.get('id'), active: form.get('active') ?? '' });
  if (!parsed.success) redirect(`${back}?error=hotel-user/not-found#accounts`);
  const { data } = await createAdminClient().from('hotel_users').update({ is_active: parsed.data.active }).eq('id', parsed.data.id).eq('hotel_id', hotelId).select('id');
  redirect(`${back}?${data && data.length > 0 ? 'ok=ok/saved' : 'error=hotel-user/not-found'}#accounts`);
}

/**
 * Send the set-password e-mail to a hotel account again.
 * @param form form with hotel_id and id
 */
export async function inviteHotelUser(form: FormData): Promise<void> {
  await requireStaff();
  const back = hotelPath(form);
  const hotelId = Number(form.get('hotel_id'));
  const parsed = priceItemSchema.safeParse({ id: form.get('id'), active: '' });
  if (!parsed.success) redirect(`${back}?error=hotel-user/not-found#accounts`);
  const admin = createAdminClient();
  const { data } = await admin.from('hotel_users').select('email').eq('id', parsed.data.id).eq('hotel_id', hotelId).eq('is_active', true).maybeSingle();
  if (!data) redirect(`${back}?error=hotel-user/not-found#accounts`);
  await sendAccessLink(admin, String(data.email));
  redirect(`${back}?ok=ok/invited#accounts`);
}
