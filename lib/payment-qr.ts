import QRCode from 'qrcode';
import { promptPayPayload } from './promptpay';

/**
 * Draw the PromptPay QR of an amount as an image address for an <img>.
 * @param id PromptPay id of the receiving account
 * @param amount amount in baht
 * @returns "data:image/svg+xml,..." or null when the id or amount is not valid
 */
export async function promptPayQr(id: string, amount: number): Promise<string | null> {
  const payload = promptPayPayload(id, amount);
  if (!payload) return null;
  const svg = await QRCode.toString(payload, { type: 'svg', errorCorrectionLevel: 'M', margin: 2, color: { dark: '#000000', light: '#ffffff' } });
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
