/**
 * Rules of the guest's own check-in / check-out and of night cancellation,
 * as the pages need them to decide what to show. The database functions are
 * the authority; these only mirror them. Pure functions.
 */
import { addDays, bangkokToday, nightsBetween } from './format';

/** Booking columns needed to decide which stay step is open. */
export interface StayState {
  status: string;
  check_in: string;
  check_out: string;
  checked_in_at: string | null;
}

/**
 * Which step the guest can take today.
 * @param booking booking with status and dates
 * @param today today's date in Thailand
 * @returns "in", "out" or null, and the nights that an early check-out would give back
 */
export function stayStep(booking: StayState, today: string = bangkokToday()): { mode: 'in' | 'out' | null; nightsLeft: number } {
  if (booking.status === 'confirmed' && booking.check_in <= today && today < booking.check_out) return { mode: 'in', nightsLeft: 0 };
  if (booking.status === 'checked_in' && booking.checked_in_at) {
    const firstLeaveDay = addDays(booking.check_in, 1);
    const leaveDay = today > firstLeaveDay ? today : firstLeaveDay;
    return { mode: 'out', nightsLeft: nightsBetween(leaveDay, booking.check_out) };
  }
  return { mode: null, nightsLeft: 0 };
}

/** One night of a booking as shown on the booking page. */
export interface NightRow {
  night: string;
  price: number;
  canCancel: boolean;
}

/**
 * Nights of a booking for display. A booking without stored nights (imported
 * from the old system) gets its total split evenly, the first nights carrying
 * the remainder, exactly as the database does on first need.
 * @param booking dates, total and status
 * @param stored stored night rows, may be empty
 * @param today today's date in Thailand
 * @returns nights in order; a night can be cancelled while the booking is live and the night is after today
 */
export function nightRows(
  booking: { check_in: string; check_out: string; price_total: number; status: string },
  stored: readonly { night: string; price: number }[],
  today: string = bangkokToday(),
): NightRow[] {
  const live = booking.status === 'pending' || booking.status === 'confirmed' || booking.status === 'checked_in';
  const count = nightsBetween(booking.check_in, booking.check_out);
  const nights =
    stored.length > 0
      ? [...stored].sort((a, b) => (a.night < b.night ? -1 : 1))
      : Array.from({ length: count }, (_, i) => ({
          night: addDays(booking.check_in, i),
          price: Math.floor(booking.price_total / count) + (i < booking.price_total % count ? 1 : 0),
        }));
  return nights.map((row) => ({ night: row.night, price: row.price, canCancel: live && row.night > today }));
}

const STAY_PHOTO_PATH = /^bookings\/\d+\/(in|out)-[0-9a-f-]{36}\.webp$/;

/**
 * Tell whether a stored value is a check-in or check-out photo path written
 * by the app.
 * @param path value of bookings.checkin_photo or checkout_photo
 * @returns true for a safe path
 */
export function isStayPhotoPath(path: string | null | undefined): path is string {
  return typeof path === 'string' && STAY_PHOTO_PATH.test(path);
}
