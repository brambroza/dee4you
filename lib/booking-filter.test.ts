import { describe, expect, it } from 'vitest';
import { parseBookingFilter } from './booking-export';
import {
  applyBookingFilter,
  bookingEmbeds,
  bookingFilterQuery,
  bookingSearchFilter,
  loadMemberIds,
  memberSearchFilter,
  summarisePeople,
  type BookingFilterable,
  type PersonBooking,
} from './booking-filter';

/**
 * Query stand-in that records every filter call.
 * @returns the recorder and the list of calls
 */
function recorder(): { query: BookingFilterable; calls: unknown[][] } {
  const calls: unknown[][] = [];
  const add =
    (name: string) =>
    (...args: unknown[]): BookingFilterable => {
      calls.push([name, ...args]);
      return query;
    };
  const query: BookingFilterable = { ilike: add('ilike'), gte: add('gte'), lte: add('lte'), lt: add('lt'), in: add('in'), or: add('or'), eq: add('eq'), not: add('not') };
  return { query, calls };
}

/**
 * Booking row for summarisePeople with defaults.
 * @param over fields to change
 * @returns row
 */
function booking(over: Partial<PersonBooking>): PersonBooking {
  return { member_id: null, guest_name: null, guest_phone: null, guest_email: null, nights: 1, units: 1, price_total: 1000, status: 'confirmed', member: null, pay: null, ...over };
}

describe('parseBookingFilter: new filters', () => {
  it('defaults to every booker, the check-in date and the list', () => {
    const filter = parseBookingFilter({});
    expect([filter.channel, filter.dateBy, filter.memberId, filter.view]).toEqual(['all', 'stay', 0, 'list']);
  });
  it('reads channel, date kind, member and view, and drops unknown values', () => {
    const filter = parseBookingFilter({ channel: 'public', date: 'created', member: '42', view: 'people' });
    expect([filter.channel, filter.dateBy, filter.memberId, filter.view]).toEqual(['public', 'created', 42, 'people']);
    const bad = parseBookingFilter({ channel: 'x', date: 'x', member: '-1', view: 'x' });
    expect([bad.channel, bad.dateBy, bad.memberId, bad.view]).toEqual(['all', 'stay', 0, 'list']);
  });
  it('swaps a reversed period and keeps a one-sided one', () => {
    expect(parseBookingFilter({ from: '2027-02-10', to: '2027-02-01' })).toMatchObject({ from: '2027-02-01', to: '2027-02-10' });
    expect(parseBookingFilter({ from: '2027-02-10' })).toMatchObject({ from: '2027-02-10', to: '' });
  });
});

describe('search filters', () => {
  it('searches members by first name, last name and e-mail', () => {
    expect(memberSearchFilter('สม')).toBe('first_name.ilike.%สม%,last_name.ilike.%สม%,email.ilike.%สม%');
  });
  it('also tries two words as first and last name', () => {
    expect(memberSearchFilter('สม ชาย ดี')).toContain('and(first_name.ilike.%สม%,last_name.ilike.%ชาย ดี%)');
  });
  it('searches bookings by code, guest details and matched members', () => {
    expect(bookingSearchFilter('081', [])).toBe('code.ilike.%081%,guest_name.ilike.%081%,guest_phone.ilike.%081%,guest_email.ilike.%081%');
    expect(bookingSearchFilter('a', [3, 9, Number.NaN, -1])).toMatch(/,member_id\.in\.\(3,9\)$/);
  });
  it('finds nobody for an empty search without asking the database', async () => {
    expect(await loadMemberIds({} as never, '')).toEqual([]);
  });
  it('loads matching member ids', async () => {
    const seen: unknown[] = [];
    const chain = {
      select: () => chain,
      or: (value: string) => (seen.push(value), chain),
      limit: async (value: number) => (seen.push(value), { data: [{ id: '7' }, { id: 8 }] }),
    };
    expect(await loadMemberIds({ from: () => chain } as never, 'สม')).toEqual([7, 8]);
    expect(seen).toEqual([memberSearchFilter('สม'), 200]);
  });
});

describe('bookingEmbeds', () => {
  it('uses plain embeds without filters', () => {
    expect(bookingEmbeds(parseBookingFilter({}), 'first_name', 'name')).toBe('hotel:hotels(name), member:members(first_name), pay:public_bookings(booking_id)');
  });
  it('uses inner joins for the hotel, company and public filters', () => {
    const embeds = bookingEmbeds(parseBookingFilter({ hotel: 'a', company: '5', channel: 'public' }), 'first_name', 'name');
    expect(embeds).toBe('hotel:hotels!inner(name), member:members!inner(first_name), pay:public_bookings!inner(booking_id)');
  });
});

describe('applyBookingFilter', () => {
  it('adds only the status filter by default', () => {
    const { query, calls } = recorder();
    expect(applyBookingFilter(query, parseBookingFilter({}), [])).toBe(query);
    expect(calls).toEqual([['in', 'status', ['pending']]]);
  });
  it('filters by check-in date', () => {
    const { query, calls } = recorder();
    applyBookingFilter(query, parseBookingFilter({ tab: 'all', from: '2027-01-01', to: '2027-01-31' }), []);
    expect(calls).toEqual([
      ['gte', 'check_in', '2027-01-01'],
      ['lte', 'check_in', '2027-01-31'],
    ]);
  });
  it('filters by the Thai day the booking was made, end day included', () => {
    const { query, calls } = recorder();
    applyBookingFilter(query, parseBookingFilter({ tab: 'all', date: 'created', from: '2027-01-01', to: '2027-01-31' }), []);
    expect(calls).toEqual([
      ['gte', 'created_at', '2027-01-01T00:00:00+07:00'],
      ['lt', 'created_at', '2027-02-01T00:00:00+07:00'],
    ]);
  });
  it('filters by hotel, search, company, one member and employees only', () => {
    const { query, calls } = recorder();
    applyBookingFilter(query, parseBookingFilter({ tab: 'all', hotel: 'ละมัย', q: 'สม', company: '5', member: '9', channel: 'member' }), [4]);
    expect(calls).toEqual([
      ['ilike', 'hotel.name', '%ละมัย%'],
      ['or', bookingSearchFilter('สม', [4])],
      ['eq', 'member.company_id', 5],
      ['eq', 'member_id', 9],
      ['not', 'member_id', 'is', null],
    ]);
  });
  it('adds no member condition for the public channel (the inner embed does it)', () => {
    const { query, calls } = recorder();
    applyBookingFilter(query, parseBookingFilter({ tab: 'all', channel: 'public' }), []);
    expect(calls).toEqual([]);
  });
});

describe('bookingFilterQuery', () => {
  it('leaves defaults out', () => {
    expect(bookingFilterQuery(parseBookingFilter({}))).toEqual({ tab: 'pending', view: null, q: '', company: null, member: null, channel: null, hotel: '', date: null, from: '', to: '' });
  });
  it('keeps every chosen filter', () => {
    const query = bookingFilterQuery(parseBookingFilter({ tab: 'all', view: 'people', q: 'a', company: '5', member: '9', channel: 'member', hotel: 'h', date: 'created', from: '2027-01-01', to: '2027-01-02' }));
    expect(query).toEqual({ tab: 'all', view: 'people', q: 'a', company: 5, member: 9, channel: 'member', hotel: 'h', date: 'created', from: '2027-01-01', to: '2027-01-02' });
  });
});

describe('summarisePeople', () => {
  it('adds up bookings per employee', () => {
    const member = { first_name: 'สม', last_name: 'ชาย', company: [{ name: 'Co' }] };
    const people = summarisePeople([booking({ member_id: 7, member, nights: 2, units: 2, price_total: 4000 }), booking({ member_id: 7, member: [member], price_total: 500 })]);
    expect(people).toEqual([{ key: 'm:7', kind: 'member', name: 'สม ชาย', detail: 'Co', bookings: 2, roomNights: 5, total: 4500, link: { member: 7 } }]);
  });
  it('recognises a public customer by phone, then e-mail, then name', () => {
    const pay = { booking_id: 1 };
    const people = summarisePeople([
      booking({ pay, guest_name: 'A', guest_phone: '081-234-5678', guest_email: 'a@x.co' }),
      booking({ pay: [pay], guest_name: 'A again', guest_phone: '0812345678' }),
      booking({ pay, guest_name: 'B', guest_email: ' B@X.co ' }),
      booking({ pay, guest_name: 'C' }),
    ]);
    expect(people.map((person) => [person.key, person.bookings, person.link])).toEqual([
      ['p:0812345678', 2, { channel: 'public', q: '081-234-5678' }],
      ['p:b@x.co', 1, { channel: 'public', q: 'b@x.co' }],
      ['p:C', 1, { channel: 'public', q: 'C' }],
    ]);
    expect(people[0]).toMatchObject({ kind: 'public', name: 'A', detail: '081-234-5678 · a@x.co' });
  });
  it('groups bookings of a deleted account by guest name', () => {
    const people = summarisePeople([booking({ guest_name: 'เก่า' }), booking({ member_id: 3, member: null, guest_name: 'เก่า' }), booking({})]);
    expect(people.map((person) => [person.key, person.kind, person.name, person.bookings])).toEqual([
      ['o:เก่า', 'other', 'เก่า', 2],
      ['o:', 'other', '-', 1],
    ]);
  });
  it('sorts by amount, then bookings, then name, and tolerates bad numbers', () => {
    const pay = { booking_id: 1 };
    const people = summarisePeople([
      booking({ pay, guest_name: 'ข', price_total: 100 }),
      booking({ pay, guest_name: 'ก', price_total: 100 }),
      booking({ pay, guest_name: 'ค', price_total: 900, nights: Number.NaN, units: -2 }),
      booking({ pay, guest_name: 'ง', price_total: 50 }),
      booking({ pay, guest_name: 'ง', price_total: 50 }),
    ]);
    expect(people.map((person) => person.name)).toEqual(['ค', 'ง', 'ก', 'ข']);
    expect(people[0]?.roomNights).toBe(0);
  });
});
