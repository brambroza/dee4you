/**
 * Content of the public site that staff edit in the back office: the
 * questions page and the contact page. Pure helpers, no database here.
 */

/** One question with its answer. */
export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
}

/** Contact details of the service; an empty text means "not shown". */
export interface ContactSettings {
  intro: string;
  phone: string;
  email: string;
  line_id: string;
  facebook: string;
  address: string;
  hours: string;
  map_url: string;
}

/** Contact details before staff fill anything in. */
export const EMPTY_CONTACT: ContactSettings = { intro: '', phone: '', email: '', line_id: '', facebook: '', address: '', hours: '', map_url: '' };

/** One way to reach the service, ready to show. */
export interface ContactChannel {
  kind: 'phone' | 'email' | 'line' | 'facebook' | 'address' | 'hours';
  label: string;
  value: string;
  /** Link that starts a call, a message or opens a page; null for plain text. */
  href: string | null;
  /** Whether the link leaves the site. */
  external: boolean;
}

/**
 * Questions to show on the public page: active ones in display order.
 * When the table could not be read (for example the migration is not there
 * yet) the built-in questions are shown instead of an empty page.
 * @param rows rows from the database, or null when the read failed
 * @param fallback built-in questions
 * @returns questions and answers in display order
 */
export function visibleFaq(rows: FaqItem[] | null | undefined, fallback: { question: string; answer: string }[]): { question: string; answer: string }[] {
  if (!rows) return fallback;
  return rows
    .filter((row) => row.is_active && row.question.trim() !== '' && row.answer.trim() !== '')
    .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
    .map((row) => ({ question: row.question.trim(), answer: row.answer.trim() }));
}

/**
 * Link that starts a phone call.
 * @param phone number as typed, may hold spaces, dashes and brackets
 * @returns "tel:" link, or null when there is no usable number
 */
export function telHref(phone: string | null | undefined): string | null {
  const value = (phone ?? '').trim();
  if (!/^[0-9+() -]+$/.test(value)) return null;
  const digits = value.replace(/[^0-9+]/g, '');
  if (!/^\+?[0-9]{3,20}$/.test(digits)) return null;
  return `tel:${digits}`;
}

/**
 * Link that opens a LINE chat. An id that starts with "@" is an official account.
 * @param id LINE id as typed
 * @returns link to line.me, or null when the id is not usable
 */
export function lineHref(id: string | null | undefined): string | null {
  const value = (id ?? '').trim();
  if (!/^@?[A-Za-z0-9._-]{1,40}$/.test(value)) return null;
  return value.startsWith('@') ? `https://line.me/R/ti/p/${encodeURIComponent(value)}` : `https://line.me/ti/p/~${encodeURIComponent(value)}`;
}

/**
 * Accept only an https address, so stored text can never become a script link.
 * @param url address as stored
 * @returns the address, or null when it is not a valid https one
 */
export function safeHttps(url: string | null | undefined): string | null {
  const value = (url ?? '').trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Link that opens a new e-mail.
 * @param email address as stored
 * @returns "mailto:" link, or null when the address is not usable
 */
export function mailHref(email: string | null | undefined): string | null {
  const value = (email ?? '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? `mailto:${value}` : null;
}

/**
 * The filled-in ways to reach the service, in the order they are shown.
 * @param settings contact details
 * @returns one entry for every detail that has a value
 */
export function contactChannels(settings: ContactSettings): ContactChannel[] {
  const channels: ContactChannel[] = [];
  const add = (kind: ContactChannel['kind'], label: string, raw: string, href: string | null, external = false): void => {
    const value = raw.trim();
    if (value) channels.push({ kind, label, value, href, external: external && href !== null });
  };
  add('phone', 'โทรศัพท์', settings.phone, telHref(settings.phone));
  add('line', 'LINE', settings.line_id, lineHref(settings.line_id), true);
  add('email', 'อีเมล', settings.email, mailHref(settings.email));
  if (safeHttps(settings.facebook)) add('facebook', 'Facebook', 'เปิดเพจ Facebook', safeHttps(settings.facebook), true);
  add('hours', 'เวลาทำการ', settings.hours, null);
  add('address', 'ที่อยู่', settings.address, null);
  return channels;
}

/**
 * Whether staff filled in at least one way to reach the service.
 * @param settings contact details
 * @returns true when the contact page has something to show
 */
export function hasContact(settings: ContactSettings): boolean {
  return contactChannels(settings).length > 0;
}
