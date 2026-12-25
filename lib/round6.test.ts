import { describe, expect, it } from 'vitest';
import { codeFromError, messageFor } from './messages';
import { amountLabel, couponCode, margin, parseQuote, pickMarkup, pricePart, saving, toAmount, withMarkup } from './price-rules';
import { bookingSchema, companyDiscountSchema, couponSchema, markupSchema, priceItemSchema, promotionSchema, publicBookingSchema, roomCostSchema } from './schemas';

describe('markup and discount amounts', () => {
  it('adds baht or a percentage, rounding half up like the database', () => {
    expect(pricePart(1000, { kind: 'baht', value: 150 })).toBe(150);
    expect(pricePart(1000, { kind: 'percent', value: 15 })).toBe(150);
    expect(pricePart(333, { kind: 'percent', value: 10 })).toBe(33);
    expect(pricePart(335, { kind: 'percent', value: 10 })).toBe(34);
    expect(pricePart(1000, null)).toBe(0);
    expect(withMarkup(800, { kind: 'percent', value: 25 })).toBe(1000);
    expect(withMarkup(800, { kind: 'baht', value: 200 })).toBe(1000);
    expect(withMarkup(800, null)).toBe(800);
  });
  it('picks the most specific markup', () => {
    const room = { kind: 'baht' as const, value: 50 };
    const hotel = { kind: 'percent' as const, value: 20 };
    const global = { kind: 'percent' as const, value: 10 };
    expect(pickMarkup(room, hotel, global)).toEqual({ amount: room, from: 'room' });
    expect(pickMarkup(null, hotel, global)).toEqual({ amount: hotel, from: 'hotel' });
    expect(pickMarkup(null, null, global)).toEqual({ amount: global, from: 'global' });
    expect(pickMarkup(null, null, null)).toEqual({ amount: null, from: 'global' });
  });
  it('labels and reads amounts', () => {
    expect(amountLabel({ kind: 'percent', value: 15 })).toBe('15%');
    expect(amountLabel({ kind: 'baht', value: 1500 })).toBe('1,500 บาท');
    expect(amountLabel(null)).toBe('-');
    expect(toAmount('baht', '200')).toEqual({ kind: 'baht', value: 200 });
    expect(toAmount('percent', 5)).toEqual({ kind: 'percent', value: 5 });
    expect(toAmount(null, 0)).toBeNull();
    expect(toAmount('other', 5)).toBeNull();
    expect(toAmount('baht', 'x')).toBeNull();
  });
});

describe('quote from the database', () => {
  const raw = {
    nights: [
      { night: '2027-01-05', list: 1000, price: 850 },
      { night: '2027-01-06', list: 1000, price: 850 },
    ],
    list_total: 2000,
    total: 1700,
    max_unit_price: 900,
    coupon_code: 'NEWYEAR',
    coupon_amount: 100,
    coupon_error: null,
  };
  it('reads a quote', () => {
    const { quote, error } = parseQuote(raw);
    expect(error).toBeNull();
    expect(quote).toMatchObject({ listTotal: 2000, total: 1700, maxUnitPrice: 900, couponCode: 'NEWYEAR', couponAmount: 100, couponError: null });
    expect(quote?.nights).toHaveLength(2);
  });
  it('keeps the reason a coupon was refused', () => {
    expect(parseQuote({ ...raw, coupon_code: null, coupon_amount: 0, coupon_error: 'coupon/expired' }).quote?.couponError).toBe('coupon/expired');
  });
  it('passes on an error and refuses junk', () => {
    expect(parseQuote({ error: 'booking/no-price' })).toEqual({ quote: null, error: 'booking/no-price' });
    expect(parseQuote(null)).toEqual({ quote: null, error: 'unknown' });
    expect(parseQuote('x')).toEqual({ quote: null, error: 'unknown' });
    expect(parseQuote({ nights: [], total: 0, list_total: 0 }).quote).toBeNull();
    expect(parseQuote({ nights: [{ night: 'a', list: 'x', price: 1 }], total: 1, list_total: 1 }).quote).toBeNull();
    expect(parseQuote({ nights: [null], total: 1, list_total: 1 }).quote).toBeNull();
    expect(parseQuote({ nights: 'x', total: 1, list_total: 1 }).quote).toBeNull();
  });
});

describe('coupon code and savings', () => {
  it('cleans a typed code', () => {
    expect(couponCode(' newyear10 ')).toBe('NEWYEAR10');
    expect(couponCode('abc')).toBe('');
    expect(couponCode("A' OR 1=1")).toBe('');
    expect(couponCode(null)).toBe('');
  });
  it('splits what a booking saved', () => {
    expect(saving(1600, 100, [{ list_price: 1000 }, { list_price: 1000 }])).toEqual({ list: 2000, discount: 300, coupon: 100 });
    expect(saving(2000, 0, [{ list_price: 1000 }, { list_price: 1000 }])).toEqual({ list: 2000, discount: 0, coupon: 0 });
    expect(saving(1900, 500, [{ list_price: 1000 }, { list_price: 1000 }])).toEqual({ list: 2000, discount: 0, coupon: 100 });
    expect(saving(1600, 0, [{ list_price: 1000 }, { list_price: null }])).toEqual({ list: null, discount: 0, coupon: 0 });
    expect(saving(1600, 0, [])).toEqual({ list: null, discount: 0, coupon: 0 });
  });
  it('works out the margin', () => {
    expect(margin(1000, 800)).toEqual({ profit: 200, percent: 20 });
    expect(margin(700, 800)).toEqual({ profit: -100, percent: -14.3 });
    expect(margin(1000, null)).toBeNull();
    expect(margin(1000, 0)).toBeNull();
    expect(margin(0, 100)).toEqual({ profit: -100, percent: 0 });
  });
  it('has a message for every coupon error', () => {
    for (const code of ['coupon/not-found', 'coupon/expired', 'coupon/wrong-channel', 'coupon/min-total', 'coupon/used-up']) {
      expect(codeFromError(code)).toBe(code);
      expect(messageFor(code)).not.toBe(messageFor('unknown'));
    }
  });
});

describe('pricing schemas', () => {
  it('checks a markup', () => {
    expect(markupSchema.parse({ scope: 'global', hotel_id: '', room_id: '', kind: 'percent', value: '15' })).toMatchObject({ kind: 'percent', value: 15, hotel_id: null });
    expect(markupSchema.safeParse({ scope: 'global', hotel_id: '', room_id: '', kind: 'inherit', value: '' }).success).toBe(false);
    expect(markupSchema.safeParse({ scope: 'global', hotel_id: '', room_id: '', kind: 'percent', value: '501' }).success).toBe(false);
    expect(markupSchema.safeParse({ scope: 'global', hotel_id: '', room_id: '', kind: 'baht', value: '-1' }).success).toBe(false);
    expect(markupSchema.safeParse({ scope: 'hotel', hotel_id: '', room_id: '', kind: 'baht', value: '100' }).success).toBe(false);
    expect(markupSchema.parse({ scope: 'hotel', hotel_id: '7', room_id: '', kind: 'inherit', value: '' })).toMatchObject({ hotel_id: 7, value: 0 });
    expect(markupSchema.safeParse({ scope: 'room', hotel_id: '7', room_id: '', kind: 'baht', value: '100' }).success).toBe(false);
    expect(markupSchema.safeParse({ scope: 'room', hotel_id: '7', room_id: '9', kind: 'baht', value: '100' }).success).toBe(true);
  });
  it('checks room costs', () => {
    expect(roomCostSchema.parse({ hotel_id: '1', room_id: '2', costs: ['500', '', '0', '500', '600', '700', '700'] }).costs).toEqual([500, 0, 0, 500, 600, 700, 700]);
    expect(roomCostSchema.safeParse({ hotel_id: '1', room_id: '2', costs: ['500'] }).success).toBe(false);
    expect(roomCostSchema.safeParse({ hotel_id: '1', room_id: '2', costs: ['-1', '', '', '', '', '', ''] }).success).toBe(false);
    expect(roomCostSchema.safeParse({ hotel_id: '1', room_id: '2', costs: ['1.5', '', '', '', '', '', ''] }).success).toBe(false);
  });
  it('checks a promotion', () => {
    const base = { name: ' สงกรานต์ ', hotel_id: '', room_id: '', date_from: '2027-04-10', date_to: '2027-04-16', kind: 'percent', value: '20', audience: 'all' };
    expect(promotionSchema.parse(base)).toMatchObject({ name: 'สงกรานต์', hotel_id: null, value: 20 });
    expect(promotionSchema.safeParse({ ...base, date_to: '2027-04-09' }).success).toBe(false);
    expect(promotionSchema.safeParse({ ...base, value: '91' }).success).toBe(false);
    expect(promotionSchema.safeParse({ ...base, value: '0' }).success).toBe(false);
    expect(promotionSchema.safeParse({ ...base, kind: 'baht', value: '300' }).success).toBe(true);
    expect(promotionSchema.safeParse({ ...base, name: ' ' }).success).toBe(false);
    expect(promotionSchema.safeParse({ ...base, room_id: '5' }).success).toBe(false);
    expect(promotionSchema.safeParse({ ...base, hotel_id: '3', room_id: '5' }).success).toBe(true);
    expect(promotionSchema.safeParse({ ...base, audience: 'vip' }).success).toBe(false);
  });
  it('checks a coupon', () => {
    const base = { code: ' newyear ', kind: 'baht', value: '100', audience: 'public', valid_from: '2027-01-01', valid_to: '2027-01-31', max_uses: '', min_total: '', note: '' };
    expect(couponSchema.parse(base)).toMatchObject({ code: 'NEWYEAR', max_uses: null, min_total: 0 });
    expect(couponSchema.safeParse({ ...base, code: 'ab' }).success).toBe(false);
    expect(couponSchema.safeParse({ ...base, code: 'NEW YEAR' }).success).toBe(false);
    expect(couponSchema.safeParse({ ...base, kind: 'percent', value: '95' }).success).toBe(false);
    expect(couponSchema.safeParse({ ...base, valid_to: '2026-12-31' }).success).toBe(false);
    expect(couponSchema.safeParse({ ...base, max_uses: '0' }).success).toBe(false);
    expect(couponSchema.parse({ ...base, max_uses: '10', min_total: '500' })).toMatchObject({ max_uses: 10, min_total: 500 });
  });
  it('checks a company discount and a switch', () => {
    expect(companyDiscountSchema.parse({ company_id: '3', kind: 'none', value: '' })).toMatchObject({ kind: 'none', value: 0 });
    expect(companyDiscountSchema.safeParse({ company_id: '3', kind: 'percent', value: '0' }).success).toBe(false);
    expect(companyDiscountSchema.safeParse({ company_id: '3', kind: 'percent', value: '91' }).success).toBe(false);
    expect(companyDiscountSchema.safeParse({ company_id: '3', kind: 'baht', value: '50' }).success).toBe(true);
    expect(priceItemSchema.parse({ id: '4', active: 'on' })).toEqual({ id: 4, active: true });
    expect(priceItemSchema.parse({ id: '4', active: '' })).toEqual({ id: 4, active: false });
    expect(priceItemSchema.safeParse({ id: 'x', active: '' }).success).toBe(false);
  });
  it('takes a coupon with a booking', () => {
    const member = { room_id: '5', check_in: '2027-01-05', check_out: '2027-01-07', units: '1', adults: '2', children: '0', guest_name: 'A', guest_phone: '' };
    expect(bookingSchema.parse(member).coupon).toBe('');
    expect(bookingSchema.parse({ ...member, coupon: ' save10 ' }).coupon).toBe('SAVE10');
    expect(bookingSchema.safeParse({ ...member, coupon: 'A;B' }).success).toBe(false);
    const guest = { ...member, guest_phone: '0812345678', guest_email: 'a@b.test', want_tax: '', tax_name: '', tax_id: '', tax_branch: '', tax_address: '', accept: 'on' };
    expect(publicBookingSchema.parse({ ...guest, coupon: 'save10' }).coupon).toBe('SAVE10');
    expect(publicBookingSchema.parse(guest).coupon).toBe('');
  });
});

describe('hotel accounts', () => {
  it('checks a cost plan keyed by a hotel', async () => {
    const { hotelBlockSchema, hotelCostSchema, hotelUserSchema } = await import('./schemas');
    const week = ['600', '600', '600', '600', '600', '800', '800'];
    expect(hotelCostSchema.parse({ room_id: '5', cost_id: '', valid_from: '', valid_to: '', costs: week })).toMatchObject({ cost_id: null, costs: [600, 600, 600, 600, 600, 800, 800] });
    expect(hotelCostSchema.safeParse({ room_id: '5', cost_id: '', valid_from: '', valid_to: '', costs: ['', '', '', '', '', '', ''] }).success).toBe(true);
    expect(hotelCostSchema.safeParse({ room_id: '5', cost_id: '', valid_from: '2027-04-10', valid_to: '', costs: week }).success).toBe(false);
    expect(hotelCostSchema.safeParse({ room_id: '5', cost_id: '', valid_from: '2027-04-10', valid_to: '2027-04-09', costs: week }).success).toBe(false);
    expect(hotelCostSchema.safeParse({ room_id: '5', cost_id: '', valid_from: '2027-04-10', valid_to: '2027-04-16', costs: ['', '', '', '', '', '', ''] }).success).toBe(false);
    expect(hotelCostSchema.safeParse({ room_id: '5', cost_id: '9', valid_from: '2027-04-10', valid_to: '2027-04-16', costs: week }).success).toBe(true);
    expect(hotelCostSchema.safeParse({ room_id: '5', cost_id: '', valid_from: '', valid_to: '', costs: ['600'] }).success).toBe(false);
    expect(hotelCostSchema.safeParse({ room_id: 'x', cost_id: '', valid_from: '', valid_to: '', costs: week }).success).toBe(false);
    expect(hotelBlockSchema.safeParse({ room_id: '5', date_from: '2027-04-10', date_to: '2027-04-12', units: '2', note: '' }).success).toBe(true);
    expect(hotelBlockSchema.safeParse({ room_id: '5', date_from: '2027-04-10', date_to: '2027-04-09', units: '2', note: '' }).success).toBe(false);
    expect(hotelBlockSchema.safeParse({ room_id: '5', date_from: '2027-04-10', date_to: '2027-04-12', units: '0', note: '' }).success).toBe(false);
    expect(hotelUserSchema.parse({ hotel_id: '3', email: ' Front@Hotel.Test ', name: ' Front ' })).toEqual({ hotel_id: 3, email: 'front@hotel.test', name: 'Front' });
    expect(hotelUserSchema.safeParse({ hotel_id: '3', email: 'nope', name: 'A' }).success).toBe(false);
    expect(hotelUserSchema.safeParse({ hotel_id: '3', email: 'a@b.test', name: ' ' }).success).toBe(false);
  });
  it('shows a cost change under the staff bell', async () => {
    const { toInboxItems } = await import('./inbox-text');
    const items = toInboxItems(
      [
        { id: 9, created_at: '2027-01-02T03:00:00Z', event: 'cost', booking_id: null, hotel_id: 44, hotel: [{ name: 'โรงแรมตัวอย่าง' }], booking: null },
        { id: 8, created_at: '2027-01-01T03:00:00Z', event: 'new', booking_id: 5, booking: { code: '20270101/5', hotel: { name: 'A' } } },
      ],
      '2027-01-01T12:00:00Z',
      'staff',
    );
    expect(items[0]).toMatchObject({ id: 9, title: 'โรงแรมแก้ราคาทุน ราคาขายเปลี่ยนแล้ว', detail: 'โรงแรมตัวอย่าง', href: '/admin/hotels/44#cost-changes', unread: true });
    expect(items[1]).toMatchObject({ href: '/admin/bookings/5', unread: false });
  });
  it('has a message for every hotel error', () => {
    for (const code of ['hotel/not-hotel', 'hotel/room-not-found', 'cost/invalid-input', 'cost/overlap', 'cost/not-found', 'block/not-found', 'hotel-user/email-taken']) {
      expect(codeFromError(code)).toBe(code);
    }
  });
});
