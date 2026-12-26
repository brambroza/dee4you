'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth';
import { codeFromError } from '@/lib/messages';
import { ruleBulkSchema, ruleSchema, windowBulkSchema, windowSchema, windowUpdateSchema } from '@/lib/schemas';

/**
 * Pages these actions may return to: the member form or the trip overview,
 * of a company admin or of staff.
 */
const BACK = /^\/(team\/members\/\d{1,10}|team\/trips|admin\/companies\/\d{1,10}\/members\/\d{1,10}|admin\/companies\/\d{1,10}\/trips)$/;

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
 * Return to the page with the outcome of a database call.
 * @param back page to return to
 * @param error error of the call, if any
 * @param ok success code
 */
function finish(back: string, error: { message: string } | null, ok: string): never {
  revalidatePath('/', 'layout');
  redirect(`${back}?${error ? `error=${codeFromError(error.message)}` : `ok=${ok}`}#windows`);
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
  finish(back, error, 'ok/saved');
}

/**
 * Change the dates or note of a travel window. The database function checks the caller.
 * @param form form with window_id, date_from, date_to, note and back
 */
export async function updateTravelWindow(form: FormData): Promise<void> {
  const { supabase } = await getViewer();
  const back = backPath(form);
  const parsed = windowUpdateSchema.safeParse({
    window_id: form.get('window_id'),
    date_from: form.get('date_from'),
    date_to: form.get('date_to'),
    note: form.get('note') ?? '',
  });
  if (!parsed.success) redirect(`${back}?error=window/invalid-dates#windows`);
  const { error } = await supabase.rpc('update_travel_window', {
    p_window_id: parsed.data.window_id,
    p_from: parsed.data.date_from,
    p_to: parsed.data.date_to,
    p_note: parsed.data.note,
  });
  finish(back, error, 'ok/saved');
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
  finish(back, error, 'ok/deleted');
}

/**
 * Add a monthly rule for a member. The database function checks the caller.
 * @param form form with member_id, day_from, day_to, note and back
 */
export async function addTravelRule(form: FormData): Promise<void> {
  const { supabase } = await getViewer();
  const back = backPath(form);
  const parsed = ruleSchema.safeParse({
    member_id: form.get('member_id'),
    day_from: form.get('day_from'),
    day_to: form.get('day_to'),
    note: form.get('note') ?? '',
  });
  if (!parsed.success) redirect(`${back}?error=window/invalid-days#windows`);
  const { error } = await supabase.rpc('add_travel_rule', {
    p_member_id: parsed.data.member_id,
    p_day_from: parsed.data.day_from,
    p_day_to: parsed.data.day_to,
    p_note: parsed.data.note,
  });
  finish(back, error, 'ok/saved');
}

/**
 * Delete a monthly rule. The database function checks the caller.
 * @param form form with rule_id and back
 */
export async function deleteTravelRule(form: FormData): Promise<void> {
  const { supabase } = await getViewer();
  const back = backPath(form);
  const id = Number(form.get('rule_id'));
  if (!Number.isSafeInteger(id) || id < 1) redirect(`${back}?error=member/not-allowed#windows`);
  const { error } = await supabase.rpc('delete_travel_rule', { p_rule_id: id });
  finish(back, error, 'ok/deleted');
}

/**
 * Return to the overview with the outcome of adding for many members.
 * @param back page to return to
 * @param result added count and error of the database call
 * @param chosen how many members were chosen
 * @param kind what was added
 */
function finishBulk(back: string, result: { data: unknown; error: { message: string } | null }, chosen: number, kind: 'window' | 'rule'): never {
  revalidatePath('/', 'layout');
  if (result.error) redirect(`${back}?error=${codeFromError(result.error.message)}#bulk`);
  const added = Math.min(Math.max(Number(result.data) || 0, 0), chosen);
  redirect(`${back}?added=${added}&skipped=${chosen - added}&kind=${kind}#bulk`);
}

/**
 * Add one travel window for many members. The database function checks that
 * the caller manages every one of them and skips a member whose windows overlap.
 * @param form form with member_ids (one value per member), date_from, date_to, note and back
 */
export async function addTravelWindowsBulk(form: FormData): Promise<void> {
  const { supabase } = await getViewer();
  const back = backPath(form);
  const ids = [...new Set(form.getAll('member_ids').map(String))];
  if (ids.length === 0) redirect(`${back}?error=window/invalid-members#bulk`);
  const parsed = windowBulkSchema.safeParse({ member_ids: ids, date_from: form.get('date_from'), date_to: form.get('date_to'), note: form.get('note') ?? '' });
  if (!parsed.success) redirect(`${back}?error=${ids.length > 200 ? 'window/invalid-members' : 'window/invalid-dates'}#bulk`);
  const result = await supabase.rpc('add_travel_windows_bulk', {
    p_member_ids: parsed.data.member_ids,
    p_from: parsed.data.date_from,
    p_to: parsed.data.date_to,
    p_note: parsed.data.note,
  });
  finishBulk(back, result, parsed.data.member_ids.length, 'window');
}

/**
 * Add one monthly rule for many members. The database function checks that
 * the caller manages every one of them and skips a member who has the rule.
 * @param form form with member_ids (one value per member), day_from, day_to, note and back
 */
export async function addTravelRulesBulk(form: FormData): Promise<void> {
  const { supabase } = await getViewer();
  const back = backPath(form);
  const ids = [...new Set(form.getAll('member_ids').map(String))];
  if (ids.length === 0) redirect(`${back}?error=window/invalid-members#bulk`);
  const parsed = ruleBulkSchema.safeParse({ member_ids: ids, day_from: form.get('day_from'), day_to: form.get('day_to'), note: form.get('note') ?? '' });
  if (!parsed.success) redirect(`${back}?error=${ids.length > 200 ? 'window/invalid-members' : 'window/invalid-days'}#bulk`);
  const result = await supabase.rpc('add_travel_rules_bulk', {
    p_member_ids: parsed.data.member_ids,
    p_day_from: parsed.data.day_from,
    p_day_to: parsed.data.day_to,
    p_note: parsed.data.note,
  });
  finishBulk(back, result, parsed.data.member_ids.length, 'rule');
}

/**
 * Add a window or a monthly rule for many members, by the button pressed.
 * @param form form of the trip overview; "kind" is "window" or "rule"
 */
export async function addTravelBulk(form: FormData): Promise<void> {
  if (form.get('kind') === 'rule') await addTravelRulesBulk(form);
  else await addTravelWindowsBulk(form);
}
