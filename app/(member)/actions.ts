'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { requireMember } from '@/lib/auth';
import { codeFromError } from '@/lib/messages';
import { notifyBooking } from '@/lib/notify';
import { queryString } from '@/lib/params';
import { bookingSchema, cancelSchema, nightsSchema, staySchema } from '@/lib/schemas';
import { storeStayPhoto } from '@/lib/stay-photo';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * Create a booking. The database function checks quota, province, dates and
 * availability and computes the price; nothing from the form is trusted for
 * the amount.
 * @param form booking form
 */
export async function createBooking(form: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const slug = String(form.get('slug') ?? '').replace(/[^a-z0-9._-]/gi, '');
  const back = (code: string): never =>
    redirect(
      `/hotels/${slug}/book${queryString({
        room: String(form.get('room_id') ?? ''),
        in: String(form.get('check_in') ?? ''),
        out: String(form.get('check_out') ?? ''),
        units: String(form.get('units') ?? ''),
        error: code,
      })}`,
    );
  const parsed = bookingSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const nameMissing = parsed.error.issues.some((issue) => issue.path[0] === 'guest_name');
    return back(nameMissing ? 'booking/guest-name-required' : 'booking/invalid-input');
  }
  const input = parsed.data;
  const { data, error } = await supabase.rpc('create_booking', {
    p_room_id: input.room_id,
    p_check_in: input.check_in,
    p_check_out: input.check_out,
    p_units: input.units,
    p_adults: input.adults,
    p_children: input.children,
    p_guest_name: input.guest_name,
    p_guest_phone: input.guest_phone,
    p_coupon: input.coupon || null,
  });
  if (error || !data) return back(codeFromError(error?.message));
  const bookingId = Number((data as { id: number }).id);
  after(() => notifyBooking('new', bookingId, 'member'));
  revalidatePath('/', 'layout');
  redirect(`/bookings/${bookingId}?ok=ok/booked`);
}

/**
 * Cancel an own booking before its check-in day.
 * @param form form with the booking id and an optional note
 */
export async function cancelBooking(form: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const parsed = cancelSchema.safeParse({ booking_id: form.get('booking_id'), note: form.get('note') ?? '' });
  if (!parsed.success) redirect('/bookings?error=booking/invalid-input');
  const { error } = await supabase.rpc('cancel_my_booking', {
    p_booking_id: parsed.data.booking_id,
    p_note: parsed.data.note,
  });
  if (!error) {
    const bookingId = parsed.data.booking_id;
    after(() => notifyBooking('cancelled', bookingId, 'member'));
  }
  revalidatePath('/', 'layout');
  redirect(`/bookings/${parsed.data.booking_id}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/cancelled'}`);
}

/**
 * Cancel some nights of an own booking. The database function checks that the
 * nights have not started and that the nights left form one unbroken stay.
 * @param form form with the booking id, the nights ticked and an optional note
 */
export async function cancelNights(form: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const parsed = nightsSchema.safeParse({ booking_id: form.get('booking_id'), nights: form.getAll('nights'), note: form.get('note') ?? '' });
  const rawId = String(form.get('booking_id') ?? '');
  if (!parsed.success) redirect(/^\d{1,10}$/.test(rawId) ? `/bookings/${rawId}?error=nights/invalid-input#nights` : '/bookings?error=booking/invalid-input');
  const { error } = await supabase.rpc('cancel_my_booking_nights', {
    p_booking_id: parsed.data.booking_id,
    p_nights: parsed.data.nights,
    p_note: parsed.data.note,
  });
  if (!error) {
    const bookingId = parsed.data.booking_id;
    after(() => notifyBooking('cancelled', bookingId, 'member'));
  }
  revalidatePath('/', 'layout');
  redirect(`/bookings/${parsed.data.booking_id}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/nights-cancelled'}#nights`);
}

/**
 * Check in or out of an own booking. The position of the device is stored
 * when the browser gave one; a photo is optional. The database function
 * checks the owner, the status and the dates.
 * @param kind which step
 * @param form form with booking_id, lat, lng, release (check-out) and an optional photo
 */
async function recordStay(kind: 'in' | 'out', form: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const rawId = String(form.get('booking_id') ?? '');
  const parsed = staySchema.safeParse({ booking_id: rawId, lat: form.get('lat') ?? '', lng: form.get('lng') ?? '', release: form.get('release') ?? '' });
  if (!parsed.success) redirect(/^\d{1,10}$/.test(rawId) ? `/bookings/${rawId}?error=stay/invalid-location` : '/bookings?error=booking/invalid-input');
  const input = parsed.data;
  const { error } =
    kind === 'in'
      ? await supabase.rpc('check_in_my_booking', { p_booking_id: input.booking_id, p_lat: input.lat, p_lng: input.lng })
      : await supabase.rpc('check_out_my_booking', { p_booking_id: input.booking_id, p_lat: input.lat, p_lng: input.lng, p_release: input.release });
  if (error) redirect(`/bookings/${input.booking_id}?error=${codeFromError(error.message)}`);
  // The step is recorded; a photo that cannot be stored does not undo it.
  const photo = form.get('photo');
  if (photo instanceof File && photo.size > 0) await storeStayPhoto(createAdminClient(), input.booking_id, kind, photo);
  const bookingId = input.booking_id;
  after(() => notifyBooking(kind === 'in' ? 'checkin' : 'checkout', bookingId, 'member'));
  revalidatePath('/', 'layout');
  redirect(`/bookings/${input.booking_id}?ok=${kind === 'in' ? 'ok/checked-in' : 'ok/checked-out'}`);
}

/**
 * Check in to an own booking.
 * @param form stay form
 */
export async function checkIn(form: FormData): Promise<void> {
  await recordStay('in', form);
}

/**
 * Check out of an own booking.
 * @param form stay form
 */
export async function checkOut(form: FormData): Promise<void> {
  await recordStay('out', form);
}
