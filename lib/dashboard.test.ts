import { describe, expect, it } from 'vitest';
import { axisScale, barWidth, changePercent, compact, dashRange, lastMonths, monthBack, rangeDates, sharePercent, sumChannels, thaiMonth, toDashboard } from './dashboard';

describe('periods', () => {
  it('falls back to this month for unknown values', () => {
    expect(dashRange('3m')).toBe('3m');
    expect(dashRange('12m')).toBe('12m');
    expect(dashRange('x')).toBe('month');
    expect(dashRange(null)).toBe('month');
  });

  it('goes back over a year boundary', () => {
    expect(monthBack('2026-12-26', 0)).toBe('2026-12');
    expect(monthBack('2026-12-26', 11)).toBe('2026-01');
    expect(monthBack('2027-01-05', 1)).toBe('2026-12');
    expect(monthBack('2027-02-05', 14)).toBe('2025-12');
  });

  it('starts every period on the first of a month and ends today', () => {
    expect(rangeDates('month', '2026-12-26')).toEqual({ from: '2026-12-01', to: '2026-12-26' });
    expect(rangeDates('3m', '2026-12-26')).toEqual({ from: '2026-10-01', to: '2026-12-26' });
    expect(rangeDates('12m', '2027-02-03')).toEqual({ from: '2026-03-01', to: '2027-02-03' });
  });

  it('lists twelve months, oldest first', () => {
    const months = lastMonths('2027-02-03');
    expect(months).toHaveLength(12);
    expect(months[0]).toBe('2026-03');
    expect(months[11]).toBe('2027-02');
  });

  it('names months in Thai with the Buddhist year', () => {
    expect(thaiMonth('2026-12')).toBe('ธ.ค.');
    expect(thaiMonth('2027-01', true)).toBe('ม.ค. 70');
  });
});

describe('toDashboard', () => {
  const raw = {
    months: [
      { month: '2026-12', channel: 'company', bookings: 3, amount: 3000 },
      { month: '2026-12', channel: 'public', bookings: '1', amount: '900' },
      { month: '2026-10', channel: 'company', bookings: 2, amount: 1500 },
      { month: '2020-01', channel: 'company', bookings: 9, amount: 9 },
      { month: '2026-12', channel: 'hacker', bookings: 9, amount: 9 },
    ],
    totals: [
      { period: 'current', channel: 'company', bookings: 3, amount: 3000 },
      { period: 'current', channel: 'public', bookings: 1, amount: 900 },
      { period: 'previous', channel: 'company', bookings: 2, amount: 1500 },
    ],
    companies: [{ company_id: 1, company_name: 'A', bookings: 3, amount: 3000, members: 2 }],
    members: [{ member_id: 5, member_name: '', company_name: 'A', bookings: 3, amount: 3000 }],
    public_hotels: [{ hotel_id: 7, hotel_name: 'H', bookings: 1, amount: 900 }],
  };

  it('fills months without bookings with zeros', () => {
    const board = toDashboard(raw, '2026-12-26');
    expect(board.months).toHaveLength(12);
    expect(board.months[11]).toMatchObject({ month: '2026-12', total: { bookings: 4, amount: 3900 } });
    expect(board.months[10]?.total).toEqual({ bookings: 0, amount: 0 });
    expect(board.months[9]?.channels.company).toEqual({ bookings: 2, amount: 1500 });
  });

  it('ignores unknown channels and months outside the chart', () => {
    const board = toDashboard(raw, '2026-12-26');
    expect(board.months.reduce((sum, point) => sum + point.total.bookings, 0)).toBe(6);
  });

  it('splits this period and the one before', () => {
    const board = toDashboard(raw, '2026-12-26');
    expect(sumChannels(board.current)).toEqual({ bookings: 4, amount: 3900 });
    expect(sumChannels(board.previous)).toEqual({ bookings: 2, amount: 1500 });
    expect(board.current.public.amount).toBe(900);
  });

  it('keeps the rankings and names a member without a name', () => {
    const board = toDashboard(raw, '2026-12-26');
    expect(board.companies[0]).toMatchObject({ company_id: 1, members: 2 });
    expect(board.members[0]?.member_name).toBe('ไม่มีชื่อ');
    expect(board.publicHotels[0]?.hotel_name).toBe('H');
  });

  it('gives zeros when the database refused or sent rubbish', () => {
    for (const bad of [null, undefined, 'x', 5, { months: 'no', totals: null }]) {
      const board = toDashboard(bad, '2026-12-26');
      expect(board.months).toHaveLength(12);
      expect(sumChannels(board.current)).toEqual({ bookings: 0, amount: 0 });
      expect(board.companies).toEqual([]);
    }
  });

  it('treats negative and broken numbers as zero', () => {
    const board = toDashboard({ totals: [{ period: 'current', channel: 'company', bookings: -4, amount: 'abc' }] }, '2026-12-26');
    expect(board.current.company).toEqual({ bookings: 0, amount: 0 });
  });
});

describe('figures', () => {
  it('computes the change against the period before', () => {
    expect(changePercent(150, 100)).toBe(50);
    expect(changePercent(50, 100)).toBe(-50);
    expect(changePercent(100, 100)).toBe(0);
    expect(changePercent(100, 0)).toBeNull();
  });

  it('computes a share', () => {
    expect(sharePercent(1, 4)).toBe(25);
    expect(sharePercent(0, 0)).toBe(0);
  });

  it('picks a round axis above the largest value', () => {
    expect(axisScale(230966)).toEqual({ top: 400000, ticks: [0, 100000, 200000, 300000, 400000] });
    expect(axisScale(180000).top).toBe(200000);
    expect(axisScale(0)).toEqual({ top: 4, ticks: [0, 1, 2, 3, 4] });
    expect(axisScale(7).top).toBeGreaterThanOrEqual(7);
    for (const max of [1, 9, 99, 1234, 99999, 1500000]) expect(axisScale(max).top).toBeGreaterThanOrEqual(max);
  });

  it('writes short Thai numbers', () => {
    expect(compact(0)).toBe('0');
    expect(compact(950)).toBe('950');
    expect(compact(1200000)).toBe('1.2 ล้าน');
    expect(compact(200000)).toBe('2 แสน');
    expect(compact(25000)).toBe('2.5 หมื่น');
    expect(compact(1500)).toBe('1.5 พัน');
  });

  it('keeps a small bar visible and an empty one empty', () => {
    expect(barWidth(50, 100)).toBe(50);
    expect(barWidth(1, 100000)).toBe(1);
    expect(barWidth(0, 100)).toBe(0);
    expect(barWidth(5, 0)).toBe(0);
  });
});
