'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { codeFromError } from '@/lib/messages';
import { creditNoteSchema, taxBuyerSchema, taxSettingsSchema } from '@/lib/schemas';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * Save the seller details printed on tax documents. Documents already issued keep what they had.
 * @param form form with the seller fields, VAT rate and number prefixes
 */
export async function saveTaxSettings(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = taxSettingsSchema.safeParse({
    seller_name: form.get('seller_name') ?? '',
    seller_tax_id: form.get('seller_tax_id') ?? '',
    seller_branch: form.get('seller_branch') ?? '',
    seller_address: form.get('seller_address') ?? '',
    seller_phone: form.get('seller_phone') ?? '',
    vat_rate: form.get('vat_rate') ?? '',
    invoice_prefix: form.get('invoice_prefix') ?? '',
    credit_prefix: form.get('credit_prefix') ?? '',
  });
  if (!parsed.success) redirect('/admin/tax?error=tax/invalid-input#seller');
  const { error } = await createAdminClient().from('tax_settings').update({ ...parsed.data, updated_at: new Date().toISOString() }).eq('id', true);
  revalidatePath('/admin/tax');
  redirect(`/admin/tax?${error ? 'error=unknown' : 'ok=ok/saved'}#seller`);
}

/**
 * Save the buyer details of a public booking for its tax invoice. Also used
 * when the guest asks for an invoice after booking.
 * @param form form with booking_id, tax_name, tax_id, tax_branch and tax_address
 */
export async function saveTaxBuyer(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = taxBuyerSchema.safeParse({
    booking_id: form.get('booking_id'),
    tax_name: form.get('tax_name') ?? '',
    tax_id: form.get('tax_id') ?? '',
    tax_branch: form.get('tax_branch') ?? '',
    tax_address: form.get('tax_address') ?? '',
  });
  if (!parsed.success) {
    const bookingId = Number(form.get('booking_id'));
    redirect(Number.isInteger(bookingId) && bookingId > 0 ? `/admin/bookings/${bookingId}?error=tax/invalid-input#tax` : '/admin/bookings?error=tax/invalid-input');
  }
  const { booking_id: bookingId, tax_branch: branch, ...buyer } = parsed.data;
  const { data, error } = await createAdminClient()
    .from('public_bookings')
    .update({ ...buyer, tax_branch: branch || null, want_tax_invoice: true })
    .eq('booking_id', bookingId)
    .select('booking_id');
  redirect(`/admin/bookings/${bookingId}?${error || !data || data.length === 0 ? 'error=tax/invalid-input' : 'ok=ok/saved'}#tax`);
}

/**
 * Issue the tax invoice of a paid public booking. The database function
 * checks that the caller is staff and that an invoice may be issued.
 * @param form form with booking_id
 */
export async function issueTaxInvoice(form: FormData): Promise<void> {
  const { supabase } = await requireStaff();
  const bookingId = Number(form.get('booking_id'));
  if (!Number.isInteger(bookingId) || bookingId < 1) redirect('/admin/bookings?error=booking/invalid-input');
  const { error } = await supabase.rpc('staff_issue_tax_invoice', { p_booking_id: bookingId });
  revalidatePath('/admin/tax');
  redirect(`/admin/bookings/${bookingId}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/tax-issued'}#tax`);
}

/**
 * Issue a credit note against a tax invoice.
 * @param form form with booking_id, invoice_id, amount and reason
 */
export async function issueCreditNote(form: FormData): Promise<void> {
  const { supabase } = await requireStaff();
  const bookingId = Number(form.get('booking_id'));
  const back = Number.isInteger(bookingId) && bookingId > 0 ? `/admin/bookings/${bookingId}` : '/admin/bookings';
  const parsed = creditNoteSchema.safeParse({ booking_id: form.get('booking_id'), invoice_id: form.get('invoice_id'), amount: form.get('amount'), reason: form.get('reason') ?? '' });
  if (!parsed.success) redirect(`${back}?error=tax/invalid-amount#tax`);
  const { error } = await supabase.rpc('staff_issue_credit_note', { p_invoice_id: parsed.data.invoice_id, p_amount: parsed.data.amount, p_reason: parsed.data.reason });
  revalidatePath('/admin/tax');
  redirect(`${back}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/credit-issued'}#tax`);
}
