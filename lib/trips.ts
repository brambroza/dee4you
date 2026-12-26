/**
 * Travel windows and monthly rules of sales members: texts and checks shared
 * by the member page and the trip overview. Pure functions.
 */
import { thaiDate } from './format';

/** A dated range of nights a sales member may book. */
export interface TravelWindow {
  id: number;
  member_id: number;
  date_from: string;
  date_to: string;
  note: string | null;
}

/** Nights of every month a sales member may book. */
export interface TravelRule {
  id: number;
  member_id: number;
  day_from: number;
  day_to: number;
  note: string | null;
}

/** Stay of a booking that is still open (waiting, confirmed or checked in). */
export interface OpenStay {
  member_id: number;
  check_in: string;
  check_out: string;
}

/** One line of the history of windows and rules. */
export interface TravelEvent {
  id: number;
  action: string;
  date_from: string | null;
  date_to: string | null;
  day_from: number | null;
  day_to: number | null;
  note: string | null;
  staff_id: number | null;
  actor_member_id: number | null;
  created_at: string;
}

/**
 * Thai text of a monthly rule.
 * @param rule first and last day of the month
 * @returns for example "ทุกเดือน วันที่ 1 ถึง 15"
 */
export function ruleLabel(rule: Pick<TravelRule, 'day_from' | 'day_to'>): string {
  if (rule.day_from === rule.day_to) return `ทุกเดือน วันที่ ${rule.day_from}`;
  if (rule.day_from < rule.day_to) return `ทุกเดือน วันที่ ${rule.day_from} ถึง ${rule.day_to}`;
  return `ทุกเดือน วันที่ ${rule.day_from} ถึงวันที่ ${rule.day_to} ของเดือนถัดไป`;
}

/**
 * Open bookings of the member that have at least one night inside a window.
 * @param window range of nights and its member
 * @param stays open bookings, of any member
 * @returns how many bookings
 */
export function staysInWindow(window: Pick<TravelWindow, 'member_id' | 'date_from' | 'date_to'>, stays: readonly OpenStay[]): number {
  return stays.filter((stay) => stay.member_id === window.member_id && stay.check_in <= window.date_to && stay.check_out > window.date_from).length;
}

/**
 * Question asked before a window is deleted.
 * @param bookings open bookings inside the window
 * @returns Thai text; it says so when bookings stay behind
 */
export function deleteWindowQuestion(bookings: number): string {
  return bookings > 0
    ? `มีการจองที่ยังไม่จบ ${bookings} รายการในช่วงนี้ การจองจะไม่ถูกยกเลิก ต้องยกเลิกเองถ้าไม่ให้เดินทาง ลบช่วงวันเดินทางนี้ใช่ไหม`
    : 'ลบช่วงวันเดินทางนี้ใช่ไหม';
}

/**
 * Whether a sales member can book at all: at least one window that has not
 * ended, or one monthly rule.
 * @param memberId member
 * @param windows windows that have not ended
 * @param rules monthly rules
 * @returns true when some night is open
 */
export function hasOpenNights(memberId: number, windows: readonly Pick<TravelWindow, 'member_id'>[], rules: readonly Pick<TravelRule, 'member_id'>[]): boolean {
  return windows.some((item) => item.member_id === memberId) || rules.some((item) => item.member_id === memberId);
}

const ACTIONS: Record<string, string> = {
  window_add: 'เพิ่มช่วง',
  window_update: 'แก้ไขช่วงเป็น',
  window_delete: 'ลบช่วง',
  rule_add: 'เพิ่มกติกา',
  rule_delete: 'ลบกติกา',
};

/**
 * Thai text of one history line, without who and when.
 * @param event history line
 * @returns for example "เพิ่มช่วง ศ. 1 ม.ค. 2570 ถึง อา. 3 ม.ค. 2570 · ทริปเหนือ"
 */
export function eventLabel(event: Pick<TravelEvent, 'action' | 'date_from' | 'date_to' | 'day_from' | 'day_to' | 'note'>): string {
  const what = ACTIONS[event.action] ?? event.action;
  const range =
    event.day_from !== null && event.day_to !== null
      ? ruleLabel({ day_from: event.day_from, day_to: event.day_to })
      : `${thaiDate(event.date_from)} ถึง ${thaiDate(event.date_to)}`;
  return `${what} ${range}${event.note ? ` · ${event.note}` : ''}`;
}

/**
 * Message after adding a window or rule for many members.
 * @param added members who got it
 * @param skipped members who were left out
 * @param kind what was added
 * @returns Thai text
 */
export function bulkResultText(added: number, skipped: number, kind: 'window' | 'rule'): string {
  const reason = kind === 'window' ? 'มีช่วงที่ซ้อนกันอยู่แล้ว หรือมีช่วงครบ 60 ช่วง' : 'มีกติกานี้อยู่แล้ว หรือมีกติกาครบ 6 ข้อ';
  const done = added > 0 ? `เพิ่มให้ ${added} คนแล้ว` : 'ไม่ได้เพิ่มให้ใคร';
  return skipped > 0 ? `${done} ข้าม ${skipped} คนที่${reason}` : done;
}

/**
 * Read the outcome of a bulk add from the search parameters of the overview.
 * @param added value of "added"
 * @param skipped value of "skipped"
 * @param kind value of "kind"
 * @returns counts and kind, or null when the page was not opened after a bulk add
 */
export function parseBulkResult(added: string, skipped: string, kind: string): { added: number; skipped: number; kind: 'window' | 'rule' } | null {
  if (!/^\d{1,3}$/.test(added) || !/^\d{1,3}$/.test(skipped) || (kind !== 'window' && kind !== 'rule')) return null;
  return { added: Number(added), skipped: Number(skipped), kind };
}
