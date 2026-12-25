import { describe, expect, it } from 'vitest';
import { inboxAudience, inboxTitle } from './inbox-text';
import { DEFAULT_RULES, EVENT_IDS, defaultTemplates } from './notify-text';
import { PAYMENT, isSlipPath, payStep, validThaiId, vatParts } from './payment-text';
import { crc16, maskPromptPay, promptPayKind, promptPayPayload } from './promptpay';
import { findBookingSchema, paymentReviewSchema, paymentSettingsSchema, publicBookingSchema, publicKeySchema, templateSchema } from './schemas';

/**
 * Split an EMV payload into its top-level fields.
 * @param payload payload text
 * @returns field id to value
 */
function fields(payload: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < payload.length; ) {
    const length = Number(payload.slice(i + 2, i + 4));
    out[payload.slice(i, i + 2)] = payload.slice(i + 4, i + 4 + length);
    i += 4 + length;
  }
  return out;
}

describe('PromptPay payload', () => {
  it('computes CRC-16/CCITT-FALSE', () => {
    expect(crc16('123456789')).toBe('29B1');
    expect(crc16('')).toBe('FFFF');
  });
  it('tells the kind of id', () => {
    expect(promptPayKind('0812345678')).toBe('mobile');
    expect(promptPayKind('0105540000001')).toBe('tax');
    expect(promptPayKind('004999000288505')).toBe('ewallet');
    expect(promptPayKind('021234567')).toBeNull();
    expect(promptPayKind('08123456789')).toBeNull();
    expect(promptPayKind('08-1234567')).toBeNull();
  });
  it('builds a one-time QR for a mobile number with the amount', () => {
    const payload = promptPayPayload('0812345678', 1234.5) as string;
    expect(payload.startsWith('000201010212')).toBe(true);
    const top = fields(payload);
    expect(top['00']).toBe('01');
    expect(top['01']).toBe('12');
    expect(fields(top['29'] as string)).toEqual({ '00': 'A000000677010111', '01': '0066812345678' });
    expect(top['58']).toBe('TH');
    expect(top['53']).toBe('764');
    expect(top['54']).toBe('1234.50');
    expect(top['63']).toBe(crc16(payload.slice(0, -4)));
    expect(payload).toMatch(/6304[0-9A-F]{4}$/);
  });
  it('uses the tax id and e-wallet fields', () => {
    expect(fields(fields(promptPayPayload('0105540000001', 600) as string)['29'] as string)['02']).toBe('0105540000001');
    expect(fields(fields(promptPayPayload('004999000288505', 600) as string)['29'] as string)['03']).toBe('004999000288505');
  });
  it('refuses a bad id or amount', () => {
    expect(promptPayPayload('12345', 100)).toBeNull();
    expect(promptPayPayload('0812345678', 0)).toBeNull();
    expect(promptPayPayload('0812345678', -5)).toBeNull();
    expect(promptPayPayload('0812345678', Number.NaN)).toBeNull();
    expect(promptPayPayload('0812345678', 10_000_000)).toBeNull();
  });
  it('hides part of the id', () => {
    expect(maskPromptPay('0812345678')).toBe('081-xxx-5678');
    expect(maskPromptPay('0105540000001')).toBe('0-1055-xxxxx-00-1');
    expect(maskPromptPay('004999000288505')).toBe('0049xxxxxxx8505');
    expect(maskPromptPay('x')).toBe('');
  });
});

describe('payment rules', () => {
  const later = '2027-01-01T10:00:00Z';
  const now = new Date('2027-01-01T09:00:00Z');
  it('picks the next step for the customer', () => {
    expect(payStep('awaiting', 'pending', later, now)).toBe('pay');
    expect(payStep('awaiting', 'pending', '2027-01-01T08:59:00Z', now)).toBe('closed');
    expect(payStep('submitted', 'pending', '2027-01-01T08:00:00Z', now)).toBe('wait');
    expect(payStep('paid', 'confirmed', later, now)).toBe('done');
    expect(payStep('paid', 'checked_out', later, now)).toBe('done');
    expect(payStep('paid', 'cancelled', later, now)).toBe('closed');
    expect(payStep('awaiting', 'cancelled', later, now)).toBe('closed');
    expect(payStep('expired', 'cancelled', later, now)).toBe('closed');
    expect(payStep('refund_due', 'cancelled_fee_50', later, now)).toBe('closed');
    expect(payStep('void', 'pending', later, now)).toBe('closed');
  });
  it('has a label for every payment state', () => {
    expect(Object.keys(PAYMENT)).toHaveLength(7);
    expect(PAYMENT.submitted.label).toBe('รอตรวจสลิป');
  });
  it('splits VAT out of a price that includes it', () => {
    expect(vatParts(1070)).toEqual({ net: 1000, vat: 70 });
    expect(vatParts(600)).toEqual({ net: 560.75, vat: 39.25 });
    expect(vatParts(0)).toEqual({ net: 0, vat: 0 });
    const parts = vatParts(2399);
    expect(Math.round((parts.net + parts.vat) * 100)).toBe(239900);
  });
  it('checks the check digit of a 13 digit id', () => {
    expect(validThaiId('1101700230705')).toBe(false);
    expect(validThaiId('1234567890121')).toBe(true);
    expect(validThaiId('1234567890123')).toBe(false);
    expect(validThaiId('123456789012')).toBe(false);
    expect(validThaiId('12345678901ab')).toBe(false);
  });
  it('recognises slip paths', () => {
    expect(isSlipPath('bookings/12/slip-0b1d2c3e-1111-2222-3333-444455556666.webp')).toBe(true);
    expect(isSlipPath('bookings/12/in-0b1d2c3e-1111-2222-3333-444455556666.webp')).toBe(false);
    expect(isSlipPath('../bookings/12/slip-0b1d2c3e-1111-2222-3333-444455556666.webp')).toBe(false);
    expect(isSlipPath(null)).toBe(false);
  });
});

describe('slip events', () => {
  it('have rules, wording and a bell line', () => {
    expect(EVENT_IDS).toContain('slip');
    expect(EVENT_IDS).toContain('slipfail');
    expect(DEFAULT_RULES.slip.admin.email).toBe(true);
    expect(DEFAULT_RULES.slipfail.guest).toEqual({ email: true, sms: true });
    expect(defaultTemplates().slipfail.sms.body).toContain('{รหัสจอง}');
    expect(inboxAudience('slip', 'member')).toBe('staff');
    expect(inboxAudience('slipfail', 'staff')).toBeNull();
    expect(inboxTitle('slip', 'staff')).toBe('ลูกค้าแจ้งชำระเงิน รอตรวจสลิป');
    expect(templateSchema.safeParse({ event: 'slip', channel: 'sms', subject: '', body: 'x' }).success).toBe(true);
  });
});

describe('public booking schemas', () => {
  const base = {
    room_id: '5', check_in: '2027-01-05', check_out: '2027-01-07', units: '1', adults: '2', children: '0',
    guest_name: ' สมชาย ใจดี ', guest_phone: '081-234-5678', guest_email: ' Somchai@Example.test ',
    want_tax: '', tax_name: '', tax_id: '', tax_branch: '', tax_address: '', accept: 'on',
  };
  it('normalises the contact', () => {
    const parsed = publicBookingSchema.parse(base);
    expect(parsed).toMatchObject({ guest_name: 'สมชาย ใจดี', guest_phone: '0812345678', guest_email: 'somchai@example.test', want_tax: false, units: 1 });
  });
  it('needs the consent, a mobile number, an e-mail and at most five rooms', () => {
    expect(publicBookingSchema.safeParse({ ...base, accept: '' }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...base, guest_phone: '02-123-4567' }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...base, guest_email: 'nope' }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...base, guest_name: '  ' }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...base, units: '6' }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...base, check_in: '2027-02-30' }).success).toBe(false);
  });
  it('needs complete tax invoice data only when asked for', () => {
    const tax = { ...base, want_tax: 'on', tax_name: 'บริษัท ตัวอย่าง จำกัด', tax_id: '1-2345-67890-12-1', tax_branch: 'สำนักงานใหญ่', tax_address: '1 ถนนตัวอย่าง กรุงเทพฯ 10110' };
    expect(publicBookingSchema.parse(tax)).toMatchObject({ want_tax: true, tax_id: '1234567890121' });
    expect(publicBookingSchema.safeParse({ ...tax, tax_id: '1234567890123' }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...tax, tax_name: '' }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...tax, tax_address: '' }).success).toBe(false);
    expect(publicBookingSchema.safeParse({ ...base, tax_id: 'junk' }).success).toBe(true);
  });
  it('checks the key, the lookup, the settings and the review', () => {
    const token = 'a'.repeat(64);
    expect(publicKeySchema.safeParse({ booking_id: '7', token }).success).toBe(true);
    expect(publicKeySchema.safeParse({ booking_id: '7', token: 'A'.repeat(64) }).success).toBe(false);
    expect(publicKeySchema.safeParse({ booking_id: '7', token: 'a'.repeat(63) }).success).toBe(false);
    expect(findBookingSchema.safeParse({ code: '20270105/123', contact: '0812345678' }).success).toBe(true);
    expect(findBookingSchema.safeParse({ code: "20270105/1' or 1=1", contact: '0812345678' }).success).toBe(false);
    expect(findBookingSchema.safeParse({ code: '20270105/123', contact: 'a' }).success).toBe(false);
    expect(paymentSettingsSchema.parse({ promptpay_id: '081-234-5678', promptpay_name: ' บริษัท ตัวอย่าง ', pay_minutes: '60' })).toEqual({ promptpay_id: '0812345678', promptpay_name: 'บริษัท ตัวอย่าง', pay_minutes: 60 });
    expect(paymentSettingsSchema.safeParse({ promptpay_id: '1234567890121', promptpay_name: 'A', pay_minutes: '15' }).success).toBe(true);
    expect(paymentSettingsSchema.safeParse({ promptpay_id: '1234567890123', promptpay_name: 'A', pay_minutes: '15' }).success).toBe(false);
    expect(paymentSettingsSchema.safeParse({ promptpay_id: '021234567', promptpay_name: 'A', pay_minutes: '60' }).success).toBe(false);
    expect(paymentSettingsSchema.safeParse({ promptpay_id: '0812345678', promptpay_name: '', pay_minutes: '60' }).success).toBe(false);
    expect(paymentSettingsSchema.safeParse({ promptpay_id: '0812345678', promptpay_name: 'A', pay_minutes: '5' }).success).toBe(false);
    expect(paymentReviewSchema.safeParse({ booking_id: '1', action: 'approve', note: '' }).success).toBe(true);
    expect(paymentReviewSchema.safeParse({ booking_id: '1', action: 'delete', note: '' }).success).toBe(false);
  });
});
