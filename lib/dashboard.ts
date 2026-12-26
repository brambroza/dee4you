/** Figures and helpers for the charts on the back office overview. No server access here. */

/** Where a booking came from. */
export type Channel = 'company' | 'public' | 'other';

/** Channels in the fixed order they are drawn and coloured. */
export const CHANNELS: readonly Channel[] = ['company', 'public', 'other'];

/** Name and colour class of each channel. The colour follows the channel, never its rank. */
export const CHANNEL_INFO: Record<Channel, { label: string; swatch: string }> = {
  company: { label: 'บริษัท / พนักงานขาย', swatch: 'bg-series-1' },
  public: { label: 'ลูกค้าทั่วไป', swatch: 'bg-series-2' },
  other: { label: 'ไม่ระบุผู้จอง', swatch: 'bg-series-0' },
};

/** Periods the overview can show. */
export const DASH_RANGES = ['month', '3m', '12m'] as const;
export type DashRange = (typeof DASH_RANGES)[number];

/** Label of each period. */
export const DASH_RANGE_LABEL: Record<DashRange, string> = { month: 'เดือนนี้', '3m': '3 เดือน', '12m': '12 เดือน' };

/** Number of bookings and the amount charged for them. */
export interface Figures {
  bookings: number;
  amount: number;
}

/** One month of the trend chart, per channel. */
export interface MonthPoint {
  month: string;
  channels: Record<Channel, Figures>;
  total: Figures;
}

export interface CompanyFigures extends Figures {
  company_id: number;
  company_name: string;
  members: number;
}

export interface MemberFigures extends Figures {
  member_id: number;
  member_name: string;
  company_name: string;
}

export interface HotelFigures extends Figures {
  hotel_id: number;
  hotel_name: string;
}

/** Everything the overview charts show. */
export interface Dashboard {
  months: MonthPoint[];
  current: Record<Channel, Figures>;
  previous: Record<Channel, Figures>;
  companies: CompanyFigures[];
  members: MemberFigures[];
  publicHotels: HotelFigures[];
}

const THAI_MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

/**
 * Period from a search parameter.
 * @param value raw parameter value
 * @returns a known period; "month" for anything else
 */
export function dashRange(value: string | null | undefined): DashRange {
  return (DASH_RANGES as readonly string[]).includes(value ?? '') ? (value as DashRange) : 'month';
}

/**
 * Month a number of months before the month of a day.
 * @param iso day as YYYY-MM-DD
 * @param back how many months to go back (0 is the same month)
 * @returns month as YYYY-MM
 */
export function monthBack(iso: string, back: number): string {
  const year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7));
  const index = year * 12 + (month - 1) - back;
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`;
}

/**
 * First and last day of a period that ends today.
 * @param range the period
 * @param today today in Bangkok as YYYY-MM-DD
 * @returns first day (the first of a month) and last day (today)
 */
export function rangeDates(range: DashRange, today: string): { from: string; to: string } {
  const back = range === '12m' ? 11 : range === '3m' ? 2 : 0;
  return { from: `${monthBack(today, back)}-01`, to: today };
}

/**
 * The months of the trend chart, oldest first, ending with the month of today.
 * @param today today in Bangkok as YYYY-MM-DD
 * @param count how many months
 * @returns months as YYYY-MM
 */
export function lastMonths(today: string, count = 12): string[] {
  return Array.from({ length: count }, (_, i) => monthBack(today, count - 1 - i));
}

/**
 * Short Thai name of a month.
 * @param month month as YYYY-MM
 * @param withYear add the two-digit Buddhist year
 * @returns for example "ธ.ค." or "ธ.ค. 69"
 */
export function thaiMonth(month: string, withYear = false): string {
  const name = THAI_MONTHS_SHORT[Number(month.slice(5, 7)) - 1] ?? month;
  return withYear ? `${name} ${String((Number(month.slice(0, 4)) + 543) % 100).padStart(2, '0')}` : name;
}

/**
 * A count or amount that is safe to add up.
 * @param value anything from the database
 * @returns a whole number of zero or more; zero for anything else
 */
function whole(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : 0;
}

/** @returns zero figures for every channel */
function emptyChannels(): Record<Channel, Figures> {
  return { company: { bookings: 0, amount: 0 }, public: { bookings: 0, amount: 0 }, other: { bookings: 0, amount: 0 } };
}

/**
 * Add up the figures of all channels.
 * @param channels figures per channel
 * @returns the sum
 */
export function sumChannels(channels: Record<Channel, Figures>): Figures {
  return CHANNELS.reduce((sum, channel) => ({ bookings: sum.bookings + channels[channel].bookings, amount: sum.amount + channels[channel].amount }), { bookings: 0, amount: 0 });
}

/**
 * Put rows that carry a channel into a per-channel record. Unknown channels are ignored.
 * @param rows rows with channel, bookings and amount
 * @returns figures per channel
 */
function byChannel(rows: Record<string, unknown>[]): Record<Channel, Figures> {
  const out = emptyChannels();
  for (const row of rows) {
    const channel = row.channel as Channel;
    if (!CHANNELS.includes(channel)) continue;
    out[channel] = { bookings: out[channel].bookings + whole(row.bookings), amount: out[channel].amount + whole(row.amount) };
  }
  return out;
}

/**
 * Turn the answer of the database function into the shape the page draws.
 * Months without bookings are filled with zeros so the chart has no holes.
 * @param raw answer of staff_dashboard (null when it refused)
 * @param today today in Bangkok as YYYY-MM-DD
 * @returns the figures; all zero when there is no answer
 */
export function toDashboard(raw: unknown, today: string): Dashboard {
  const data = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const list = (key: string) => (Array.isArray(data[key]) ? (data[key] as Record<string, unknown>[]) : []);
  const months = lastMonths(today).map((month) => {
    const channels = byChannel(list('months').filter((row) => row.month === month));
    return { month, channels, total: sumChannels(channels) };
  });
  return {
    months,
    current: byChannel(list('totals').filter((row) => row.period === 'current')),
    previous: byChannel(list('totals').filter((row) => row.period === 'previous')),
    companies: list('companies').map((row) => ({ company_id: whole(row.company_id), company_name: String(row.company_name ?? ''), members: whole(row.members), bookings: whole(row.bookings), amount: whole(row.amount) })),
    members: list('members').map((row) => ({ member_id: whole(row.member_id), member_name: String(row.member_name ?? '') || 'ไม่มีชื่อ', company_name: String(row.company_name ?? ''), bookings: whole(row.bookings), amount: whole(row.amount) })),
    publicHotels: list('public_hotels').map((row) => ({ hotel_id: whole(row.hotel_id), hotel_name: String(row.hotel_name ?? ''), bookings: whole(row.bookings), amount: whole(row.amount) })),
  };
}

/**
 * Change against the period before, in percent.
 * @param current figure of this period
 * @param previous figure of the period before
 * @returns whole percent (negative for a drop); null when there is nothing to compare with
 */
export function changePercent(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/**
 * Share of a part in a whole.
 * @param part the part
 * @param wholeValue the whole
 * @returns whole percent from 0 to 100; 0 when the whole is zero
 */
export function sharePercent(part: number, wholeValue: number): number {
  return wholeValue > 0 ? Math.round((part / wholeValue) * 100) : 0;
}

/**
 * A round top value for a chart axis and the lines below it.
 * @param max largest value drawn
 * @param lines how many lines above zero
 * @returns the top value and the line values, zero first
 */
export function axisScale(max: number, lines = 4): { top: number; ticks: number[] } {
  const target = Math.max(1, max) / lines;
  const power = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= target) ?? 10 * power;
  const whole = Math.max(1, Math.ceil(step));
  return { top: whole * lines, ticks: Array.from({ length: lines + 1 }, (_, i) => whole * i) };
}

/** Thai number words, largest first. */
const THAI_UNITS: readonly [number, string][] = [
  [1_000_000, 'ล้าน'],
  [100_000, 'แสน'],
  [10_000, 'หมื่น'],
  [1_000, 'พัน'],
];

/**
 * Short Thai number for axis labels and tight places, such as "1.2 แสน".
 * @param value number of zero or more
 * @returns short text with at most one decimal
 */
export function compact(value: number): string {
  const unit = THAI_UNITS.find(([size]) => value >= size);
  if (!unit) return String(Math.round(value));
  return `${Number((value / unit[0]).toFixed(1))} ${unit[1]}`;
}

/**
 * Width of a bar against the largest one.
 * @param value value of this bar
 * @param max largest value
 * @returns percent; at least 1 for a value above zero so the bar stays visible
 */
export function barWidth(value: number, max: number): number {
  if (value <= 0 || max <= 0) return 0;
  return Math.max(1, Math.round((value / max) * 1000) / 10);
}
