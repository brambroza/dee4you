/**
 * Validation of form input with zod. Every server action parses its form
 * through one of these before touching the database.
 */
import { z } from 'zod';
import { parseIsoDate } from './format';
import { LANDING_TEMPLATE_KEYS } from './landing-template';
import { validThaiId } from './payment-text';

const id = z.coerce.number().int().positive().max(2_000_000_000);
const optionalId = z.preprocess((v) => (v === '' || v === null || v === undefined ? null : v), id.nullable());
const trimmed = (max: number) => z.string().trim().max(max);
const isoDate = z.string().refine((v) => parseIsoDate(v) !== null, 'invalid date');
const money = z.coerce.number().int().min(0).max(100_000_000);
const optionalMoney = z.preprocess((v) => (v === '' || v === null || v === undefined ? null : v), money.nullable());
const checkbox = z.preprocess((v) => v === 'on' || v === 'true' || v === true, z.boolean());
const email = z.string().trim().toLowerCase().max(200).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);

export const loginSchema = z.object({ email, password: z.string().min(1).max(200) });

export const emailSchema = z.object({ email });

export const passwordSchema = z
  .object({ password: z.string().min(8).max(200), confirm: z.string().max(200) })
  .refine((v) => v.password === v.confirm);

export const changePasswordSchema = z
  .object({ current: z.string().min(1).max(200), password: z.string().min(8).max(200), confirm: z.string().max(200) })
  .refine((v) => v.password === v.confirm);

export const bookingSchema = z.object({
  room_id: id,
  check_in: isoDate,
  check_out: isoDate,
  units: z.coerce.number().int().min(1).max(20),
  adults: z.coerce.number().int().min(1).max(50),
  children: z.coerce.number().int().min(0).max(50),
  guest_name: trimmed(200).min(1),
  guest_phone: trimmed(30).regex(/^[0-9+\-\s()]*$/),
  coupon: z.preprocess((v) => (v === null || v === undefined ? '' : v), z.string().trim().toUpperCase().max(20).regex(/^[A-Z0-9]*$/)),
});

export const cancelSchema = z.object({ booking_id: id, note: trimmed(500) });

export const statusSchema = z.object({
  booking_id: id,
  status: z.enum(['confirmed', 'checked_in', 'checked_out', 'cancelled', 'cancelled_fee_50', 'cancelled_fee_100']),
  note: trimmed(500),
});

export const groupSchema = z.object({
  group_id: optionalId,
  name: trimmed(100).min(1),
  province_mode: z.enum(['all', 'some']),
  province_ids: z.array(z.coerce.number().int().min(1).max(32000)).max(100),
  per_night: z.array(money).length(12),
  per_month: z.array(money).length(12),
});

export const memberSchema = z.object({
  member_id: optionalId,
  email,
  first_name: trimmed(100).min(1),
  last_name: trimmed(100),
  mobile: trimmed(30).regex(/^[0-9+\-\s()]*$/),
  group_id: optionalId,
  is_active: checkbox,
  position: z.enum(['staff', 'sales']).default('staff'),
  per_night_limit: optionalMoney,
  per_month_limit: optionalMoney,
});

export const roleSchema = z.object({ member_id: id, role: z.enum(['admin', 'member']) });

export const companySchema = z.object({
  company_id: optionalId,
  name: trimmed(200).min(1),
  tax_id: trimmed(30),
  phone: trimmed(50),
  email: z.union([email, z.literal('')]),
  is_active: checkbox,
});

export const hotelSchema = z.object({
  hotel_id: optionalId,
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9._-]{1,60}$/),
  name: trimmed(200).min(1),
  description: trimmed(5000),
  phone: trimmed(50),
  email: z.union([email, z.literal('')]),
  address: trimmed(500),
  province_id: optionalId,
  district_id: optionalId,
  postcode: trimmed(10).regex(/^[0-9]*$/),
  lat: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : v), z.coerce.number().min(-90).max(90).nullable()),
  lng: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : v), z.coerce.number().min(-180).max(180).nullable()),
  star_class: z.preprocess((v) => (v === '' ? null : v), z.coerce.number().int().min(1).max(5).nullable()),
  credit_term: z.enum(['credit', 'credit_advance']),
  is_active: checkbox,
});

export const roomSchema = z.object({
  room_id: optionalId,
  hotel_id: id,
  name: trimmed(200).min(1),
  description: trimmed(2000),
  max_adults: z.coerce.number().int().min(1).max(50),
  max_children: z.coerce.number().int().min(0).max(50),
  total_units: z.coerce.number().int().min(0).max(1000),
  is_active: checkbox,
  prices: z.array(z.coerce.number().int().min(1).max(1_000_000)).length(7),
});

export const rateSchema = z
  .object({
    rate_id: optionalId,
    room_id: id,
    hotel_id: id,
    valid_from: isoDate,
    valid_to: isoDate,
    prices: z.array(z.coerce.number().int().min(1).max(1_000_000)).length(7),
  })
  .refine((v) => v.valid_to >= v.valid_from);

export const imageMoveSchema = z.object({
  hotel_id: id,
  room_id: optionalId,
  image_id: id,
  move: z.enum(['first', 'up', 'down']),
});

export const blockSchema = z
  .object({
    hotel_id: id,
    room_id: id,
    date_from: isoDate,
    date_to: isoDate,
    units: z.coerce.number().int().min(1).max(1000),
    note: trimmed(200),
  })
  .refine((v) => v.date_to >= v.date_from);

export const windowSchema = z
  .object({ member_id: id, date_from: isoDate, date_to: isoDate, note: trimmed(200) })
  .refine((v) => v.date_to >= v.date_from);

export const windowUpdateSchema = z
  .object({ window_id: id, date_from: isoDate, date_to: isoDate, note: trimmed(200) })
  .refine((v) => v.date_to >= v.date_from);

const monthDay = z.coerce.number().int().min(1).max(31);

/** Monthly rule: a day_to below day_from runs into the next month. */
export const ruleSchema = z.object({ member_id: id, day_from: monthDay, day_to: monthDay, note: trimmed(200) });

const memberIds = z.array(id).min(1).max(200);

export const windowBulkSchema = z
  .object({ member_ids: memberIds, date_from: isoDate, date_to: isoDate, note: trimmed(200) })
  .refine((v) => v.date_to >= v.date_from);

export const ruleBulkSchema = z.object({ member_ids: memberIds, day_from: monthDay, day_to: monthDay, note: trimmed(200) });

/**
 * Coordinate from a form: blank means "not known".
 * @param limit largest absolute value (90 for latitude, 180 for longitude)
 * @returns schema giving a number or null
 */
const coordinate = (limit: number) =>
  z.preprocess((v) => (v === '' || v === null || v === undefined ? null : v), z.coerce.number().min(-limit).max(limit).nullable());

export const staySchema = z
  .object({ booking_id: id, lat: coordinate(90), lng: coordinate(180), release: checkbox })
  .refine((v) => (v.lat === null) === (v.lng === null));

export const nightsSchema = z.object({
  booking_id: id,
  nights: z.array(isoDate).min(1).max(30),
  note: trimmed(300),
});

export const staffSchema = z.object({ email, name: trimmed(100).min(1) });

/**
 * Collect the twelve monthly quota values of the group form. When the
 * "monthly" box is not ticked, the single values apply to every month.
 * @param form submitted form
 * @returns per-night and per-month arrays of 12 raw values
 */
export function quotaArrays(form: FormData): { per_night: unknown[]; per_month: unknown[] } {
  const monthly = form.get('monthly') === 'on';
  const pick = (prefix: string): unknown[] =>
    Array.from({ length: 12 }, (_, i) => (monthly ? form.get(`${prefix}_${i + 1}`) : form.get(`${prefix}_all`)) ?? '');
  return { per_night: pick('per_night'), per_month: pick('per_month') };
}

const mobile = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s\-().]/g, '').replace(/^\+?66/, '0'))
  .refine((v) => /^0[689]\d{8}$/.test(v));

/**
 * Split a comma separated field into trimmed, non-empty items.
 * @param value field value
 * @returns items, or the value unchanged when it is not a string
 */
const listOf = (value: unknown): unknown => (typeof value === 'string' ? value.split(',').map((item) => item.trim()).filter((item) => item !== '') : value);

export const notifyRecipientsSchema = z.object({
  admin_emails: z.preprocess(listOf, z.array(email).max(10)),
  admin_phones: z.preprocess(listOf, z.array(mobile).max(10)),
});

const notifyEvent = z.enum(['new', 'confirmed', 'rejected', 'cancelled', 'checkin', 'checkout', 'slip', 'slipfail']);

export const templateSchema = z
  .object({
    event: notifyEvent,
    channel: z.enum(['email', 'sms']),
    subject: trimmed(150).regex(/^[^\r\n]*$/),
    body: z.string().trim().min(1).max(4000),
  })
  .refine((v) => (v.channel === 'sms' ? v.body.length <= 670 : v.subject.length > 0));

export const templateKeySchema = z.object({ event: notifyEvent, channel: z.enum(['email', 'sms']) });

export const smsProviderSchema = z.object({
  sms_sender: trimmed(11).regex(/^[A-Za-z0-9 ._-]*$/),
  sms_api_key: trimmed(200).regex(/^[\x21-\x7e]*$/),
  sms_api_secret: trimmed(200).regex(/^[\x21-\x7e]*$/),
});

export const smtpSchema = z
  .object({
    smtp_host: trimmed(200).toLowerCase().regex(/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+)?$/),
    smtp_port: z.coerce.number().int().refine((v) => [25, 465, 587, 2525].includes(v)),
    smtp_user: trimmed(200).regex(/^[\x21-\x7e]*$/),
    smtp_password: z.string().max(200).regex(/^[\x20-\x7e]*$/),
    mail_from_name: trimmed(80).regex(/^[^<>"\r\n]*$/),
    mail_from_address: z.union([z.literal(''), email]),
  })
  .refine((v) => (v.smtp_host === '') === (v.mail_from_address === ''));

export const testSmsSchema = z.object({ to: mobile });
export const testMailSchema = z.object({ to: email });
export const logIdSchema = z.object({ log_id: id });

const accessToken = z.string().regex(/^[0-9a-f]{64}$/);
const thaiId = z.string().trim().regex(/^\d{13}$/).refine(validThaiId);

export const publicBookingSchema = z
  .object({
    room_id: id,
    check_in: isoDate,
    check_out: isoDate,
    units: z.coerce.number().int().min(1).max(5),
    adults: z.coerce.number().int().min(1).max(50),
    children: z.coerce.number().int().min(0).max(50),
    guest_name: trimmed(200).min(1),
    guest_phone: mobile,
    guest_email: email,
    want_tax: checkbox,
    tax_name: trimmed(200),
    tax_id: z.string().trim().max(20).transform((v) => v.replace(/[\s-]/g, '')),
    tax_branch: trimmed(100),
    tax_address: trimmed(500),
    accept: checkbox,
    coupon: z.preprocess((v) => (v === null || v === undefined ? '' : v), z.string().trim().toUpperCase().max(20).regex(/^[A-Z0-9]*$/)),
  })
  .refine((v) => v.accept)
  .refine((v) => !v.want_tax || (v.tax_name.length > 0 && v.tax_address.length > 0 && thaiId.safeParse(v.tax_id).success));

export const publicKeySchema = z.object({ booking_id: id, token: accessToken });

export const findBookingSchema = z.object({
  code: z.string().trim().regex(/^\d{8}\/\d{1,10}$/),
  contact: z.string().trim().min(5).max(200),
});

export const paymentSettingsSchema = z.object({
  promptpay_id: z
    .string()
    .trim()
    .max(30)
    .transform((v) => v.replace(/[\s-]/g, ''))
    .refine((v) => /^(0[689]\d{8}|\d{13}|\d{15})$/.test(v))
    .refine((v) => v.length !== 13 || validThaiId(v)),
  promptpay_name: trimmed(100).min(1),
  pay_minutes: z.coerce.number().int().min(15).max(1440),
});

export const paymentReviewSchema = z.object({
  booking_id: id,
  action: z.enum(['approve', 'reject', 'refunded']),
  note: trimmed(300),
});

const amountKind = z.enum(['baht', 'percent']);
const amountValue = z.preprocess((v) => (v === '' || v === null || v === undefined ? 0 : v), z.coerce.number().int().min(0).max(1_000_000));
const audience = z.enum(['all', 'member', 'public']);

/** Markup of the whole system, a hotel or a room. "inherit" removes the own markup of a hotel or room. */
export const markupSchema = z
  .object({
    scope: z.enum(['global', 'hotel', 'room']),
    hotel_id: optionalId,
    room_id: optionalId,
    kind: z.enum(['inherit', 'baht', 'percent']),
    value: amountValue,
  })
  .refine((v) => v.kind !== 'percent' || v.value <= 500)
  .refine((v) => v.scope !== 'global' || v.kind !== 'inherit')
  .refine((v) => v.scope === 'global' || v.hotel_id !== null)
  .refine((v) => v.scope !== 'room' || v.room_id !== null);

/** Cost of a room for each weekday, Monday first. 0 or empty means no cost for that day. */
export const roomCostSchema = z.object({ hotel_id: id, room_id: id, costs: z.array(amountValue).length(7) });

export const promotionSchema = z
  .object({
    name: trimmed(100).min(1),
    hotel_id: optionalId,
    room_id: optionalId,
    date_from: isoDate,
    date_to: isoDate,
    kind: amountKind,
    value: z.coerce.number().int().min(1).max(1_000_000),
    audience,
  })
  .refine((v) => v.date_to >= v.date_from)
  .refine((v) => v.kind !== 'percent' || v.value <= 90)
  .refine((v) => v.room_id === null || v.hotel_id !== null);

export const couponSchema = z
  .object({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4,20}$/),
    kind: amountKind,
    value: z.coerce.number().int().min(1).max(1_000_000),
    audience,
    valid_from: isoDate,
    valid_to: isoDate,
    max_uses: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : v), z.coerce.number().int().min(1).max(1_000_000).nullable()),
    min_total: amountValue,
    note: trimmed(200),
  })
  .refine((v) => v.valid_to >= v.valid_from)
  .refine((v) => v.kind !== 'percent' || v.value <= 90);

/** Switch a promotion or coupon on or off, or delete it. */
export const priceItemSchema = z.object({ id, active: checkbox });

export const companyDiscountSchema = z
  .object({ company_id: id, kind: z.enum(['none', 'baht', 'percent']), value: amountValue })
  .refine((v) => v.kind === 'none' || v.value >= 1)
  .refine((v) => v.kind !== 'percent' || v.value <= 90);

export const hotelUserSchema = z.object({ hotel_id: id, email, name: trimmed(100).min(1) });

/** Cost plan keyed by a hotel: the default plan has no dates. */
export const hotelCostSchema = z
  .object({
    room_id: id,
    cost_id: optionalId,
    valid_from: z.union([isoDate, z.literal('')]),
    valid_to: z.union([isoDate, z.literal('')]),
    costs: z.array(amountValue).length(7),
  })
  .refine((v) => (v.valid_from === '') === (v.valid_to === ''))
  .refine((v) => v.valid_from === '' || v.valid_to >= v.valid_from)
  .refine((v) => v.valid_from === '' || v.costs.some((cost) => cost > 0));

export const hotelBlockSchema = z
  .object({ room_id: id, date_from: isoDate, date_to: isoDate, units: z.coerce.number().int().min(1).max(1000), note: trimmed(200) })
  .refine((v) => v.date_to >= v.date_from);

const taxId = z.string().trim().transform((v) => v.replace(/[\s-]/g, '')).refine((v) => /^\d{13}$/.test(v));

export const taxSettingsSchema = z
  .object({
    seller_name: trimmed(200).min(1),
    seller_tax_id: taxId,
    seller_branch: trimmed(100).min(1),
    seller_address: trimmed(500).min(1),
    seller_phone: trimmed(50),
    vat_rate: z.coerce.number().min(0).max(30).refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9),
    invoice_prefix: z.string().trim().toUpperCase().regex(/^[A-Z]{1,6}$/),
    credit_prefix: z.string().trim().toUpperCase().regex(/^[A-Z]{1,6}$/),
  })
  .refine((v) => v.invoice_prefix !== v.credit_prefix);

export const taxBuyerSchema = z.object({
  booking_id: z.coerce.number().int().positive(),
  tax_name: trimmed(200).min(1),
  tax_id: taxId,
  tax_branch: trimmed(100),
  tax_address: trimmed(500).min(1),
});

export const creditNoteSchema = z.object({
  booking_id: z.coerce.number().int().positive(),
  invoice_id: z.coerce.number().int().positive(),
  amount: z.coerce.number().int().min(1).max(100_000_000),
  reason: trimmed(300).min(1),
});

/** Empty text, or an https address. */
const optionalHttps = (max: number) =>
  trimmed(max).refine((v) => {
    if (v === '') return true;
    try {
      return new URL(v).protocol === 'https:';
    } catch {
      return false;
    }
  });

/** A question of the public questions page; id 0 (or empty) adds a new one. */
export const faqItemSchema = z.object({
  id: z.preprocess((v) => (v === '' || v === null || v === undefined ? 0 : v), z.coerce.number().int().min(0).max(2_000_000_000)),
  question: trimmed(300).min(1),
  answer: trimmed(2000).min(1),
  sort_order: z.preprocess((v) => (v === '' || v === null || v === undefined ? 0 : v), z.coerce.number().int().min(0).max(9999)),
  is_active: checkbox,
});

export const faqDeleteSchema = z.object({ id: z.coerce.number().int().min(1).max(2_000_000_000) });

/** Contact details of the public contact page; every field may be empty. */
export const contactSettingsSchema = z.object({
  intro: trimmed(500),
  phone: trimmed(30).regex(/^[0-9+() -]*$/),
  email: z.union([z.literal(''), email]),
  line_id: trimmed(41).regex(/^@?[A-Za-z0-9._-]{0,40}$/),
  facebook: optionalHttps(300),
  address: trimmed(500),
  hours: trimmed(200),
  map_url: optionalHttps(500),
});

/** Design of the public landing page, picked in the back office. */
export const landingTemplateSchema = z.object({ landing_template: z.enum(LANDING_TEMPLATE_KEYS) });

/** Name and phone on the account page. A member has first and last name, other accounts one name. */
export const profileSchema = z.object({
  first_name: trimmed(100).min(1),
  last_name: trimmed(100),
  phone: trimmed(30).regex(/^[0-9+() -]*$/),
});

/**
 * Tax invoice details on the account page: either all empty (cleared), or
 * name, a valid 13-digit tax id and address together.
 */
export const taxProfileSchema = z
  .object({
    tax_name: trimmed(200),
    tax_id: z.string().trim().max(20).transform((v) => v.replace(/[\s-]/g, '')),
    tax_branch: trimmed(100),
    tax_address: trimmed(500),
  })
  .refine((v) => {
    const empty = v.tax_name === '' && v.tax_id === '' && v.tax_branch === '' && v.tax_address === '';
    return empty || (v.tax_name !== '' && v.tax_address !== '' && thaiId.safeParse(v.tax_id).success);
  });
