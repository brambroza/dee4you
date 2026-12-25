/**
 * Applying the back office booking filters to a query, and the summary of
 * bookings per person. Shared by the booking list, its "by person" view and
 * the CSV export, so the three always agree.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { BookingFilter } from './booking-export';
import { addDays, type BookingStatus } from './format';
import { one } from './queries';

/** Most members whose bookings a name search can pull in. */
export const MEMBER_SEARCH_LIMIT = 200;

/** Most bookings read for the "by person" view. */
export const PEOPLE_MAX_ROWS = 20_000;

/**
 * PostgREST "or" filter that finds members by first name, last name or
 * e-mail. Two or more words are also tried as first name + last name.
 * @param term search text already made safe with likeTerm
 * @returns filter text for `.or()`
 */
export function memberSearchFilter(term: string): string {
  const parts = [`first_name.ilike.%${term}%`, `last_name.ilike.%${term}%`, `email.ilike.%${term}%`];
  const space = term.indexOf(' ');
  if (space > 0) parts.push(`and(first_name.ilike.%${term.slice(0, space)}%,last_name.ilike.%${term.slice(space + 1)}%)`);
  return parts.join(',');
}

/**
 * PostgREST "or" filter of the booking search box: booking code, guest name,
 * guest phone, guest e-mail, or a booking made by one of the given members.
 * @param term search text already made safe with likeTerm
 * @param memberIds ids of members whose name matched the search
 * @returns filter text for `.or()`
 */
export function bookingSearchFilter(term: string, memberIds: readonly number[]): string {
  const parts = ['code', 'guest_name', 'guest_phone', 'guest_email'].map((column) => `${column}.ilike.%${term}%`);
  const ids = memberIds.filter((id) => Number.isSafeInteger(id) && id > 0);
  if (ids.length > 0) parts.push(`member_id.in.(${ids.join(',')})`);
  return parts.join(',');
}

/**
 * Ids of the members whose name or e-mail matches the search text.
 * @param supabase client acting as staff
 * @param term search text already made safe with likeTerm; empty finds nobody
 * @returns member ids, at most MEMBER_SEARCH_LIMIT
 */
export async function loadMemberIds(supabase: SupabaseClient, term: string): Promise<number[]> {
  if (!term) return [];
  const { data } = await supabase.from('members').select('id').or(memberSearchFilter(term)).limit(MEMBER_SEARCH_LIMIT);
  return (data ?? []).map((row) => Number(row.id));
}

/**
 * Embeds a booking query needs so that applyBookingFilter can filter on the
 * company, the hotel name and the channel. Add them to the select list.
 * @param filter booking filters
 * @param memberColumns columns of the member embed
 * @param hotelColumns columns of the hotel embed
 * @returns the three embeds, with inner joins where a filter needs one
 */
export function bookingEmbeds(filter: BookingFilter, memberColumns: string, hotelColumns: string): string {
  return [
    `hotel:hotels${filter.hotelTerm ? '!inner' : ''}(${hotelColumns})`,
    `member:members${filter.companyId ? '!inner' : ''}(${memberColumns})`,
    `pay:public_bookings${filter.channel === 'public' ? '!inner' : ''}(booking_id)`,
  ].join(', ');
}

/** The filter methods of a PostgREST query that applyBookingFilter uses. */
export interface BookingFilterable {
  ilike(column: string, pattern: string): BookingFilterable;
  gte(column: string, value: string): BookingFilterable;
  lte(column: string, value: string): BookingFilterable;
  lt(column: string, value: string): BookingFilterable;
  in(column: string, values: readonly string[]): BookingFilterable;
  or(filters: string): BookingFilterable;
  eq(column: string, value: number): BookingFilterable;
  not(column: string, operator: string, value: null): BookingFilterable;
}

/**
 * Apply the back office filters to a bookings query whose select list holds
 * the embeds of bookingEmbeds. The period is by check-in date, or by the
 * Thai calendar day the booking was made.
 * @param query bookings query (a PostgREST filter builder; every filter method returns the builder itself)
 * @param filter booking filters
 * @param memberIds members whose name matched the search text
 * @returns the query with the filters added
 */
export function applyBookingFilter<Q>(query: Q, filter: BookingFilter, memberIds: readonly number[]): Q {
  let out = query as unknown as BookingFilterable;
  if (filter.hotelTerm) out = out.ilike('hotel.name', `%${filter.hotelTerm}%`);
  if (filter.dateBy === 'created') {
    if (filter.from) out = out.gte('created_at', `${filter.from}T00:00:00+07:00`);
    if (filter.to) out = out.lt('created_at', `${addDays(filter.to, 1)}T00:00:00+07:00`);
  } else {
    if (filter.from) out = out.gte('check_in', filter.from);
    if (filter.to) out = out.lte('check_in', filter.to);
  }
  if (filter.tab.statuses.length > 0) out = out.in('status', filter.tab.statuses);
  if (filter.term) out = out.or(bookingSearchFilter(filter.term, memberIds));
  if (filter.companyId) out = out.eq('member.company_id', filter.companyId);
  if (filter.memberId) out = out.eq('member_id', filter.memberId);
  if (filter.channel === 'member') out = out.not('member_id', 'is', null);
  return out as unknown as Q;
}

/**
 * The filter as URL parameters, for links that keep it.
 * @param filter booking filters
 * @returns parameter values; defaults are left out
 */
export function bookingFilterQuery(filter: BookingFilter): Record<string, string | number | null> {
  return {
    tab: filter.tab.key,
    view: filter.view === 'people' ? 'people' : null,
    q: filter.rawTerm,
    company: filter.companyId || null,
    member: filter.memberId || null,
    channel: filter.channel === 'all' ? null : filter.channel,
    hotel: filter.rawHotel,
    date: filter.dateBy === 'created' ? 'created' : null,
    from: filter.from,
    to: filter.to,
  };
}

type Embedded<T> = T | T[] | null | undefined;

/** Booking row as selected for the "by person" view. */
export interface PersonBooking {
  member_id: number | null;
  guest_name: string | null;
  guest_phone: string | null;
  guest_email: string | null;
  nights: number;
  units: number;
  price_total: number;
  status: BookingStatus;
  member: Embedded<{ first_name: string; last_name: string; company?: Embedded<{ name: string }> }>;
  pay: Embedded<{ booking_id: number }>;
}

/** Columns to select for PersonBooking, before the embeds of bookingEmbeds. */
export const PERSON_COLUMNS = 'member_id, guest_name, guest_phone, guest_email, nights, units, price_total, status';

/** Bookings of one employee or one public customer, added up. */
export interface PersonSummary {
  key: string;
  kind: 'member' | 'public' | 'other';
  name: string;
  detail: string;
  bookings: number;
  roomNights: number;
  total: number;
  /** Parameters that narrow the booking list to this person. */
  link: { member?: number; channel?: 'public'; q?: string };
}

/**
 * Add up bookings per person. An employee is one member account; a public
 * customer is recognised by phone, then e-mail, then name. Bookings whose
 * member account was deleted are grouped by guest name.
 * @param rows bookings with the member and payment embeds
 * @returns one line per person, highest amount first
 */
export function summarisePeople(rows: readonly PersonBooking[]): PersonSummary[] {
  const byKey = new Map<string, PersonSummary>();
  for (const row of rows) {
    const member = one(row.member);
    const guest = (row.guest_name ?? '').trim();
    let entry: PersonSummary;
    if (row.member_id && member) {
      entry = {
        key: `m:${row.member_id}`,
        kind: 'member',
        name: `${member.first_name} ${member.last_name}`.trim() || '-',
        detail: one(member.company)?.name ?? '',
        bookings: 0,
        roomNights: 0,
        total: 0,
        link: { member: row.member_id },
      };
    } else if (one(row.pay)) {
      const phone = (row.guest_phone ?? '').replace(/\D/g, '');
      const email = (row.guest_email ?? '').trim().toLowerCase();
      const contact = phone || email || guest;
      entry = {
        key: `p:${contact}`,
        kind: 'public',
        name: guest || '-',
        detail: [row.guest_phone, row.guest_email].filter(Boolean).join(' · '),
        bookings: 0,
        roomNights: 0,
        total: 0,
        link: { channel: 'public', q: (row.guest_phone ?? '').trim() || email || guest },
      };
    } else {
      entry = { key: `o:${guest}`, kind: 'other', name: guest || '-', detail: '', bookings: 0, roomNights: 0, total: 0, link: { q: guest } };
    }
    const kept = byKey.get(entry.key) ?? entry;
    kept.bookings += 1;
    kept.roomNights += Math.max(0, Number(row.nights) || 0) * Math.max(0, Number(row.units) || 0);
    kept.total += Number(row.price_total) || 0;
    byKey.set(kept.key, kept);
  }
  return [...byKey.values()].sort((a, b) => b.total - a.total || b.bookings - a.bookings || a.name.localeCompare(b.name, 'th'));
}
