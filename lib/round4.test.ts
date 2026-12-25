import { MAIL_LOGO_PNG_BASE64, MAIL_LOGO_SIZE } from './brand-logo';
import { describe, expect, it, vi } from 'vitest';
import { maskRecipient, mergeRules, mergeTemplates, planDeliveries, type Contacts } from './notify-plan';
import {
  DEFAULT_RULES,
  EVENTS,
  SAMPLE_BOOKING,
  SMS_MAX_LENGTH,
  VARIABLES,
  defaultTemplates,
  MAIL_LOGO_CID,
  emailMessage,
  mobileNumber,
  renderTemplate,
  smsSegments,
  variableValues,
} from './notify-text';
import { logIdSchema, notifyRecipientsSchema, smsProviderSchema, smtpSchema, templateSchema, testMailSchema, testSmsSchema } from './schemas';
import { sendSms } from './sms';

const contacts: Contacts = {
  guestEmail: 'guest@example.test',
  guestPhone: '081-234-5678',
  hotelEmail: 'front@example.test',
  hotelPhone: '02-123-4567',
  adminEmails: ['a@example.test', 'A@example.test', 'bad'],
  adminPhones: ['+66891112222'],
};

describe('notification text', () => {
  const values = variableValues(SAMPLE_BOOKING, 'ยืนยันแล้ว');
  it('has a value for every placeholder', () => {
    expect(Object.keys(values).sort()).toEqual([...VARIABLES].sort());
    expect(values['{ยอดรวม}']).toBe('2,400 บาท');
    expect(values['{จำนวนคืน}']).toBe('2');
  });
  it('fills known placeholders, every occurrence, and leaves unknown ones', () => {
    expect(renderTemplate('{รหัสจอง} {รหัสจอง} {ไม่มี}', values)).toBe('HB-000123 HB-000123 {ไม่มี}');
  });
  it('has default wording for every event and channel, within the SMS limit', () => {
    const templates = defaultTemplates();
    for (const event of EVENTS) {
      expect(templates[event.id].sms.body.length).toBeGreaterThan(0);
      expect(renderTemplate(templates[event.id].sms.body, values).length).toBeLessThanOrEqual(SMS_MAX_LENGTH);
      expect(templates[event.id].email.subject).toContain('{รหัสจอง}');
      expect(templates[event.id].email.body).toContain(event.name);
    }
    templates.new.sms.body = 'changed';
    expect(defaultTemplates().new.sms.body).not.toBe('changed');
  });
  it('counts SMS credits for Thai and English text', () => {
    expect(smsSegments('')).toBe(0);
    expect(smsSegments('ก'.repeat(70))).toBe(1);
    expect(smsSegments('ก'.repeat(71))).toBe(2);
    expect(smsSegments('ก'.repeat(134))).toBe(2);
    expect(smsSegments('ก'.repeat(135))).toBe(3);
    expect(smsSegments('ก'.repeat(670))).toBe(10);
    expect(smsSegments('a'.repeat(160))).toBe(1);
    expect(smsSegments('a'.repeat(161))).toBe(2);
  });
  it('accepts Thai mobile numbers only', () => {
    expect(mobileNumber('081-234-5678')).toBe('0812345678');
    expect(mobileNumber('+66 81 234 5678')).toBe('0812345678');
    expect(mobileNumber('66912345678')).toBe('0912345678');
    expect(mobileNumber('02-123-4567')).toBeNull();
    expect(mobileNumber('0812345')).toBeNull();
    expect(mobileNumber(null)).toBeNull();
  });
  it('builds an e-mail that escapes HTML and keeps the subject on one line', () => {
    const message = emailMessage('หัวเรื่อง\r\nBcc: x@y.z', 'Hotel <b>A</b>', 'https://example.test/bookings/7?a=1&b=2');
    expect(message.subject).toBe('หัวเรื่อง Bcc: x@y.z');
    expect(message.html).toContain('Hotel &lt;b&gt;A&lt;/b&gt;');
    expect(message.html).toContain('href="https://example.test/bookings/7?a=1&amp;b=2"');
    expect(message.text).toContain('ดูรายละเอียด: https://example.test/bookings/7');
    const plain = emailMessage('s', 'body', null);
    expect(plain.text).toBe('body\n');
    expect(plain.html).not.toContain('<a ');
    expect(plain.html).toContain(`<img src="cid:${MAIL_LOGO_CID}" alt="Hotel Fleet Card"`);
    expect(Buffer.from(MAIL_LOGO_PNG_BASE64, 'base64').subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(MAIL_LOGO_SIZE.width).toBeGreaterThan(MAIL_LOGO_SIZE.height);
  });
});

describe('notification plan', () => {
  it('uses the defaults until rows are stored and ignores unknown rows', () => {
    const rules = mergeRules([
      { event: 'checkin', recipient: 'admin', email: true, sms: false },
      { event: 'nope', recipient: 'admin', email: true, sms: true },
      { event: 'new', recipient: 'nobody', email: true, sms: true },
    ]);
    expect(rules.checkin.admin).toEqual({ email: true, sms: false });
    expect(rules.confirmed).toEqual(DEFAULT_RULES.confirmed);
    expect(DEFAULT_RULES.checkin.admin.email).toBe(false);
  });
  it('puts stored wording over the defaults', () => {
    const templates = mergeTemplates([
      { event: 'new', channel: 'sms', subject: '', body: 'สั้น' },
      { event: 'new', channel: 'fax', subject: '', body: 'x' },
      { event: 'gone', channel: 'sms', subject: '', body: 'x' },
      { event: 'confirmed', channel: 'email', subject: 'S', body: '' },
    ]);
    expect(templates.new.sms.body).toBe('สั้น');
    expect(templates.confirmed.email.subject).toContain('ยืนยันการจอง');
  });
  it('sends a confirmation to the guest and the hotel, and says why a land line gets no SMS', () => {
    const plan = planDeliveries('confirmed', DEFAULT_RULES, contacts);
    expect(plan).toEqual([
      { channel: 'email', kind: 'guest', to: 'guest@example.test', skip: null },
      { channel: 'sms', kind: 'guest', to: '0812345678', skip: null },
      { channel: 'email', kind: 'hotel', to: 'front@example.test', skip: null },
      { channel: 'sms', kind: 'hotel', to: '02-123-4567', skip: 'not-mobile' },
    ]);
  });
  it('sends a new booking to each back office address once', () => {
    const plan = planDeliveries('new', DEFAULT_RULES, contacts);
    expect(plan.filter((d) => d.kind === 'admin')).toEqual([
      { channel: 'email', kind: 'admin', to: 'a@example.test', skip: null },
      { channel: 'sms', kind: 'admin', to: '0891112222', skip: null },
    ]);
  });
  it('records a recipient with nothing on file and sends nothing for a silent event', () => {
    const empty: Contacts = { guestEmail: null, guestPhone: ' ', hotelEmail: null, hotelPhone: null, adminEmails: [], adminPhones: [] };
    expect(planDeliveries('rejected', DEFAULT_RULES, empty)).toEqual([
      { channel: 'email', kind: 'guest', to: '-', skip: 'no-address' },
      { channel: 'sms', kind: 'guest', to: '-', skip: 'no-address' },
    ]);
    expect(planDeliveries('checkout', DEFAULT_RULES, contacts)).toEqual([]);
  });
  it('hides part of an address or number', () => {
    expect(maskRecipient('guest@example.test')).toBe('gu***@example.test');
    expect(maskRecipient('a@example.test')).toBe('a***@example.test');
    expect(maskRecipient('0812345678')).toBe('081-xxx-5678');
    expect(maskRecipient('-')).toBe('-');
  });
});

describe('sendSms', () => {
  const config = { apiKey: 'key', apiSecret: 'secret', sender: 'Demo' };
  const reply = (status: number, body: unknown) => vi.fn(async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
  it('posts a form with basic authentication', async () => {
    const fetcher = reply(200, { remaining_credit: 41, phone_number_list: [{ number: '66812345678' }], bad_phone_number_list: [] });
    expect(await sendSms(config, '0812345678', 'สวัสดี', fetcher)).toEqual({ ok: true, credit: 41 });
    const [url, init] = (fetcher as unknown as { mock: { calls: [string, RequestInit][] } }).mock.calls[0]!;
    expect(url).toBe('https://api-v2.thaibulksms.com/sms');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).Authorization).toBe(`Basic ${Buffer.from('key:secret').toString('base64')}`);
    const body = new URLSearchParams(String(init.body));
    expect(body.get('msisdn')).toBe('0812345678');
    expect(body.get('message')).toBe('สวัสดี');
    expect(body.get('sender')).toBe('Demo');
  });
  it('does not call the provider without an account', async () => {
    const fetcher = reply(200, {});
    expect(await sendSms({ ...config, apiSecret: '' }, '0812345678', 'x', fetcher)).toEqual({ ok: false, detail: 'not-configured' });
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('reports a refused request, a refused number, a broken reply and a network error', async () => {
    expect(await sendSms(config, '0812345678', 'x', reply(401, { error: {} }))).toEqual({ ok: false, detail: 'sms-http-401' });
    expect(await sendSms(config, '0812345678', 'x', reply(200, { phone_number_list: [], bad_phone_number_list: [{ number: 'x' }] }))).toEqual({ ok: false, detail: 'sms-rejected' });
    const notJson = vi.fn(async () => new Response('<html>', { status: 200 })) as unknown as typeof fetch;
    expect(await sendSms(config, '0812345678', 'x', notJson)).toEqual({ ok: false, detail: 'sms-rejected' });
    const down = vi.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    expect(await sendSms(config, '0812345678', 'x', down)).toEqual({ ok: false, detail: 'sms-network' });
    expect(await sendSms(config, '0812345678', 'x', reply(200, { phone_number_list: [{}] }))).toEqual({ ok: true, credit: null });
  });
});

describe('notification schemas', () => {
  it('reads comma separated recipients', () => {
    const parsed = notifyRecipientsSchema.parse({ admin_emails: ' A@Example.test, b@example.test ,', admin_phones: '081-234-5678, +66891112222' });
    expect(parsed).toEqual({ admin_emails: ['a@example.test', 'b@example.test'], admin_phones: ['0812345678', '0891112222'] });
    expect(notifyRecipientsSchema.parse({ admin_emails: '', admin_phones: '' })).toEqual({ admin_emails: [], admin_phones: [] });
    expect(notifyRecipientsSchema.safeParse({ admin_emails: 'not-an-email', admin_phones: '' }).success).toBe(false);
    expect(notifyRecipientsSchema.safeParse({ admin_emails: '', admin_phones: '021234567' }).success).toBe(false);
    expect(notifyRecipientsSchema.safeParse({ admin_emails: Array.from({ length: 11 }, (_, i) => `a${i}@example.test`).join(','), admin_phones: '' }).success).toBe(false);
  });
  it('limits template text by channel', () => {
    expect(templateSchema.safeParse({ event: 'new', channel: 'sms', subject: '', body: 'ก'.repeat(670) }).success).toBe(true);
    expect(templateSchema.safeParse({ event: 'new', channel: 'sms', subject: '', body: 'ก'.repeat(671) }).success).toBe(false);
    expect(templateSchema.safeParse({ event: 'new', channel: 'email', subject: '', body: 'x' }).success).toBe(false);
    expect(templateSchema.safeParse({ event: 'new', channel: 'email', subject: 'a\nb', body: 'x' }).success).toBe(false);
    expect(templateSchema.safeParse({ event: 'new', channel: 'email', subject: 'S', body: 'ก'.repeat(4000) }).success).toBe(true);
    expect(templateSchema.safeParse({ event: 'other', channel: 'sms', subject: '', body: 'x' }).success).toBe(false);
    expect(templateSchema.safeParse({ event: 'new', channel: 'sms', subject: '', body: '   ' }).success).toBe(false);
  });
  it('checks provider settings', () => {
    expect(smsProviderSchema.safeParse({ sms_sender: 'HotelFleet', sms_api_key: '', sms_api_secret: '' }).success).toBe(true);
    expect(smsProviderSchema.safeParse({ sms_sender: 'TwelveLetter', sms_api_key: '', sms_api_secret: '' }).success).toBe(false);
    expect(smsProviderSchema.safeParse({ sms_sender: 'A', sms_api_key: 'has space', sms_api_secret: '' }).success).toBe(false);
    const smtp = { smtp_host: 'SMTP.Example.com', smtp_port: '587', smtp_user: 'u', smtp_password: '', mail_from_name: 'Hotel', mail_from_address: 'No-Reply@Example.com' };
    expect(smtpSchema.parse(smtp)).toMatchObject({ smtp_host: 'smtp.example.com', smtp_port: 587, mail_from_address: 'no-reply@example.com' });
    expect(smtpSchema.safeParse({ ...smtp, smtp_host: '', mail_from_address: '' }).success).toBe(true);
    expect(smtpSchema.safeParse({ ...smtp, mail_from_address: '' }).success).toBe(false);
    expect(smtpSchema.safeParse({ ...smtp, smtp_port: '22' }).success).toBe(false);
    expect(smtpSchema.safeParse({ ...smtp, smtp_host: 'localhost:25/x' }).success).toBe(false);
    expect(smtpSchema.safeParse({ ...smtp, smtp_host: '127.0.0.1@evil' }).success).toBe(false);
    expect(smtpSchema.safeParse({ ...smtp, mail_from_name: 'A <b@c.d>' }).success).toBe(false);
  });
  it('checks test recipients and log ids', () => {
    expect(testSmsSchema.parse({ to: '081 234 5678' })).toEqual({ to: '0812345678' });
    expect(testSmsSchema.safeParse({ to: '12345' }).success).toBe(false);
    expect(testMailSchema.safeParse({ to: 'x@example.test' }).success).toBe(true);
    expect(testMailSchema.safeParse({ to: 'x' }).success).toBe(false);
    expect(logIdSchema.safeParse({ log_id: '12' }).success).toBe(true);
    expect(logIdSchema.safeParse({ log_id: '-1' }).success).toBe(false);
  });
});

describe('bell notifications', () => {
  it('tells the other side about a booking step', async () => {
    const { inboxAudience } = await import('./inbox-text');
    expect(inboxAudience('new', 'member')).toBe('staff');
    expect(inboxAudience('cancelled', 'member')).toBe('staff');
    expect(inboxAudience('checkin', 'member')).toBe('staff');
    expect(inboxAudience('confirmed', 'staff')).toBe('member');
    expect(inboxAudience('rejected', 'staff')).toBe('member');
    expect(inboxAudience('cancelled', 'staff')).toBe('member');
    expect(inboxAudience('confirmed', 'member')).toBeNull();
    expect(inboxAudience('new', 'staff')).toBeNull();
  });
  it('words the same event for each side and falls back for unknown ones', async () => {
    const { inboxTitle } = await import('./inbox-text');
    expect(inboxTitle('cancelled', 'staff')).toBe('ผู้จองยกเลิกการจอง');
    expect(inboxTitle('cancelled', 'member')).toBe('เจ้าหน้าที่ยกเลิกการจองของคุณ');
    expect(inboxTitle('confirmed', 'staff')).toBe('ยืนยันการจอง');
    expect(inboxTitle('other', 'member')).toBe('แจ้งเตือน');
  });
  it('builds items with links, details and the unread mark', async () => {
    const { toInboxItems, freshItems } = await import('./inbox-text');
    const rows = [
      { id: 9, created_at: '2026-12-25T03:00:00Z', event: 'new', booking_id: 70, booking: { code: 'B-70', hotel: [{ name: 'Hotel A' }] } },
      { id: 8, created_at: '2026-12-25T01:00:00Z', event: 'checkin', booking_id: 60, booking: [{ code: 'B-60', hotel: null }] },
      { id: 7, created_at: '2026-12-24T01:00:00Z', event: 'cancelled', booking_id: 50, booking: null },
    ];
    const items = toInboxItems(rows, '2026-12-25T02:00:00Z', 'staff');
    expect(items.map((item) => item.unread)).toEqual([true, false, false]);
    expect(items[0]).toMatchObject({ id: 9, title: 'มีคำขอจองใหม่ รอยืนยัน', detail: 'B-70 · Hotel A', href: '/admin/bookings/70' });
    expect(items[1]?.detail).toBe('B-60');
    expect(items[2]?.detail).toBe('');
    expect(toInboxItems(rows, null, 'member').every((item) => item.unread)).toBe(true);
    expect(toInboxItems(rows, null, 'member')[0]?.href).toBe('/bookings/70');
    expect(freshItems(items, 8).map((item) => item.id)).toEqual([9]);
    expect(freshItems(items, 9)).toEqual([]);
    expect(freshItems(toInboxItems(rows, null, 'staff'), 7).map((item) => item.id)).toEqual([9, 8]);
  });
});
