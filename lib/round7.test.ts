import { describe, expect, it } from 'vitest';
import { codeFromError, messageFor } from './messages';
import { creditNoteSchema, taxBuyerSchema, taxSettingsSchema } from './schemas';
import { TAX_COLUMNS, bahtText, money, remaining, splitVat, taxIdText, taxTotals, toTaxDocument, type TaxDocument } from './tax';

/**
 * Build a tax document for tests.
 * @param fields fields that differ from the default invoice of 1,070 baht
 * @returns the document
 */
function doc(fields: Partial<TaxDocument>): TaxDocument {
  return {
    id: 1,
    kind: 'invoice',
    number: 'INV2026-000001',
    booking_id: 5,
    ref_id: null,
    issue_date: '2026-12-25',
    issued_by: 'Ops',
    seller_name: 'S',
    seller_tax_id: '0105561000001',
    seller_branch: 'สำนักงานใหญ่',
    seller_address: 'A',
    seller_phone: '',
    buyer_name: 'B',
    buyer_tax_id: '0105500000001',
    buyer_branch: null,
    buyer_address: 'A',
    description: 'D',
    vat_rate: 7,
    total: 1070,
    vat: 70,
    net: 1000,
    reason: null,
    ...fields,
  };
}

describe('VAT taken out of a VAT-included amount', () => {
  it('matches the database rounding', () => {
    expect(splitVat(1070, 7)).toEqual({ net: 1000, vat: 70 });
    expect(splitVat(999, 7)).toEqual({ net: 933.64, vat: 65.36 });
    expect(splitVat(321, 7)).toEqual({ net: 300, vat: 21 });
    expect(splitVat(1, 7)).toEqual({ net: 0.93, vat: 0.07 });
    expect(splitVat(500, 0)).toEqual({ net: 500, vat: 0 });
    expect(splitVat(1000, 7.5)).toEqual({ net: 930.23, vat: 69.77 });
  });
  it('always sums back to the total', () => {
    for (let total = 1; total <= 3000; total += 7) {
      const { net, vat } = splitVat(total, 7);
      expect(Math.round((net + vat) * 100)).toBe(total * 100);
    }
  });
});

describe('amounts in Thai words', () => {
  it('reads whole baht', () => {
    expect(bahtText(0)).toBe('ศูนย์บาทถ้วน');
    expect(bahtText(1)).toBe('หนึ่งบาทถ้วน');
    expect(bahtText(10)).toBe('สิบบาทถ้วน');
    expect(bahtText(11)).toBe('สิบเอ็ดบาทถ้วน');
    expect(bahtText(20)).toBe('ยี่สิบบาทถ้วน');
    expect(bahtText(21)).toBe('ยี่สิบเอ็ดบาทถ้วน');
    expect(bahtText(101)).toBe('หนึ่งร้อยเอ็ดบาทถ้วน');
    expect(bahtText(110)).toBe('หนึ่งร้อยสิบบาทถ้วน');
    expect(bahtText(1070)).toBe('หนึ่งพันเจ็ดสิบบาทถ้วน');
    expect(bahtText(12345)).toBe('หนึ่งหมื่นสองพันสามร้อยสี่สิบห้าบาทถ้วน');
    expect(bahtText(1000000)).toBe('หนึ่งล้านบาทถ้วน');
    expect(bahtText(1000001)).toBe('หนึ่งล้านหนึ่งบาทถ้วน');
    expect(bahtText(21000011)).toBe('ยี่สิบเอ็ดล้านสิบเอ็ดบาทถ้วน');
  });
  it('reads satang and guards odd input', () => {
    expect(bahtText(65.36)).toBe('หกสิบห้าบาทสามสิบหกสตางค์');
    expect(bahtText(0.5)).toBe('ห้าสิบสตางค์');
    expect(bahtText(100.01)).toBe('หนึ่งร้อยบาทหนึ่งสตางค์');
    expect(bahtText(-5)).toBe('ศูนย์บาทถ้วน');
  });
});

describe('document helpers', () => {
  it('formats money and tax ids', () => {
    expect(money(1234.5)).toBe('1,234.50');
    expect(money(-70)).toBe('-70.00');
    expect(taxIdText('0105561000001')).toBe('0-1055-61000-00-1');
    expect(taxIdText('123')).toBe('123');
  });
  it('turns database rows into documents', () => {
    const row = toTaxDocument({ ...doc({}), vat_rate: '7.00', vat: '65.36', net: '933.64', total: 999 });
    expect(row.vat_rate).toBe(7);
    expect(row.vat).toBe(65.36);
    expect(row.net).toBe(933.64);
    expect(row.total).toBe(999);
    expect(TAX_COLUMNS).toContain('buyer_tax_id');
  });
  it('works out what an invoice still holds', () => {
    const invoice = doc({});
    const credit = doc({ id: 2, kind: 'credit', ref_id: 1, total: 321, vat: 21, net: 300, reason: 'x' });
    const other = doc({ id: 3, kind: 'credit', ref_id: 9, total: 100, vat: 6.54, net: 93.46, reason: 'x' });
    expect(remaining(invoice, [invoice])).toBe(1070);
    expect(remaining(invoice, [invoice, credit, other])).toBe(749);
  });
  it('sums a month: invoices minus credit notes', () => {
    const list = [doc({}), doc({ id: 2, total: 999, vat: 65.36, net: 933.64 }), doc({ id: 3, kind: 'credit', ref_id: 1, total: 321, vat: 21, net: 300, reason: 'x' })];
    expect(taxTotals(list)).toEqual({ net: 1633.64, vat: 114.36, total: 1748 });
    expect(taxTotals([])).toEqual({ net: 0, vat: 0, total: 0 });
  });
});

describe('tax forms', () => {
  const seller = { seller_name: ' บริษัท ผู้ขาย จำกัด ', seller_tax_id: '0-1055-61000-00-1', seller_branch: 'สำนักงานใหญ่', seller_address: '99 ถนน', seller_phone: '', vat_rate: '7', invoice_prefix: 'inv', credit_prefix: 'cn' };
  it('accepts seller details and tidies them', () => {
    expect(taxSettingsSchema.parse(seller)).toMatchObject({ seller_name: 'บริษัท ผู้ขาย จำกัด', seller_tax_id: '0105561000001', vat_rate: 7, invoice_prefix: 'INV', credit_prefix: 'CN' });
  });
  it('refuses bad seller details', () => {
    expect(taxSettingsSchema.safeParse({ ...seller, seller_tax_id: '12345' }).success).toBe(false);
    expect(taxSettingsSchema.safeParse({ ...seller, seller_name: ' ' }).success).toBe(false);
    expect(taxSettingsSchema.safeParse({ ...seller, seller_address: '' }).success).toBe(false);
    expect(taxSettingsSchema.safeParse({ ...seller, credit_prefix: 'INV' }).success).toBe(false);
    expect(taxSettingsSchema.safeParse({ ...seller, invoice_prefix: 'IN1' }).success).toBe(false);
    expect(taxSettingsSchema.safeParse({ ...seller, vat_rate: '31' }).success).toBe(false);
    expect(taxSettingsSchema.safeParse({ ...seller, vat_rate: '7.123' }).success).toBe(false);
    expect(taxSettingsSchema.safeParse({ ...seller, vat_rate: '7.5' }).success).toBe(true);
  });
  it('checks buyer details and credit notes', () => {
    expect(taxBuyerSchema.parse({ booking_id: '8', tax_name: ' นาย ก ', tax_id: '1 1017 00230 70 5', tax_branch: '', tax_address: '1 ถนน' })).toEqual({ booking_id: 8, tax_name: 'นาย ก', tax_id: '1101700230705', tax_branch: '', tax_address: '1 ถนน' });
    expect(taxBuyerSchema.safeParse({ booking_id: '8', tax_name: '', tax_id: '1101700230705', tax_branch: '', tax_address: '1' }).success).toBe(false);
    expect(taxBuyerSchema.safeParse({ booking_id: '8', tax_name: 'ก', tax_id: '11017', tax_branch: '', tax_address: '1' }).success).toBe(false);
    expect(creditNoteSchema.parse({ booking_id: '8', invoice_id: '3', amount: '321', reason: ' ลดราคา ' })).toEqual({ booking_id: 8, invoice_id: 3, amount: 321, reason: 'ลดราคา' });
    expect(creditNoteSchema.safeParse({ booking_id: '8', invoice_id: '3', amount: '0', reason: 'x' }).success).toBe(false);
    expect(creditNoteSchema.safeParse({ booking_id: '8', invoice_id: '3', amount: '10.5', reason: 'x' }).success).toBe(false);
    expect(creditNoteSchema.safeParse({ booking_id: '8', invoice_id: '3', amount: '10', reason: ' ' }).success).toBe(false);
  });
  it('has a message for every tax code', () => {
    for (const code of ['tax/not-ready', 'tax/not-paid', 'tax/no-buyer', 'tax/already-issued', 'tax/invalid-amount', 'tax/invalid-input', 'tax/not-found', 'tax/immutable']) {
      expect(codeFromError(code)).toBe(code);
      expect(messageFor(code)).not.toBe(messageFor('unknown'));
    }
  });
});
