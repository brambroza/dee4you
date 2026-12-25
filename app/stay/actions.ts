'use server';

import { randomBytes } from 'node:crypto';
import { headers } from 'next/headers';
import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { CAPTCHA_FIELD, verifyCaptcha } from '@/lib/captcha';
import { HONEYPOT_FIELD, allowRequest, clientKey, isHoneypotFilled } from '@/lib/guard';
import { codeFromError } from '@/lib/messages';
import { notifyBooking } from '@/lib/notify';
import { mobileNumber } from '@/lib/notify-text';
import { queryString } from '@/lib/params';
import { loadPublicBooking, removeSlip, storeSlip } from '@/lib/public-booking';
import { findBookingSchema, publicBookingSchema, publicKeySchema } from '@/lib/schemas';
import { isHotelSlug } from '@/lib/seo';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * Book a room without an account. The database function checks the dates,
 * the price and the free units again and holds the room until the payment is due.
 * Scripts are slowed down by a request limit per caller and, when switched on, a captcha.
 * @param form booking form of the public pages
 */
export async function createPublicBooking(form: FormData): Promise<void> {
  const slug = String(form.get('slug') ?? '');
  const safeSlug = isHotelSlug(slug) ? slug : '';
  const back = (code: string): never =>
    redirect(
      safeSlug
        ? `/stay/${safeSlug}/book${queryString({ room: String(form.get('room_id') ?? ''), in: String(form.get('check_in') ?? ''), out: String(form.get('check_out') ?? ''), units: String(form.get('units') ?? ''), error: code })}`
        : `/stay?error=${code}`,
    );
  const parsed = publicBookingSchema.safeParse({
    ...Object.fromEntries(['room_id', 'check_in', 'check_out', 'units', 'adults', 'children', 'guest_name', 'guest_phone', 'guest_email'].map((key) => [key, form.get(key) ?? ''])),
    want_tax: form.get('want_tax') ?? '',
    tax_name: form.get('tax_name') ?? '',
    tax_id: form.get('tax_id') ?? '',
    tax_branch: form.get('tax_branch') ?? '',
    tax_address: form.get('tax_address') ?? '',
    accept: form.get('accept') ?? '',
    coupon: form.get('coupon') ?? '',
  });
  if (!parsed.success) {
    const paths = parsed.error.issues.map((issue) => String(issue.path[0] ?? ''));
    const taxOnly = paths.every((path) => path === '' || path.startsWith('tax_')) && form.get('want_tax') === 'on' && form.get('accept') === 'on';
    return back(taxOnly ? 'public/invalid-tax' : 'public/invalid-input');
  }
  const input = parsed.data;
  // A filled hidden field means a script: answer as for any bad form.
  if (isHoneypotFilled(form.get(HONEYPOT_FIELD))) return back('public/invalid-input');
  const admin = createAdminClient();
  if (!(await allowRequest(admin, 'public-book', clientKey(await headers())))) return back('public/rate-limited');
  if (!(await verifyCaptcha(form.get(CAPTCHA_FIELD)))) return back('public/captcha');
  const token = randomBytes(32).toString('hex');
  const { data, error } = await admin.rpc('create_public_booking', {
    p_room_id: input.room_id,
    p_check_in: input.check_in,
    p_check_out: input.check_out,
    p_units: input.units,
    p_adults: input.adults,
    p_children: input.children,
    p_guest_name: input.guest_name,
    p_guest_phone: input.guest_phone,
    p_guest_email: input.guest_email,
    p_token: token,
    p_want_tax: input.want_tax,
    p_tax_name: input.want_tax ? input.tax_name : null,
    p_tax_id: input.want_tax ? input.tax_id : null,
    p_tax_branch: input.want_tax ? input.tax_branch : null,
    p_tax_address: input.want_tax ? input.tax_address : null,
    p_coupon: input.coupon || null,
  });
  if (error || !data) return back(codeFromError(error?.message));
  const bookingId = Number((data as { id: number }).id);
  after(() => notifyBooking('new', bookingId, 'member'));
  redirect(`/stay/booking/${bookingId}?t=${token}&ok=ok/public-booked`);
}

/**
 * Attach the payment slip of a public booking. The file is stored only after
 * the id and token were found to match.
 * @param form form with booking_id, token and the image in "slip"
 */
export async function uploadSlip(form: FormData): Promise<void> {
  const key = publicKeySchema.safeParse({ booking_id: form.get('booking_id'), token: form.get('token') });
  if (!key.success) redirect('/stay/find?error=public/not-found');
  const { booking_id: bookingId, token } = key.data;
  const page = `/stay/booking/${bookingId}?t=${token}`;
  const admin = createAdminClient();
  const booking = await loadPublicBooking(admin, bookingId, token);
  if (!booking) redirect('/stay/find?error=public/not-found');
  const file = form.get('slip');
  const path = file instanceof File ? await storeSlip(admin, bookingId, file) : null;
  if (!path) redirect(`${page}&error=payment/invalid-slip`);
  const { data: previous, error } = await admin.rpc('submit_public_slip', { p_booking_id: bookingId, p_token: token, p_path: path });
  if (error) {
    await removeSlip(admin, path);
    redirect(`${page}&error=${codeFromError(error.message)}`);
  }
  await removeSlip(admin, typeof previous === 'string' ? previous : null);
  after(() => notifyBooking('slip', bookingId, 'member'));
  redirect(`${page}&ok=ok/slip-sent`);
}

/**
 * Cancel a public booking that has not been paid.
 * @param form form with booking_id and token
 */
export async function cancelPublicBooking(form: FormData): Promise<void> {
  const key = publicKeySchema.safeParse({ booking_id: form.get('booking_id'), token: form.get('token') });
  if (!key.success) redirect('/stay/find?error=public/not-found');
  const { booking_id: bookingId, token } = key.data;
  const { error } = await createAdminClient().rpc('cancel_public_booking', { p_booking_id: bookingId, p_token: token });
  if (!error) after(() => notifyBooking('cancelled', bookingId, 'member'));
  redirect(`/stay/booking/${bookingId}?t=${token}&${error ? `error=${codeFromError(error.message)}` : 'ok=ok/cancelled'}`);
}

/**
 * Find a public booking by its number and the phone or e-mail used to book,
 * and open its page. The answer is the same for a wrong number and a wrong contact.
 * @param form form with code and contact
 */
export async function findBooking(form: FormData): Promise<void> {
  const parsed = findBookingSchema.safeParse({ code: form.get('code') ?? '', contact: form.get('contact') ?? '' });
  let target: string | null = null;
  const admin = createAdminClient();
  if (!(await allowRequest(admin, 'public-find', clientKey(await headers())))) redirect('/stay/find?error=public/rate-limited');
  if (!(await verifyCaptcha(form.get(CAPTCHA_FIELD)))) redirect('/stay/find?error=public/captcha');
  if (parsed.success) {
    const { data } = await admin.from('bookings').select('id, guest_phone, guest_email, pay:public_bookings(access_token)').eq('code', parsed.data.code).maybeSingle();
    const pay = data ? (Array.isArray(data.pay) ? data.pay[0] : data.pay) : null;
    const contact = parsed.data.contact;
    const phone = mobileNumber(contact);
    const matches = data && ((phone !== null && phone === data.guest_phone) || contact.toLowerCase() === String(data.guest_email ?? '').toLowerCase());
    if (data && pay && matches) target = `/stay/booking/${Number(data.id)}?t=${(pay as { access_token: string }).access_token}`;
  }
  if (!target) {
    // Slow down guessing.
    await new Promise((resolve) => setTimeout(resolve, 600));
    redirect('/stay/find?error=public/not-found');
  }
  redirect(target);
}
