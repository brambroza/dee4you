/**
 * Text and shape of the in-app notifications under the bell. Pure functions;
 * the database is in inbox.ts.
 */
import { EVENTS, type NotifyEvent } from './notify-text';

/** Who reads the notification. */
export type Audience = 'staff' | 'member';

/** One line under the bell. */
export interface InboxItem {
  id: number;
  at: string;
  title: string;
  detail: string;
  href: string;
  unread: boolean;
}

/** What the bell shows. */
export interface Inbox {
  items: InboxItem[];
  unread: number;
}

/** Row of inbox_items with its booking. */
export interface InboxRow {
  id: number;
  created_at: string;
  event: string;
  booking_id: number | null;
  hotel_id?: number | null;
  hotel?: { name: string } | { name: string }[] | null;
  booking: { code: string; hotel: { name: string } | { name: string }[] | null } | { code: string; hotel: { name: string } | { name: string }[] | null }[] | null;
}

const TITLES: Record<Audience, Partial<Record<NotifyEvent, string>>> = {
  staff: {
    new: 'มีคำขอจองใหม่ รอยืนยัน',
    cancelled: 'ผู้จองยกเลิกการจอง',
    checkin: 'ผู้เข้าพักเช็คอินแล้ว',
    checkout: 'ผู้เข้าพักเช็คเอาท์แล้ว',
    slip: 'ลูกค้าแจ้งชำระเงิน รอตรวจสลิป',
  },
  member: {
    confirmed: 'การจองของคุณได้รับการยืนยัน',
    rejected: 'การจองของคุณไม่ได้รับการยืนยัน',
    cancelled: 'เจ้าหน้าที่ยกเลิกการจองของคุณ',
    checkin: 'เจ้าหน้าที่บันทึกเช็คอินให้แล้ว',
    checkout: 'เจ้าหน้าที่บันทึกเช็คเอาท์ให้แล้ว',
  },
};

/**
 * Headline of a notification.
 * @param event booking event
 * @param audience who reads it
 * @returns Thai text
 */
export function inboxTitle(event: string, audience: Audience): string {
  return TITLES[audience][event as NotifyEvent] ?? EVENTS.find((item) => item.id === event)?.name ?? 'แจ้งเตือน';
}

/**
 * Take the first of a joined row that may come as an array.
 * @param value object, array or null
 * @returns the object or null
 */
function first<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? (value[0] ?? null) : (value ?? null);
}

/**
 * Turn database rows into bell items.
 * @param rows rows of inbox_items, newest first
 * @param seenAt when the user last opened the bell, or null for never
 * @param audience who reads them; decides wording and link
 * @returns items with the unread mark
 */
export function toInboxItems(rows: InboxRow[], seenAt: string | null, audience: Audience): InboxItem[] {
  const seen = seenAt ? Date.parse(seenAt) : 0;
  return rows.map((row) => {
    if (row.event === 'cost') {
      return {
        id: Number(row.id),
        at: row.created_at,
        title: 'โรงแรมแก้ราคาทุน ราคาขายเปลี่ยนแล้ว',
        detail: first(row.hotel)?.name ?? '',
        href: `/admin/hotels/${row.hotel_id ?? ''}#cost-changes`,
        unread: Date.parse(row.created_at) > seen,
      };
    }
    const booking = first(row.booking);
    return {
      id: Number(row.id),
      at: row.created_at,
      title: inboxTitle(row.event, audience),
      detail: [booking?.code, first(booking?.hotel)?.name].filter(Boolean).join(' · '),
      href: `${audience === 'staff' ? '/admin' : ''}/bookings/${row.booking_id}`,
      unread: Date.parse(row.created_at) > seen,
    };
  });
}

/**
 * Items that arrived since the last look, for the snackbar.
 * @param items current items, newest first
 * @param lastId highest id already known to the page
 * @returns unread items with a higher id, newest first
 */
export function freshItems(items: InboxItem[], lastId: number): InboxItem[] {
  return items.filter((item) => item.unread && item.id > lastId);
}

/**
 * Who is told in the app about a booking step.
 * @param event booking event
 * @param actor who did the step
 * @returns the audience, or null when nobody needs to be told
 */
export function inboxAudience(event: NotifyEvent, actor: Audience): Audience | null {
  const audience: Audience = actor === 'member' ? 'staff' : 'member';
  return TITLES[audience][event] ? audience : null;
}
