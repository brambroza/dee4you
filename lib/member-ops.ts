/**
 * Member writes shared by the company admin pages and the system back
 * office. Callers must check the role of the signed-in user first; these
 * functions use the service-role client and only check company ownership.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { z } from 'zod';
import type { memberSchema } from './schemas';

/** Validated member form. */
export type MemberInput = z.infer<typeof memberSchema>;

/**
 * Send the e-mail that lets a member set a password: an invitation for a new
 * login, a reset link for an existing one.
 * @param admin service-role client
 * @param email address of the member
 * @returns true when Supabase accepted the request
 */
export async function sendAccessLink(admin: SupabaseClient, email: string): Promise<boolean> {
  const redirectTo = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/auth/set-password`;
  const invited = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
  if (!invited.error) return true;
  const reset = await admin.auth.resetPasswordForEmail(email, { redirectTo });
  return !reset.error;
}

/**
 * Create or update a member of one company.
 * @param admin service-role client
 * @param companyId company the member must belong to
 * @param input validated form
 * @param actingMemberId member doing the change, who may not deactivate themself
 * @returns message code (ok/... or an error code)
 */
export async function saveMember(
  admin: SupabaseClient,
  companyId: number,
  input: MemberInput,
  actingMemberId: number | null,
): Promise<string> {
  if (input.group_id !== null) {
    const { data: group } = await admin.from('groups').select('id').eq('id', input.group_id).eq('company_id', companyId).maybeSingle();
    if (!group) return 'member/invalid-input';
  }
  const fields = {
    first_name: input.first_name,
    last_name: input.last_name,
    mobile: input.mobile || null,
    group_id: input.group_id,
    is_active: input.is_active,
    position: input.position,
    per_night_limit: input.per_night_limit,
    per_month_limit: input.per_month_limit,
  };
  if (input.member_id !== null) {
    if (input.member_id === actingMemberId && !input.is_active) return 'member/invalid-input';
    const { data, error } = await admin
      .from('members')
      .update(fields)
      .eq('id', input.member_id)
      .eq('company_id', companyId)
      .select('id');
    if (error) return 'member/invalid-input';
    return data && data.length > 0 ? 'ok/saved' : 'member/not-found';
  }
  const { error } = await admin.from('members').insert({ ...fields, company_id: companyId, email: input.email });
  if (error) return error.code === '23505' ? 'member/email-taken' : 'member/invalid-input';
  return (await sendAccessLink(admin, input.email)) ? 'ok/invited' : 'ok/saved';
}
