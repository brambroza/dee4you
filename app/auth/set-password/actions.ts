'use server';

import { redirect } from 'next/navigation';
import { passwordSchema } from '@/lib/schemas';
import { mustChangePassword } from '@/lib/password-gate';
import { createAdminClient, createClient } from '@/lib/supabase/server';

/**
 * Set a new password for the signed-in user. For a person who came in with
 * the password of the old system this also lifts the forced change; the new
 * password must differ from the old one.
 * @param form form with the password typed twice
 */
export async function setPassword(form: FormData): Promise<void> {
  const parsed = passwordSchema.safeParse({ password: form.get('password'), confirm: form.get('confirm') });
  if (!parsed.success) redirect('/auth/set-password?error=auth/weak-password');
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login?error=auth/invalid-link');
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) redirect(`/auth/set-password?error=${error.code === 'same_password' ? 'auth/same-password' : 'auth/weak-password'}`);
  if (mustChangePassword(data.user)) {
    const cleared = await createAdminClient().auth.admin.updateUserById(data.user.id, { app_metadata: { legacy_password: false } });
    if (cleared.error) redirect('/auth/set-password?error=unknown');
    // The old password may be known to others: end every other session.
    await supabase.auth.signOut({ scope: 'others' });
  }
  redirect('/?ok=ok/password-set');
}
