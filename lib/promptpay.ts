/**
 * PromptPay QR payload (EMVCo merchant-presented QR, Thai QR Payment).
 * Pure functions: the picture is drawn in payment-qr.ts.
 */

/** Kind of PromptPay id. */
export type PromptPayKind = 'mobile' | 'tax' | 'ewallet';

/**
 * Tell which kind of PromptPay id a value is.
 * @param id digits only
 * @returns the kind, or null when the value is not a PromptPay id
 */
export function promptPayKind(id: string): PromptPayKind | null {
  if (/^0[689]\d{8}$/.test(id)) return 'mobile';
  if (/^\d{13}$/.test(id)) return 'tax';
  if (/^\d{15}$/.test(id)) return 'ewallet';
  return null;
}

/**
 * One EMV field: two digit id, two digit length, value.
 * @param id field id
 * @param value field value
 * @returns encoded field
 */
function field(id: string, value: string): string {
  return `${id}${String(value.length).padStart(2, '0')}${value}`;
}

/**
 * CRC-16/CCITT-FALSE (polynomial 0x1021, start 0xFFFF) as four upper-case hex digits.
 * @param text ASCII text
 * @returns checksum
 */
export function crc16(text: string): string {
  let crc = 0xffff;
  for (let i = 0; i < text.length; i += 1) {
    crc ^= text.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Build the text of a PromptPay QR for a fixed amount, usable once.
 * @param id PromptPay id: mobile number (10 digits), tax or national id (13) or e-wallet id (15)
 * @param amount amount in baht, more than 0 and below 10 million
 * @returns payload text, or null when the id or amount is not valid
 */
export function promptPayPayload(id: string, amount: number): string | null {
  const kind = promptPayKind(id);
  if (!kind || !Number.isFinite(amount) || amount <= 0 || amount >= 10_000_000) return null;
  const target = kind === 'mobile' ? field('01', `0066${id.slice(1)}`) : kind === 'tax' ? field('02', id) : field('03', id);
  const body =
    field('00', '01') +
    field('01', '12') +
    field('29', field('00', 'A000000677010111') + target) +
    field('58', 'TH') +
    field('53', '764') +
    field('54', amount.toFixed(2)) +
    '6304';
  return body + crc16(body);
}

/**
 * Show a PromptPay id with part of it hidden.
 * @param id PromptPay id
 * @returns for example "081-xxx-5678" or "0-1055-xxxxx-12-3"
 */
export function maskPromptPay(id: string): string {
  const kind = promptPayKind(id);
  if (kind === 'mobile') return `${id.slice(0, 3)}-xxx-${id.slice(6)}`;
  if (kind === 'tax') return `${id.slice(0, 1)}-${id.slice(1, 5)}-xxxxx-${id.slice(10, 12)}-${id.slice(12)}`;
  if (kind === 'ewallet') return `${id.slice(0, 4)}xxxxxxx${id.slice(11)}`;
  return '';
}
