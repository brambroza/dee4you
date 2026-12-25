/**
 * Decides who gets which message for a booking event. Pure functions; the
 * database and the sending are in notify.ts.
 */
import {
  DEFAULT_RULES,
  EVENT_IDS,
  defaultTemplates,
  mobileNumber,
  type Channel,
  type NotifyEvent,
  type Recipient,
  type RuleMap,
  type TemplateMap,
} from './notify-text';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RECIPIENT_IDS: Recipient[] = ['guest', 'hotel', 'admin'];

/** Addresses and numbers known for one booking. */
export interface Contacts {
  guestEmail: string | null;
  guestPhone: string | null;
  hotelEmail: string | null;
  hotelPhone: string | null;
  adminEmails: string[];
  adminPhones: string[];
}

/** One message to send, or the reason it cannot be sent. */
export interface Delivery {
  channel: Channel;
  kind: Recipient;
  to: string;
  skip: 'no-address' | 'not-mobile' | null;
}

/**
 * Put stored rule rows over the defaults.
 * @param rows rows of notification_rules
 * @returns rules of every event and recipient
 */
export function mergeRules(rows: { event: string; recipient: string; email: boolean; sms: boolean }[]): RuleMap {
  const map = structuredClone(DEFAULT_RULES);
  for (const row of rows) {
    const event = row.event as NotifyEvent;
    const recipient = row.recipient as Recipient;
    if (EVENT_IDS.includes(event) && RECIPIENT_IDS.includes(recipient)) map[event][recipient] = { email: row.email === true, sms: row.sms === true };
  }
  return map;
}

/**
 * Put stored template rows over the defaults.
 * @param rows rows of notification_templates
 * @returns wording of every event and channel
 */
export function mergeTemplates(rows: { event: string; channel: string; subject: string; body: string }[]): TemplateMap {
  const map = defaultTemplates();
  for (const row of rows) {
    const event = row.event as NotifyEvent;
    if (EVENT_IDS.includes(event) && (row.channel === 'email' || row.channel === 'sms') && row.body) {
      map[event][row.channel] = { subject: row.subject ?? '', body: row.body };
    }
  }
  return map;
}

/**
 * List the messages of one event. A recipient whose channel is on but who has
 * no usable address comes back with "skip" set, so the log can say why.
 * @param event booking event
 * @param rules rules of every event
 * @param contacts addresses and numbers of this booking
 * @returns deliveries without duplicates
 */
export function planDeliveries(event: NotifyEvent, rules: RuleMap, contacts: Contacts): Delivery[] {
  const emails: Record<Recipient, (string | null)[]> = { guest: [contacts.guestEmail], hotel: [contacts.hotelEmail], admin: contacts.adminEmails };
  const phones: Record<Recipient, (string | null)[]> = { guest: [contacts.guestPhone], hotel: [contacts.hotelPhone], admin: contacts.adminPhones };
  const deliveries: Delivery[] = [];
  const seen = new Set<string>();
  const add = (delivery: Delivery): void => {
    const key = `${delivery.channel}:${delivery.to.toLowerCase()}`;
    if (delivery.skip === null && seen.has(key)) return;
    if (delivery.skip === null) seen.add(key);
    deliveries.push(delivery);
  };
  for (const kind of RECIPIENT_IDS) {
    const rule = rules[event][kind];
    if (rule.email) {
      const valid = emails[kind].map((value) => (value ?? '').trim()).filter((value) => EMAIL_PATTERN.test(value));
      if (valid.length === 0) add({ channel: 'email', kind, to: '-', skip: 'no-address' });
      for (const to of valid) add({ channel: 'email', kind, to, skip: null });
    }
    if (rule.sms) {
      const typed = phones[kind].map((value) => (value ?? '').trim()).filter((value) => value !== '');
      if (typed.length === 0) add({ channel: 'sms', kind, to: '-', skip: 'no-address' });
      for (const value of typed) {
        const mobile = mobileNumber(value);
        add(mobile ? { channel: 'sms', kind, to: mobile, skip: null } : { channel: 'sms', kind, to: value.slice(0, 30), skip: 'not-mobile' });
      }
    }
  }
  return deliveries;
}

/**
 * Hide the middle of an address or number for display in a list.
 * @param value e-mail address or phone number
 * @returns value with part of it replaced by "x" or "*"
 */
export function maskRecipient(value: string): string {
  const at = value.indexOf('@');
  if (at > 0) return `${value.slice(0, Math.min(2, at))}***${value.slice(at)}`;
  const digits = value.replace(/\D/g, '');
  return digits.length >= 9 ? `${digits.slice(0, 3)}-xxx-${digits.slice(-4)}` : value;
}
