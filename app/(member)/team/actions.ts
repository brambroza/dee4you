'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireCompanyAdmin } from '@/lib/auth';
import { saveMember, sendAccessLink } from '@/lib/member-ops';
import { codeFromError } from '@/lib/messages';
import { groupSchema, memberSchema, quotaArrays } from '@/lib/schemas';
import { createAdminClient } from '@/lib/supabase/server';

/**
 * Create or update a group with its quota and provinces. The database
 * function checks that the caller is the admin of the group's company.
 * @param form group form
 */
export async function saveGroup(form: FormData): Promise<void> {
  const { supabase } = await requireCompanyAdmin();
  const rawId = String(form.get('group_id') ?? '');
  const back = `/team/groups/${/^\d+$/.test(rawId) ? rawId : 'new'}`;
  const parsed = groupSchema.safeParse({
    group_id: rawId,
    name: form.get('name'),
    province_mode: form.get('province_mode'),
    province_ids: form.getAll('province_ids'),
    ...quotaArrays(form),
  });
  if (!parsed.success) redirect(`${back}?error=group/invalid-input`);
  const input = parsed.data;
  const { error } = await supabase.rpc('save_group', {
    p_group_id: input.group_id,
    p_name: input.name,
    p_province_mode: input.province_mode,
    p_province_ids: input.province_mode === 'some' ? input.province_ids : [],
    p_per_night: input.per_night,
    p_per_month: input.per_month,
  });
  if (error) redirect(`${back}?error=${codeFromError(error.message)}`);
  revalidatePath('/', 'layout');
  redirect('/team?ok=ok/saved');
}

/**
 * Delete a group that has no members.
 * @param form form with group_id
 */
export async function deleteGroup(form: FormData): Promise<void> {
  const { supabase } = await requireCompanyAdmin();
  const id = Number(form.get('group_id'));
  if (!Number.isSafeInteger(id) || id < 1) redirect('/team?error=group/not-found');
  const { error } = await supabase.rpc('delete_group', { p_group_id: id });
  revalidatePath('/', 'layout');
  redirect(`/team?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/deleted'}`);
}

/**
 * Add or edit a member of the admin's own company.
 * @param form member form
 */
export async function saveCompanyMember(form: FormData): Promise<void> {
  const { member } = await requireCompanyAdmin();
  const rawId = String(form.get('member_id') ?? '');
  const back = `/team/members/${/^\d+$/.test(rawId) ? rawId : 'new'}`;
  const parsed = memberSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect(`${back}?error=member/invalid-input`);
  const code = await saveMember(createAdminClient(), member.company_id, parsed.data, member.id);
  revalidatePath('/', 'layout');
  redirect(code.startsWith('ok/') ? `/team?tab=members&ok=${code}` : `${back}?error=${code}`);
}

/**
 * Send the set-password e-mail again to a member of the admin's company.
 * @param form form with member_id
 */
export async function resendInvite(form: FormData): Promise<void> {
  const { supabase, member } = await requireCompanyAdmin();
  const id = Number(form.get('member_id'));
  const { data } = await supabase.from('members').select('email').eq('id', id).eq('company_id', member.company_id).maybeSingle();
  if (!data) redirect('/team?tab=members&error=member/not-found');
  await sendAccessLink(createAdminClient(), String(data.email));
  redirect('/team?tab=members&ok=ok/invited');
}
