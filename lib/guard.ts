import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Request limits of the public forms. Each bucket allows `limit` requests per
 * caller in every window of `seconds`.
 */
export const LIMITS = {
  /** Booking without an account. */
  'public-book': { limit: 10, seconds: 600 },
  /** Looking a booking up by number and contact. */
  'public-find': { limit: 10, seconds: 600 },
  /** Asking for a password link. */
  'password-link': { limit: 5, seconds: 900 },
} as const;

/** Name of a limited form. */
export type LimitBucket = keyof typeof LIMITS;

/** Name of the hidden field that people leave empty and scripts tend to fill in. */
export const HONEYPOT_FIELD = 'website';

/** Something that returns a request header, like the Headers class. */
export interface HeaderReader {
  get(name: string): string | null;
}

/**
 * Identify the caller for the request limits: the address the hosting
 * platform reports. The platform overwrites these headers, so a visitor
 * cannot choose them. Without one all callers share one key; a local run
 * reports the loopback address.
 * @param headers request headers
 * @returns the address, or "unknown"
 */
export function clientKey(headers: HeaderReader): string {
  const forwarded = (headers.get('x-forwarded-for') ?? '').split(',')[0]?.trim() ?? '';
  const candidate = forwarded || (headers.get('x-real-ip') ?? '').trim();
  return /^[0-9a-fA-F:.]{3,45}$/.test(candidate) ? candidate.toLowerCase() : 'unknown';
}

/**
 * Tell whether the hidden field was filled in.
 * @param value value of the hidden field
 * @returns true when a script, not a person, most likely sent the form
 */
export function isHoneypotFilled(value: unknown): boolean {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Count one request of a public form and tell whether it may go on. When the
 * counter cannot be reached the request is refused.
 * @param admin service-role client (server only)
 * @param bucket which form
 * @param key caller, from clientKey
 * @returns true when the caller is within the limit
 */
export async function allowRequest(admin: SupabaseClient, bucket: LimitBucket, key: string): Promise<boolean> {
  const rule = LIMITS[bucket];
  const { data, error } = await admin.rpc('rate_limit_hit', { p_bucket: bucket, p_key: key, p_limit: rule.limit, p_window_seconds: rule.seconds });
  return !error && data === true;
}
