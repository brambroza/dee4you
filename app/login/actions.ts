'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { allowRequest, clientKey } from '@/lib/guard';
import { migrateLegacyLogin } from '@/lib/legacy-login';
import { PASSWORD_GATE_PAGE, mustChangePassword } from '@/lib/password-gate';
import { emailSchema, loginSchema } from '@/lib/schemas';
import { EMAIL_COOKIE, REMEMBER_COOKIE, REMEMBER_SECONDS } from '@/lib/session';
import { createAdminClient, createClient } from '@/lib/supabase/server';

/**
 * Sign in with e-mail and password. A person who has not signed in since the
 * move from the old system may use their old password once; the account is
 * then created with it. With "remember" ticked the session
 * survives closing the browser and the e-mail address is prefilled next
 * time; otherwise the session ends when the browser closes. The password itself is never stored
 * by the app: saving it is left to the browser's password manager.
 * @param form login form
 */
export async function signIn(form: FormData): Promise<void> {
  const parsed = loginSchema.safeParse({ email: form.get('email'), password: form.get('password') });
  if (!parsed.success) redirect('/login?error=auth/invalid-login');
  const remember = form.get('remember') === 'on';
  const store = await cookies();
  const base = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/' };
  const supabase = await createClient(remember);
  let { data: session, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    // First sign-in after the move: accept the password of the old system once.
    const legacy = await migrateLegacyLogin(createAdminClient(), parsed.data.email, parsed.data.password);
    if (legacy === 'unusable') redirect('/login?error=auth/legacy-unusable');
    if (legacy === 'migrated') ({ data: session, error } = await supabase.auth.signInWithPassword(parsed.data));
  }
  if (error) redirect('/login?error=auth/invalid-login');
  if (remember) {
    store.set(REMEMBER_COOKIE, '1', { ...base, maxAge: REMEMBER_SECONDS });
    store.set(EMAIL_COOKIE, parsed.data.email, { ...base, path: '/login', maxAge: REMEMBER_SECONDS });
  } else {
    store.set(REMEMBER_COOKIE, '0', base);
    store.set(EMAIL_COOKIE, '', { ...base, path: '/login', maxAge: 0 });
  }
  redirect(mustChangePassword(session.user) ? PASSWORD_GATE_PAGE : '/');
}

/**
 * Send a link to set a password: an invitation for a person who has never
 * signed in, a reset link otherwise. The answer is the same whether or not
 * the address is known, so the form cannot be used to find accounts. A request
 * limit per caller keeps the form from being used to flood mailboxes.
 * @param form form with the e-mail address
 */
export async function sendPasswordLink(form: FormData): Promise<void> {
  const parsed = emailSchema.safeParse({ email: form.get('email') });
  const admin = createAdminClient();
  if (!(await allowRequest(admin, 'password-link', clientKey(await headers())))) redirect('/login?error=auth/rate-limited');
  if (parsed.success) {
    const email = parsed.data.email;
    const [member, staff, hotel] = await Promise.all([
      admin.from('members').select('auth_user_id').eq('email', email).eq('is_active', true).maybeSingle(),
      admin.from('staff').select('auth_user_id').eq('email', email).eq('is_active', true).maybeSingle(),
      admin.from('hotel_users').select('auth_user_id').eq('email', email).eq('is_active', true).maybeSingle(),
    ]);
    const row = member.data ?? staff.data ?? hotel.data;
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? '';
    if (row && !row.auth_user_id) {
      await admin.auth.admin.inviteUserByEmail(email, { redirectTo: `${site}/auth/set-password` });
    } else if (row) {
      const supabase = await createClient();
      await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${site}/auth/set-password` });
    }
  }
  redirect('/login?ok=ok/link-sent');
}
