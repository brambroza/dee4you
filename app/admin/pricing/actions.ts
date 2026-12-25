'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { companyDiscountSchema, couponSchema, markupSchema, priceItemSchema, promotionSchema, roomCostSchema } from '@/lib/schemas';
import { createAdminClient } from '@/lib/supabase/server';

const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/**
 * Page a pricing form came from, limited to back office paths.
 * @param form submitted form with an optional "back" field
 * @param fallback path used when the field is missing or not allowed
 * @returns path to return to
 */
function backPath(form: FormData, fallback: string): string {
  const back = String(form.get('back') ?? '');
  return /^\/admin\/[a-z0-9/]{1,80}$/.test(back) ? back : fallback;
}

/**
 * Save the markup of the whole system, a hotel or a room, and refresh the
 * "price from" of the hotels it changes. "inherit" removes the own markup.
 * @param form form with scope, hotel_id, room_id, kind and value
 */
export async function saveMarkup(form: FormData): Promise<void> {
  await requireStaff();
  const back = backPath(form, '/admin/pricing');
  const parsed = markupSchema.safeParse({
    scope: form.get('scope'),
    hotel_id: form.get('hotel_id') ?? '',
    room_id: form.get('room_id') ?? '',
    kind: form.get('kind'),
    value: form.get('value') ?? '',
  });
  if (!parsed.success) redirect(`${back}?error=price/invalid-input`);
  const input = parsed.data;
  const admin = createAdminClient();
  if (input.scope === 'room') {
    const { data: room } = await admin.from('rooms').select('id').eq('id', input.room_id).eq('hotel_id', input.hotel_id).maybeSingle();
    if (!room) redirect(`${back}?error=price/not-found`);
  }
  let current = admin.from('price_markups').select('id');
  current = input.scope === 'room' ? current.eq('room_id', input.room_id) : input.scope === 'hotel' ? current.eq('hotel_id', input.hotel_id).is('room_id', null) : current.is('hotel_id', null).is('room_id', null);
  const { data: existing } = await current.maybeSingle();
  let failed = false;
  if (input.kind === 'inherit') {
    if (existing) failed = Boolean((await admin.from('price_markups').delete().eq('id', existing.id)).error);
  } else {
    const fields = { kind: input.kind, value: input.value, updated_at: new Date().toISOString() };
    const result = existing
      ? await admin.from('price_markups').update(fields).eq('id', existing.id)
      : await admin.from('price_markups').insert({ ...fields, hotel_id: input.scope === 'hotel' ? input.hotel_id : null, room_id: input.scope === 'room' ? input.room_id : null });
    failed = Boolean(result.error);
  }
  if (failed) redirect(`${back}?error=price/invalid-input`);
  await admin.rpc('refresh_price_start', { p_hotel_id: input.scope === 'global' ? null : input.hotel_id });
  revalidatePath('/', 'layout');
  redirect(`${back}?ok=ok/saved`);
}

/**
 * Save the cost of a room for each weekday. All zero removes the cost, so
 * the room sells at its stored selling price again.
 * @param form form with hotel_id, room_id and cost_mon … cost_sun
 */
export async function saveRoomCost(form: FormData): Promise<void> {
  await requireStaff();
  const hotelId = Number(form.get('hotel_id'));
  const roomId = Number(form.get('room_id'));
  const back = Number.isInteger(hotelId) && Number.isInteger(roomId) && hotelId > 0 && roomId > 0 ? `/admin/hotels/${hotelId}/rooms/${roomId}` : '/admin/hotels';
  const parsed = roomCostSchema.safeParse({ hotel_id: form.get('hotel_id'), room_id: form.get('room_id'), costs: WEEK.map((day) => form.get(`cost_${day}`) ?? '') });
  if (!parsed.success) redirect(`${back}?error=price/invalid-input`);
  const input = parsed.data;
  const admin = createAdminClient();
  const { data: room } = await admin.from('rooms').select('id').eq('id', input.room_id).eq('hotel_id', input.hotel_id).maybeSingle();
  if (!room) redirect(`${back}?error=price/not-found`);
  const { data: existing } = await admin.from('room_costs').select('id').eq('room_id', input.room_id).is('valid_from', null).maybeSingle();
  const fields = { ...Object.fromEntries(WEEK.map((day, index) => [day, input.costs[index]])), updated_at: new Date().toISOString() };
  const result = input.costs.every((cost) => cost === 0)
    ? existing
      ? await admin.from('room_costs').delete().eq('id', existing.id)
      : { error: null }
    : existing
      ? await admin.from('room_costs').update(fields).eq('id', existing.id)
      : await admin.from('room_costs').insert({ ...fields, room_id: input.room_id });
  if (result.error) redirect(`${back}?error=price/invalid-input`);
  await admin.rpc('refresh_price_start', { p_hotel_id: input.hotel_id });
  revalidatePath('/', 'layout');
  redirect(`${back}?ok=ok/saved#cost`);
}

/**
 * Add a promotion: a price cut for nights in a date range.
 * @param form form with name, hotel_id, room_id, date_from, date_to, kind, value and audience
 */
export async function addPromotion(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = promotionSchema.safeParse({
    ...Object.fromEntries(['name', 'date_from', 'date_to', 'kind', 'value', 'audience'].map((key) => [key, form.get(key) ?? ''])),
    hotel_id: form.get('hotel_id') ?? '',
    room_id: form.get('room_id') ?? '',
  });
  if (!parsed.success) redirect('/admin/pricing?error=price/invalid-input#promotions');
  const input = parsed.data;
  const admin = createAdminClient();
  if (input.room_id) {
    const { data: room } = await admin.from('rooms').select('id').eq('id', input.room_id).eq('hotel_id', input.hotel_id).maybeSingle();
    if (!room) redirect('/admin/pricing?error=price/not-found#promotions');
  }
  // A room promotion is stored on the room alone: the room knows its hotel.
  const { error } = await admin.from('promotions').insert({ ...input, hotel_id: input.room_id ? null : input.hotel_id });
  revalidatePath('/', 'layout');
  redirect(`/admin/pricing?${error ? 'error=price/invalid-input' : 'ok=ok/saved'}#promotions`);
}

/**
 * Switch a promotion on or off.
 * @param form form with id and active
 */
export async function setPromotionActive(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = priceItemSchema.safeParse({ id: form.get('id'), active: form.get('active') ?? '' });
  if (!parsed.success) redirect('/admin/pricing?error=price/invalid-input#promotions');
  const { data } = await createAdminClient().from('promotions').update({ is_active: parsed.data.active }).eq('id', parsed.data.id).select('id');
  revalidatePath('/', 'layout');
  redirect(`/admin/pricing?${data && data.length > 0 ? 'ok=ok/saved' : 'error=price/not-found'}#promotions`);
}

/**
 * Remove a promotion. Bookings already made keep their price.
 * @param form form with id
 */
export async function deletePromotion(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = priceItemSchema.safeParse({ id: form.get('id'), active: '' });
  if (!parsed.success) redirect('/admin/pricing?error=price/invalid-input#promotions');
  await createAdminClient().from('promotions').delete().eq('id', parsed.data.id);
  revalidatePath('/', 'layout');
  redirect('/admin/pricing?ok=ok/deleted#promotions');
}

/**
 * Add a coupon code.
 * @param form form with code, kind, value, audience, valid_from, valid_to, max_uses, min_total and note
 */
export async function addCoupon(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = couponSchema.safeParse(Object.fromEntries(['code', 'kind', 'value', 'audience', 'valid_from', 'valid_to', 'max_uses', 'min_total', 'note'].map((key) => [key, form.get(key) ?? ''])));
  if (!parsed.success) {
    const badCode = parsed.error.issues.some((issue) => issue.path[0] === 'code');
    redirect(`/admin/pricing?error=${badCode ? 'coupon/invalid-code' : 'price/invalid-input'}#coupons`);
  }
  const { error } = await createAdminClient().from('coupons').insert({ ...parsed.data, note: parsed.data.note || null });
  revalidatePath('/admin/pricing');
  redirect(`/admin/pricing?${error ? `error=${error.code === '23505' ? 'coupon/duplicate' : 'price/invalid-input'}` : 'ok=ok/saved'}#coupons`);
}

/**
 * Switch a coupon on or off. Coupons are not deleted, so bookings keep their record.
 * @param form form with id and active
 */
export async function setCouponActive(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = priceItemSchema.safeParse({ id: form.get('id'), active: form.get('active') ?? '' });
  if (!parsed.success) redirect('/admin/pricing?error=price/invalid-input#coupons');
  const { data } = await createAdminClient().from('coupons').update({ is_active: parsed.data.active }).eq('id', parsed.data.id).select('id');
  revalidatePath('/admin/pricing');
  redirect(`/admin/pricing?${data && data.length > 0 ? 'ok=ok/saved' : 'error=price/not-found'}#coupons`);
}

/**
 * Save the standing discount of a company.
 * @param form form with company_id, kind (none, baht or percent) and value
 */
export async function saveCompanyDiscount(form: FormData): Promise<void> {
  await requireStaff();
  const companyId = Number(form.get('company_id'));
  const back = Number.isInteger(companyId) && companyId > 0 ? `/admin/companies/${companyId}` : '/admin/companies';
  const parsed = companyDiscountSchema.safeParse({ company_id: form.get('company_id'), kind: form.get('kind'), value: form.get('value') ?? '' });
  if (!parsed.success) redirect(`${back}?error=price/invalid-input`);
  const input = parsed.data;
  const { data, error } = await createAdminClient()
    .from('companies')
    .update(input.kind === 'none' ? { discount_kind: null, discount_value: 0 } : { discount_kind: input.kind, discount_value: input.value })
    .eq('id', input.company_id)
    .select('id');
  revalidatePath('/', 'layout');
  redirect(`${back}?${error || !data || data.length === 0 ? 'error=price/invalid-input' : 'ok=ok/saved'}`);
}
