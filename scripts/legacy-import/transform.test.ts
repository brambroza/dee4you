import { describe, expect, it } from 'vitest';
import type { LegacyRow } from './dump-reader.js';
import {
  LEGACY_TABLES,
  clean,
  mapBookingStatus,
  parseProvinceRule,
  parseQuota,
  pivotRates,
  findLocalFile,
  storageKey,
  stripHtml,
  toDate,
  toInt,
  toTimestamp,
  transform,
} from './transform.js';

const LOCAL = new Set(['f1.jpg', 'f2_(1).jpg', 'logo.png', 'room.jpg']);
const OPTIONS = { localFileExists: (name: string) => LOCAL.has(name) };

describe('value helpers', () => {
  it('maps booking statuses', () => {
    expect(mapBookingStatus('1')).toBe('pending');
    expect(mapBookingStatus('2')).toBe('confirmed');
    expect(mapBookingStatus('3')).toBe('checked_in');
    expect(mapBookingStatus('4')).toBe('cancelled');
    expect(mapBookingStatus('6')).toBe('cancelled_fee_50');
    expect(mapBookingStatus('7')).toBe('cancelled_fee_100');
    expect(mapBookingStatus('0')).toBeNull();
    expect(mapBookingStatus(null)).toBeNull();
  });

  it('parses whole numbers', () => {
    expect(toInt('700')).toBe(700);
    expect(toInt(' 1,200 ')).toBe(1200);
    expect(toInt('699.6')).toBe(700);
    expect(toInt('-5')).toBeNull();
    expect(toInt('abc')).toBeNull();
    expect(toInt(null)).toBeNull();
  });

  it('validates dates and timestamps', () => {
    expect(toDate('2026-02-28')).toBe('2026-02-28');
    expect(toDate('2026-02-30')).toBeNull();
    expect(toDate('0000-00-00')).toBeNull();
    expect(toDate('28/02/2026')).toBeNull();
    expect(toDate(null)).toBeNull();
    expect(toTimestamp('2026-12-22 12:16:14')).toBe('2026-12-22 12:16:14+07');
    expect(toTimestamp('0000-00-00 00:00:00')).toBeNull();
    expect(toTimestamp('2026-12-22 25:00:00')).toBeNull();
    expect(toTimestamp(undefined)).toBeNull();
  });

  it('strips HTML and scripts', () => {
    expect(stripHtml('<p>ใกล้ <b>ทะเล</b></p><script>alert(1)</script><p>A &amp; B&nbsp;&lt;3</p>')).toBe(
      'ใกล้ ทะเล\nA & B 3',
    );
    expect(stripHtml('<img src=x onerror=alert(1)>')).toBeNull();
    expect(stripHtml('  ')).toBeNull();
    expect(stripHtml(null)).toBeNull();
  });

  it('cleans text', () => {
    expect(clean('  x ')).toBe('x');
    expect(clean('   ')).toBeNull();
    expect(clean(undefined)).toBeNull();
  });

  it('finds local files of legacy image paths', () => {
    const exists = (name: string): boolean => LOCAL.has(name);
    expect(findLocalFile('{{ url:site }}files/large/f1.jpg', exists)).toBe('f1.jpg');
    expect(findLocalFile('{{ url:site }}files/large/f2 (1).jpg', exists)).toBe('f2_(1).jpg');
    expect(findLocalFile('{{ url:site }}files/large/missing.jpg', exists)).toBeNull();
    expect(findLocalFile('{{ url:site }}files/large/../f1.jpg', exists)).toBeNull();
    expect(findLocalFile('{{ url:site }}files/large/..', () => true)).toBeNull();
    expect(findLocalFile('https://cdn.example/a.jpg', exists)).toBeNull();
    expect(findLocalFile(null, exists)).toBeNull();
  });

  it('builds safe storage keys', () => {
    expect(storageKey('hotels', 440, '0A1b2c')).toBe('hotels/440/0a1b2c.webp');
    expect(storageKey('rooms', 7, '../x')).toBeNull();
    expect(storageKey('logos', 0, 'abc')).toBeNull();
    expect(storageKey('logos', 1, null)).toBeNull();
  });
});

describe('parseQuota', () => {
  it('reads per-night and per-month values', () => {
    const quota = parseQuota('{"points":null,"hotel":{"per":{"Jan":"700","Feb":800},"month":{"Jan":"30000"}}}');
    expect(quota).toHaveLength(12);
    expect(quota[0]).toEqual({ month: 1, perNight: 700, perMonth: 30000 });
    expect(quota[1]).toEqual({ month: 2, perNight: 800, perMonth: 0 });
    expect(quota[11]).toEqual({ month: 12, perNight: 0, perMonth: 0 });
  });

  it('falls back to zero for missing or broken JSON', () => {
    for (const input of [null, '', '{bad', 'null', '{"hotel":null}', '[]']) {
      expect(parseQuota(input).every((q) => q.perNight === 0 && q.perMonth === 0)).toBe(true);
    }
  });
});

describe('parseProvinceRule', () => {
  it('reads a list of provinces', () => {
    expect(parseProvinceRule('{"role_province":"some","provinces":["26","29","26","x"]}')).toEqual({
      mode: 'some',
      provinceIds: [26, 29],
    });
  });

  it('means all provinces otherwise', () => {
    const all = { mode: 'all', provinceIds: [] };
    expect(parseProvinceRule(null)).toEqual(all);
    expect(parseProvinceRule('{"role_province":"all","provinces":[]}')).toEqual(all);
    expect(parseProvinceRule('{"role_province":"some","provinces":[]}')).toEqual(all);
    expect(parseProvinceRule('{"role_province":"some"}')).toEqual(all);
    expect(parseProvinceRule('{bad')).toEqual(all);
  });
});

describe('pivotRates', () => {
  const week = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  it('builds seven weekday prices', () => {
    const rows = week.map((day, i) => ({ day, price: String(500 + i) }));
    expect(pivotRates(rows)).toEqual({ mon: 500, tue: 501, wed: 502, thu: 503, fri: 504, sat: 505, sun: 506 });
  });

  it('returns null when a weekday is missing or invalid', () => {
    expect(pivotRates(week.slice(0, 6).map((day) => ({ day, price: '500' })))).toBeNull();
    expect(pivotRates(week.map((day) => ({ day, price: day === 'SUN' ? 'x' : '500' })))).toBeNull();
  });
});

/**
 * Build a legacy data set with every table present.
 * @param overrides rows for some tables
 * @returns full legacy input
 */
function legacyFixture(overrides: Record<string, LegacyRow[]> = {}): Record<string, LegacyRow[]> {
  const week = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const base: Record<string, LegacyRow[]> = {
    users: [
      { id: '10', email: 'hotel@example.com', group_id: '3', active: '1', username: 'LamaiHome', organ_id: '100', group_organ: '0', created_on: '1600000000' },
      { id: '11', email: 'bad@example.com', group_id: '3', active: '1', username: 'bad slug', organ_id: '101', group_organ: '0', created_on: '1600000000' },
      { id: '20', email: 'Staff@Example.com', group_id: '4', active: '1', username: 'staff', organ_id: '200', group_organ: '50', created_on: '1600000000' },
      { id: '21', email: 'staff@example.com', group_id: '4', active: '1', username: 'dup', organ_id: '200', group_organ: '0', created_on: '1600000000' },
      { id: '22', email: 'boss@example.com', group_id: '4', active: '0', username: 'boss', organ_id: '200', group_organ: '99', created_on: '1600000000' },
      { id: '1', email: 'admin@example.com', group_id: '1', active: '1', username: 'admin', organ_id: '0', group_organ: '0', created_on: '1600000000' },
    ],
    profiles: [{ user_id: '20', first_name: ' สมชาย ', last_name: 'ใจดี', mobile: '0800000000', idcard: '1234567890123' }],
    '7i_contacts_organ': [
      { id: '100', organ_name: 'ละมัยโฮม', organ_phone: '02-000', organ_email: '', description: '<p>ดี</p>', intro_description: null, price_start: '700', credit_term: 'Credit', class_hotel: '3', active: '1', logo: 'logo1', created: '2020-01-02 03:04:05', updated: null, tax_id: null },
      { id: '101', organ_name: 'Bad', organ_phone: '', organ_email: '', description: null, intro_description: null, price_start: '0', credit_term: 'Credit', class_hotel: '5', active: '1', logo: null, created: '2020-01-02 03:04:05', updated: null, tax_id: null },
      { id: '200', organ_name: 'บริษัท ตัวอย่าง', organ_phone: '', organ_email: 'co@example.com', description: null, intro_description: null, price_start: '0', credit_term: 'Credit', class_hotel: '5', active: '1', logo: null, created: '2020-01-02 03:04:05', updated: null, tax_id: '0105' },
    ],
    '7i_contacts_organ_groups': [
      { id: '50', organ_id: '200', group_name: 'ขาย', created: '2021-01-01 00:00:00', roles: '{"hotel":{"per":{"Jan":"700"},"month":{"Jan":"30000"}}}', roles_province: '{"role_province":"some","provinces":["1","999"]}' },
      { id: '51', organ_id: '200', group_name: '', created: '2021-01-01 00:00:00', roles: null, roles_province: null },
      { id: '60', organ_id: '100', group_name: 'not a company', created: '2021-01-01 00:00:00', roles: null, roles_province: null },
    ],
    '7i_contacts_address_filter': [
      { organ_id: '100', address: '1 ถนน<b>ก</b>', state_id: '1', city_id: '5', postcode: '10200', lat: '13.75', lon: '100.5' },
    ],
    '7i_contacts_organ_feature_options': [
      { id: '61', feature_id: '1', lang_code: 'th', title: 'ที่จอดรถ', position: '1' },
      { id: '13', feature_id: '1', lang_code: 'en', title: 'Parking', position: '1' },
      { id: '72', feature_id: '2', lang_code: 'th', title: 'ทีวี', position: '2' },
    ],
    organ_related_feature: [
      { organ_id: '100', feature_id: '1', option_id: '13' },
      { organ_id: '100', feature_id: '1', option_id: '61' },
      { organ_id: '100', feature_id: '2', option_id: '43' },
      { organ_id: '999', feature_id: '2', option_id: '72' },
    ],
    states: [
      { id: '1', state_name: 'กรุงเทพมหานคร', country_id: '1', lang_code: 'th' },
      { id: '1', state_name: 'Bangkok', country_id: '1', lang_code: 'en' },
      { id: '78', state_name: 'ซิดนีย์', country_id: '2', lang_code: 'th' },
    ],
    cities: [
      { id: '5', city_name: 'เขตพระนคร  ', state_id: '1', lang_code: 'th' },
      { id: '5', city_name: 'Phra Nakhon', state_id: '1', lang_code: 'en' },
      { id: '900', city_name: 'ต่างประเทศ', state_id: '78', lang_code: 'th' },
    ],
    province: [{ PROVINCE_ID: '1', PROVINCE_CODE: '10', PROVINCE_NAME: 'กรุงเทพมหานคร' }],
    file_folders: [
      { id: '400', parent_id: '0', slug: 'organ-gallery' },
      { id: '401', parent_id: '400', slug: 'organ-100' },
      { id: '410', parent_id: '0', slug: 'room-gallery' },
      { id: '411', parent_id: '410', slug: 'room-300' },
      { id: '412', parent_id: '0', slug: 'room-301' },
    ],
    files: [
      { id: 'logo1', folder_id: '1', type: 'i', path: '{{ url:site }}files/large/logo.png', date_added: '1' },
      { id: 'f2', folder_id: '401', type: 'i', path: '{{ url:site }}files/large/f2 (1).jpg', date_added: '20' },
      { id: 'f1', folder_id: '401', type: 'i', path: '{{ url:site }}files/large/f1.jpg', date_added: '10' },
      { id: 'f3', folder_id: '401', type: 'i', path: 'https://cdn.example/3.jpg', date_added: '30' },
      { id: 'f4', folder_id: '401', type: 'd', path: '{{ url:site }}files/large/doc.pdf', date_added: '40' },
      { id: 'f5', folder_id: '411', type: 'i', path: '{{ url:site }}files/large/room.jpg', date_added: '1' },
    ],
    pricemanager_rooms: [
      { id: '300', created_by: '10', created: '2020-02-02 00:00:00', updated: null, no_of_room: '5', type_id: '0', capacity_id: '700', detail_description: '<i>วิวสวน</i>', detail_size: '24 ตร.ม.', room_status: '1' },
      { id: '301', created_by: '10', created: '2020-02-02 00:00:00', updated: null, no_of_room: '', type_id: '0', capacity_id: '701', detail_description: null, detail_size: null, room_status: '1' },
      { id: '302', created_by: '10', created: '2020-02-02 00:00:00', updated: null, no_of_room: '2', type_id: '800', capacity_id: '999', detail_description: null, detail_size: null, room_status: '0' },
      { id: '303', created_by: '77', created: '2020-02-02 00:00:00', updated: null, no_of_room: '2', type_id: '0', capacity_id: '700', detail_description: null, detail_size: null, room_status: '1' },
    ],
    pricemanager_room_types: [{ id: '800', title: 'Deluxe' }],
    pricemanager_room_capacity: [
      { id: '700', title: 'ห้อง Standard เตียงเดี่ยว', no_adult: '2', no_child: '1' },
      { id: '701', title: 'ปิดห้อง', no_adult: '2', no_child: '0' },
    ],
    pricemanager_roomplan: [
      { id: '900', rooms_id: '300', date_start: null, date_end: null },
      { id: '901', rooms_id: '300', date_start: '2026-01-01', date_end: '2026-01-31' },
      { id: '902', rooms_id: '300', date_start: '2026-02-01', date_end: 'oops' },
      { id: '903', rooms_id: '301', date_start: null, date_end: null },
      { id: '904', rooms_id: '0', date_start: null, date_end: null },
    ],
    pricemanager_roomplan_price: [
      ...week.map((day) => ({ plan_id: '900', capacity_id: '700', day, price: '700' })),
      ...week.map((day) => ({ plan_id: '900', capacity_id: '555', day, price: '9999' })),
      ...week.map((day) => ({ plan_id: '901', capacity_id: '700', day, price: '900' })),
      ...week.map((day) => ({ plan_id: '902', capacity_id: '700', day, price: '900' })),
      { plan_id: '903', capacity_id: '701', day: 'MON', price: '1' },
    ],
    price_orders: [
      { id: '1000', seller_id: '100', created_by: '20', order_status: '2', price_total: '1400', created: '2026-03-01 10:00:00', cancel_date: null },
      { id: '1001', seller_id: '555', created_by: '999', order_status: '6', price_total: '700', created: '2026-03-02 10:00:00', cancel_date: '2026-03-03 09:00:00' },
      { id: '1002', seller_id: '100', created_by: '20', order_status: null, price_total: '700', created: '2026-03-02 10:00:00', cancel_date: null },
      { id: '1003', seller_id: '100', created_by: '20', order_status: '2', price_total: '700', created: '2026-03-02 10:00:00', cancel_date: null },
      { id: '1004', seller_id: '555', created_by: '20', order_status: '2', price_total: '700', created: '2026-03-02 10:00:00', cancel_date: null },
    ],
    price_room_booking: [
      { id: '5000', order_id: '1000', start_date: '2026-03-10', end_date: '2026-03-12', room_id: '300', qty: '1', adult: '2', child_count: null },
      { id: '5001', order_id: '1001', start_date: '2026-03-10', end_date: '2026-03-11', room_id: '300', qty: '0', adult: null, child_count: '1' },
      { id: '5002', order_id: '1002', start_date: '2026-03-10', end_date: '2026-03-11', room_id: '300', qty: '1', adult: '1', child_count: '0' },
      { id: '5003', order_id: '1003', start_date: '2026-03-10', end_date: '2026-03-10', room_id: '300', qty: '1', adult: '1', child_count: '0' },
      { id: '5004', order_id: '1004', start_date: '2026-03-10', end_date: '2026-03-11', room_id: '303', qty: '1', adult: '1', child_count: '0' },
      { id: '5005', order_id: '4040', start_date: '2026-03-10', end_date: '2026-03-11', room_id: '300', qty: '1', adult: '1', child_count: '0' },
    ],
    price_room_booking_information: [
      { booking_id: '5000', fullname: 'สมชาย ใจดี', email: 'guest@example.com', phone: '0811111111', idcard: '1234567890123' },
    ],
  };
  return { ...base, ...overrides };
}

describe('transform', () => {
  const result = transform(legacyFixture(), OPTIONS);
  const t = result.tables;

  it('imports Thai provinces and their districts only', () => {
    expect(t.provinces).toEqual([{ id: 1, code: '10', name_th: 'กรุงเทพมหานคร', name_en: 'Bangkok' }]);
    expect(t.districts).toEqual([{ id: 5, province_id: 1, name_th: 'เขตพระนคร', name_en: 'Phra Nakhon' }]);
  });

  it('imports hotels from hotel accounts and skips invalid slugs', () => {
    expect(t.hotels).toHaveLength(1);
    expect(t.hotels?.[0]).toMatchObject({
      id: 100,
      slug: 'lamaihome',
      name: 'ละมัยโฮม',
      description: 'ดี',
      email: 'hotel@example.com',
      address: '1 ถนนก',
      province_id: 1,
      district_id: 5,
      lat: 13.75,
      lng: 100.5,
      star_class: 3,
      price_start: 700,
      credit_term: 'credit',
      logo_path: 'logos/100/logo1.webp',
      is_active: true,
      created_at: '2020-01-02 03:04:05+07',
    });
    expect(result.report['hotels.skipped_invalid']).toBe(1);
  });

  it('imports gallery images in upload order and lists them for storage', () => {
    expect(t.hotel_images).toEqual([
      { id: 1, hotel_id: 100, path: 'hotels/100/f1.webp', sort_order: 0 },
      { id: 2, hotel_id: 100, path: 'hotels/100/f2.webp', sort_order: 1 },
    ]);
    expect(t.room_images).toEqual([{ id: 3, room_id: 300, path: 'rooms/300/f5.webp', sort_order: 0 }]);
    expect(result.report['hotels.images_skipped_no_file']).toBe(1);
    expect(result.media).toEqual([
      { key: 'logos/100/logo1.webp', source: 'logo.png' },
      { key: 'hotels/100/f1.webp', source: 'f1.jpg' },
      { key: 'hotels/100/f2.webp', source: 'f2_(1).jpg' },
      { key: 'rooms/300/f5.webp', source: 'room.jpg' },
    ]);
    expect(result.report['media.files']).toBe(4);
  });

  it('imports Thai amenities and maps English option ids to them', () => {
    expect(t.amenities).toEqual([
      { id: 61, category: 'hotel', name_th: 'ที่จอดรถ', name_en: 'Parking', sort_order: 1 },
      { id: 72, category: 'room', name_th: 'ทีวี', name_en: null, sort_order: 2 },
    ]);
    expect(t.hotel_amenities).toEqual([{ hotel_id: 100, amenity_id: 61 }]);
    expect(result.report['hotel_amenities.skipped_deleted_option']).toBe(1);
  });

  it('imports rooms of imported hotels', () => {
    expect(t.rooms?.map((r) => [r.id, r.name, r.total_units, r.is_active])).toEqual([
      [300, 'ห้อง Standard เตียงเดี่ยว', 5, true],
      [301, 'ปิดห้อง', 0, false],
      [302, 'Deluxe', 2, false],
    ]);
    expect(t.rooms?.[0]).toMatchObject({ description: 'วิวสวน', size_text: '24 ตร.ม.', max_adults: 2, max_children: 1 });
    expect(result.report['rooms.skipped_no_hotel']).toBe(1);
  });

  it('derives the starting price from rooms on sale, not from the legacy field', () => {
    expect(t.hotels?.find((h) => h.id === 100)?.price_start).toBe(700);
    const base = legacyFixture();
    const closed = transform(
      legacyFixture({
        pricemanager_rooms: (base.pricemanager_rooms ?? []).map((room) => ({ ...room, room_status: '0' })),
      }),
      OPTIONS,
    );
    expect(closed.tables.hotels?.find((h) => h.id === 100)?.price_start).toBe(0);
    expect(closed.report['hotels.price_start_recomputed']).toBe(1);
  });

  it('imports rate plans for the room capacity only', () => {
    expect(t.room_rates).toEqual([
      { id: 900, room_id: 300, valid_from: null, valid_to: null, mon: 700, tue: 700, wed: 700, thu: 700, fri: 700, sat: 700, sun: 700 },
      { id: 901, room_id: 300, valid_from: '2026-01-01', valid_to: '2026-01-31', mon: 900, tue: 900, wed: 900, thu: 900, fri: 900, sat: 900, sun: 900 },
    ]);
    expect(result.report['room_rates.skipped_bad_dates']).toBe(1);
    expect(result.report['room_rates.skipped_incomplete_week']).toBe(1);
    expect(result.report['room_rates.skipped_no_room']).toBe(1);
  });

  it('imports companies, groups, quota and province rules', () => {
    expect(t.companies).toEqual([
      { id: 200, name: 'บริษัท ตัวอย่าง', tax_id: '0105', phone: null, email: 'co@example.com', is_active: true, created_at: '2020-01-02 03:04:05+07' },
    ]);
    expect(t.groups?.map((g) => [g.id, g.name, g.province_mode])).toEqual([
      [50, 'ขาย', 'some'],
      [51, 'กลุ่ม 51', 'all'],
    ]);
    expect(t.group_quotas).toHaveLength(24);
    expect(t.group_quotas?.[0]).toEqual({ group_id: 50, month: 1, per_night: 700, per_month: 30000 });
    expect(t.group_provinces).toEqual([{ group_id: 50, province_id: 1 }]);
  });

  it('imports members without password or ID card data', () => {
    expect(t.members?.map((m) => [m.id, m.email, m.group_id, m.is_active])).toEqual([
      [20, 'staff@example.com', 50, true],
      [22, 'boss@example.com', null, false],
    ]);
    expect(t.members?.[0]).toMatchObject({ first_name: 'สมชาย', last_name: 'ใจดี', mobile: '0800000000', role: 'member', created_at: '2020-09-13 19:26:40+07' });
    expect(result.report['members.skipped_invalid']).toBe(1);
    const text = JSON.stringify(t);
    expect(text).not.toContain('1234567890123');
    expect(Object.keys(t.members?.[0] ?? {})).not.toContain('password');
  });

  it('imports completed bookings and reports the skipped ones', () => {
    expect(t.bookings).toHaveLength(2);
    expect(t.bookings?.[0]).toEqual({
      id: 5000,
      code: '20260301/5000',
      member_id: 20,
      hotel_id: 100,
      room_id: 300,
      check_in: '2026-03-10',
      check_out: '2026-03-12',
      units: 1,
      adults: 2,
      children: 0,
      price_total: 1400,
      status: 'confirmed',
      guest_name: 'สมชาย ใจดี',
      guest_email: 'guest@example.com',
      guest_phone: '0811111111',
      cancelled_at: null,
      created_at: '2026-03-01 10:00:00+07',
    });
    expect(t.bookings?.[1]).toMatchObject({
      id: 5001,
      member_id: null,
      hotel_id: 100,
      room_id: 300,
      units: 1,
      adults: 1,
      children: 1,
      status: 'cancelled_fee_50',
      cancelled_at: '2026-03-03 09:00:00+07',
    });
    expect(result.report['bookings.skipped_incomplete_order']).toBe(2);
    expect(result.report['bookings.skipped_bad_dates']).toBe(1);
    expect(result.report['bookings.skipped_no_hotel']).toBe(1);
    expect(result.report['bookings.without_member']).toBe(1);
    expect(result.report['bookings.rows']).toBe(2);
  });

  it('validates its input', () => {
    const missing = legacyFixture();
    delete missing.users;
    expect(() => transform(missing, OPTIONS)).toThrow(/Missing legacy table: users/);
    expect(() => transform(legacyFixture(), {} as never)).toThrow(/localFileExists/);
    expect(LEGACY_TABLES).toContain('price_orders');
  });
});
