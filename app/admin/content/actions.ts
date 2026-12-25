'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { contactSettingsSchema, faqDeleteSchema, faqItemSchema } from '@/lib/schemas';
import { createAdminClient } from '@/lib/supabase/server';

const PATH = '/admin/content';

/** Tell the public pages that their content changed. */
function refresh(): void {
  revalidatePath(PATH);
  revalidatePath('/stay/faq');
  revalidatePath('/stay/contact');
}

/**
 * Add a question, or change one (when the form carries its id).
 * @param form form with id, question, answer, sort_order and is_active
 */
export async function saveFaq(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = faqItemSchema.safeParse({ id: form.get('id') ?? '', question: form.get('question') ?? '', answer: form.get('answer') ?? '', sort_order: form.get('sort_order') ?? '', is_active: form.get('is_active') });
  if (!parsed.success) redirect(`${PATH}?error=content/invalid-faq`);
  const { id, ...values } = parsed.data;
  const admin = createAdminClient();
  const { error } = id
    ? await admin.from('faq_items').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id)
    : await admin.from('faq_items').insert(values);
  refresh();
  redirect(`${PATH}?${error ? 'error=unknown' : 'ok=ok/saved'}`);
}

/**
 * Remove a question for good.
 * @param form form with id
 */
export async function deleteFaq(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = faqDeleteSchema.safeParse({ id: form.get('id') });
  if (!parsed.success) redirect(`${PATH}?error=content/invalid-faq`);
  const { error } = await createAdminClient().from('faq_items').delete().eq('id', parsed.data.id);
  refresh();
  redirect(`${PATH}?${error ? 'error=unknown' : 'ok=ok/deleted'}`);
}

/**
 * Save the details of the public contact page.
 * @param form form with intro, phone, email, line_id, facebook, address, hours and map_url
 */
export async function saveContact(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = contactSettingsSchema.safeParse(Object.fromEntries(['intro', 'phone', 'email', 'line_id', 'facebook', 'address', 'hours', 'map_url'].map((key) => [key, form.get(key) ?? ''])));
  if (!parsed.success) redirect(`${PATH}?tab=contact&error=content/invalid-contact`);
  const { error } = await createAdminClient().from('contact_settings').update({ ...parsed.data, updated_at: new Date().toISOString() }).eq('id', true);
  refresh();
  redirect(`${PATH}?tab=contact&${error ? 'error=unknown' : 'ok=ok/saved'}`);
}
