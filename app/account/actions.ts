'use server';

import { createClient as createPlainClient } from '@supabase/supabase-js';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth';
import { removeAvatar, storeAvatar } from '@/lib/avatar';
import { changePasswordSchema, profileSchema, taxProfileSchema } from '@/lib/schemas';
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

/**
 * Save name and phone of the signed-in person. A member keeps them in the
 * member record (the company admin sees the same data); staff and hotel
 * accounts keep the name in their own record and the phone in the profile.
 * @param form form with first_name, last_name (members only) and phone
 */
export async function saveProfile(form: FormData): Promise<void> {
  const viewer = await getViewer();
  const parsed = profileSchema.safeParse({ first_name: form.get('first_name') ?? '', last_name: form.get('last_name') ?? '', phone: form.get('phone') ?? '' });
  if (!parsed.success) redirect('/account?error=profile/invalid');
  const { first_name: firstName, last_name: lastName, phone } = parsed.data;
  const admin = createAdminClient();
  let failed = false;
  if (viewer.member) {
    const { error } = await admin.from('members').update({ first_name: firstName, last_name: lastName, mobile: phone || null }).eq('id', viewer.member.id);
    failed = Boolean(error);
  } else {
    const name = `${firstName} ${lastName}`.trim();
    const named = viewer.hotelUser && !viewer.staffId ? await admin.from('hotel_users').update({ name }).eq('id', viewer.hotelUser.id) : viewer.staffId ? await admin.from('staff').update({ name }).eq('id', viewer.staffId) : { error: null };
    const saved = await admin.from('user_profiles').upsert({ user_id: viewer.userId, phone, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    failed = Boolean(named.error || saved.error);
  }
  revalidatePath('/', 'layout');
  redirect(`/account?${failed ? 'error=unknown' : 'ok=ok/saved'}`);
}

/**
 * Save the tax invoice details of the signed-in person; an empty form clears them.
 * @param form form with tax_name, tax_id, tax_branch and tax_address
 */
export async function saveTaxProfile(form: FormData): Promise<void> {
  const viewer = await getViewer();
  const parsed = taxProfileSchema.safeParse({ tax_name: form.get('tax_name') ?? '', tax_id: form.get('tax_id') ?? '', tax_branch: form.get('tax_branch') ?? '', tax_address: form.get('tax_address') ?? '' });
  if (!parsed.success) redirect('/account?error=profile/invalid-tax#tax');
  const { error } = await createAdminClient().from('user_profiles').upsert({ user_id: viewer.userId, ...parsed.data, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  revalidatePath('/account');
  redirect(`/account?${error ? 'error=unknown' : 'ok=ok/saved'}#tax`);
}

/**
 * Store a new profile picture for the signed-in person.
 * @param form form with the file under "file"
 * @returns error code, or null when the picture was stored
 */
export async function uploadAvatar(form: FormData): Promise<{ error: string | null }> {
  const viewer = await getViewer();
  const file = form.get('file');
  if (!(file instanceof File)) return { error: 'image/invalid' };
  const stored = await storeAvatar(createAdminClient(), viewer.userId, file);
  if (stored) revalidatePath('/', 'layout');
  return { error: stored ? null : 'image/invalid' };
}

/**
 * Remove the profile picture of the signed-in person.
 * @returns error code, or null when the picture is gone
 */
export async function deleteAvatar(): Promise<{ error: string | null }> {
  const viewer = await getViewer();
  const removed = await removeAvatar(createAdminClient(), viewer.userId);
  if (removed) revalidatePath('/', 'layout');
  return { error: removed ? null : 'unknown' };
}
