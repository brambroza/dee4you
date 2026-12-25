/**
 * Converts legacy dee4you rows (PyroCMS, MySQL) into rows for the new schema.
 * Pure functions only: no file or network access.
 */
import type { LegacyRow } from './dump-reader.js';
import type { TargetRow } from './sql-writer.js';

/** Legacy tables the import reads (names without the site prefix). */
export const LEGACY_TABLES = [
  'users',
  'profiles',
  '7i_contacts_organ',
  '7i_contacts_organ_groups',
  '7i_contacts_address_filter',
  '7i_contacts_organ_feature_options',
  'organ_related_feature',
  'states',
  'cities',
  'province',
  'file_folders',
  'files',
  'pricemanager_rooms',
  'pricemanager_room_types',
  'pricemanager_room_capacity',
  'pricemanager_roomplan',
  'pricemanager_roomplan_price',
  'price_orders',
  'price_room_booking',
  'price_room_booking_information',
] as const;

/** Target tables in the order they must be inserted (parents first). */
export const TARGET_ORDER = [
  'provinces',
  'districts',
  'hotels',
  'hotel_images',
  'amenities',
  'hotel_amenities',
  'rooms',
  'room_images',
  'room_rates',
  'companies',
  'groups',
  'group_quotas',
  'group_provinces',
  'members',
  'bookings',
] as const;

/** Target tables whose "id" column is an identity column. */
export const IDENTITY_TABLES = [
  'hotels',
  'hotel_images',
  'rooms',
  'room_images',
  'room_rates',
  'companies',
  'groups',
  'members',
  'bookings',
] as const;

/** Legacy user group ids (table "groups"). */
const HOTEL_USER_GROUP = '3';
const COMPANY_USER_GROUP = '4';

/** Legacy option ids of English amenity rows, mapped to their Thai twin. */
const AMENITY_EN_TO_TH: Record<string, { id: string; nameEn: string }> = {
  '13': { id: '61', nameEn: 'Parking' },
  '14': { id: '62', nameEn: 'Swimming pool' },
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

/** Options of the transform. */
export interface TransformOptions {
  /**
   * Tells whether a file name exists in the local copy of the legacy upload
   * folder. Images without a local file are left out.
   */
  localFileExists: (name: string) => boolean;
}

/** One image to copy into the storage bucket. */
export interface MediaItem {
  /** Object path inside the bucket, for example "hotels/440/0a1b2c.webp". */
  key: string;
  /** File name inside the local copy of the legacy upload folder. */
  source: string;
}

/** Result of the transform. */
export interface TransformResult {
  tables: Record<string, TargetRow[]>;
  /** Images to copy into storage; keys match the "path" columns. */
  media: MediaItem[];
  /** Counts of imported and skipped rows, for the import report. */
  report: Record<string, number>;
}

/** Booking status values of the new schema. */
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'cancelled'
  | 'cancelled_fee_50'
  | 'cancelled_fee_100';

/**
 * Map a legacy order status id to the new booking status.
 * @param legacyStatus value of price_orders.order_status
 * @returns new status, or null for an order that never completed checkout
 */
export function mapBookingStatus(legacyStatus: string | null): BookingStatus | null {
  switch (legacyStatus) {
    case '1':
      return 'pending';
    case '2':
      return 'confirmed';
    case '3':
      return 'checked_in';
    case '4':
      return 'cancelled';
    case '6':
      return 'cancelled_fee_50';
    case '7':
      return 'cancelled_fee_100';
    default:
      return null;
  }
}

/**
 * Parse a non-negative whole number.
 * @param value raw text
 * @returns the number, or null when the text is not a non-negative number
 */
export function toInt(value: string | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const text = value.trim().replace(/,/g, '');
  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  return Math.round(Number(text));
}

/**
 * Validate a "YYYY-MM-DD" date.
 * @param value raw text
 * @returns the same date text, or null when it is not a real calendar date
 */
export function toDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return year >= 1900 ? m[0] : null;
}

/**
 * Convert a legacy "YYYY-MM-DD HH:MM:SS" value, stored in Bangkok time, to a
 * timestamptz literal.
 * @param value raw text
 * @returns text with a +07 offset, or null when the value is not a valid time
 */
export function toTimestamp(value: string | null | undefined): string | null {
  if (!value) return null;
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(value.trim());
  if (!m || !toDate(m[1])) return null;
  if (Number(m[2]) > 23 || Number(m[3]) > 59 || Number(m[4]) > 59) return null;
  return `${m[1]} ${m[2]}:${m[3]}:${m[4]}+07`;
}

/**
 * Turn stored HTML into plain text so it cannot inject markup when shown.
 * @param value raw text that may hold HTML
 * @returns plain text, or null when nothing is left
 */
export function stripHtml(value: string | null | undefined): string | null {
  if (!value) return null;
  const text = value
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, ' ')
    .replace(/<\s*br\s*\/?\s*>|<\s*\/\s*(p|div|li|h[1-6])\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/gi, '&')
    .replace(/[<>]/g, '')
    .replace(/[ \t\r]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return text === '' ? null : text;
}

/**
 * Trim text and turn empty text into null.
 * @param value raw text
 * @returns trimmed text or null
 */
export function clean(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const text = value.trim();
  return text === '' ? null : text;
}

/**
 * Find the local file of a legacy image. Legacy paths look like
 * "{{ url:site }}files/large/NAME"; the upload code sometimes stored NAME on
 * disk with spaces turned into underscores.
 * @param path value of files.path
 * @param exists tells whether a file name exists in the local upload folder
 * @returns the file name found on disk, or null
 */
export function findLocalFile(path: string | null | undefined, exists: (name: string) => boolean): string | null {
  const m = /^\{\{\s*url:site\s*\}\}files\/large\/([^/\\]+)$/.exec(clean(path) ?? '');
  if (!m) return null;
  const name = m[1] as string;
  if (name === '.' || name === '..') return null;
  for (const candidate of [name, name.replace(/ /g, '_')]) {
    if (exists(candidate)) return candidate;
  }
  return null;
}

/**
 * Build the storage object path of an image.
 * @param kind folder of the image
 * @param ownerId hotel or room id
 * @param fileId legacy file id
 * @returns object path, or null when the file id is not a safe name
 */
export function storageKey(kind: 'hotels' | 'rooms' | 'logos', ownerId: number, fileId: string | null | undefined): string | null {
  if (!fileId || !/^[A-Za-z0-9]{1,40}$/.test(fileId) || !Number.isInteger(ownerId) || ownerId < 1) return null;
  return `${kind}/${ownerId}/${fileId.toLowerCase()}.webp`;
}

/** Quota of one month. */
export interface MonthQuota {
  month: number;
  perNight: number;
  perMonth: number;
}

/**
 * Read the legacy quota JSON of a group
 * ({"hotel":{"per":{"Jan":"700",...},"month":{"Jan":"30000",...}}}).
 * @param rolesJson value of 7i_contacts_organ_groups.roles
 * @returns twelve month quotas; missing or invalid values become 0
 */
export function parseQuota(rolesJson: string | null | undefined): MonthQuota[] {
  let hotel: { per?: Record<string, unknown>; month?: Record<string, unknown> } = {};
  if (rolesJson) {
    try {
      const parsed: unknown = JSON.parse(rolesJson);
      if (parsed && typeof parsed === 'object' && 'hotel' in parsed) {
        const value = (parsed as { hotel: unknown }).hotel;
        if (value && typeof value === 'object') hotel = value as typeof hotel;
      }
    } catch {
      hotel = {};
    }
  }
  const read = (source: Record<string, unknown> | undefined, key: string): number => {
    const raw = source?.[key];
    return toInt(raw === null || raw === undefined ? null : String(raw)) ?? 0;
  };
  return MONTHS.map((name, index) => ({
    month: index + 1,
    perNight: read(hotel.per, name),
    perMonth: read(hotel.month, name),
  }));
}

/** Province rule of a group. */
export interface ProvinceRule {
  mode: 'all' | 'some';
  provinceIds: number[];
}

/**
 * Read the legacy province rule JSON of a group
 * ({"role_province":"some","provinces":["26","29"]}).
 * @param json value of 7i_contacts_organ_groups.roles_province
 * @returns rule; anything unreadable means every province is allowed
 */
export function parseProvinceRule(json: string | null | undefined): ProvinceRule {
  const all: ProvinceRule = { mode: 'all', provinceIds: [] };
  if (!json) return all;
  try {
    const parsed = JSON.parse(json) as { role_province?: unknown; provinces?: unknown };
    if (parsed.role_province !== 'some' || !Array.isArray(parsed.provinces)) return all;
    const ids = parsed.provinces
      .map((value) => toInt(String(value)))
      .filter((value): value is number => value !== null);
    return ids.length > 0 ? { mode: 'some', provinceIds: [...new Set(ids)] } : all;
  } catch {
    return all;
  }
}

/**
 * Build the seven weekday prices of a rate plan.
 * @param priceRows roomplan_price rows of one plan, already limited to the room's capacity
 * @returns prices keyed mon..sun, or null when a weekday is missing
 */
export function pivotRates(priceRows: readonly LegacyRow[]): Record<string, number> | null {
  const out: Record<string, number> = {};
  for (const row of priceRows) {
    const day = (row.day ?? '').trim().toUpperCase();
    const price = toInt(row.price);
    if ((DAYS as readonly string[]).includes(day) && price !== null) out[day.toLowerCase()] = price;
  }
  return DAYS.every((day) => day.toLowerCase() in out) ? out : null;
}

/**
 * Index rows by a key column.
 * @param rows rows to index
 * @param key column name
 * @returns map from key value to row (last row wins)
 */
function indexBy(rows: readonly LegacyRow[], key: string): Map<string, LegacyRow> {
  const map = new Map<string, LegacyRow>();
  for (const row of rows) {
    const value = row[key];
    if (value !== null && value !== undefined) map.set(value, row);
  }
  return map;
}

/**
 * Group rows by a key column.
 * @param rows rows to group
 * @param key column name
 * @returns map from key value to rows
 */
function groupBy(rows: readonly LegacyRow[], key: string): Map<string, LegacyRow[]> {
  const map = new Map<string, LegacyRow[]>();
  for (const row of rows) {
    const value = row[key];
    if (value === null || value === undefined) continue;
    const list = map.get(value);
    if (list) list.push(row);
    else map.set(value, [row]);
  }
  return map;
}

/**
 * Convert every legacy table into rows of the new schema.
 * @param legacy rows per legacy table name (see LEGACY_TABLES)
 * @param options transform options
 * @returns rows per target table and a report of counts
 */
export function transform(legacy: Record<string, LegacyRow[]>, options: TransformOptions): TransformResult {
  for (const name of LEGACY_TABLES) {
    if (!Array.isArray(legacy[name])) throw new Error(`Missing legacy table: ${name}`);
  }
  if (typeof options.localFileExists !== 'function') throw new Error('localFileExists must be a function');
  const media: MediaItem[] = [];
  /**
   * Register one legacy file for copying into storage.
   * @returns the object path, or null when the file cannot be used
   */
  const addMedia = (kind: 'hotels' | 'rooms' | 'logos', ownerId: number, file: LegacyRow | undefined): string | null => {
    if (!file) return null;
    const source = findLocalFile(file.path, options.localFileExists);
    const key = storageKey(kind, ownerId, file.id);
    if (!source || !key) {
      count(`${kind}.images_skipped_no_file`);
      return null;
    }
    media.push({ key, source });
    return key;
  };
  const table = (name: (typeof LEGACY_TABLES)[number]): LegacyRow[] => legacy[name] as LegacyRow[];
  const report: Record<string, number> = {};
  const count = (key: string, by = 1): void => {
    report[key] = (report[key] ?? 0) + by;
  };
  const out: Record<string, TargetRow[]> = {};
  for (const name of TARGET_ORDER) out[name] = [];
  const push = (name: (typeof TARGET_ORDER)[number], row: TargetRow): void => {
    (out[name] as TargetRow[]).push(row);
  };

  // --- Geography -----------------------------------------------------------
  const provinceCodes = indexBy(table('province'), 'PROVINCE_ID');
  const statesTh = indexBy(table('states').filter((s) => s.lang_code === 'th' && s.country_id === '1'), 'id');
  const statesEn = indexBy(table('states').filter((s) => s.lang_code === 'en' && s.country_id === '1'), 'id');
  const provinceIds = new Set<string>();
  for (const [id, th] of statesTh) {
    const nameTh = clean(th.state_name);
    if (!nameTh) continue;
    provinceIds.add(id);
    push('provinces', {
      id: Number(id),
      code: clean(provinceCodes.get(id)?.PROVINCE_CODE),
      name_th: nameTh,
      name_en: clean(statesEn.get(id)?.state_name) ?? nameTh,
    });
  }
  const citiesEn = indexBy(table('cities').filter((c) => c.lang_code === 'en'), 'id');
  const districtIds = new Map<string, string>();
  for (const city of table('cities')) {
    if (city.lang_code !== 'th' || !city.id || !city.state_id || !provinceIds.has(city.state_id)) continue;
    const nameTh = clean(city.city_name);
    if (!nameTh) continue;
    districtIds.set(city.id, city.state_id);
    push('districts', {
      id: Number(city.id),
      province_id: Number(city.state_id),
      name_th: nameTh,
      name_en: clean(citiesEn.get(city.id)?.city_name) ?? nameTh,
    });
  }

  // --- Files ---------------------------------------------------------------
  const filesById = indexBy(table('files'), 'id');
  const filesByFolder = groupBy(table('files').filter((f) => f.type === 'i'), 'folder_id');
  const folders = table('file_folders');
  const galleryFolders = (parentSlug: string, childPrefix: string): Map<string, string> => {
    const parentIds = new Set(folders.filter((f) => f.slug === parentSlug).map((f) => f.id));
    const map = new Map<string, string>();
    for (const folder of folders) {
      if (!folder.id || !folder.parent_id || !parentIds.has(folder.parent_id)) continue;
      const m = new RegExp(`^${childPrefix}(\\d+)$`).exec(folder.slug ?? '');
      if (m) map.set(m[1] as string, folder.id);
    }
    return map;
  };
  let imageId = 0;
  const pushImages = (
    target: 'hotel_images' | 'room_images',
    ownerColumn: 'hotel_id' | 'room_id',
    ownerId: number,
    folderId: string | undefined,
  ): void => {
    if (!folderId) return;
    const files = [...(filesByFolder.get(folderId) ?? [])].sort(
      (a, b) => (toInt(a.date_added) ?? 0) - (toInt(b.date_added) ?? 0),
    );
    let order = 0;
    for (const file of files) {
      const path = addMedia(target === 'hotel_images' ? 'hotels' : 'rooms', ownerId, file);
      if (!path) continue;
      imageId += 1;
      push(target, { id: imageId, [ownerColumn]: ownerId, path, sort_order: order++ });
    }
  };

  // --- Hotels --------------------------------------------------------------
  const organs = indexBy(table('7i_contacts_organ'), 'id');
  const addresses = indexBy(table('7i_contacts_address_filter'), 'organ_id');
  const organFolders = galleryFolders('organ-gallery', 'organ-');
  const hotelByUserId = new Map<string, number>();
  const hotelIds = new Set<number>();
  const slugs = new Set<string>();
  for (const user of table('users')) {
    if (user.group_id !== HOTEL_USER_GROUP || !user.id || !user.organ_id) continue;
    const organ = organs.get(user.organ_id);
    const slug = clean(user.username)?.toLowerCase();
    const name = clean(organ?.organ_name);
    if (!organ || !slug || !name || !/^[a-z0-9._-]+$/.test(slug) || slugs.has(slug)) {
      count('hotels.skipped_invalid');
      continue;
    }
    const hotelId = Number(organ.id);
    if (hotelIds.has(hotelId)) {
      hotelByUserId.set(user.id, hotelId);
      continue;
    }
    const address = addresses.get(user.organ_id);
    const provinceId = address?.state_id && provinceIds.has(address.state_id) ? address.state_id : null;
    const districtOk = address?.city_id && provinceId && districtIds.get(address.city_id) === provinceId;
    const lat = address?.lat ? Number(address.lat) : NaN;
    const lng = address?.lon ? Number(address.lon) : NaN;
    const hasPoint = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
      && !(lat === 0 && lng === 0);
    const star = toInt(organ.class_hotel);
    slugs.add(slug);
    hotelIds.add(hotelId);
    hotelByUserId.set(user.id, hotelId);
    push('hotels', {
      id: hotelId,
      slug,
      name,
      description: stripHtml(organ.description) ?? stripHtml(organ.intro_description),
      phone: clean(organ.organ_phone),
      email: clean(organ.organ_email) ?? clean(user.email),
      address: stripHtml(address?.address),
      province_id: provinceId ? Number(provinceId) : null,
      district_id: districtOk ? Number(address?.city_id) : null,
      postcode: clean(address?.postcode),
      lat: hasPoint ? lat : null,
      lng: hasPoint ? lng : null,
      star_class: star !== null && star >= 1 && star <= 5 ? star : null,
      price_start: toInt(organ.price_start) ?? 0,
      credit_term: (organ.credit_term ?? '').trim() === 'Credit' ? 'credit' : 'credit_advance',
      logo_path: organ.logo ? addMedia('logos', hotelId, filesById.get(organ.logo)) : null,
      is_active: organ.active === '1' && user.active === '1',
      created_at: toTimestamp(organ.created) ?? toTimestamp('2019-01-01 00:00:00'),
      updated_at: toTimestamp(organ.updated) ?? toTimestamp(organ.created) ?? toTimestamp('2019-01-01 00:00:00'),
    });
    pushImages('hotel_images', 'hotel_id', hotelId, organFolders.get(organ.id as string));
  }

  // --- Amenities -----------------------------------------------------------
  const amenityIds = new Set<string>();
  for (const option of table('7i_contacts_organ_feature_options')) {
    const nameTh = clean(option.title);
    if (option.lang_code !== 'th' || !option.id || !nameTh) continue;
    if (option.feature_id !== '1' && option.feature_id !== '2') continue;
    amenityIds.add(option.id);
    const english = Object.values(AMENITY_EN_TO_TH).find((entry) => entry.id === option.id);
    push('amenities', {
      id: Number(option.id),
      category: option.feature_id === '1' ? 'hotel' : 'room',
      name_th: nameTh,
      name_en: english?.nameEn ?? null,
      sort_order: toInt(option.position) ?? 0,
    });
  }
  const amenityPairs = new Set<string>();
  for (const link of table('organ_related_feature')) {
    const optionId = AMENITY_EN_TO_TH[link.option_id ?? '']?.id ?? link.option_id ?? '';
    const hotelId = Number(link.organ_id);
    if (!hotelIds.has(hotelId)) continue;
    if (!amenityIds.has(optionId)) {
      count('hotel_amenities.skipped_deleted_option');
      continue;
    }
    const key = `${hotelId}:${optionId}`;
    if (amenityPairs.has(key)) continue;
    amenityPairs.add(key);
    push('hotel_amenities', { hotel_id: hotelId, amenity_id: Number(optionId) });
  }

  // --- Rooms and rates -----------------------------------------------------
  const capacities = indexBy(table('pricemanager_room_capacity'), 'id');
  const roomTypes = indexBy(table('pricemanager_room_types'), 'id');
  const roomFolders = galleryFolders('room-gallery', 'room-');
  const roomCapacity = new Map<string, string>();
  const roomHotel = new Map<string, number>();
  for (const room of table('pricemanager_rooms')) {
    const hotelId = hotelByUserId.get(room.created_by ?? '');
    if (!room.id || hotelId === undefined) {
      count('rooms.skipped_no_hotel');
      continue;
    }
    const capacity = capacities.get(room.capacity_id ?? '');
    const name = clean(capacity?.title) ?? clean(roomTypes.get(room.type_id ?? '')?.title) ?? 'ห้องพัก';
    const roomId = Number(room.id);
    roomCapacity.set(room.id, room.capacity_id ?? '');
    roomHotel.set(room.id, hotelId);
    push('rooms', {
      id: roomId,
      hotel_id: hotelId,
      name,
      description: stripHtml(room.detail_description),
      size_text: clean(room.detail_size),
      max_adults: Math.min(toInt(capacity?.no_adult) ?? 1, 50),
      max_children: Math.min(toInt(capacity?.no_child) ?? 0, 50),
      total_units: toInt(room.no_of_room) ?? 0,
      is_active: room.room_status === '1' && name !== 'ปิดห้อง',
      created_at: toTimestamp(room.created) ?? toTimestamp('2019-01-01 00:00:00'),
      updated_at: toTimestamp(room.updated) ?? toTimestamp(room.created) ?? toTimestamp('2019-01-01 00:00:00'),
    });
    pushImages('room_images', 'room_id', roomId, roomFolders.get(room.id));
  }
  const pricesByPlan = groupBy(table('pricemanager_roomplan_price'), 'plan_id');
  for (const plan of table('pricemanager_roomplan')) {
    const roomKey = plan.rooms_id ?? '';
    if (!plan.id || !roomHotel.has(roomKey)) {
      count('room_rates.skipped_no_room');
      continue;
    }
    const capacityId = roomCapacity.get(roomKey);
    const days = pivotRates((pricesByPlan.get(plan.id) ?? []).filter((p) => p.capacity_id === capacityId));
    if (!days) {
      count('room_rates.skipped_incomplete_week');
      continue;
    }
    const from = toDate(plan.date_start);
    const to = toDate(plan.date_end);
    const ranged = from !== null && to !== null && to >= from;
    if ((clean(plan.date_start) || clean(plan.date_end)) && !ranged) {
      count('room_rates.skipped_bad_dates');
      continue;
    }
    push('room_rates', {
      id: Number(plan.id),
      room_id: Number(roomKey),
      valid_from: ranged ? from : null,
      valid_to: ranged ? to : null,
      mon: days.mon as number,
      tue: days.tue as number,
      wed: days.wed as number,
      thu: days.thu as number,
      fri: days.fri as number,
      sat: days.sat as number,
      sun: days.sun as number,
    });
  }

  // --- Companies, groups, members -------------------------------------------
  const companyUsers = table('users').filter((u) => u.group_id === COMPANY_USER_GROUP && u.id && u.organ_id);
  const companyIds = new Set<string>();
  for (const user of companyUsers) {
    const organ = organs.get(user.organ_id as string);
    const name = clean(organ?.organ_name);
    if (!organ || !organ.id || !name || companyIds.has(organ.id)) continue;
    companyIds.add(organ.id);
    push('companies', {
      id: Number(organ.id),
      name,
      tax_id: clean(organ.tax_id),
      phone: clean(organ.organ_phone),
      email: clean(organ.organ_email),
      is_active: organ.active === '1',
      created_at: toTimestamp(organ.created) ?? toTimestamp('2019-01-01 00:00:00'),
    });
  }
  const groupCompany = new Map<string, string>();
  for (const group of table('7i_contacts_organ_groups')) {
    if (!group.id || !group.organ_id || !companyIds.has(group.organ_id)) continue;
    const rule = parseProvinceRule(group.roles_province);
    const allowed = rule.provinceIds.filter((id) => provinceIds.has(String(id)));
    const mode = rule.mode === 'some' && allowed.length > 0 ? 'some' : 'all';
    groupCompany.set(group.id, group.organ_id);
    push('groups', {
      id: Number(group.id),
      company_id: Number(group.organ_id),
      name: clean(group.group_name) ?? `กลุ่ม ${group.id}`,
      province_mode: mode,
      created_at: toTimestamp(group.created) ?? toTimestamp('2019-01-01 00:00:00'),
    });
    for (const quota of parseQuota(group.roles)) {
      push('group_quotas', {
        group_id: Number(group.id),
        month: quota.month,
        per_night: quota.perNight,
        per_month: quota.perMonth,
      });
    }
    if (mode === 'some') {
      for (const provinceId of allowed) {
        push('group_provinces', { group_id: Number(group.id), province_id: provinceId });
      }
    }
  }
  const profiles = indexBy(table('profiles'), 'user_id');
  const memberIds = new Set<string>();
  const emails = new Set<string>();
  for (const user of companyUsers) {
    const email = clean(user.email)?.toLowerCase();
    const companyId = user.organ_id as string;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || emails.has(email) || !companyIds.has(companyId)) {
      count('members.skipped_invalid');
      continue;
    }
    const profile = profiles.get(user.id as string);
    const groupId = user.group_organ && groupCompany.get(user.group_organ) === companyId ? user.group_organ : null;
    emails.add(email);
    memberIds.add(user.id as string);
    push('members', {
      id: Number(user.id),
      company_id: Number(companyId),
      group_id: groupId ? Number(groupId) : null,
      email,
      first_name: clean(profile?.first_name) ?? '',
      last_name: clean(profile?.last_name) ?? '',
      mobile: clean(profile?.mobile),
      role: 'member',
      is_active: user.active === '1',
      created_at: toTimestamp(
        new Date((toInt(user.created_on) ?? 0) * 1000 + 7 * 3600 * 1000).toISOString().slice(0, 19).replace('T', ' '),
      ),
    });
  }

  // --- Bookings ------------------------------------------------------------
  const orders = indexBy(table('price_orders'), 'id');
  const guests = indexBy(table('price_room_booking_information'), 'booking_id');
  for (const booking of table('price_room_booking')) {
    const order = orders.get(booking.order_id ?? '');
    const status = mapBookingStatus(order?.order_status ?? null);
    if (!booking.id || !order || !status) {
      count('bookings.skipped_incomplete_order');
      continue;
    }
    const checkIn = toDate(booking.start_date);
    const checkOut = toDate(booking.end_date);
    const createdAt = toTimestamp(order.created);
    if (!checkIn || !checkOut || checkOut <= checkIn || !createdAt) {
      count('bookings.skipped_bad_dates');
      continue;
    }
    const sellerId = Number(order.seller_id);
    const hotelId = hotelIds.has(sellerId) ? sellerId : roomHotel.get(booking.room_id ?? '');
    if (hotelId === undefined) {
      count('bookings.skipped_no_hotel');
      continue;
    }
    const roomId = roomHotel.get(booking.room_id ?? '') === hotelId ? Number(booking.room_id) : null;
    const memberId = order.created_by && memberIds.has(order.created_by) ? Number(order.created_by) : null;
    if (memberId === null) count('bookings.without_member');
    if (roomId === null) count('bookings.without_room');
    const guest = guests.get(booking.id);
    const cancelled = status.startsWith('cancelled');
    push('bookings', {
      id: Number(booking.id),
      code: `${createdAt.slice(0, 10).replace(/-/g, '')}/${booking.id}`,
      member_id: memberId,
      hotel_id: hotelId,
      room_id: roomId,
      check_in: checkIn,
      check_out: checkOut,
      units: Math.max(toInt(booking.qty) ?? 1, 1),
      adults: Math.min(toInt(booking.adult) ?? 1, 50),
      children: Math.min(toInt(booking.child_count) ?? 0, 50),
      price_total: toInt(order.price_total) ?? 0,
      status,
      guest_name: clean(guest?.fullname),
      guest_email: clean(guest?.email),
      guest_phone: clean(guest?.phone),
      cancelled_at: cancelled ? toTimestamp(order.cancel_date) : null,
      created_at: createdAt,
    });
  }

  // The legacy "starting price" field is unreliable (placeholder rooms priced
  // 1 baht leak into it), so derive it the way staff_save_room does: the
  // cheapest base rate among rooms that are on sale and have units.
  const sellable = new Map<unknown, unknown>();
  for (const room of out.rooms as TargetRow[]) {
    if (room.is_active === true && Number(room.total_units) > 0) sellable.set(room.id, room.hotel_id);
  }
  const cheapest = new Map<unknown, number>();
  for (const rate of out.room_rates as TargetRow[]) {
    if (rate.valid_from !== null || !sellable.has(rate.room_id)) continue;
    const hotelId = sellable.get(rate.room_id);
    const low = Math.min(...['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => Number(rate[day])));
    cheapest.set(hotelId, Math.min(cheapest.get(hotelId) ?? Infinity, low));
  }
  for (const hotel of out.hotels as TargetRow[]) {
    const price = cheapest.get(hotel.id) ?? 0;
    if (price !== hotel.price_start) count('hotels.price_start_recomputed');
    hotel.price_start = price;
  }

  for (const name of TARGET_ORDER) report[`${name}.rows`] = (out[name] as TargetRow[]).length;
  report['media.files'] = media.length;
  return { tables: out, media, report };
}
