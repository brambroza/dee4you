'use server';

import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { codeFromError } from '@/lib/messages';
import { notifyBooking } from '@/lib/notify';
import { paymentReviewSchema, paymentSettingsSchema } from '@/lib/schemas';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * Save the PromptPay account that receives public payments.
 * @param form form with promptpay_id, promptpay_name and pay_minutes
 */
export async function savePaymentSettings(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = paymentSettingsSchema.safeParse({ promptpay_id: form.get('promptpay_id') ?? '', promptpay_name: form.get('promptpay_name') ?? '', pay_minutes: form.get('pay_minutes') ?? '' });
  if (!parsed.success) redirect('/admin/payment?error=payment/invalid-settings');
  const { error } = await createAdminClient().from('payment_settings').update({ ...parsed.data, updated_at: new Date().toISOString() }).eq('id', true);
  revalidatePath('/admin/payment');
  redirect(`/admin/payment?${error ? 'error=unknown' : 'ok=ok/saved'}`);
}

/**
 * Accept a payment (which confirms the booking), refuse a slip, or record a
 * refund. The database function checks that the caller is staff and that the
 * step is allowed.
 * @param form form with booking_id, action and note
 */
export async function reviewPayment(form: FormData): Promise<void> {
  const { supabase } = await requireStaff();
  const parsed = paymentReviewSchema.safeParse({ booking_id: form.get('booking_id'), action: form.get('action'), note: form.get('note') ?? '' });
  if (!parsed.success) redirect('/admin/bookings?error=booking/invalid-input');
  const { booking_id: bookingId, action, note } = parsed.data;
  const { error } = await supabase.rpc('staff_review_payment', { p_booking_id: bookingId, p_action: action, p_note: note || null });
  revalidatePath('/admin', 'layout');
  if (error) redirect(`/admin/bookings/${bookingId}?error=${codeFromError(error.message)}`);
  if (action === 'approve') after(() => notifyBooking('confirmed', bookingId, 'staff'));
  if (action === 'reject') after(() => notifyBooking('slipfail', bookingId, 'staff'));
  redirect(`/admin/bookings/${bookingId}?ok=${action === 'approve' ? 'ok/payment-approved' : action === 'reject' ? 'ok/payment-rejected' : 'ok/refunded'}`);
}
