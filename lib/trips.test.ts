import { describe, expect, it } from 'vitest';
import { ruleBulkSchema, ruleSchema, windowBulkSchema, windowUpdateSchema } from './schemas';
import { bulkResultText, deleteWindowQuestion, eventLabel, hasOpenNights, parseBulkResult, ruleLabel, staysInWindow } from './trips';

describe('ruleLabel', () => {
  it('describes one day, a range and a range over the end of the month', () => {
    expect(ruleLabel({ day_from: 5, day_to: 5 })).toBe('ทุกเดือน วันที่ 5');
    expect(ruleLabel({ day_from: 1, day_to: 15 })).toBe('ทุกเดือน วันที่ 1 ถึง 15');
    expect(ruleLabel({ day_from: 25, day_to: 5 })).toBe('ทุกเดือน วันที่ 25 ถึงวันที่ 5 ของเดือนถัดไป');
  });
});

describe('staysInWindow', () => {
  const window = { member_id: 7, date_from: '2027-01-10', date_to: '2027-01-12' };
  it('counts bookings of the member with a night inside the window', () => {
    const stays = [
      { member_id: 7, check_in: '2027-01-08', check_out: '2027-01-11' }, // night 10
      { member_id: 7, check_in: '2027-01-12', check_out: '2027-01-14' }, // night 12
      { member_id: 7, check_in: '2027-01-11', check_out: '2027-01-12' }, // inside
    ];
    expect(staysInWindow(window, stays)).toBe(3);
  });
  it('leaves out stays that only touch the window and other members', () => {
    const stays = [
      { member_id: 7, check_in: '2027-01-08', check_out: '2027-01-10' }, // last night is the 9th
      { member_id: 7, check_in: '2027-01-13', check_out: '2027-01-14' },
      { member_id: 8, check_in: '2027-01-10', check_out: '2027-01-12' },
    ];
    expect(staysInWindow(window, stays)).toBe(0);
  });
});

describe('deleteWindowQuestion', () => {
  it('warns when bookings stay behind', () => {
    expect(deleteWindowQuestion(0)).toBe('ลบช่วงวันเดินทางนี้ใช่ไหม');
    expect(deleteWindowQuestion(2)).toContain('มีการจองที่ยังไม่จบ 2 รายการ');
    expect(deleteWindowQuestion(2)).toContain('การจองจะไม่ถูกยกเลิก');
  });
});

describe('hasOpenNights', () => {
  it('is true with a window or a rule of the member', () => {
    expect(hasOpenNights(1, [{ member_id: 1 }], [])).toBe(true);
    expect(hasOpenNights(1, [], [{ member_id: 1 }])).toBe(true);
  });
  it('is false with nothing, or only entries of other members', () => {
    expect(hasOpenNights(1, [], [])).toBe(false);
    expect(hasOpenNights(1, [{ member_id: 2 }], [{ member_id: 3 }])).toBe(false);
  });
});

describe('eventLabel', () => {
  const base = { date_from: null, date_to: null, day_from: null, day_to: null, note: null };
  it('describes a window change with its dates and note', () => {
    expect(eventLabel({ ...base, action: 'window_add', date_from: '2027-01-01', date_to: '2027-01-03', note: 'ทริปเหนือ' })).toBe('เพิ่มช่วง ศ. 1 ม.ค. 2570 ถึง อา. 3 ม.ค. 2570 · ทริปเหนือ');
    expect(eventLabel({ ...base, action: 'window_delete', date_from: '2027-01-01', date_to: '2027-01-03' })).toMatch(/^ลบช่วง /);
    expect(eventLabel({ ...base, action: 'window_update', date_from: '2027-01-01', date_to: '2027-01-03' })).toMatch(/^แก้ไขช่วงเป็น /);
  });
  it('describes a rule change with its days', () => {
    expect(eventLabel({ ...base, action: 'rule_add', day_from: 1, day_to: 15 })).toBe('เพิ่มกติกา ทุกเดือน วันที่ 1 ถึง 15');
    expect(eventLabel({ ...base, action: 'rule_delete', day_from: 25, day_to: 5 })).toMatch(/^ลบกติกา ทุกเดือน วันที่ 25/);
  });
  it('keeps an unknown action readable', () => {
    expect(eventLabel({ ...base, action: 'other' })).toBe('other - ถึง -');
  });
});

describe('bulkResultText', () => {
  it('reports who got it and who was skipped', () => {
    expect(bulkResultText(3, 0, 'window')).toBe('เพิ่มให้ 3 คนแล้ว');
    expect(bulkResultText(2, 1, 'window')).toBe('เพิ่มให้ 2 คนแล้ว ข้าม 1 คนที่มีช่วงที่ซ้อนกันอยู่แล้ว หรือมีช่วงครบ 60 ช่วง');
    expect(bulkResultText(0, 4, 'rule')).toBe('ไม่ได้เพิ่มให้ใคร ข้าม 4 คนที่มีกติกานี้อยู่แล้ว หรือมีกติกาครบ 6 ข้อ');
    expect(bulkResultText(0, 0, 'rule')).toBe('ไม่ได้เพิ่มให้ใคร');
  });
});

describe('parseBulkResult', () => {
  it('reads counts and kind', () => {
    expect(parseBulkResult('3', '1', 'window')).toEqual({ added: 3, skipped: 1, kind: 'window' });
    expect(parseBulkResult('0', '0', 'rule')).toEqual({ added: 0, skipped: 0, kind: 'rule' });
  });
  it('gives null for anything else', () => {
    expect(parseBulkResult('', '', '')).toBeNull();
    expect(parseBulkResult('3', '1', 'other')).toBeNull();
    expect(parseBulkResult('-1', '1', 'window')).toBeNull();
    expect(parseBulkResult('3', 'x', 'window')).toBeNull();
    expect(parseBulkResult('1234', '1', 'window')).toBeNull();
  });
});

describe('trip schemas', () => {
  it('accepts a window change and refuses reversed dates', () => {
    expect(windowUpdateSchema.safeParse({ window_id: '5', date_from: '2027-01-01', date_to: '2027-01-02', note: ' a ' }).data).toEqual({ window_id: 5, date_from: '2027-01-01', date_to: '2027-01-02', note: 'a' });
    expect(windowUpdateSchema.safeParse({ window_id: '5', date_from: '2027-01-03', date_to: '2027-01-02', note: '' }).success).toBe(false);
    expect(windowUpdateSchema.safeParse({ window_id: '0', date_from: '2027-01-01', date_to: '2027-01-02', note: '' }).success).toBe(false);
  });
  it('accepts days 1 to 31 for a rule, in either order', () => {
    expect(ruleSchema.safeParse({ member_id: '9', day_from: '25', day_to: '5', note: '' }).data).toEqual({ member_id: 9, day_from: 25, day_to: 5, note: '' });
    expect(ruleSchema.safeParse({ member_id: '9', day_from: '0', day_to: '5', note: '' }).success).toBe(false);
    expect(ruleSchema.safeParse({ member_id: '9', day_from: '1', day_to: '32', note: '' }).success).toBe(false);
    expect(ruleSchema.safeParse({ member_id: '9', day_from: '1.5', day_to: '3', note: '' }).success).toBe(false);
    expect(ruleSchema.safeParse({ member_id: '9', day_from: '', day_to: '', note: '' }).success).toBe(false);
  });
  it('needs 1 to 200 members for a bulk add', () => {
    const dates = { date_from: '2027-01-01', date_to: '2027-01-02', note: '' };
    expect(windowBulkSchema.safeParse({ member_ids: ['3', '4'], ...dates }).data?.member_ids).toEqual([3, 4]);
    expect(windowBulkSchema.safeParse({ member_ids: [], ...dates }).success).toBe(false);
    expect(windowBulkSchema.safeParse({ member_ids: ['x'], ...dates }).success).toBe(false);
    expect(windowBulkSchema.safeParse({ member_ids: Array.from({ length: 201 }, (_, i) => String(i + 1)), ...dates }).success).toBe(false);
    expect(windowBulkSchema.safeParse({ member_ids: ['3'], date_from: '2027-01-02', date_to: '2027-01-01', note: '' }).success).toBe(false);
    expect(ruleBulkSchema.safeParse({ member_ids: ['3'], day_from: '1', day_to: '15', note: '' }).success).toBe(true);
    expect(ruleBulkSchema.safeParse({ member_ids: [], day_from: '1', day_to: '15', note: '' }).success).toBe(false);
  });
});
