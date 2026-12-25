/**
 * Text of the booking notifications. Pure functions; sending is in notify.ts.
 */
import { MAIL_LOGO_SIZE } from './brand-logo';
import { baht, thaiDate, type BookingStatus } from './format';

/** Facts of a booking used in a notification. */
export interface BookingNotice {
  id: number;
  code: string;
  status: BookingStatus;
  hotelName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  units: number;
  priceTotal: number;
  guestName: string;
  companyName: string;
  note: string | null;
}

/** A message ready to send. */
export interface Message {
  subject: string;
  text: string;
  html: string;
}

/**
 * Escape text for use inside HTML.
 * @param value plain text
 * @returns text with & < > " ' replaced
 */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

/**
 * Remove line breaks so a value cannot add headers to an e-mail.
 * @param value text for a subject line
 * @returns one line of at most 150 characters
 */
export function oneLine(value: string): string {
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 150);
}

/** Booking events that can send a notification. */
export const EVENTS = [
  { id: 'new', name: 'มีการจองใหม่', hint: 'ผู้จองส่งคำขอ รอแอดมินยืนยัน' },
  { id: 'confirmed', name: 'ยืนยันการจอง', hint: 'แอดมินกดยืนยัน' },
  { id: 'rejected', name: 'ปฏิเสธการจอง', hint: 'แอดมินยกเลิกคำขอที่ยังรอยืนยัน' },
  { id: 'cancelled', name: 'ยกเลิกการจอง', hint: 'ผู้จองหรือแอดมินยกเลิกการจองที่ยืนยันแล้ว' },
  { id: 'checkin', name: 'เช็คอิน', hint: 'ผู้เข้าพักหรือแอดมินกดเช็คอิน' },
  { id: 'checkout', name: 'เช็คเอาท์', hint: 'ผู้เข้าพักหรือแอดมินกดเช็คเอาท์' },
  { id: 'slip', name: 'ลูกค้าแจ้งชำระเงิน', hint: 'ลูกค้าทั่วไปแนบสลิป รอแอดมินตรวจ' },
  { id: 'slipfail', name: 'สลิปไม่ผ่าน', hint: 'แอดมินตรวจแล้วสลิปไม่ถูกต้อง ให้ลูกค้าแนบใหม่' },
] as const;

/** Id of a booking event. */
export type NotifyEvent = (typeof EVENTS)[number]['id'];
/** Who receives a notification. */
export type Recipient = 'guest' | 'hotel' | 'admin';
/** How a notification is sent. */
export type Channel = 'email' | 'sms';

export const EVENT_IDS = EVENTS.map((event) => event.id) as [NotifyEvent, ...NotifyEvent[]];
export const RECIPIENTS: { id: Recipient; name: string }[] = [
  { id: 'guest', name: 'ผู้จอง' },
  { id: 'hotel', name: 'โรงแรม' },
  { id: 'admin', name: 'แอดมินระบบ' },
];

/** Channels switched on for one recipient. */
export interface Rule {
  email: boolean;
  sms: boolean;
}
/** Rules of every event and recipient. */
export type RuleMap = Record<NotifyEvent, Record<Recipient, Rule>>;

const on = (email: boolean, sms: boolean): Rule => ({ email, sms });

/** Rules used until staff change them. */
export const DEFAULT_RULES: RuleMap = {
  new: { guest: on(true, false), hotel: on(false, false), admin: on(true, true) },
  confirmed: { guest: on(true, true), hotel: on(true, true), admin: on(false, false) },
  rejected: { guest: on(true, true), hotel: on(false, false), admin: on(false, false) },
  cancelled: { guest: on(true, false), hotel: on(true, true), admin: on(true, false) },
  checkin: { guest: on(false, false), hotel: on(false, false), admin: on(false, false) },
  checkout: { guest: on(false, false), hotel: on(false, false), admin: on(false, false) },
  slip: { guest: on(false, false), hotel: on(false, false), admin: on(true, false) },
  slipfail: { guest: on(true, true), hotel: on(false, false), admin: on(false, false) },
};

/** Wording of one event on one channel. The subject is used by e-mail only. */
export interface Template {
  subject: string;
  body: string;
}
/** Wording of every event and channel. */
export type TemplateMap = Record<NotifyEvent, Record<Channel, Template>>;

const SMS_DEFAULTS: Record<NotifyEvent, string> = {
  new: 'จองใหม่ {รหัสจอง} {โรงแรม} เข้าพัก {วันเข้าพัก} {จำนวนคืน} คืน รอยืนยัน',
  confirmed: 'ยืนยันแล้ว {รหัสจอง} {โรงแรม} เข้าพัก {วันเข้าพัก} {จำนวนคืน} คืน',
  rejected: 'การจอง {รหัสจอง} {โรงแรม} ไม่ได้รับการยืนยัน',
  cancelled: 'ยกเลิกการจอง {รหัสจอง} {โรงแรม} เข้าพัก {วันเข้าพัก}',
  checkin: '{ชื่อผู้เข้าพัก} เช็คอิน {โรงแรม} การจอง {รหัสจอง}',
  checkout: '{ชื่อผู้เข้าพัก} เช็คเอาท์ {โรงแรม} การจอง {รหัสจอง}',
  slip: 'แจ้งชำระเงิน {รหัสจอง} {โรงแรม} ยอด {ยอดรวม} รอตรวจสลิป',
  slipfail: 'สลิปของการจอง {รหัสจอง} ไม่ผ่านการตรวจ กรุณาแนบสลิปใหม่',
};

/**
 * Wording used until staff change it.
 * @returns a fresh copy of the default templates
 */
export function defaultTemplates(): TemplateMap {
  const map = {} as TemplateMap;
  for (const event of EVENTS) {
    map[event.id] = {
      sms: { subject: '', body: SMS_DEFAULTS[event.id] },
      email: {
        subject: `[Hotel Fleet Card] ${event.name} {รหัสจอง}`,
        body: `${event.name}\n\nเลขที่จอง: {รหัสจอง}\nสถานะ: {สถานะ}\nที่พัก: {โรงแรม}\nห้อง: {ห้อง}\nเข้าพัก: {วันเข้าพัก} ถึง {วันออก} ({จำนวนคืน} คืน)\nผู้เข้าพัก: {ชื่อผู้เข้าพัก}\nยอดรวม: {ยอดรวม}`,
      },
    };
  }
  return map;
}

/** Placeholders that a template may use. */
export const VARIABLES = ['{รหัสจอง}', '{โรงแรม}', '{ห้อง}', '{วันเข้าพัก}', '{วันออก}', '{จำนวนคืน}', '{ชื่อผู้เข้าพัก}', '{ยอดรวม}', '{สถานะ}'] as const;

/** A made-up booking for previews and test messages. */
export const SAMPLE_BOOKING: BookingNotice = {
  id: 0,
  code: 'HB-000123',
  status: 'confirmed',
  hotelName: 'โรงแรมตัวอย่าง',
  roomName: 'Superior',
  checkIn: '2027-01-05',
  checkOut: '2027-01-07',
  nights: 2,
  units: 1,
  priceTotal: 2400,
  guestName: 'คุณสมชาย',
  companyName: 'บริษัทตัวอย่าง',
  note: null,
};

/**
 * Values of the placeholders for one booking.
 * @param booking booking facts
 * @param statusLabel Thai label of the booking status
 * @returns placeholder to value
 */
export function variableValues(booking: BookingNotice, statusLabel: string): Record<(typeof VARIABLES)[number], string> {
  return {
    '{รหัสจอง}': booking.code,
    '{โรงแรม}': booking.hotelName,
    '{ห้อง}': booking.roomName,
    '{วันเข้าพัก}': thaiDate(booking.checkIn),
    '{วันออก}': thaiDate(booking.checkOut),
    '{จำนวนคืน}': String(booking.nights),
    '{ชื่อผู้เข้าพัก}': booking.guestName,
    '{ยอดรวม}': `${baht(booking.priceTotal)} บาท`,
    '{สถานะ}': statusLabel,
  };
}

/**
 * Fill the placeholders of a template. Unknown placeholders stay as typed.
 * @param text template text
 * @param values placeholder to value
 * @returns text with every known placeholder replaced
 */
export function renderTemplate(text: string, values: Record<string, string>): string {
  let out = text;
  for (const [token, value] of Object.entries(values)) out = out.split(token).join(value);
  return out;
}

/** Longest SMS the provider accepts in one send: 10 parts of Thai text. */
export const SMS_MAX_LENGTH = 670;

/**
 * Number of SMS credits a text uses for one recipient. Text with any
 * non-English character is 70 characters for one message and 67 per part when
 * longer; plain English is 160 and 153.
 * @param text message text
 * @returns credits, 0 for an empty text
 */
export function smsSegments(text: string): number {
  const length = text.length;
  if (length === 0) return 0;
  const plain = /^[\x20-\x7e\r\n]*$/.test(text);
  const [single, part] = plain ? [160, 153] : [70, 67];
  return length <= single ? 1 : Math.ceil(length / part);
}

/**
 * Normalise a Thai mobile number. Land lines cannot receive SMS.
 * @param value number as typed, with spaces, dashes or a +66 prefix
 * @returns ten digits starting with 06, 08 or 09, or null when it is not a mobile number
 */
export function mobileNumber(value: string | null | undefined): string | null {
  const digits = (value ?? '').replace(/[\s\-().]/g, '').replace(/^\+?66/, '0');
  return /^0[689]\d{8}$/.test(digits) ? digits : null;
}

/** Content id of the logo attached to every e-mail; the HTML body refers to it. */
export const MAIL_LOGO_CID = 'brand-logo@hotel-fleet-card';

/**
 * Build an e-mail from a rendered template. The HTML starts with the logo,
 * which the sender attaches inline under MAIL_LOGO_CID.
 * @param subject rendered subject
 * @param body rendered plain text body
 * @param link address of the booking page for this recipient, or null for none
 * @returns subject, plain text and HTML
 */
export function emailMessage(subject: string, body: string, link: string | null): Message {
  const text = link ? `${body}\n\nดูรายละเอียด: ${link}\n` : `${body}\n`;
  const html =
    `<div style="margin:0 0 16px"><img src="cid:${MAIL_LOGO_CID}" alt="Hotel Fleet Card" width="${MAIL_LOGO_SIZE.width}" height="${MAIL_LOGO_SIZE.height}" style="display:block;border:0"></div>` +
    `<div style="font-family:sans-serif;font-size:15px;color:#16202e;white-space:pre-line">${escapeHtml(body)}</div>` +
    (link ? `<p style="font-family:sans-serif;font-size:15px"><a href="${escapeHtml(link)}">ดูรายละเอียดการจอง</a></p>` : '');
  return { subject: oneLine(subject), text, html };
}
