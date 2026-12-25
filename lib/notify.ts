/**
 * Sends booking notifications by e-mail (SMTP), SMS (ThaiBulkSMS) and to a
 * LINE chat, and records every message in notification_log. Who gets what and
 * the wording come from the notification tables; see notify-plan.ts.
 *
 * SMTP comes from the back office settings; while no server is set there, the
 * environment is used (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM).
 * LINE stays optional: LINE_CHANNEL_ACCESS_TOKEN and LINE_TO.
 *
 * A failure here never fails the booking itself.
 */
import nodemailer from 'nodemailer';
import { MAIL_LOGO_PNG_BASE64 } from './brand-logo';
import type { SupabaseClient } from '@supabase/supabase-js';
import { STATUS, type BookingStatus } from './format';
import { inboxAudience, type Audience } from './inbox-text';
import { mergeRules, mergeTemplates, planDeliveries, type Delivery } from './notify-plan';
import {
  SAMPLE_BOOKING,
  SMS_MAX_LENGTH,
  MAIL_LOGO_CID,
  emailMessage,
  renderTemplate,
  variableValues,
  type BookingNotice,
  type Channel,
  type Message,
  type NotifyEvent,
  type Recipient,
  type TemplateMap,
} from './notify-text';
import { one } from './queries';
import { sendSms, type SmsConfig } from './sms';
import { createAdminClient } from './supabase/server';

const LINE_PUSH_URL = 'https://api.line.me/v2/bot/message/push';

/** Mail server account. */
interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  from: string;
}

/** Everything needed to send. */
interface Senders {
  smtp: SmtpConfig | null;
  sms: SmsConfig;
  adminEmails: string[];
  adminPhones: string[];
}

/** One row for notification_log. */
interface LogRow {
  event: NotifyEvent | 'test';
  channel: Channel;
  recipient_kind: Recipient | 'test';
  recipient: string;
  booking_id: number | null;
  status: 'sent' | 'failed' | 'skipped';
  detail: string | null;
}

/**
 * Read the provider settings and secrets.
 * @param admin service role client
 * @returns mail and SMS accounts and the back office recipients
 */
async function loadSenders(admin: SupabaseClient): Promise<Senders> {
  const [{ data: settings }, { data: secrets }] = await Promise.all([
    admin.from('notification_settings').select('*').maybeSingle(),
    admin.from('notification_secrets').select('sms_api_key, sms_api_secret, smtp_password').maybeSingle(),
  ]);
  const host = String(settings?.smtp_host ?? '');
  const address = String(settings?.mail_from_address ?? '');
  const name = String(settings?.mail_from_name ?? '') || 'Hotel Fleet Card';
  let smtp: SmtpConfig | null = null;
  if (host && address) {
    smtp = { host, port: Number(settings?.smtp_port ?? 587), user: String(settings?.smtp_user ?? ''), password: String(secrets?.smtp_password ?? ''), from: `${name} <${address}>` };
  } else if (process.env.SMTP_HOST) {
    smtp = {
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      user: process.env.SMTP_USER ?? '',
      password: process.env.SMTP_PASS ?? '',
      from: process.env.MAIL_FROM ?? 'Hotel Fleet Card <no-reply@localhost>',
    };
  }
  return {
    smtp,
    sms: { apiKey: String(secrets?.sms_api_key ?? ''), apiSecret: String(secrets?.sms_api_secret ?? ''), sender: String(settings?.sms_sender ?? '') },
    adminEmails: ((settings?.admin_emails as string[] | null) ?? []).map(String),
    adminPhones: ((settings?.admin_phones as string[] | null) ?? []).map(String),
  };
}

/**
 * Send one e-mail to one address, with the logo attached inline.
 * @param smtp mail server account
 * @param to recipient address
 * @param message subject and body
 */
async function sendMail(smtp: SmtpConfig, to: string, message: Message): Promise<void> {
  const transport = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: smtp.user ? { user: smtp.user, pass: smtp.password } : undefined,
    connectionTimeout: 8000,
    socketTimeout: 8000,
  });
  await transport.sendMail({ from: smtp.from, to, subject: message.subject, text: message.text, html: message.html,
    attachments: [{ filename: 'logo.png', content: Buffer.from(MAIL_LOGO_PNG_BASE64, 'base64'), contentType: 'image/png', cid: MAIL_LOGO_CID, contentDisposition: 'inline' }],
  });
}

/**
 * Push a text message to the LINE chat of the back office.
 * @param text message text
 */
async function pushLine(text: string): Promise<void> {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const to = process.env.LINE_TO;
  if (!token || !to) return;
  const response = await fetch(LINE_PUSH_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ to, messages: [{ type: 'text', text: text.slice(0, 4500) }] }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`LINE push failed with status ${response.status}`);
}

/**
 * Send one planned message and say how it went.
 * @param senders provider accounts
 * @param delivery channel and address
 * @param sms rendered SMS text
 * @param mail rendered e-mail
 * @returns status and a short reason code for the log
 */
async function deliver(senders: Senders, delivery: Pick<Delivery, 'channel' | 'to' | 'skip'>, sms: string, mail: Message): Promise<Pick<LogRow, 'status' | 'detail'>> {
  if (delivery.skip) return { status: 'skipped', detail: delivery.skip };
  if (delivery.channel === 'sms') {
    const result = await sendSms(senders.sms, delivery.to, sms.slice(0, SMS_MAX_LENGTH));
    if (result.ok) return { status: 'sent', detail: null };
    return { status: result.detail === 'not-configured' ? 'skipped' : 'failed', detail: result.detail };
  }
  if (!senders.smtp) return { status: 'skipped', detail: 'not-configured' };
  try {
    await sendMail(senders.smtp, delivery.to, mail);
    return { status: 'sent', detail: null };
  } catch {
    return { status: 'failed', detail: 'smtp-error' };
  }
}

/**
 * Read a booking with the contacts of its guest and hotel.
 * @param admin service role client
 * @param bookingId booking id
 * @returns booking facts and contacts, or null when the booking is gone
 */
async function loadBooking(admin: SupabaseClient, bookingId: number): Promise<{ booking: BookingNotice; guestPath: string | null; guestEmail: string | null; guestPhone: string | null; hotelEmail: string | null; hotelPhone: string | null } | null> {
  const { data } = await admin
    .from('bookings')
    .select(
      'id, code, status, check_in, check_out, nights, units, price_total, guest_name, guest_email, guest_phone, cancel_note, hotel:hotels(name, email, phone), room:rooms(name), pay:public_bookings(access_token), member:members(email, mobile, is_active, first_name, last_name, company:companies(name))',
    )
    .eq('id', bookingId)
    .maybeSingle();
  if (!data) return null;
  const member = one(
    data.member as never as { email: string; mobile: string | null; is_active: boolean; first_name: string; last_name: string; company: { name: string } | { name: string }[] | null } | null,
  );
  const hotel = one(data.hotel as never as { name: string; email: string | null; phone: string | null } | null);
  const publicToken = one(data.pay as never as { access_token: string } | null)?.access_token ?? null;
  return {
    booking: {
      id: Number(data.id),
      code: String(data.code),
      status: data.status as BookingStatus,
      hotelName: hotel?.name ?? '-',
      roomName: one(data.room as never as { name: string } | null)?.name ?? '-',
      checkIn: String(data.check_in),
      checkOut: String(data.check_out),
      nights: Number(data.nights),
      units: Number(data.units),
      priceTotal: Number(data.price_total),
      guestName: String(data.guest_name ?? (member ? `${member.first_name} ${member.last_name}`.trim() : '-')),
      companyName: one(member?.company)?.name ?? '-',
      note: (data.cancel_note as string | null) ?? null,
    },
    guestPath: publicToken ? `/stay/booking/${Number(data.id)}?t=${publicToken}` : member ? `/bookings/${Number(data.id)}` : null,
    guestEmail: member ? (member.is_active ? member.email : null) : ((data.guest_email as string | null) ?? null),
    guestPhone: (data.guest_phone as string | null) || member?.mobile || null,
    hotelEmail: hotel?.email ?? null,
    hotelPhone: hotel?.phone ?? null,
  };
}

/**
 * Render both channels of one event for one recipient kind.
 * @param templates wording of every event
 * @param event booking event
 * @param booking booking facts
 * @param kind who will read it; decides the link in the e-mail
 * @param guestPath page of the booking for its guest: the member page, or the public page with its token
 * @returns SMS text and e-mail
 */
function compose(templates: TemplateMap, event: NotifyEvent, booking: BookingNotice, kind: Recipient | 'test', guestPath: string | null = null): { sms: string; mail: Message } {
  const values = variableValues(booking, STATUS[booking.status]?.label ?? booking.status);
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/+$/, '');
  const path = kind === 'admin' ? `/admin/bookings/${booking.id}` : kind === 'guest' ? guestPath : null;
  const link = site && booking.id !== 0 && path ? `${site}${path}` : null;
  const mail = templates[event].email;
  return {
    sms: renderTemplate(templates[event].sms.body, values),
    mail: emailMessage(renderTemplate(mail.subject, values), renderTemplate(mail.body, values), link),
  };
}

/**
 * Read the wording of every event.
 * @param admin service role client
 * @returns templates with stored rows over the defaults
 */
async function loadTemplates(admin: SupabaseClient): Promise<TemplateMap> {
  const { data } = await admin.from('notification_templates').select('event, channel, subject, body');
  return mergeTemplates((data ?? []) as { event: string; channel: string; subject: string; body: string }[]);
}

/**
 * Add the line shown under the bell. A member's step tells the back office;
 * a step by staff tells the member who booked.
 * @param admin service role client
 * @param event what happened
 * @param bookingId booking id
 * @param actor who did it
 */
async function addInboxItem(admin: SupabaseClient, event: NotifyEvent, bookingId: number, actor: Audience): Promise<void> {
  const audience = inboxAudience(event, actor);
  if (!audience) return;
  let memberId: number | null = null;
  if (audience === 'member') {
    const { data } = await admin.from('bookings').select('member_id').eq('id', bookingId).maybeSingle();
    if (!data?.member_id) return;
    memberId = Number(data.member_id);
  }
  await admin.from('inbox_items').insert({ audience, member_id: memberId, event, booking_id: bookingId });
}

/**
 * Notify about a booking event: a line under the bell of the other side, then
 * e-mail and SMS following the rules set in the back office.
 * @param event what happened
 * @param bookingId booking id
 * @param actor who did it: a member or staff
 */
export async function notifyBooking(event: NotifyEvent, bookingId: number, actor: Audience): Promise<void> {
  try {
    const admin = createAdminClient();
    await addInboxItem(admin, event, bookingId, actor);
    const [loaded, senders, templates, { data: ruleRows }] = await Promise.all([
      loadBooking(admin, bookingId),
      loadSenders(admin),
      loadTemplates(admin),
      admin.from('notification_rules').select('event, recipient, email, sms'),
    ]);
    if (!loaded) return;
    let adminEmails = senders.adminEmails;
    if (adminEmails.length === 0) {
      const { data: staff } = await admin.from('staff').select('email').eq('is_active', true).limit(200);
      adminEmails = (staff ?? []).map((row) => String(row.email));
    }
    const rules = mergeRules((ruleRows ?? []) as { event: string; recipient: string; email: boolean; sms: boolean }[]);
    const deliveries = planDeliveries(event, rules, { ...loaded, adminEmails, adminPhones: senders.adminPhones });
    const rows: LogRow[] = await Promise.all(
      deliveries.map(async (delivery) => {
        const text = compose(templates, event, loaded.booking, delivery.kind, loaded.guestPath);
        const outcome = await deliver(senders, delivery, text.sms, text.mail);
        return { event, channel: delivery.channel, recipient_kind: delivery.kind, recipient: delivery.to, booking_id: bookingId, ...outcome };
      }),
    );
    if (rows.length > 0) await admin.from('notification_log').insert(rows);
    if (event === 'new' || event === 'cancelled') await pushLine(compose(templates, event, loaded.booking, 'admin').mail.text);
  } catch (error) {
    // Log the kind of failure only: no addresses, names or message bodies.
    console.error(`notifyBooking(${event}) failed: ${error instanceof Error ? error.name : 'unknown error'}`);
  }
}

/**
 * Send a test message with a made-up booking and record it.
 * @param channel e-mail or SMS
 * @param to address or mobile number, already validated
 * @returns true when the provider accepted the message
 */
export async function sendTestMessage(channel: Channel, to: string): Promise<boolean> {
  const admin = createAdminClient();
  const [senders, templates] = await Promise.all([loadSenders(admin), loadTemplates(admin)]);
  const text = compose(templates, 'confirmed', SAMPLE_BOOKING, 'test');
  const outcome = await deliver(senders, { channel, to, skip: null }, `[ทดสอบ] ${text.sms}`, { ...text.mail, subject: `[ทดสอบ] ${text.mail.subject}` });
  await admin.from('notification_log').insert({ event: 'test', channel, recipient_kind: 'test', recipient: to, booking_id: null, ...outcome });
  return outcome.status === 'sent';
}

/**
 * Send a logged message again with the current wording.
 * @param logId id of the notification_log row
 * @returns true when the provider accepted the message
 */
export async function resendLogged(logId: number): Promise<boolean> {
  const admin = createAdminClient();
  const { data: row } = await admin.from('notification_log').select('event, channel, recipient_kind, recipient, booking_id, status').eq('id', logId).maybeSingle();
  if (!row || row.status !== 'failed' || row.event === 'test' || !row.booking_id) return false;
  const [loaded, senders, templates] = await Promise.all([loadBooking(admin, Number(row.booking_id)), loadSenders(admin), loadTemplates(admin)]);
  if (!loaded) return false;
  const event = row.event as NotifyEvent;
  const kind = row.recipient_kind as Recipient;
  const text = compose(templates, event, loaded.booking, kind, loaded.guestPath);
  const outcome = await deliver(senders, { channel: row.channel as Channel, to: String(row.recipient), skip: null }, text.sms, text.mail);
  await admin.from('notification_log').insert({ event, channel: row.channel, recipient_kind: kind, recipient: row.recipient, booking_id: row.booking_id, ...outcome });
  return outcome.status === 'sent';
}
