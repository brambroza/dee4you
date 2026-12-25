import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Outcome of trying the password of the old system:
 * - `migrated`: the password matched and the account now exists with it;
 * - `rejected`: no old password on file, or it did not match;
 * - `unusable`: the password matched but the new system refuses it (too
 *   short, for example); the person must ask for a password link.
 */
export type LegacyLoginResult = 'migrated' | 'rejected' | 'unusable';

/**
 * First sign-in of a person who only has a password from the old system.
 * When the password matches the old hash, the account is created with that
 * same password and the old hash is deleted, so this runs once per person.
 * The account is marked `legacy_password` so the app can later ask for a new
 * password.
 * @param admin service-role client (server only)
 * @param email address typed at sign-in, already validated
 * @param password password typed at sign-in
 * @returns what happened
 */
export async function migrateLegacyLogin(admin: SupabaseClient, email: string, password: string): Promise<LegacyLoginResult> {
  const check = await admin.rpc('legacy_password_check', { p_email: email, p_password: password });
  if (check.error || check.data !== true) return 'rejected';

  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { legacy_password: true },
  });
  if (created.error) return 'unusable';

  // The account exists now; the old hash has no further use.
  await admin.from('legacy_credentials').delete().eq('email', email);
  return 'migrated';
}
