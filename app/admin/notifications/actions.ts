'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { resendLogged, sendTestMessage } from '@/lib/notify';
import { EVENTS, RECIPIENTS } from '@/lib/notify-text';
import { logIdSchema, notifyRecipientsSchema, smsProviderSchema, smtpSchema, templateKeySchema, templateSchema, testMailSchema, testSmsSchema } from '@/lib/schemas';
import { createAdminClient } from '@/lib/supabase/server';

const PATH = '/admin/notifications';

/**
 * Save which events send e-mail or SMS to whom, and the back office recipients.
 * @param form form with one checkbox per event, recipient and channel, admin_emails and admin_phones
 */
export async function saveRules(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = notifyRecipientsSchema.safeParse({ admin_emails: form.get('admin_emails') ?? '', admin_phones: form.get('admin_phones') ?? '' });
  if (!parsed.success) redirect(`${PATH}?error=notify/invalid-input`);
  const rows = EVENTS.flatMap((event) =>
    RECIPIENTS.map((recipient) => ({
      event: event.id,
      recipient: recipient.id,
      email: form.get(`${event.id}:${recipient.id}:email`) === 'on',
      sms: form.get(`${event.id}:${recipient.id}:sms`) === 'on',
    })),
  );
  const admin = createAdminClient();
  const [rules, settings] = await Promise.all([
    admin.from('notification_rules').upsert(rows, { onConflict: 'event,recipient' }),
    admin.from('notification_settings').update({ ...parsed.data, updated_at: new Date().toISOString() }).eq('id', true),
  ]);
  revalidatePath(PATH);
  redirect(`${PATH}?${rules.error || settings.error ? 'error=unknown' : 'ok=ok/saved'}`);
}

/**
 * Save the wording of one event on one channel, or go back to the default.
 * @param form form with event, channel, subject, body and intent ("save" or "reset")
 */
export async function saveTemplate(form: FormData): Promise<void> {
  await requireStaff();
  const key = templateKeySchema.safeParse({ event: form.get('event'), channel: form.get('channel') });
  if (!key.success) redirect(`${PATH}?tab=templates&error=notify/invalid-input`);
  const back = `${PATH}?tab=templates&event=${key.data.event}&channel=${key.data.channel}`;
  const admin = createAdminClient();
  if (form.get('intent') === 'reset') {
    const { error } = await admin.from('notification_templates').delete().eq('event', key.data.event).eq('channel', key.data.channel);
    revalidatePath(PATH);
    redirect(`${back}&${error ? 'error=unknown' : 'ok=ok/template-reset'}`);
  }
  const parsed = templateSchema.safeParse({ ...key.data, subject: form.get('subject') ?? '', body: form.get('body') ?? '' });
  if (!parsed.success) redirect(`${back}&error=notify/invalid-input`);
  const { error } = await admin
    .from('notification_templates')
    .upsert({ ...parsed.data, subject: parsed.data.channel === 'sms' ? '' : parsed.data.subject, updated_at: new Date().toISOString() }, { onConflict: 'event,channel' });
  revalidatePath(PATH);
  redirect(`${back}&${error ? 'error=unknown' : 'ok=ok/saved'}`);
}

/**
 * Save the SMS account. An empty key or secret keeps the stored one.
 * @param form form with sms_sender, sms_api_key and sms_api_secret
 */
export async function saveSmsProvider(form: FormData): Promise<void> {
  await requireStaff();
  const back = `${PATH}?tab=providers`;
  const parsed = smsProviderSchema.safeParse({ sms_sender: form.get('sms_sender') ?? '', sms_api_key: form.get('sms_api_key') ?? '', sms_api_secret: form.get('sms_api_secret') ?? '' });
  if (!parsed.success) redirect(`${back}&error=notify/invalid-provider`);
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const secrets: Record<string, string> = {};
  if (parsed.data.sms_api_key) secrets.sms_api_key = parsed.data.sms_api_key;
  if (parsed.data.sms_api_secret) secrets.sms_api_secret = parsed.data.sms_api_secret;
  const results = await Promise.all([
    admin.from('notification_settings').update({ sms_sender: parsed.data.sms_sender, updated_at: now }).eq('id', true),
    Object.keys(secrets).length > 0 ? admin.from('notification_secrets').update({ ...secrets, updated_at: now }).eq('id', true) : Promise.resolve({ error: null }),
  ]);
  revalidatePath(PATH);
  redirect(`${back}&${results.some((result) => result.error) ? 'error=unknown' : 'ok=ok/saved'}`);
}

/**
 * Save the mail server. An empty password keeps the stored one.
 * @param form form with smtp_host, smtp_port, smtp_user, smtp_password, mail_from_name and mail_from_address
 */
export async function saveSmtp(form: FormData): Promise<void> {
  await requireStaff();
  const back = `${PATH}?tab=providers`;
  const parsed = smtpSchema.safeParse({
    smtp_host: form.get('smtp_host') ?? '',
    smtp_port: form.get('smtp_port') || 587,
    smtp_user: form.get('smtp_user') ?? '',
    smtp_password: form.get('smtp_password') ?? '',
    mail_from_name: form.get('mail_from_name') ?? '',
    mail_from_address: form.get('mail_from_address') ?? '',
  });
  if (!parsed.success) redirect(`${back}&error=notify/invalid-provider`);
  const { smtp_password: password, ...settings } = parsed.data;
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const results = await Promise.all([
    admin.from('notification_settings').update({ ...settings, updated_at: now }).eq('id', true),
    password ? admin.from('notification_secrets').update({ smtp_password: password, updated_at: now }).eq('id', true) : Promise.resolve({ error: null }),
  ]);
  revalidatePath(PATH);
  redirect(`${back}&${results.some((result) => result.error) ? 'error=unknown' : 'ok=ok/saved'}`);
}

/**
 * Send one test SMS.
 * @param form form with the mobile number in "to"
 */
export async function testSms(form: FormData): Promise<void> {
  await requireStaff();
  const back = `${PATH}?tab=providers`;
  const parsed = testSmsSchema.safeParse({ to: form.get('to') ?? '' });
  if (!parsed.success) redirect(`${back}&error=notify/invalid-recipient`);
  const sent = await sendTestMessage('sms', parsed.data.to);
  revalidatePath(PATH);
  redirect(`${back}&${sent ? 'ok=ok/test-sent' : 'error=notify/test-failed'}`);
}

/**
 * Send one test e-mail.
 * @param form form with the address in "to"
 */
export async function testMail(form: FormData): Promise<void> {
  await requireStaff();
  const back = `${PATH}?tab=providers`;
  const parsed = testMailSchema.safeParse({ to: form.get('to') ?? '' });
  if (!parsed.success) redirect(`${back}&error=notify/invalid-recipient`);
  const sent = await sendTestMessage('email', parsed.data.to);
  revalidatePath(PATH);
  redirect(`${back}&${sent ? 'ok=ok/test-sent' : 'error=notify/test-failed'}`);
}

/**
 * Send a failed message again.
 * @param form form with log_id
 */
export async function resendNotification(form: FormData): Promise<void> {
  await requireStaff();
  const back = `${PATH}?tab=log`;
  const parsed = logIdSchema.safeParse({ log_id: form.get('log_id') });
  if (!parsed.success) redirect(`${back}&error=notify/invalid-input`);
  const sent = await resendLogged(parsed.data.log_id);
  revalidatePath(PATH);
  redirect(`${back}&${sent ? 'ok=ok/resent' : 'error=notify/resend-failed'}`);
}
