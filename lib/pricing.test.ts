import { describe, expect, it } from 'vitest';
import { nightlyPrices, priceOn, rangesOverlap, type RatePlan } from './pricing';

/**
 * Build a rate plan with weekday and weekend prices.
 * @param id plan id
 * @param weekday Monday to Friday price
 * @param weekend Saturday and Sunday price
 * @param from first day, or null for the default plan
 * @param to last day
 * @returns rate plan
 */
function plan(id: number, weekday: number, weekend: number, from: string | null = null, to: string | null = null): RatePlan {
  return { id, valid_from: from, valid_to: to, mon: weekday, tue: weekday, wed: weekday, thu: weekday, fri: weekday, sat: weekend, sun: weekend };
}

describe('priceOn', () => {
  const rates = [plan(1, 700, 900), plan(2, 1200, 1500, '2027-04-10', '2027-04-16'), plan(3, 2000, 2500, '2027-04-13', '2027-04-15')];

  it('uses the weekday column of the default plan', () => {
    expect(priceOn(rates, '2027-03-01')).toBe(700); // Monday
    expect(priceOn(rates, '2027-03-06')).toBe(900); // Saturday
    expect(priceOn(rates, '2027-03-07')).toBe(900); // Sunday
  });

  it('prefers a dated plan, and the one starting latest when two cover the date', () => {
    expect(priceOn(rates, '2027-04-12')).toBe(1200);
    expect(priceOn(rates, '2027-04-14')).toBe(2000);
    expect(priceOn(rates, '2027-04-16')).toBe(1200);
    expect(priceOn(rates, '2027-04-17')).toBe(900);
  });

  it('prefers the newest of two plans starting the same day', () => {
    expect(priceOn([plan(5, 100, 100, '2027-01-01', '2027-01-31'), plan(6, 300, 300, '2027-01-01', '2027-01-10')], '2027-01-05')).toBe(300);
  });

  it('returns null without a plan or with a bad date', () => {
    expect(priceOn([], '2027-03-01')).toBeNull();
    expect(priceOn([plan(2, 1, 1, '2027-04-10', '2027-04-16')], '2027-03-01')).toBeNull();
    expect(priceOn(rates, 'nope')).toBeNull();
  });
});

describe('nightlyPrices', () => {
  it('lists every night before check-out', () => {
    expect(nightlyPrices([plan(1, 700, 900)], '2027-03-05', '2027-03-08')).toEqual([
      { date: '2027-03-05', price: 700 },
      { date: '2027-03-06', price: 900 },
      { date: '2027-03-07', price: 900 },
    ]);
  });

  it('is empty for invalid or reversed dates and capped for very long stays', () => {
    expect(nightlyPrices([], 'x', '2027-03-08')).toEqual([]);
    expect(nightlyPrices([], '2027-03-08', '2027-03-08')).toEqual([]);
    expect(nightlyPrices([], '2027-01-01', '2028-01-01')).toHaveLength(60);
  });
});

describe('rangesOverlap', () => {
  it('detects shared days', () => {
    expect(rangesOverlap('2027-01-01', '2027-01-10', '2027-01-10', '2027-01-20')).toBe(true);
    expect(rangesOverlap('2027-01-01', '2027-01-09', '2027-01-10', '2027-01-20')).toBe(false);
    expect(rangesOverlap('2027-01-05', '2027-01-06', '2027-01-01', '2027-01-31')).toBe(true);
  });
});
