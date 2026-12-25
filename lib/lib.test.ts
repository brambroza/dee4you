import { describe, expect, it } from 'vitest';
import { STATUS, addDays, baht, bangkokToday, mediaUrl, nightsBetween, parseIsoDate, thaiDate, thaiDateTime } from './format';
import { codeFromError, isOk, messageFor } from './messages';
import { int, likeTerm, parseStay, queryString, text } from './params';
import { bookingSchema, companySchema, groupSchema, hotelSchema, memberSchema, passwordSchema, quotaArrays, roomSchema, statusSchema } from './schemas';

describe('format', () => {
  it('formats baht', () => {
    expect(baht(1400)).toBe('1,400');
    expect(baht(699.6)).toBe('700');
    expect(baht(null)).toBe('0');
    expect(baht(Number.NaN)).toBe('0');
  });

  it('parses and formats dates in Thai', () => {
    expect(parseIsoDate('2026-12-22')).toEqual({ y: 2026, m: 12, d: 22, dow: 2 });
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseIsoDate('22/12/2026')).toBeNull();
    expect(thaiDate('2026-12-22')).toBe('อ. 22 ธ.ค. 2569');
    expect(thaiDate('2026-12-22', false)).toBe('อ. 22 ธ.ค.');
    expect(thaiDate('bad')).toBe('-');
    expect(thaiDateTime('2026-12-22T05:16:14Z')).toBe('22 ธ.ค. 2569 12:16');
    expect(thaiDateTime('2026-12-31T18:00:00Z')).toBe('1 ม.ค. 2570 01:00');
    expect(thaiDateTime('x')).toBe('-');
    expect(thaiDateTime(null)).toBe('-');
  });

  it('computes Bangkok today, day sums and nights', () => {
    expect(bangkokToday(new Date('2026-12-22T18:30:00Z'))).toBe('2026-12-23');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('bad', 1)).toBe('bad');
    expect(nightsBetween('2026-12-22', '2026-12-25')).toBe(3);
    expect(nightsBetween('2026-12-25', '2026-12-22')).toBe(0);
    expect(nightsBetween('x', '2026-12-22')).toBe(0);
  });

  it('builds media URLs only for safe paths', () => {
    expect(mediaUrl('hotels/440/abc123.webp', 'https://x.supabase.co/')).toBe('https://x.supabase.co/storage/v1/object/public/hotel-media/hotels/440/abc123.webp');
    expect(mediaUrl('../secret', 'https://x.supabase.co')).toBeNull();
    expect(mediaUrl('hotels/1/a.webp', undefined)).toBeNull();
    expect(mediaUrl(null, 'https://x.supabase.co')).toBeNull();
  });

  it('has a label for every status', () => {
    expect(Object.keys(STATUS)).toHaveLength(7);
    expect(STATUS.pending.label).toBe('รอยืนยัน');
  });
});

describe('messages', () => {
  it('maps codes to Thai text', () => {
    expect(messageFor('booking/sold-out')).toContain('ไม่ว่าง');
    expect(messageFor('nope')).toBe(messageFor('unknown'));
    expect(messageFor(null)).toBe(messageFor('unknown'));
  });

  it('accepts only known error codes from the database', () => {
    expect(codeFromError('booking/over-month-quota')).toBe('booking/over-month-quota');
    expect(codeFromError('duplicate key value violates unique constraint')).toBe('unknown');
    expect(codeFromError('ok/saved')).toBe('unknown');
    expect(codeFromError(undefined)).toBe('unknown');
  });

  it('recognises success codes', () => {
    expect(isOk('ok/saved')).toBe(true);
    expect(isOk('ok/made-up')).toBe(false);
    expect(isOk('booking/sold-out')).toBe(false);
    expect(isOk(undefined)).toBe(false);
  });
});

describe('params', () => {
  it('reads text and numbers safely', () => {
    expect(text(['  a  ', 'b'])).toBe('a');
    expect(text(undefined)).toBe('');
    expect(text('x'.repeat(200), 5)).toBe('xxxxx');
    expect(int('7', 1, 1, 5)).toBe(5);
    expect(int('0', 1, 1, 5)).toBe(1);
    expect(int('-3', 2, 1, 5)).toBe(2);
    expect(int('1e3', 2, 1, 5)).toBe(2);
  });

  it('parses a stay and repairs bad input', () => {
    const today = '2026-12-22';
    expect(parseStay({ in: '2026-12-24', out: '2026-12-26', guests: '2' }, today)).toEqual({ checkIn: '2026-12-24', checkOut: '2026-12-26', nights: 2, guests: 2 });
    expect(parseStay({ in: '2026-12-01', out: '2026-12-02' }, today)).toEqual({ checkIn: today, checkOut: '2026-12-23', nights: 1, guests: 1 });
    expect(parseStay({ in: '2026-12-24', out: '2027-03-01' }, today).checkOut).toBe('2026-12-25');
    expect(parseStay({ in: 'x', out: 'y', guests: '99' }, today)).toEqual({ checkIn: today, checkOut: '2026-12-23', nights: 1, guests: 20 });
  });

  it('neutralises filter characters in search terms', () => {
    expect(likeTerm('a,b(c)"d\\e*')).toBe('a b c d e');
    expect(likeTerm('100%_x')).toBe('100\\%\\_x');
    expect(likeTerm('  ละมัย   โฮม ')).toBe('ละมัย โฮม');
  });

  it('builds query strings without empty values', () => {
    expect(queryString({ a: 'x y', b: '', c: null, d: 2 })).toBe('?a=x+y&d=2');
    expect(queryString({ a: undefined })).toBe('');
  });
});

describe('schemas', () => {
  it('validates a booking', () => {
    const ok = bookingSchema.safeParse({ room_id: '5', check_in: '2026-12-24', check_out: '2026-12-25', units: '1', adults: '2', children: '0', guest_name: ' สมชาย ', guest_phone: '081-000 0000' });
    expect(ok.success && ok.data).toMatchObject({ room_id: 5, units: 1, guest_name: 'สมชาย' });
    expect(bookingSchema.safeParse({ room_id: '5', check_in: '2026-02-30', check_out: '2026-03-01', units: '1', adults: '1', children: '0', guest_name: 'A', guest_phone: '' }).success).toBe(false);
    expect(bookingSchema.safeParse({ room_id: '5', check_in: '2026-12-24', check_out: '2026-12-25', units: '1', adults: '1', children: '0', guest_name: 'A', guest_phone: '<script>' }).success).toBe(false);
    expect(bookingSchema.safeParse({ room_id: '-1', check_in: '2026-12-24', check_out: '2026-12-25', units: '0', adults: '1', children: '0', guest_name: '', guest_phone: '' }).success).toBe(false);
  });

  it('validates passwords and status changes', () => {
    expect(passwordSchema.safeParse({ password: 'longenough', confirm: 'longenough' }).success).toBe(true);
    expect(passwordSchema.safeParse({ password: 'short', confirm: 'short' }).success).toBe(false);
    expect(passwordSchema.safeParse({ password: 'longenough', confirm: 'different1' }).success).toBe(false);
    expect(statusSchema.safeParse({ booking_id: '9', status: 'confirmed', note: '' }).success).toBe(true);
    expect(statusSchema.safeParse({ booking_id: '9', status: 'pending', note: '' }).success).toBe(false);
  });

  it('validates groups and reads quota arrays from the form', () => {
    const same = new FormData();
    same.set('per_night_all', '700');
    same.set('per_month_all', '30000');
    expect(quotaArrays(same)).toEqual({ per_night: Array(12).fill('700'), per_month: Array(12).fill('30000') });
    const monthly = new FormData();
    monthly.set('monthly', 'on');
    for (let m = 1; m <= 12; m++) {
      monthly.set(`per_night_${m}`, String(700 + m));
      monthly.set(`per_month_${m}`, '30000');
    }
    const arrays = quotaArrays(monthly);
    expect(arrays.per_night[11]).toBe('712');
    const parsed = groupSchema.safeParse({ group_id: '', name: 'ขาย', province_mode: 'some', province_ids: ['1', '26'], ...arrays });
    expect(parsed.success && parsed.data).toMatchObject({ group_id: null, province_ids: [1, 26] });
    expect(parsed.success && parsed.data.per_night[0]).toBe(701);
    expect(groupSchema.safeParse({ group_id: '', name: '', province_mode: 'all', province_ids: [], ...arrays }).success).toBe(false);
    expect(groupSchema.safeParse({ group_id: '', name: 'x', province_mode: 'all', province_ids: [], per_night: ['-1'], per_month: [] }).success).toBe(false);
  });

  it('validates members, companies, hotels and rooms', () => {
    const member = memberSchema.safeParse({ member_id: '', email: ' Staff@Example.com ', first_name: 'A', last_name: '', mobile: '', group_id: '5', is_active: 'on' });
    expect(member.success && member.data).toMatchObject({ member_id: null, email: 'staff@example.com', group_id: 5, is_active: true });
    expect(memberSchema.safeParse({ member_id: '', email: 'not-an-email', first_name: 'A', last_name: '', mobile: '', group_id: '', is_active: '' }).success).toBe(false);
    const company = companySchema.safeParse({ company_id: '', name: 'Co', tax_id: '', phone: '', email: '' });
    expect(company.success && company.data.is_active).toBe(false);
    const hotel = hotelSchema.safeParse({ hotel_id: '1', slug: 'LamaiHome', name: 'ละมัยโฮม', description: '', phone: '', email: '', address: '', province_id: '13', district_id: '', postcode: '12120', star_class: '', credit_term: 'credit', is_active: 'on' });
    expect(hotel.success && hotel.data).toMatchObject({ slug: 'lamaihome', district_id: null, star_class: null, is_active: true });
    expect(hotelSchema.safeParse({ hotel_id: '', slug: 'bad slug!', name: 'x', description: '', phone: '', email: '', address: '', province_id: '', district_id: '', postcode: '', star_class: '', credit_term: 'credit' }).success).toBe(false);
    const room = roomSchema.safeParse({ room_id: '', hotel_id: '1', name: 'Standard', description: '', max_adults: '2', max_children: '0', total_units: '2', is_active: 'on', prices: ['700', '700', '700', '700', '700', '800', '800'] });
    expect(room.success && room.data.prices[5]).toBe(800);
    expect(roomSchema.safeParse({ room_id: '', hotel_id: '1', name: 'Standard', description: '', max_adults: '2', max_children: '0', total_units: '2', prices: ['0', '700', '700', '700', '700', '800', '800'] }).success).toBe(false);
  });
});
