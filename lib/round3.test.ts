import { describe, expect, it } from 'vitest';
import { BOOKING_TABS } from './booking-export';
import { STATUS } from './format';
import { codeFromError, isOk, messageFor } from './messages';
import { blockSchema, memberSchema, nightsSchema, statusSchema, staySchema, windowSchema } from './schemas';
import { isStayPhotoPath, nightRows, stayStep } from './stay';

describe('stayStep', () => {
  const base = { check_in: '2027-01-10', check_out: '2027-01-13', checked_in_at: null };

  it('offers check-in on every day of a confirmed stay', () => {
    expect(stayStep({ ...base, status: 'confirmed' }, '2027-01-10')).toEqual({ mode: 'in', nightsLeft: 0 });
    expect(stayStep({ ...base, status: 'confirmed' }, '2027-01-12')).toEqual({ mode: 'in', nightsLeft: 0 });
  });

  it('offers nothing before the stay, on the last day, or while pending', () => {
    expect(stayStep({ ...base, status: 'confirmed' }, '2027-01-09').mode).toBeNull();
    expect(stayStep({ ...base, status: 'confirmed' }, '2027-01-13').mode).toBeNull();
    expect(stayStep({ ...base, status: 'pending' }, '2027-01-10').mode).toBeNull();
    expect(stayStep({ ...base, status: 'cancelled' }, '2027-01-10').mode).toBeNull();
  });

  it('offers check-out after check-in and counts the nights an early leave gives back', () => {
    const stay = { ...base, status: 'checked_in', checked_in_at: '2027-01-10T08:00:00Z' };
    expect(stayStep(stay, '2027-01-10')).toEqual({ mode: 'out', nightsLeft: 2 });
    expect(stayStep(stay, '2027-01-11')).toEqual({ mode: 'out', nightsLeft: 2 });
    expect(stayStep(stay, '2027-01-12')).toEqual({ mode: 'out', nightsLeft: 1 });
    expect(stayStep(stay, '2027-01-13')).toEqual({ mode: 'out', nightsLeft: 0 });
    expect(stayStep(stay, '2027-01-20')).toEqual({ mode: 'out', nightsLeft: 0 });
  });

  it('ignores imported checked-in rows, which have no check-in time', () => {
    expect(stayStep({ ...base, status: 'checked_in' }, '2027-01-11').mode).toBeNull();
  });
});

describe('nightRows', () => {
  const booking = { check_in: '2027-01-10', check_out: '2027-01-13', price_total: 1000, status: 'confirmed' };

  it('uses stored nights in date order', () => {
    const rows = nightRows(booking, [{ night: '2027-01-11', price: 700 }, { night: '2027-01-10', price: 300 }], '2027-01-10');
    expect(rows).toEqual([
      { night: '2027-01-10', price: 300, canCancel: false },
      { night: '2027-01-11', price: 700, canCancel: true },
    ]);
  });

  it('splits the total evenly when no nights are stored, remainder first', () => {
    expect(nightRows(booking, [], '2027-01-01').map((row) => row.price)).toEqual([334, 333, 333]);
  });

  it('lets no night be cancelled once the booking is closed', () => {
    expect(nightRows({ ...booking, status: 'checked_out' }, [], '2027-01-01').every((row) => !row.canCancel)).toBe(true);
    expect(nightRows({ ...booking, status: 'cancelled' }, [], '2027-01-01').every((row) => !row.canCancel)).toBe(true);
    expect(nightRows({ ...booking, status: 'checked_in' }, [], '2027-01-10').map((row) => row.canCancel)).toEqual([false, true, true]);
  });

  it('returns nothing for a broken date range', () => {
    expect(nightRows({ ...booking, check_out: 'x' }, [], '2027-01-01')).toEqual([]);
  });
});

describe('new schemas', () => {
  it('reads a stay form with and without a position', () => {
    expect(staySchema.parse({ booking_id: '5', lat: '13.75', lng: '100.5', release: 'on' })).toEqual({ booking_id: 5, lat: 13.75, lng: 100.5, release: true });
    expect(staySchema.parse({ booking_id: '5', lat: '', lng: '', release: '' })).toEqual({ booking_id: 5, lat: null, lng: null, release: false });
    expect(staySchema.safeParse({ booking_id: '5', lat: '13.75', lng: '', release: '' }).success).toBe(false);
    expect(staySchema.safeParse({ booking_id: '5', lat: '91', lng: '100', release: '' }).success).toBe(false);
    expect(staySchema.safeParse({ booking_id: '5', lat: '10', lng: '181', release: '' }).success).toBe(false);
    expect(staySchema.safeParse({ booking_id: 'x', lat: '', lng: '', release: '' }).success).toBe(false);
  });

  it('reads the nights to cancel', () => {
    expect(nightsSchema.parse({ booking_id: '7', nights: ['2027-01-10'], note: ' a ' })).toEqual({ booking_id: 7, nights: ['2027-01-10'], note: 'a' });
    expect(nightsSchema.safeParse({ booking_id: '7', nights: [], note: '' }).success).toBe(false);
    expect(nightsSchema.safeParse({ booking_id: '7', nights: ['2027-02-30'], note: '' }).success).toBe(false);
  });

  it('checks date ranges of blocks and travel windows', () => {
    expect(blockSchema.safeParse({ hotel_id: 1, room_id: 2, date_from: '2027-01-05', date_to: '2027-01-05', units: '3', note: '' }).success).toBe(true);
    expect(blockSchema.safeParse({ hotel_id: 1, room_id: 2, date_from: '2027-01-05', date_to: '2027-01-04', units: '3', note: '' }).success).toBe(false);
    expect(blockSchema.safeParse({ hotel_id: 1, room_id: 2, date_from: '2027-01-05', date_to: '2027-01-06', units: '0', note: '' }).success).toBe(false);
    expect(windowSchema.safeParse({ member_id: '9', date_from: '2027-01-01', date_to: '2027-01-15', note: 'ทริป' }).success).toBe(true);
    expect(windowSchema.safeParse({ member_id: '9', date_from: '2027-01-16', date_to: '2027-01-15', note: '' }).success).toBe(false);
  });

  it('reads position and personal limits of a member', () => {
    const base = { member_id: '', email: 'a@example.com', first_name: 'A', last_name: '', mobile: '', group_id: '', is_active: 'on' };
    expect(memberSchema.parse(base)).toMatchObject({ position: 'staff', per_night_limit: null, per_month_limit: null });
    expect(memberSchema.parse({ ...base, position: 'sales', per_night_limit: '1500', per_month_limit: '0' })).toMatchObject({ position: 'sales', per_night_limit: 1500, per_month_limit: 0 });
    expect(memberSchema.safeParse({ ...base, position: 'boss' }).success).toBe(false);
    expect(memberSchema.safeParse({ ...base, per_night_limit: '-1' }).success).toBe(false);
  });

  it('accepts the checked-out status', () => {
    expect(statusSchema.safeParse({ booking_id: '1', status: 'checked_out', note: '' }).success).toBe(true);
  });
});

describe('status and messages', () => {
  it('knows the checked-out status', () => {
    expect(STATUS.checked_out.label).toBe('เช็คเอาท์แล้ว');
    expect(BOOKING_TABS.find((tab) => tab.key === 'checked_out')?.statuses).toEqual(['checked_out']);
  });

  it('maps the new database codes to Thai text', () => {
    for (const code of ['booking/outside-travel-window', 'nights/gap', 'nights/none-left', 'stay/too-early', 'stay/not-confirmed', 'window/invalid-dates', 'member/not-allowed', 'block/invalid-input']) {
      expect(codeFromError(code)).toBe(code);
      expect(messageFor(code)).not.toBe(messageFor('unknown'));
    }
    expect(isOk('ok/checked-in')).toBe(true);
    expect(isOk('ok/nights-cancelled')).toBe(true);
  });
});

describe('isStayPhotoPath', () => {
  it('accepts only paths written by the app', () => {
    expect(isStayPhotoPath('bookings/12/in-0f8fad5b-d9cb-469f-a165-70867728950e.webp')).toBe(true);
    expect(isStayPhotoPath('bookings/12/out-0f8fad5b-d9cb-469f-a165-70867728950e.webp')).toBe(true);
    expect(isStayPhotoPath('bookings/12/../x.webp')).toBe(false);
    expect(isStayPhotoPath('hotels/1/a.webp')).toBe(false);
    expect(isStayPhotoPath(null)).toBe(false);
  });
});
