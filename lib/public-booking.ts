/**
 * Reads and files of public bookings. Server only: uses the service role,
 * and every read of one booking needs its access token.
 */
import { randomUUID } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { toWebp } from '../scripts/legacy-import/media';
import type { BookingStatus } from './format';
import { isSlipPath, type PaymentStatus } from './payment-text';

/** Private bucket of payment slips. */
export const SLIP_BUCKET = 'payment-slips';
const MAX_BYTES = 8 * 1024 * 1024;
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

/** A public booking as its customer sees it. */
export interface PublicBooking {
  id: number;
  code: string;
  status: BookingStatus;
  checkIn: string;
  checkOut: string;
  nights: number;
  units: number;
  adults: number;
  children: number;
  priceTotal: number;
  couponCode: string | null;
  couponAmount: number;
  /** Nights of the booking with their price before discounts. */
  nightRows: { list_price: number | null }[];
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  cancelNote: string | null;
  hotelName: string;
  hotelSlug: string | null;
  hotelPhone: string | null;
  roomName: string;
  payment: PaymentStatus;
  dueAt: string;
  hasSlip: boolean;
  slipsLeft: number;
  wantTax: boolean;
  taxName: string | null;
}

/**
 * Take the first of a joined row that may come as an array.
 * @param value object, array or null
 * @returns the object or null
 */
function first<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

/**
 * Load one public booking for the holder of its token.
 * @param admin service role client
 * @param id booking id
 * @param token access token from the link
 * @returns the booking, or null when the id and token do not match
 */
export async function loadPublicBooking(admin: SupabaseClient, id: number, token: string): Promise<PublicBooking | null> {
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const { data: pay } = await admin
    .from('public_bookings')
    .select('booking_id, payment_status, due_at, slip_path, slip_count, want_tax_invoice, tax_name')
    .eq('booking_id', id)
    .eq('access_token', token)
    .maybeSingle();
  if (!pay) return null;
  const { data } = await admin
    .from('bookings')
    .select('id, code, status, check_in, check_out, nights, units, adults, children, price_total, coupon_code, coupon_amount, booking_nights(list_price), guest_name, guest_phone, guest_email, cancel_note, hotel:hotels(name, slug, phone, is_active), room:rooms(name)')
    .eq('id', id)
    .maybeSingle();
  if (!data) return null;
  const hotel = first(data.hotel as never as { name: string; slug: string; phone: string | null; is_active: boolean } | null);
  return {
    id: Number(data.id),
    code: String(data.code),
    status: data.status as BookingStatus,
    checkIn: String(data.check_in),
    checkOut: String(data.check_out),
    nights: Number(data.nights),
    units: Number(data.units),
    adults: Number(data.adults),
    children: Number(data.children),
    priceTotal: Number(data.price_total),
    couponCode: (data.coupon_code as string | null) ?? null,
    couponAmount: Number(data.coupon_amount) || 0,
    nightRows: ((data.booking_nights ?? []) as { list_price: number | null }[]),
    guestName: String(data.guest_name ?? ''),
    guestPhone: String(data.guest_phone ?? ''),
    guestEmail: String(data.guest_email ?? ''),
    cancelNote: (data.cancel_note as string | null) ?? null,
    hotelName: hotel?.name ?? '-',
    hotelSlug: hotel?.is_active ? hotel.slug : null,
    hotelPhone: hotel?.phone ?? null,
    roomName: first(data.room as never as { name: string } | null)?.name ?? '-',
    payment: pay.payment_status as PaymentStatus,
    dueAt: String(pay.due_at),
    hasSlip: Boolean(pay.slip_path),
    slipsLeft: Math.max(0, 5 - Number(pay.slip_count)),
    wantTax: pay.want_tax_invoice === true,
    taxName: (pay.tax_name as string | null) ?? null,
  };
}

/**
 * Re-encode an uploaded slip and store it in the private bucket.
 * @param admin service role client
 * @param bookingId booking the slip belongs to
 * @param file uploaded image
 * @returns stored path, or null when the file is not an acceptable image
 */
export async function storeSlip(admin: SupabaseClient, bookingId: number, file: File): Promise<string | null> {
  if (file.size === 0 || file.size > MAX_BYTES || !TYPES.has(file.type)) return null;
  let body: Buffer;
  try {
    body = (await toWebp(Buffer.from(await file.arrayBuffer()))).data;
  } catch {
    return null;
  }
  const path = `bookings/${bookingId}/slip-${randomUUID()}.webp`;
  const upload = await admin.storage.from(SLIP_BUCKET).upload(path, body, { contentType: 'image/webp' });
  return upload.error ? null : path;
}

/**
 * Delete a stored slip. Used when the database refused it or a newer one replaced it.
 * @param admin service role client
 * @param path stored path
 */
export async function removeSlip(admin: SupabaseClient, path: string | null | undefined): Promise<void> {
  if (isSlipPath(path)) await admin.storage.from(SLIP_BUCKET).remove([path]);
}

/**
 * Short-lived link to a slip, for staff pages.
 * @param admin service role client
 * @param path stored path
 * @returns signed URL valid for ten minutes, or null
 */
export async function slipUrl(admin: SupabaseClient, path: string | null | undefined): Promise<string | null> {
  if (!isSlipPath(path)) return null;
  const { data } = await admin.storage.from(SLIP_BUCKET).createSignedUrl(path, 600);
  return data?.signedUrl ?? null;
}
