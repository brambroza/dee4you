/**
 * Labels and rules of the payment of a public booking. Pure functions.
 */
import type { BookingStatus } from './format';

/** Payment state of a public booking. */
export type PaymentStatus = 'awaiting' | 'submitted' | 'paid' | 'expired' | 'void' | 'refund_due' | 'refunded';

export const PAYMENT: Record<PaymentStatus, { label: string; tone: 'warn' | 'ok' | 'info' | 'off' }> = {
  awaiting: { label: 'รอชำระเงิน', tone: 'warn' },
  submitted: { label: 'รอตรวจสลิป', tone: 'info' },
  paid: { label: 'ชำระแล้ว', tone: 'ok' },
  expired: { label: 'หมดเวลาชำระ', tone: 'off' },
  void: { label: 'ยกเลิกก่อนชำระ', tone: 'off' },
  refund_due: { label: 'รอคืนเงิน', tone: 'warn' },
  refunded: { label: 'คืนเงินแล้ว', tone: 'off' },
};

/** What the customer can do next on the booking page. */
export type PayStep = 'pay' | 'wait' | 'done' | 'closed';

/**
 * Next step for the customer.
 * @param payment payment state
 * @param booking booking status
 * @param dueAt when the payment window ends
 * @param now current time
 * @returns pay (show the QR), wait (slip is being checked), done (paid) or closed
 */
export function payStep(payment: PaymentStatus, booking: BookingStatus, dueAt: string, now: Date = new Date()): PayStep {
  if (payment === 'paid') return booking === 'cancelled' || booking === 'cancelled_fee_50' || booking === 'cancelled_fee_100' ? 'closed' : 'done';
  if (booking !== 'pending') return 'closed';
  if (payment === 'submitted') return 'wait';
  if (payment === 'awaiting') return Date.parse(dueAt) > now.getTime() ? 'pay' : 'closed';
  return 'closed';
}

/**
 * VAT inside a price that already includes it.
 * @param total amount in baht including VAT
 * @param rate VAT rate in percent
 * @returns the amount before VAT and the VAT, to two decimals
 */
export function vatParts(total: number, rate = 7): { net: number; vat: number } {
  const net = Math.round((total * 100 * 100) / (100 + rate)) / 100;
  return { net, vat: Math.round((total - net) * 100) / 100 };
}

/**
 * Whether a 13 digit Thai tax or national id has a correct check digit.
 * @param id 13 digits
 * @returns true when the last digit matches
 */
export function validThaiId(id: string): boolean {
  if (!/^\d{13}$/.test(id)) return false;
  let sum = 0;
  for (let i = 0; i < 12; i += 1) sum += Number(id[i]) * (13 - i);
  return (11 - (sum % 11)) % 10 === Number(id[12]);
}

/**
 * Whether a stored path is a payment slip of the given booking.
 * @param path stored path
 * @returns true for "bookings/<id>/slip-<uuid>.webp"
 */
export function isSlipPath(path: string | null | undefined): path is string {
  return typeof path === 'string' && /^bookings\/\d{1,10}\/slip-[0-9a-f-]{36}\.webp$/.test(path);
}
