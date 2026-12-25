/**
 * Expense summary report: the bookings that are charged in a period, grouped
 * by company, hotel or booker, with sub totals. Pure functions, shared by the
 * back office report and the report of a company.
 */
import { chargedAmount, type ExportBooking } from './booking-export';
import { monthRange } from './csv';
import { STATUS, addDays, bangkokToday, nightsBetween, parseIsoDate, type BookingStatus } from './format';
import { int, likeTerm, text, type ParamValue } from './params';
import { one } from './queries';

/**
 * Statuses that appear in the report: every booking that is charged. A
 * request still waiting and a cancellation without a fee are left out.
 */
export const EXPENSE_STATUSES: BookingStatus[] = ['confirmed', 'checked_in', 'checked_out', 'cancelled_fee_50', 'cancelled_fee_100'];

/** Longest period of one report, in days. */
export const EXPENSE_MAX_DAYS = 366;

/** Most bookings read for one report. */
export const EXPENSE_MAX_ROWS = 5000;

/** Ways to group the lines of the report. */
export const EXPENSE_GROUPS = {
  company: { label: 'บริษัท', missing: 'ไม่ระบุบริษัท' },
  hotel: { label: 'โรงแรม', missing: 'ไม่ระบุโรงแรม' },
  member: { label: 'ผู้จอง', missing: 'ไม่ระบุผู้จอง' },
} as const;

/** Key of EXPENSE_GROUPS. */
export type ExpenseGroupKey = keyof typeof EXPENSE_GROUPS;

/** Filters of the report, already made safe. */
export interface ExpenseFilter {
  from: string;
  to: string;
  companyId: number;
  rawHotel: string;
  hotelTerm: string;
  group: ExpenseGroupKey;
}

/**
 * Read the report filters from search parameters. The period is by check-in
 * date and defaults to the current month; a period that is reversed is
 * swapped and one that is too long is cut.
 * @param params search parameters (from, to, company, hotel, group)
 * @param groups group keys the page offers; the first is the default
 * @param today today's date in Thailand
 * @returns safe filter values
 */
export function parseExpenseFilter(
  params: Record<string, ParamValue>,
  groups: readonly ExpenseGroupKey[] = ['company', 'hotel'],
  today: string = bangkokToday(),
): ExpenseFilter {
  const month = monthRange(today.slice(0, 7));
  let from = parseIsoDate(text(params.from)) ? text(params.from) : (month?.from ?? today);
  let to = parseIsoDate(text(params.to)) ? text(params.to) : month && from === month.from ? addDays(month.to, -1) : from;
  if (to < from) [from, to] = [to, from];
  if (nightsBetween(from, to) >= EXPENSE_MAX_DAYS) to = addDays(from, EXPENSE_MAX_DAYS - 1);
  const asked = text(params.group) as ExpenseGroupKey;
  return {
    from,
    to,
    companyId: int(params.company, 0, 0, 2_000_000_000),
    rawHotel: text(params.hotel, 60),
    hotelTerm: likeTerm(text(params.hotel, 60)),
    group: groups.includes(asked) ? asked : (groups[0] ?? 'company'),
  };
}

/** One booking of the report. */
export interface ExpenseLine {
  code: string;
  status: BookingStatus;
  statusLabel: string;
  guest: string;
  booker: string;
  company: string;
  hotel: string;
  province: string;
  room: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  units: number;
  roomNights: number;
  total: number;
  charged: number;
}

/** Sums of a group or of the whole report. */
export interface ExpenseTotals {
  bookings: number;
  roomNights: number;
  total: number;
  charged: number;
}

/** Lines of one company, hotel or booker with their sums. */
export interface ExpenseGroup extends ExpenseTotals {
  name: string;
  lines: ExpenseLine[];
}

/** The whole report. */
export interface ExpenseReport extends ExpenseTotals {
  groups: ExpenseGroup[];
}

/**
 * Turn a booking row into a report line.
 * @param row booking with related names
 * @returns line with the amount that is charged
 */
export function expenseLine(row: ExportBooking): ExpenseLine {
  const hotel = one(row.hotel);
  const member = one(row.member);
  const nights = Math.max(0, Number(row.nights) || 0);
  const units = Math.max(0, Number(row.units) || 0);
  const total = Number(row.price_total) || 0;
  return {
    code: row.code,
    status: row.status,
    statusLabel: STATUS[row.status]?.label ?? row.status,
    guest: row.guest_name ?? '',
    booker: member ? `${member.first_name} ${member.last_name}`.trim() : '',
    company: one(member?.company)?.name ?? '',
    hotel: hotel?.name ?? '',
    province: one(hotel?.province)?.name_th ?? '',
    room: one(row.room)?.name ?? '',
    checkIn: row.check_in,
    checkOut: row.check_out,
    nights,
    units,
    roomNights: nights * units,
    total,
    charged: chargedAmount(row.status, total),
  };
}

/**
 * Build the report: keep the charged bookings, group them and add them up.
 * Groups are sorted by name with the unnamed group last; lines by check-in
 * date and booking code.
 * @param rows bookings with related names
 * @param group how to group the lines
 * @returns groups with sub totals and the grand total
 */
export function buildExpenseReport(rows: ExportBooking[], group: ExpenseGroupKey): ExpenseReport {
  const missing = EXPENSE_GROUPS[group].missing;
  const byName = new Map<string, ExpenseGroup>();
  for (const row of rows) {
    if (!EXPENSE_STATUSES.includes(row.status)) continue;
    const line = expenseLine(row);
    const name = (group === 'company' ? line.company : group === 'hotel' ? line.hotel : line.booker) || missing;
    const entry = byName.get(name) ?? { name, lines: [], bookings: 0, roomNights: 0, total: 0, charged: 0 };
    entry.lines.push(line);
    entry.bookings += 1;
    entry.roomNights += line.roomNights;
    entry.total += line.total;
    entry.charged += line.charged;
    byName.set(name, entry);
  }
  const groups = [...byName.values()].sort((a, b) => Number(a.name === missing) - Number(b.name === missing) || a.name.localeCompare(b.name, 'th'));
  for (const entry of groups) entry.lines.sort((a, b) => a.checkIn.localeCompare(b.checkIn) || a.code.localeCompare(b.code));
  return {
    groups,
    bookings: groups.reduce((sum, entry) => sum + entry.bookings, 0),
    roomNights: groups.reduce((sum, entry) => sum + entry.roomNights, 0),
    total: groups.reduce((sum, entry) => sum + entry.total, 0),
    charged: groups.reduce((sum, entry) => sum + entry.charged, 0),
  };
}
