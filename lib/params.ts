/**
 * Parsing of URL search parameters into safe values. Pure functions.
 */
import { addDays, bangkokToday, nightsBetween, parseIsoDate } from './format';

/** One value of Next.js searchParams. */
export type ParamValue = string | string[] | undefined;

/**
 * First value of a search parameter, trimmed and cut to a length.
 * @param value raw value
 * @param max longest text kept
 * @returns text, empty when absent
 */
export function text(value: ParamValue, max = 100): string {
  const first = Array.isArray(value) ? value[0] : value;
  return (first ?? '').trim().slice(0, max);
}

/**
 * Whole number from a search parameter, within limits.
 * @param value raw value
 * @param fallback value used when absent or invalid
 * @param min lowest allowed
 * @param max highest allowed
 * @returns number
 */
export function int(value: ParamValue, fallback: number, min: number, max: number): number {
  const raw = text(value, 12);
  if (!/^\d+$/.test(raw)) return fallback;
  return Math.min(Math.max(Number(raw), min), max);
}

/** Stay chosen by the visitor. */
export interface Stay {
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
}

/**
 * Read a stay from search parameters. Invalid or past dates fall back to
 * tonight for one night; a stay is at most 30 nights.
 * @param params search parameters with "in", "out" and "guests"
 * @param today today's date in Thailand
 * @returns valid stay
 */
export function parseStay(params: Record<string, ParamValue>, today: string = bangkokToday()): Stay {
  let checkIn = text(params.in, 10);
  if (!parseIsoDate(checkIn) || checkIn < today) checkIn = today;
  let checkOut = text(params.out, 10);
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1 || nights > 30) checkOut = addDays(checkIn, 1);
  return { checkIn, checkOut, nights: nightsBetween(checkIn, checkOut), guests: int(params.guests, 1, 1, 20) };
}

/**
 * Make text safe to use inside a PostgREST "ilike" pattern and "or" filter:
 * drops characters with a meaning in filters and escapes wildcards.
 * @param value text typed by a user
 * @returns safe text, without wildcards around it
 */
export function likeTerm(value: string): string {
  return value.replace(/[,()"\\*]/g, ' ').replace(/[%_]/g, (c) => `\\${c}`).replace(/\s+/g, ' ').trim().slice(0, 60);
}

/**
 * Build a query string from values, skipping empty ones.
 * @param values keys and values
 * @returns text starting with "?" or empty
 */
export function queryString(values: Record<string, string | number | null | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== null && value !== undefined && String(value) !== '') params.set(key, String(value));
  }
  const out = params.toString();
  return out ? `?${out}` : '';
}
