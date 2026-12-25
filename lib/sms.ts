/**
 * Sends SMS through the ThaiBulkSMS HTTP API v2: a form POST with HTTP Basic
 * authentication (API key as user name, API secret as password).
 */

const SMS_URL = 'https://api-v2.thaibulksms.com/sms';

/** Account used to send. */
export interface SmsConfig {
  apiKey: string;
  apiSecret: string;
  sender: string;
}

/** Outcome of one send. "detail" is a short code, never the message or the number. */
export type SmsResult = { ok: true; credit: number | null } | { ok: false; detail: string };

/**
 * Send one SMS to one number.
 * @param config provider account
 * @param to mobile number, ten digits
 * @param message text to send
 * @param fetcher fetch implementation, replaced in tests
 * @returns ok with the credit left, or a failure code
 */
export async function sendSms(config: SmsConfig, to: string, message: string, fetcher: typeof fetch = fetch): Promise<SmsResult> {
  if (!config.apiKey || !config.apiSecret || !config.sender) return { ok: false, detail: 'not-configured' };
  try {
    const response = await fetcher(SMS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
        Authorization: `Basic ${Buffer.from(`${config.apiKey}:${config.apiSecret}`).toString('base64')}`,
      },
      body: new URLSearchParams({ msisdn: to, message, sender: config.sender }).toString(),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { ok: false, detail: `sms-http-${response.status}` };
    const data = (await response.json().catch(() => null)) as { remaining_credit?: unknown; phone_number_list?: unknown } | null;
    const accepted = Array.isArray(data?.phone_number_list) ? data.phone_number_list.length : 0;
    if (accepted === 0) return { ok: false, detail: 'sms-rejected' };
    return { ok: true, credit: typeof data?.remaining_credit === 'number' ? data.remaining_credit : null };
  } catch {
    return { ok: false, detail: 'sms-network' };
  }
}
