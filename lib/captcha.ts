/**
 * Captcha for the public forms (Cloudflare Turnstile).
 *
 * Two environment variables switch it on: TURNSTILE_SITE_KEY (shown to the
 * browser) and TURNSTILE_SECRET_KEY (server only). With neither set the
 * captcha is off and only the request limits protect the forms. With just one
 * set the configuration is broken and the forms refuse every request, so a
 * half-finished set-up cannot pass unnoticed.
 */

/** Name of the form field the Turnstile widget fills in. */
export const CAPTCHA_FIELD = 'cf-turnstile-response';

/** Address that checks a token. */
export const CAPTCHA_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Longest wait for the answer of the checking service, in milliseconds. */
export const CAPTCHA_TIMEOUT_MS = 5000;

/** State of the captcha configuration. */
export type CaptchaMode = 'off' | 'on' | 'broken';

/** The two keys, as read from the environment. */
export interface CaptchaKeys {
  siteKey?: string | undefined;
  secretKey?: string | undefined;
}

/**
 * Read the keys from the environment of the server.
 * @returns site key and secret key, possibly empty
 */
export function captchaKeys(): CaptchaKeys {
  return { siteKey: process.env.TURNSTILE_SITE_KEY, secretKey: process.env.TURNSTILE_SECRET_KEY };
}

/**
 * Tell whether the captcha is configured.
 * @param keys the two keys
 * @returns "on" with both keys, "off" with none, "broken" with only one
 */
export function captchaMode(keys: CaptchaKeys): CaptchaMode {
  const site = (keys.siteKey ?? '').trim();
  const secret = (keys.secretKey ?? '').trim();
  if (site && secret) return 'on';
  return site || secret ? 'broken' : 'off';
}

/**
 * Site key to hand to the widget.
 * @param keys the two keys
 * @returns the site key when the captcha is on, otherwise null
 */
export function captchaSiteKey(keys: CaptchaKeys = captchaKeys()): string | null {
  return captchaMode(keys) === 'on' ? (keys.siteKey as string).trim() : null;
}

/**
 * Check the token a form carried. Nothing about the visitor other than the
 * token is sent to the checking service.
 * @param token value of the captcha field
 * @param keys the two keys
 * @param fetcher fetch implementation (replaced in tests)
 * @returns true when the request may go on: the captcha is off, or the token
 *   was accepted. False when the token is missing, refused, the service
 *   cannot be reached or the configuration is broken.
 */
export async function verifyCaptcha(token: unknown, keys: CaptchaKeys = captchaKeys(), fetcher: typeof fetch = fetch): Promise<boolean> {
  const mode = captchaMode(keys);
  if (mode === 'off') return true;
  if (mode === 'broken') return false;
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) return false;
  try {
    const response = await fetcher(CAPTCHA_VERIFY_URL, {
      method: 'POST',
      body: new URLSearchParams({ secret: (keys.secretKey as string).trim(), response: token }),
      signal: AbortSignal.timeout(CAPTCHA_TIMEOUT_MS),
    });
    if (!response.ok) return false;
    const body = (await response.json()) as { success?: unknown };
    return body.success === true;
  } catch {
    return false;
  }
}
