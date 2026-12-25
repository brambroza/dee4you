import { describe, expect, it } from 'vitest';
import type { ExportBooking } from './booking-export';
import { EXPENSE_MAX_DAYS, EXPENSE_STATUSES, buildExpenseReport, expenseLine, parseExpenseFilter } from './expense-report';

/**
 * Make a booking row for the tests.
 * @param over fields that differ from the default row
 * @returns booking row
 */
function booking(over: Partial<ExportBooking> = {}): ExportBooking {
  return {
    code: 'B1',
    status: 'confirmed',
    check_in: '2026-12-10',
    check_out: '2026-12-12',
    nights: 2,
    units: 1,
    price_total: 2000,
    guest_name: 'สมชาย ใจดี',
    created_at: '2026-12-01T03:00:00Z',
    hotel: { name: 'โรงแรม ก', province: { name_th: 'เชียงใหม่' } },
    room: { name: 'Deluxe' },
    member: { first_name: 'สมหญิง', last_name: 'รักงาน', email: 'a@example.com', company: { name: 'บริษัท หนึ่ง' }, group: { name: 'ขาย' } },
    ...over,
  };
}

describe('parseExpenseFilter', () => {
  it('defaults to the current month and the first group', () => {
    const filter = parseExpenseFilter({}, ['company', 'hotel'], '2026-12-25');
    expect(filter).toMatchObject({ from: '2026-12-01', to: '2026-12-31', companyId: 0, hotelTerm: '', group: 'company' });
  });

  it('keeps valid values and makes the hotel term safe', () => {
    const filter = parseExpenseFilter({ from: '2026-11-01', to: '2026-11-15', company: '12', hotel: ' ละ,มัย% ', group: 'hotel' }, ['company', 'hotel'], '2026-12-25');
    expect(filter).toMatchObject({ from: '2026-11-01', to: '2026-11-15', companyId: 12, rawHotel: 'ละ,มัย%', hotelTerm: 'ละ มัย\\%', group: 'hotel' });
  });

  it('uses one day when only a start date is given', () => {
    expect(parseExpenseFilter({ from: '2026-11-03' }, ['company'], '2026-12-25')).toMatchObject({ from: '2026-11-03', to: '2026-11-03' });
  });

  it('drops malformed values and groups the page does not offer', () => {
    const filter = parseExpenseFilter({ from: '2026-02-30', to: 'bad', company: '-1', group: 'member' }, ['company', 'hotel'], '2026-02-10');
    expect(filter).toMatchObject({ from: '2026-02-01', to: '2026-02-28', companyId: 0, group: 'company' });
    expect(parseExpenseFilter({ group: 'member' }, ['member', 'hotel'], '2026-02-10').group).toBe('member');
  });

  it('swaps a reversed period and cuts one that is too long', () => {
    expect(parseExpenseFilter({ from: '2026-12-20', to: '2026-12-05' }, ['company'], '2026-12-25')).toMatchObject({ from: '2026-12-05', to: '2026-12-20' });
    const long = parseExpenseFilter({ from: '2024-01-01', to: '2026-12-31' }, ['company'], '2026-12-25');
    expect(long.from).toBe('2024-01-01');
    expect(long.to).toBe('2024-12-31');
    expect(EXPENSE_MAX_DAYS).toBe(366);
  });
});

describe('expenseLine', () => {
  it('reads names, room nights and the charged amount', () => {
    const line = expenseLine(booking({ units: 2, status: 'cancelled_fee_50', price_total: 1401 }));
    expect(line).toMatchObject({
      statusLabel: 'ยกเลิก ค่าปรับ 50%',
      guest: 'สมชาย ใจดี',
      booker: 'สมหญิง รักงาน',
      company: 'บริษัท หนึ่ง',
      hotel: 'โรงแรม ก',
      province: 'เชียงใหม่',
      room: 'Deluxe',
      roomNights: 4,
      total: 1401,
      charged: 701,
    });
  });

  it('copes with missing relations and bad numbers', () => {
    const line = expenseLine(booking({ hotel: null, room: null, member: null, guest_name: null, nights: Number.NaN, units: -1, price_total: Number.NaN }));
    expect(line).toMatchObject({ guest: '', booker: '', company: '', hotel: '', province: '', room: '', nights: 0, units: 0, roomNights: 0, total: 0, charged: 0 });
  });

  it('reads relations that come back as arrays', () => {
    const line = expenseLine(booking({ hotel: [{ name: 'โรงแรม ข', province: [{ name_th: 'ภูเก็ต' }] }] as never, member: [{ first_name: 'A', last_name: '', email: '', company: [{ name: 'C' }] }] as never }));
    expect(line).toMatchObject({ hotel: 'โรงแรม ข', province: 'ภูเก็ต', booker: 'A', company: 'C' });
  });
});

describe('buildExpenseReport', () => {
  const rows = [
    booking({ code: 'B3', check_in: '2026-12-20', check_out: '2026-12-21', nights: 1, price_total: 900 }),
    booking({ code: 'B1' }),
    booking({ code: 'B2', status: 'cancelled_fee_100', hotel: { name: 'โรงแรม ข', province: null }, price_total: 1500 }),
    booking({ code: 'B4', status: 'cancelled', price_total: 9999 }),
    booking({ code: 'B5', status: 'pending', price_total: 9999 }),
    booking({ code: 'B6', status: 'checked_out', member: null, price_total: 500, nights: 1 }),
    booking({ code: 'B7', status: 'cancelled_fee_50', price_total: 1001, member: { first_name: 'ก', last_name: 'ข', email: '', company: { name: 'บริษัท สอง' } } }),
  ];

  it('leaves out waiting requests and free cancellations', () => {
    const report = buildExpenseReport(rows, 'company');
    const codes = report.groups.flatMap((group) => group.lines.map((line) => line.code));
    expect(codes).not.toContain('B4');
    expect(codes).not.toContain('B5');
    expect(report.bookings).toBe(5);
    expect(EXPENSE_STATUSES).not.toContain('pending');
    expect(EXPENSE_STATUSES).not.toContain('cancelled');
  });

  it('groups by company, sorted, with the unnamed group last', () => {
    const report = buildExpenseReport(rows, 'company');
    expect(report.groups.map((group) => group.name)).toEqual(['บริษัท สอง', 'บริษัท หนึ่ง', 'ไม่ระบุบริษัท']);
    const one = report.groups[1];
    expect(one?.lines.map((line) => line.code)).toEqual(['B1', 'B2', 'B3']);
    expect(one).toMatchObject({ bookings: 3, roomNights: 5, total: 4400, charged: 4400 });
    expect(report.groups[0]).toMatchObject({ bookings: 1, total: 1001, charged: 501 });
  });

  it('adds the groups up to the grand total', () => {
    const report = buildExpenseReport(rows, 'company');
    expect(report).toMatchObject({ bookings: 5, roomNights: 8, total: 5901, charged: 5401 });
  });

  it('groups by hotel and by booker', () => {
    expect(buildExpenseReport(rows, 'hotel').groups.map((group) => [group.name, group.bookings])).toEqual([
      ['โรงแรม ก', 4],
      ['โรงแรม ข', 1],
    ]);
    expect(buildExpenseReport(rows, 'member').groups.map((group) => group.name)).toEqual(['ก ข', 'สมหญิง รักงาน', 'ไม่ระบุผู้จอง']);
    expect(buildExpenseReport([booking({ hotel: null })], 'hotel').groups[0]?.name).toBe('ไม่ระบุโรงแรม');
  });

  it('gives an empty report for no rows', () => {
    expect(buildExpenseReport([], 'company')).toEqual({ groups: [], bookings: 0, roomNights: 0, total: 0, charged: 0 });
  });
});
