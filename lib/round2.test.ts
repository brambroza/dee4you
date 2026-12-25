import { describe, expect, it } from 'vitest';
import { csvCell, monthRange, toCsv } from './csv';
import { escapeHtml, oneLine } from './notify-text';
import { isRemembered, sessionCookieOptions } from './session';

describe('sessionCookieOptions', () => {
  it('keeps the lifetime when the visitor asked to be remembered', () => {
    expect(sessionCookieOptions({ maxAge: 3600, path: '/' }, true)).toEqual({ maxAge: 3600, path: '/' });
  });
  it('drops the lifetime otherwise, so the cookie ends with the browser session', () => {
    expect(sessionCookieOptions({ maxAge: 3600, expires: new Date(0), path: '/', httpOnly: true }, false)).toEqual({ path: '/', httpOnly: true });
  });
  it('never changes a cookie that is being deleted', () => {
    expect(sessionCookieOptions({ maxAge: 0, path: '/' }, false)).toEqual({ maxAge: 0, path: '/' });
  });
  it('accepts missing options', () => {
    expect(sessionCookieOptions(undefined, false)).toEqual({});
  });
  it('treats a missing choice as remembered', () => {
    expect(isRemembered(undefined)).toBe(true);
    expect(isRemembered('1')).toBe(true);
    expect(isRemembered('0')).toBe(false);
  });
});

describe('csv', () => {
  it('quotes commas, quotes and line breaks', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('line1\nline2')).toBe('"line1\nline2"');
  });
  it('stops spreadsheet formulas', () => {
    expect(csvCell('=1+1')).toBe("'=1+1");
    expect(csvCell('+66812345678')).toBe("'+66812345678");
    expect(csvCell('@cmd')).toBe("'@cmd");
    expect(csvCell('-2,3')).toBe('"\'-2,3"');
  });
  it('writes numbers and empty values plainly', () => {
    expect(csvCell(1400)).toBe('1400');
    expect(csvCell(Number.NaN)).toBe('');
    expect(csvCell(null)).toBe('');
    expect(csvCell(undefined)).toBe('');
  });
  it('builds a file with a byte order mark and CRLF', () => {
    expect(toCsv(['ชื่อ', 'ยอด'], [['ก', 10], ['ข', null]])).toBe('\uFEFFชื่อ,ยอด\r\nก,10\r\nข,\r\n');
  });
  it('reads a month', () => {
    expect(monthRange('2026-12')).toEqual({ from: '2026-12-01', to: '2027-01-01' });
    expect(monthRange('2026-03')).toEqual({ from: '2026-03-01', to: '2026-04-01' });
    expect(monthRange('2026-13')).toBeNull();
    expect(monthRange('1999-01')).toBeNull();
    expect(monthRange('2026-1')).toBeNull();
    expect(monthRange(null)).toBeNull();
  });
});

describe('notifications', () => {
  it('escapes HTML', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
  it('keeps a subject on one line', () => {
    expect(oneLine('a\r\nBcc: x@y.z')).toBe('a Bcc: x@y.z');
    expect(oneLine('x'.repeat(300))).toHaveLength(150);
  });
});

describe('moveItem', () => {
  it('moves to the front, up and down', async () => {
    const { moveItem } = await import('./order');
    expect(moveItem([1, 2, 3], 3, 'first')).toEqual([3, 1, 2]);
    expect(moveItem([1, 2, 3], 2, 'up')).toEqual([2, 1, 3]);
    expect(moveItem([1, 2, 3], 2, 'down')).toEqual([1, 3, 2]);
  });
  it('leaves the order alone at the ends and for an unknown id', async () => {
    const { moveItem } = await import('./order');
    expect(moveItem([1, 2, 3], 1, 'up')).toEqual([1, 2, 3]);
    expect(moveItem([1, 2, 3], 3, 'down')).toEqual([1, 2, 3]);
    expect(moveItem([1, 2, 3], 9, 'first')).toEqual([1, 2, 3]);
  });
});

describe('booking export', () => {
  it('reads and cleans the queue filters', async () => {
    const { parseBookingFilter } = await import('./booking-export');
    const filter = parseBookingFilter({ tab: 'cancelled', q: ' a,b% ', company: '12', hotel: 'ละมัย', from: '2026-12-01', to: 'bad' });
    expect(filter.tab.key).toBe('cancelled');
    expect(filter.term).toBe('a b\\%');
    expect(filter.companyId).toBe(12);
    expect(filter.hotelTerm).toBe('ละมัย');
    expect(filter.from).toBe('2026-12-01');
    expect(filter.to).toBe('');
    expect(parseBookingFilter({ tab: 'nope' }).tab.key).toBe('pending');
  });
  it('computes the charged amount', async () => {
    const { chargedAmount } = await import('./booking-export');
    expect(chargedAmount('confirmed', 1401)).toBe(1401);
    expect(chargedAmount('cancelled', 1401)).toBe(0);
    expect(chargedAmount('cancelled_fee_50', 1401)).toBe(701);
    expect(chargedAmount('cancelled_fee_100', 1401)).toBe(1401);
  });
  it('formats a timestamp for spreadsheets in Bangkok time', async () => {
    const { sheetDateTime } = await import('./booking-export');
    expect(sheetDateTime('2026-12-22T18:30:00Z')).toBe('2026-12-23 01:30');
    expect(sheetDateTime('nope')).toBe('');
    expect(sheetDateTime(null)).toBe('');
  });
  it('builds a report line', async () => {
    const { EXPORT_HEADER, exportRow } = await import('./booking-export');
    const cells = exportRow({
      code: '20261223/7',
      status: 'cancelled_fee_50',
      check_in: '2026-12-24',
      check_out: '2026-12-26',
      nights: 2,
      units: 1,
      price_total: 1400,
      guest_name: null,
      created_at: '2026-12-23T03:00:00Z',
      hotel: [{ name: 'Hotel A', province: { name_th: 'ภูเก็ต' } }],
      room: { name: 'Standard' },
      member: { first_name: 'สม', last_name: 'ชาย', email: 'a@b.co', company: { name: 'Co' }, group: [{ name: 'Sales' }] },
    });
    expect(cells).toHaveLength(EXPORT_HEADER.length);
    expect(cells).toEqual(['20261223/7', 'ยกเลิก ค่าปรับ 50%', 'Co', 'Sales', 'สม ชาย', 'a@b.co', '', 'Hotel A', 'ภูเก็ต', 'Standard', '2026-12-24', '2026-12-26', 2, 1, 1400, 700, '2026-12-23 10:00']);
    expect(exportRow({ code: 'x', status: 'pending', check_in: '', check_out: '', nights: 1, units: 1, price_total: 5, guest_name: 'G', created_at: '', hotel: null, room: null, member: null })[4]).toBe('');
  });
});
