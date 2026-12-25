/**
 * Tax invoices and credit notes: amounts, wording and the document shape.
 * Prices include VAT, so the tax is taken out of the total.
 */

export type TaxKind = 'invoice' | 'credit';

/** A tax document as stored. Amounts in baht; vat and net have satang. */
export interface TaxDocument {
  id: number;
  kind: TaxKind;
  number: string;
  booking_id: number;
  ref_id: number | null;
  issue_date: string;
  issued_by: string;
  seller_name: string;
  seller_tax_id: string;
  seller_branch: string;
  seller_address: string;
  seller_phone: string;
  buyer_name: string;
  buyer_tax_id: string;
  buyer_branch: string | null;
  buyer_address: string;
  description: string;
  vat_rate: number;
  total: number;
  vat: number;
  net: number;
  reason: string | null;
}

/** Columns to select for a {@link TaxDocument}. */
export const TAX_COLUMNS =
  'id, kind, number, booking_id, ref_id, issue_date, issued_by, seller_name, seller_tax_id, seller_branch, seller_address, seller_phone, buyer_name, buyer_tax_id, buyer_branch, buyer_address, description, vat_rate, total, vat, net, reason';

export const TAX_TITLE: Record<TaxKind, string> = { invoice: 'ใบเสร็จรับเงิน / ใบกำกับภาษี', credit: 'ใบลดหนี้' };
export const TAX_SHORT: Record<TaxKind, string> = { invoice: 'ใบกำกับภาษี', credit: 'ใบลดหนี้' };

/**
 * Turn a database row into a tax document (numeric columns arrive as text).
 * @param row row selected with {@link TAX_COLUMNS}
 * @returns the document with numbers as numbers
 */
export function toTaxDocument(row: Record<string, unknown>): TaxDocument {
  return { ...(row as unknown as TaxDocument), vat_rate: Number(row.vat_rate), total: Number(row.total), vat: Number(row.vat), net: Number(row.net) };
}

/**
 * Split a VAT-included amount into value and tax, the way the database does.
 * @param total amount including VAT, in baht
 * @param rate VAT rate in percent
 * @returns value before tax and the tax, both with two decimals
 */
export function splitVat(total: number, rate: number): { net: number; vat: number } {
  // Work in satang with integers; a rate has at most two decimals.
  const satang = Math.round(total * 100);
  const basis = Math.round(rate * 100);
  const vat = Math.floor((satang * basis * 2 + (10000 + basis)) / ((10000 + basis) * 2));
  return { net: (satang - vat) / 100, vat: vat / 100 };
}

/**
 * Amount with two decimals and thousands separators.
 * @param amount amount in baht
 * @returns text such as "1,234.50"
 */
export function money(amount: number): string {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Tax id in the printed grouping 0-0000-00000-00-0.
 * @param id 13 digits
 * @returns grouped text, or the input when it is not 13 digits
 */
export function taxIdText(id: string): string {
  return /^\d{13}$/.test(id) ? `${id[0]}-${id.slice(1, 5)}-${id.slice(5, 10)}-${id.slice(10, 12)}-${id[12]}` : id;
}

const DIGITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const PLACES = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'];

/**
 * Read a whole number below one million in Thai.
 * @param value 0 to 999999
 * @returns Thai words, empty for zero
 */
function readGroup(value: number): string {
  const digits = String(value);
  let words = '';
  for (let index = 0; index < digits.length; index += 1) {
    const digit = Number(digits[index]);
    const place = digits.length - index - 1;
    if (digit === 0) continue;
    if (place === 1 && digit === 1) words += 'สิบ';
    else if (place === 1 && digit === 2) words += 'ยี่สิบ';
    else if (place === 0 && digit === 1 && digits.length > 1) words += 'เอ็ด';
    else words += `${DIGITS[digit]}${PLACES[place]}`;
  }
  return words;
}

/**
 * Read a whole number in Thai, with "ล้าน" for each six digits.
 * @param value whole number, zero or more
 * @returns Thai words
 */
function readNumber(value: number): string {
  if (value === 0) return DIGITS[0] as string;
  const millions = Math.floor(value / 1_000_000);
  const rest = value % 1_000_000;
  return `${millions > 0 ? `${readNumber(millions)}ล้าน` : ''}${readGroup(rest)}`;
}

/**
 * Amount in Thai words as printed on receipts, e.g. "หนึ่งพันบาทถ้วน".
 * @param amount amount in baht, zero or more, at most two decimals
 * @returns Thai text of the amount
 */
export function bahtText(amount: number): string {
  const satangTotal = Math.round(Math.max(0, amount) * 100);
  const baht = Math.floor(satangTotal / 100);
  const satang = satangTotal % 100;
  if (satang === 0) return `${readNumber(baht)}บาทถ้วน`;
  return `${baht > 0 ? `${readNumber(baht)}บาท` : ''}${readNumber(satang)}สตางค์`;
}

/**
 * Amount of an invoice that credit notes have not taken back.
 * @param invoice the invoice
 * @param documents documents of the same booking
 * @returns remaining amount in baht
 */
export function remaining(invoice: TaxDocument, documents: TaxDocument[]): number {
  return invoice.total - documents.filter((item) => item.kind === 'credit' && item.ref_id === invoice.id).reduce((sum, item) => sum + item.total, 0);
}

/**
 * Sums of a list of documents for the VAT report: invoices minus credit notes.
 * @param documents documents of the period
 * @returns value, tax and total, credit notes counted as negative
 */
export function taxTotals(documents: TaxDocument[]): { net: number; vat: number; total: number } {
  let net = 0;
  let vat = 0;
  let total = 0;
  for (const item of documents) {
    const sign = item.kind === 'credit' ? -1 : 1;
    net += sign * Math.round(item.net * 100);
    vat += sign * Math.round(item.vat * 100);
    total += sign * item.total * 100;
  }
  return { net: net / 100, vat: vat / 100, total: total / 100 };
}
