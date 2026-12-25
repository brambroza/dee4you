/**
 * "Remember me" for the sign-in session. Supabase writes its session cookies
 * with a long lifetime; when the visitor did not ask to be remembered the
 * lifetime is removed, so the browser drops the cookies when it closes.
 */

/** Cookie that stores the choice: "1" remember, "0" this browser session only. */
export const REMEMBER_COOKIE = 'hfc_remember';

/** Cookie that stores the e-mail address to prefill on the login form. */
export const EMAIL_COOKIE = 'hfc_email';

/** Lifetime of the remember choice and the prefilled e-mail address: 180 days. */
export const REMEMBER_SECONDS = 180 * 24 * 3600;

/** Cookie attributes this module looks at. */
export interface CookieLifetime {
  maxAge?: number;
  expires?: Date | number | string;
  [key: string]: unknown;
}

/**
 * Read the remember choice from its cookie value. A missing cookie means
 * "remember", so sessions that started from an invitation link keep working.
 * @param value value of the remember cookie
 * @returns false only when the visitor chose not to be remembered
 */
export function isRemembered(value: string | undefined): boolean {
  return value !== '0';
}

/**
 * Attributes for a Supabase session cookie.
 * @param options attributes chosen by Supabase
 * @param remember whether the visitor asked to be remembered
 * @returns the same attributes; without a lifetime when not remembered. A
 *   cookie being deleted (maxAge 0) is always passed through unchanged.
 */
export function sessionCookieOptions<T extends CookieLifetime>(options: T | undefined, remember: boolean): T {
  const given = (options ?? {}) as T;
  if (remember || given.maxAge === 0) return given;
  const { maxAge: _maxAge, expires: _expires, ...rest } = given;
  return rest as T;
}
