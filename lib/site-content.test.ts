import { describe, expect, it } from 'vitest';
import { contactSettingsSchema, faqDeleteSchema, faqItemSchema } from './schemas';
import { EMPTY_CONTACT, contactChannels, hasContact, lineHref, mailHref, safeHttps, telHref, visibleFaq, type FaqItem } from './site-content';

const row = (id: number, sort: number, active = true, question = `q${id}`, answer = `a${id}`): FaqItem => ({ id, question, answer, sort_order: sort, is_active: active });

describe('visibleFaq', () => {
  const fallback = [{ question: 'built-in', answer: 'yes' }];
  it('shows the built-in questions when the table could not be read', () => {
    expect(visibleFaq(null, fallback)).toBe(fallback);
    expect(visibleFaq(undefined, fallback)).toBe(fallback);
  });
  it('shows nothing when staff removed every question', () => {
    expect(visibleFaq([], fallback)).toEqual([]);
  });
  it('orders by position then id, and leaves out hidden and blank ones', () => {
    const rows = [row(3, 20), row(1, 20), row(2, 10), row(4, 5, false), row(5, 1, true, '  ', 'a'), row(6, 2, true, 'q', ' ')];
    expect(visibleFaq(rows, fallback).map((item) => item.question)).toEqual(['q2', 'q1', 'q3']);
  });
  it('trims the text', () => {
    expect(visibleFaq([row(1, 0, true, ' why ', ' because ')], fallback)).toEqual([{ question: 'why', answer: 'because' }]);
  });
});

describe('contact links', () => {
  it('makes a call link from a typed number', () => {
    expect(telHref('02-123-4567')).toBe('tel:021234567');
    expect(telHref('+66 (0) 81 234 5678')).toBe('tel:+660812345678');
    expect(telHref(' 1234 ')).toBe('tel:1234');
  });
  it('refuses text that is not a number', () => {
    expect(telHref('call me')).toBeNull();
    expect(telHref('')).toBeNull();
    expect(telHref(null)).toBeNull();
    expect(telHref('12')).toBeNull();
    expect(telHref('08+123')).toBeNull();
    expect(telHref('javascript:alert(1)')).toBeNull();
  });
  it('makes a LINE link for official and personal ids', () => {
    expect(lineHref('@hotelfleet')).toBe('https://line.me/R/ti/p/%40hotelfleet');
    expect(lineHref('somchai.s')).toBe('https://line.me/ti/p/~somchai.s');
    expect(lineHref('bad id')).toBeNull();
    expect(lineHref('')).toBeNull();
    expect(lineHref(undefined)).toBeNull();
    expect(lineHref('a/b')).toBeNull();
  });
  it('accepts only https addresses', () => {
    expect(safeHttps('https://maps.example.com/x?y=1')).toBe('https://maps.example.com/x?y=1');
    expect(safeHttps('http://example.com')).toBeNull();
    expect(safeHttps('javascript:alert(1)')).toBeNull();
    expect(safeHttps('not a url')).toBeNull();
    expect(safeHttps('')).toBeNull();
    expect(safeHttps(null)).toBeNull();
  });
  it('makes a mail link from a valid address only', () => {
    expect(mailHref(' hello@example.com ')).toBe('mailto:hello@example.com');
    expect(mailHref('hello')).toBeNull();
    expect(mailHref('a b@example.com')).toBeNull();
    expect(mailHref(null)).toBeNull();
  });
});

describe('contactChannels', () => {
  it('is empty before staff fill anything in', () => {
    expect(contactChannels(EMPTY_CONTACT)).toEqual([]);
    expect(hasContact(EMPTY_CONTACT)).toBe(false);
    expect(hasContact({ ...EMPTY_CONTACT, intro: 'hello', map_url: 'https://maps.example.com' })).toBe(false);
  });
  it('lists the filled-in details in display order with their links', () => {
    const channels = contactChannels({ ...EMPTY_CONTACT, phone: '02-123-4567', email: 'hello@example.com', line_id: '@fleet', facebook: 'https://facebook.com/fleet', address: '1 ถนนสุขุมวิท', hours: 'จ-ศ 9:00-18:00' });
    expect(channels.map((channel) => channel.kind)).toEqual(['phone', 'line', 'email', 'facebook', 'hours', 'address']);
    expect(channels[0]).toEqual({ kind: 'phone', label: 'โทรศัพท์', value: '02-123-4567', href: 'tel:021234567', external: false });
    expect(channels[1]?.external).toBe(true);
    expect(channels[2]?.href).toBe('mailto:hello@example.com');
    expect(channels[3]).toMatchObject({ value: 'เปิดเพจ Facebook', href: 'https://facebook.com/fleet', external: true });
    expect(channels[4]?.href).toBeNull();
    expect(hasContact({ ...EMPTY_CONTACT, hours: 'ทุกวัน' })).toBe(true);
  });
  it('leaves out a Facebook address that is not https and shows a broken number as text', () => {
    const channels = contactChannels({ ...EMPTY_CONTACT, facebook: 'http://facebook.com/x', phone: 'ext' });
    expect(channels).toEqual([{ kind: 'phone', label: 'โทรศัพท์', value: 'ext', href: null, external: false }]);
  });
});

describe('content forms', () => {
  it('accepts a question and reads the switches', () => {
    expect(faqItemSchema.parse({ id: '', question: ' q ', answer: ' a ', sort_order: '20', is_active: 'on' })).toEqual({ id: 0, question: 'q', answer: 'a', sort_order: 20, is_active: true });
    expect(faqItemSchema.parse({ id: '7', question: 'q', answer: 'a', sort_order: '', is_active: null })).toEqual({ id: 7, question: 'q', answer: 'a', sort_order: 0, is_active: false });
  });
  it('refuses a blank or oversized question', () => {
    expect(faqItemSchema.safeParse({ id: '', question: '  ', answer: 'a', sort_order: '0' }).success).toBe(false);
    expect(faqItemSchema.safeParse({ id: '', question: 'q', answer: '', sort_order: '0' }).success).toBe(false);
    expect(faqItemSchema.safeParse({ id: '', question: 'q'.repeat(301), answer: 'a', sort_order: '0' }).success).toBe(false);
    expect(faqItemSchema.safeParse({ id: '', question: 'q', answer: 'a'.repeat(2001), sort_order: '0' }).success).toBe(false);
    expect(faqItemSchema.safeParse({ id: '', question: 'q', answer: 'a', sort_order: '10000' }).success).toBe(false);
    expect(faqItemSchema.safeParse({ id: '-1', question: 'q', answer: 'a', sort_order: '0' }).success).toBe(false);
  });
  it('needs an id to delete', () => {
    expect(faqDeleteSchema.parse({ id: '5' })).toEqual({ id: 5 });
    expect(faqDeleteSchema.safeParse({ id: '0' }).success).toBe(false);
    expect(faqDeleteSchema.safeParse({ id: 'x' }).success).toBe(false);
  });
  it('accepts empty and filled contact details', () => {
    expect(contactSettingsSchema.parse({ intro: '', phone: '', email: '', line_id: '', facebook: '', address: '', hours: '', map_url: '' })).toEqual(EMPTY_CONTACT);
    const filled = contactSettingsSchema.parse({ intro: ' hi ', phone: ' 02-123-4567 ', email: ' Hello@Example.com ', line_id: '@fleet', facebook: 'https://facebook.com/x', address: 'a', hours: 'h', map_url: 'https://maps.example.com' });
    expect(filled).toMatchObject({ intro: 'hi', phone: '02-123-4567', email: 'hello@example.com', line_id: '@fleet' });
  });
  it('refuses unsafe contact details', () => {
    const base = { intro: '', phone: '', email: '', line_id: '', facebook: '', address: '', hours: '', map_url: '' };
    expect(contactSettingsSchema.safeParse({ ...base, phone: 'call me' }).success).toBe(false);
    expect(contactSettingsSchema.safeParse({ ...base, email: 'nope' }).success).toBe(false);
    expect(contactSettingsSchema.safeParse({ ...base, line_id: 'bad id' }).success).toBe(false);
    expect(contactSettingsSchema.safeParse({ ...base, map_url: 'javascript:alert(1)' }).success).toBe(false);
    expect(contactSettingsSchema.safeParse({ ...base, facebook: 'http://facebook.com/x' }).success).toBe(false);
    expect(contactSettingsSchema.safeParse({ ...base, intro: 'x'.repeat(501) }).success).toBe(false);
  });
});
