'use server';

import { createClient as createPlainClient } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { changePasswordSchema } from '@/lib/schemas';
import { mustChangePassword } from '@/lib/password-gate';
import { createAdminClient, createClient } from '@/lib/supabase/server';

/**
 * Change the password of the signed-in user. The current password is checked
 * first, so an unattended, signed-in browser is not enough to take over the
 * account. Other devices are signed out afterwards.
 * @param form form with the current password and the new one typed twice
 */
export async function changePassword(form: FormData): Promise<void> {
  const parsed = changePasswordSchema.safeParse({ current: form.get('current'), password: form.get('password'), confirm: form.get('confirm') });
  if (!parsed.success) redirect('/account?error=auth/weak-password');
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) redirect('/login');

  // Check the current password with a throwaway client that stores no session.
  const checker = createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const check = await checker.auth.signInWithPassword({ email: data.user.email, password: parsed.data.current });
  if (check.error) redirect('/account?error=auth/wrong-current');
  await checker.auth.signOut({ scope: 'local' });

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) redirect(`/account?error=${error.code === 'same_password' ? 'auth/same-password' : 'auth/weak-password'}`);
  if (mustChangePassword(data.user)) await createAdminClient().auth.admin.updateUserById(data.user.id, { app_metadata: { legacy_password: false } });
  await supabase.auth.signOut({ scope: 'others' });
  redirect('/account?ok=ok/password-changed');
}
