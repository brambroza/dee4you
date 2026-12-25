'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth';
import { codeFromError } from '@/lib/messages';
import { windowSchema } from '@/lib/schemas';

/** Pages these actions may return to: the member form of a company admin or of staff. */
const BACK = /^\/(team\/members\/\d{1,10}|admin\/companies\/\d{1,10}\/members\/\d{1,10})$/;

/**
 * Read the page to return to from a form.
 * @param form submitted form
 * @returns a safe path
 */
function backPath(form: FormData): string {
  const back = String(form.get('back') ?? '');
  return BACK.test(back) ? back : '/';
}

/**
 * Add a travel window for a member. The database function checks that the
 * caller is staff or the admin of the member's company.
 * @param form form with member_id, date_from, date_to, note and back
 */
export async function addTravelWindow(form: FormData): Promise<void> {
  const { supabase } = await getViewer();
  const back = backPath(form);
  const parsed = windowSchema.safeParse({
    member_id: form.get('member_id'),
    date_from: form.get('date_from'),
    date_to: form.get('date_to'),
    note: form.get('note') ?? '',
  });
  if (!parsed.success) redirect(`${back}?error=window/invalid-dates#windows`);
  const { error } = await supabase.rpc('add_travel_window', {
    p_member_id: parsed.data.member_id,
    p_from: parsed.data.date_from,
    p_to: parsed.data.date_to,
    p_note: parsed.data.note,
  });
  revalidatePath('/', 'layout');
  redirect(`${back}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/saved'}#windows`);
}

/**
 * Delete a travel window. The database function checks the caller.
 * @param form form with window_id and back
 */
export async function deleteTravelWindow(form: FormData): Promise<void> {
  const { supabase } = await getViewer();
  const back = backPath(form);
  const id = Number(form.get('window_id'));
  if (!Number.isSafeInteger(id) || id < 1) redirect(`${back}?error=member/not-allowed#windows`);
  const { error } = await supabase.rpc('delete_travel_window', { p_window_id: id });
  revalidatePath('/', 'layout');
  redirect(`${back}?${error ? `error=${codeFromError(error.message)}` : 'ok=ok/deleted'}#windows`);
}
