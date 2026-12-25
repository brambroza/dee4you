/**
 * Formatting helpers for Thai text, money and dates. Pure functions.
 */

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'] as const;
const TH_DAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'] as const;

/** Booking status values of the database. */
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | 'cancelled_fee_50'
  | 'cancelled_fee_100';

/** Thai label and chip style of every booking status. */
export const STATUS: Record<BookingStatus, { label: string; tone: 'warn' | 'ok' | 'info' | 'off' }> = {
  pending: { label: 'รอยืนยัน', tone: 'warn' },
  confirmed: { label: 'ยืนยันแล้ว', tone: 'ok' },
  checked_in: { label: 'เข้าพักแล้ว', tone: 'info' },
  checked_out: { label: 'เช็คเอาท์แล้ว', tone: 'off' },
  cancelled: { label: 'ยกเลิก', tone: 'off' },
  cancelled_fee_50: { label: 'ยกเลิก ค่าปรับ 50%', tone: 'off' },
  cancelled_fee_100: { label: 'ยกเลิก ค่าปรับ 100%', tone: 'off' },
};

/**
 * Format whole baht with thousands separators.
 * @param amount amount in baht
 * @returns text such as "1,400"; "0" for a value that is not a number
 */
export function baht(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '0';
  return Math.round(amount).toLocaleString('en-US');
}

/**
 * Check and split an ISO date.
 * @param iso text "YYYY-MM-DD"
 * @returns year, month, day and weekday (0 = Sunday), or null when invalid
 */
export function parseIsoDate(iso: string | null | undefined): { y: number; m: number; d: number; dow: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return { y, m, d, dow: date.getUTCDay() };
}

/**
 * Format an ISO date in Thai with the Buddhist year.
 * @param iso text "YYYY-MM-DD"
 * @param withYear include the year
 * @returns text such as "อ. 22 ธ.ค. 2569", or "-" when invalid
 */
export function thaiDate(iso: string | null | undefined, withYear = true): string {
  const p = parseIsoDate(iso);
  if (!p) return '-';
  const base = `${TH_DAYS[p.dow]} ${p.d} ${TH_MONTHS[p.m - 1]}`;
  return withYear ? `${base} ${p.y + 543}` : base;
}

/**
 * Format a timestamp in Thai, in Bangkok time.
 * @param value ISO timestamp from the database
 * @returns text such as "22 ธ.ค. 2569 12:16", or "-" when invalid
 */
export function thaiDateTime(value: string | null | undefined): string {
  if (!value) return '-';
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return '-';
  const bkk = new Date(time + 7 * 3600 * 1000);
  const hh = String(bkk.getUTCHours()).padStart(2, '0');
  const mm = String(bkk.getUTCMinutes()).padStart(2, '0');
  return `${bkk.getUTCDate()} ${TH_MONTHS[bkk.getUTCMonth()]} ${bkk.getUTCFullYear() + 543} ${hh}:${mm}`;
}

/**
 * Today's date in Thailand.
 * @param now current time, for tests
 * @returns ISO date "YYYY-MM-DD"
 */
export function bangkokToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

/**
 * Add days to an ISO date.
 * @param iso text "YYYY-MM-DD"
 * @param days days to add, may be negative
 * @returns ISO date; the input when it is invalid
 */
export function addDays(iso: string, days: number): string {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  return new Date(Date.UTC(p.y, p.m - 1, p.d + days)).toISOString().slice(0, 10);
}

/**
 * Count nights between two ISO dates.
 * @param checkIn first night
 * @param checkOut day of departure
 * @returns nights, or 0 when a date is invalid or the range is empty
 */
export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = parseIsoDate(checkIn);
  const b = parseIsoDate(checkOut);
  if (!a || !b) return 0;
  const diff = (Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000;
  return diff > 0 ? diff : 0;
}

/**
 * Public URL of a file in the hotel-media storage bucket.
 * @param path object path stored in the database
 * @param supabaseUrl base URL of the Supabase project
 * @returns URL, or null when there is no safe path
 */
export function mediaUrl(path: string | null | undefined, supabaseUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL): string | null {
  if (!path || !supabaseUrl || !/^(hotels|rooms|logos)\/\d+\/[a-z0-9-]+\.webp$/.test(path)) return null;
  return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/hotel-media/${path}`;
}
