/**
 * Price rules shared by the pages: markup on a cost price, discounts, and the
 * quote the database returns for a stay. The amount charged is always worked
 * out by the database; these helpers only show it.
 */

/** A markup or discount is an amount in baht or a percentage. */
export type AmountKind = 'baht' | 'percent';

/** A markup or discount setting. */
export interface Amount {
  kind: AmountKind;
  value: number;
}

/** Who a promotion or coupon is for. */
export type Audience = 'all' | 'member' | 'public';

export const AUDIENCES: Record<Audience, string> = { all: 'ทุกช่องทาง', member: 'พนักงานบริษัท', public: 'บุคคลทั่วไป' };

export const WEEKDAYS = [
  ['mon', 'จันทร์'],
  ['tue', 'อังคาร'],
  ['wed', 'พุธ'],
  ['thu', 'พฤหัสบดี'],
  ['fri', 'ศุกร์'],
  ['sat', 'เสาร์'],
  ['sun', 'อาทิตย์'],
] as const;

/**
 * Baht that a markup or discount adds to or takes from a price, rounded the
 * way the database function price_part does (half up).
 * @param price price the percentage is taken of
 * @param amount the setting, or null for none
 * @returns whole baht
 */
export function pricePart(price: number, amount: Amount | null | undefined): number {
  if (!amount) return 0;
  return amount.kind === 'baht' ? amount.value : Math.round((price * amount.value) / 100);
}

/**
 * Selling price of a cost price.
 * @param cost cost price
 * @param markup markup that applies, or null
 * @returns cost plus markup
 */
export function withMarkup(cost: number, markup: Amount | null | undefined): number {
  return cost + pricePart(cost, markup);
}

/**
 * The markup that applies to a room: its own, else the hotel's, else the global one.
 * @param room markup of the room
 * @param hotel markup of the hotel
 * @param global global markup
 * @returns the markup and the level it comes from
 */
export function pickMarkup(room: Amount | null, hotel: Amount | null, global: Amount | null): { amount: Amount | null; from: 'room' | 'hotel' | 'global' } {
  if (room) return { amount: room, from: 'room' };
  if (hotel) return { amount: hotel, from: 'hotel' };
  return { amount: global, from: 'global' };
}

/**
 * Short text of an amount, for example "15%" or "200 บาท".
 * @param amount the setting, or null
 * @returns text, "-" for none
 */
export function amountLabel(amount: Amount | null | undefined): string {
  if (!amount) return '-';
  return amount.kind === 'percent' ? `${amount.value}%` : `${amount.value.toLocaleString('th-TH')} บาท`;
}

/**
 * Read an amount from a row with "kind" and "value" columns.
 * @param kind value of the kind column
 * @param value value of the value column
 * @returns the amount, or null when the row holds none
 */
export function toAmount(kind: unknown, value: unknown): Amount | null {
  const number = Number(value);
  if ((kind !== 'baht' && kind !== 'percent') || !Number.isFinite(number)) return null;
  return { kind, value: number };
}

/** One night of a quote: price before discounts and price to pay, for all units. */
export interface QuoteNight {
  night: string;
  list: number;
  price: number;
}

/** Price of a stay as the database quotes it. */
export interface Quote {
  nights: QuoteNight[];
  listTotal: number;
  total: number;
  maxUnitPrice: number;
  couponCode: string | null;
  couponAmount: number;
  /** Message code when the coupon typed cannot be used. */
  couponError: string | null;
}

/**
 * Check the JSON of my_stay_quote / public_stay_quote.
 * @param value what the database returned
 * @returns the quote, or the message code of the reason there is none
 */
export function parseQuote(value: unknown): { quote: Quote; error: null } | { quote: null; error: string } {
  if (!value || typeof value !== 'object') return { quote: null, error: 'unknown' };
  const raw = value as Record<string, unknown>;
  if (typeof raw.error === 'string') return { quote: null, error: raw.error };
  const nights = Array.isArray(raw.nights)
    ? raw.nights.map((entry) => {
        const night = (entry ?? {}) as Record<string, unknown>;
        return { night: String(night.night ?? ''), list: Number(night.list), price: Number(night.price) };
      })
    : [];
  const total = Number(raw.total);
  const listTotal = Number(raw.list_total);
  if (nights.length === 0 || !Number.isFinite(total) || !Number.isFinite(listTotal) || nights.some((night) => !Number.isFinite(night.price) || !Number.isFinite(night.list))) {
    return { quote: null, error: 'unknown' };
  }
  return {
    quote: {
      nights,
      listTotal,
      total,
      maxUnitPrice: Number(raw.max_unit_price) || 0,
      couponCode: typeof raw.coupon_code === 'string' ? raw.coupon_code : null,
      couponAmount: Number(raw.coupon_amount) || 0,
      couponError: typeof raw.coupon_error === 'string' ? raw.coupon_error : null,
    },
    error: null,
  };
}

/**
 * Clean a coupon code typed by a customer.
 * @param value raw text
 * @returns upper-case code, or "" when it cannot be a code
 */
export function couponCode(value: unknown): string {
  const code = String(value ?? '').trim().toUpperCase();
  return /^[A-Z0-9]{4,20}$/.test(code) ? code : '';
}

/** What a booking saved against the normal price. */
export interface Saving {
  /** Normal price of the nights, null when the booking has no record of it. */
  list: number | null;
  /** Promotions and company discount. */
  discount: number;
  coupon: number;
}

/**
 * Work out what a booking saved from its nights.
 * @param priceTotal amount to pay
 * @param couponAmount coupon discount of the booking
 * @param nights rows of booking_nights
 * @returns the parts; all zero when the booking predates discounts
 */
export function saving(priceTotal: number, couponAmount: number, nights: { list_price: number | null }[]): Saving {
  if (nights.length === 0 || nights.some((night) => night.list_price === null)) return { list: null, discount: 0, coupon: 0 };
  const list = nights.reduce((sum, night) => sum + Number(night.list_price), 0);
  const coupon = Math.min(Math.max(couponAmount, 0), Math.max(list - priceTotal, 0));
  return { list, discount: Math.max(list - priceTotal - coupon, 0), coupon };
}

/**
 * Profit of a booking.
 * @param priceTotal amount the customer pays
 * @param cost known cost of the booked nights
 * @returns profit in baht and as a percentage of the price, null when there is no cost
 */
export function margin(priceTotal: number, cost: number | null): { profit: number; percent: number } | null {
  if (cost === null || cost <= 0) return null;
  const profit = priceTotal - cost;
  return { profit, percent: priceTotal > 0 ? Math.round((profit * 1000) / priceTotal) / 10 : 0 };
}
