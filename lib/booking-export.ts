/**
 * Booking filters of the back office queue and the rows of the CSV reports.
 * Pure functions, shared by the list pages and the export routes.
 */
import { STATUS, parseIsoDate, type BookingStatus } from './format';
import { int, likeTerm, text, type ParamValue } from './params';
import { one } from './queries';

/** Tabs of the back office queue. */
export const BOOKING_TABS: { key: string; label: string; statuses: BookingStatus[] }[] = [
  { key: 'pending', label: 'รอยืนยัน', statuses: ['pending'] },
  { key: 'confirmed', label: 'ยืนยันแล้ว', statuses: ['confirmed'] },
  { key: 'checked_in', label: 'เข้าพักแล้ว', statuses: ['checked_in'] },
  { key: 'checked_out', label: 'เช็คเอาท์แล้ว', statuses: ['checked_out'] },
  { key: 'cancelled', label: 'ยกเลิก', statuses: ['cancelled', 'cancelled_fee_50', 'cancelled_fee_100'] },
  { key: 'all', label: 'ทั้งหมด', statuses: [] },
];

/** Filters of the back office queue, already made safe. */
export interface BookingFilter {
  tab: (typeof BOOKING_TABS)[number];
  rawTerm: string;
  term: string;
  companyId: number;
  rawHotel: string;
  hotelTerm: string;
  from: string;
  to: string;
  /** Who booked: everyone, company employees only, or public customers only. */
  channel: 'all' | 'member' | 'public';
  /** What the period filters: the check-in date or the day the booking was made. */
  dateBy: 'stay' | 'created';
  /** One employee (member id), 0 for everyone. */
  memberId: number;
  /** The list of bookings, or one line per person. */
  view: 'list' | 'people';
}

/**
 * Read the queue filters from search parameters. A period that is reversed
 * is swapped.
 * @param params search parameters (tab, q, company, hotel, from, to, channel, date, member, view)
 * @returns safe filter values; unknown or malformed values are dropped
 */
export function parseBookingFilter(params: Record<string, ParamValue>): BookingFilter {
  let from = parseIsoDate(text(params.from)) ? text(params.from) : '';
  let to = parseIsoDate(text(params.to)) ? text(params.to) : '';
  if (from && to && to < from) [from, to] = [to, from];
  const channel = text(params.channel);
  return {
    tab: BOOKING_TABS.find((item) => item.key === text(params.tab)) ?? (BOOKING_TABS[0] as (typeof BOOKING_TABS)[number]),
    rawTerm: text(params.q, 60),
    term: likeTerm(text(params.q, 60)),
    companyId: int(params.company, 0, 0, 2_000_000_000),
    rawHotel: text(params.hotel, 60),
    hotelTerm: likeTerm(text(params.hotel, 60)),
    from,
    to,
    channel: channel === 'member' || channel === 'public' ? channel : 'all',
    dateBy: text(params.date) === 'created' ? 'created' : 'stay',
    memberId: int(params.member, 0, 0, 2_000_000_000),
    view: text(params.view) === 'people' ? 'people' : 'list',
  };
}

/**
 * Amount that is charged for a booking: nothing for a free cancellation,
 * half (rounded up) for a 50% fee, everything otherwise.
 * @param status booking status
 * @param total price of the booking
 * @returns baht charged
 */
export function chargedAmount(status: BookingStatus, total: number): number {
  if (status === 'cancelled') return 0;
  if (status === 'cancelled_fee_50') return Math.floor((total + 1) / 2);
  return total;
}

/**
 * Format a timestamp as "YYYY-MM-DD HH:mm" in Bangkok time, a form that
 * spreadsheets read as a date.
 * @param value ISO timestamp
 * @returns text, empty when invalid
 */
export function sheetDateTime(value: string | null | undefined): string {
  const time = value ? new Date(value).getTime() : Number.NaN;
  if (Number.isNaN(time)) return '';
  return new Date(time + 7 * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' ');
}

type Embedded<T> = T | T[] | null | undefined;

/** Booking row as selected for a report. */
export interface ExportBooking {
  code: string;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  nights: number;
  units: number;
  price_total: number;
  guest_name: string | null;
  created_at: string;
  hotel: Embedded<{ name: string; province: Embedded<{ name_th: string }> }>;
  room: Embedded<{ name: string }>;
  member: Embedded<{ first_name: string; last_name: string; email: string; company?: Embedded<{ name: string }>; group?: Embedded<{ name: string }> }>;
}

/** Columns to select for ExportBooking. */
export const EXPORT_COLUMNS =
  'code, status, check_in, check_out, nights, units, price_total, guest_name, created_at, hotel:hotels(name, province:provinces(name_th)), room:rooms(name)';

/** Column titles of the report. */
export const EXPORT_HEADER = [
  'เลขที่จอง',
  'สถานะ',
  'บริษัท',
  'กลุ่ม',
  'ผู้จอง',
  'อีเมลผู้จอง',
  'ผู้เข้าพัก',
  'ที่พัก',
  'จังหวัด',
  'ห้อง',
  'เข้าพัก',
  'ออก',
  'คืน',
  'จำนวนห้อง',
  'ยอดจอง (บาท)',
  'ยอดที่คิด (บาท)',
  'จองเมื่อ',
];

/**
 * Cells of one report line, in the order of EXPORT_HEADER.
 * @param row booking with related names
 * @returns cell values
 */
export function exportRow(row: ExportBooking): (string | number)[] {
  const hotel = one(row.hotel);
  const member = one(row.member);
  return [
    row.code,
    STATUS[row.status]?.label ?? row.status,
    one(member?.company)?.name ?? '',
    one(member?.group)?.name ?? '',
    member ? `${member.first_name} ${member.last_name}`.trim() : '',
    member?.email ?? '',
    row.guest_name ?? '',
    hotel?.name ?? '',
    one(hotel?.province)?.name_th ?? '',
    one(row.room)?.name ?? '',
    row.check_in,
    row.check_out,
    row.nights,
    row.units,
    row.price_total,
    chargedAmount(row.status, row.price_total),
    sheetDateTime(row.created_at),
  ];
}
