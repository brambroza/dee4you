/**
 * Price of each night of a stay, worked out from the room's rate plans the
 * same way the database function room_price_on does. Used only to show the
 * breakdown; the amount charged is always computed by the database.
 */
import { addDays, parseIsoDate } from './format';

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

/** One rate plan of a room. A plan without dates is the default plan. */
export interface RatePlan {
  id: number;
  valid_from: string | null;
  valid_to: string | null;
  mon: number;
  tue: number;
  wed: number;
  thu: number;
  fri: number;
  sat: number;
  sun: number;
}

/**
 * Price of one night. A dated plan covering the date wins over the default
 * plan; among dated plans the one starting latest wins, then the newest.
 * @param rates rate plans of the room
 * @param date night as YYYY-MM-DD
 * @returns price, or null when no plan applies
 */
export function priceOn(rates: RatePlan[], date: string): number | null {
  const parsed = parseIsoDate(date);
  if (!parsed) return null;
  const candidates = rates
    .filter((rate) => rate.valid_from === null || (rate.valid_to !== null && date >= rate.valid_from && date <= rate.valid_to))
    .sort((a, b) => {
      if ((a.valid_from === null) !== (b.valid_from === null)) return a.valid_from === null ? 1 : -1;
      if (a.valid_from !== b.valid_from) return (a.valid_from ?? '') < (b.valid_from ?? '') ? 1 : -1;
      return b.id - a.id;
    });
  const plan = candidates[0];
  return plan ? plan[DAY_KEYS[parsed.dow] as (typeof DAY_KEYS)[number]] : null;
}

/**
 * Price of every night from check-in up to, not including, check-out.
 * @param rates rate plans of the room
 * @param checkIn first night
 * @param checkOut day of departure
 * @returns one entry per night; empty when the dates are invalid or too long
 */
export function nightlyPrices(rates: RatePlan[], checkIn: string, checkOut: string): { date: string; price: number | null }[] {
  if (!parseIsoDate(checkIn) || !parseIsoDate(checkOut) || checkOut <= checkIn) return [];
  const nights: { date: string; price: number | null }[] = [];
  for (let date = checkIn; date < checkOut && nights.length < 60; date = addDays(date, 1)) {
    nights.push({ date, price: priceOn(rates, date) });
  }
  return nights;
}

/**
 * Whether two date ranges share at least one day.
 * @param aFrom start of the first range
 * @param aTo end of the first range
 * @param bFrom start of the second range
 * @param bTo end of the second range
 * @returns true when they overlap
 */
export function rangesOverlap(aFrom: string, aTo: string, bFrom: string, bTo: string): boolean {
  return aFrom <= bTo && bFrom <= aTo;
}
