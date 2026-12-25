'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { after } from 'next/server';
import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { saveMember, sendAccessLink } from '@/lib/member-ops';
import { codeFromError } from '@/lib/messages';
import { notifyBooking } from '@/lib/notify';
import { moveItem } from '@/lib/order';
import { rangesOverlap } from '@/lib/pricing';
import { blockSchema, companySchema, hotelSchema, imageMoveSchema, memberSchema, rateSchema, roleSchema, roomSchema, staffSchema, statusSchema } from '@/lib/schemas';
import { createAdminClient } from '@/lib/supabase/server';
import { toWebp } from '@/scripts/legacy-import/media';

const BUCKET = 'hotel-media';
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Read a positive integer id from a form.
 * @param form submitted form
 * @param name field name
 * @returns id, or 0 when missing or malformed
 */
function formId(form: FormData, name: string): number {
  const value = String(form.get(name) ?? '');
  return /^\d{1,10}$/.test(value) ? Number(value) : 0;
}

/**
 * Confirm, check in or cancel a booking. The database function checks that
 * the caller is staff and that the step is allowed.
 * @param form form with booking_id, status, note and, from the queue, back and back_query
 */
export async function setBookingStatus(form: FormData): Promise<void> {
  const { supabase } = await requireStaff();
  const parsed = statusSchema.safeParse({ booking_id: form.get('booking_id'), status: form.get('status'), note: form.get('note') ?? '' });
  if (!parsed.success) redirect('/admin/bookings?error=booking/invalid-input');
  // The status before the change tells a rejected request from a cancelled booking.
  const { data: before } = await supabase.from('bookings').select('status').eq('id', parsed.data.booking_id).maybeSingle();
  const { error } = await supabase.rpc('staff_set_booking_status', {
    p_booking_id: parsed.data.booking_id,
    p_status: parsed.data.status,
    p_note: parsed.data.note || null,
  });
  revalidatePath('/admin/bookings');
  if (!error) {
    const bookingId = parsed.data.booking_id;
    const status = parsed.data.status;
    const event = status === 'confirmed' ? 'confirmed' : status === 'checked_in' ? 'checkin' : status === 'checked_out' ? 'checkout' : before?.status === 'pending' ? 'rejected' : 'cancelled';
    after(() => notifyBooking(event, bookingId, 'staff'));
  }
  const result = error ? `error=${codeFromError(error.message)}` : 'ok=ok/status-changed';
  if (form.get('back') !== 'list') redirect(`/admin/bookings/${parsed.data.booking_id}?${result}`);
  // Return to the queue with the filters it had. Only a plain query string is accepted.
  const filters = String(form.get('back_query') ?? '');
  const kept = /^\?[A-Za-z0-9_=&%.+-]{1,400}$/.test(filters) ? `${filters}&` : '?';
  redirect(`/admin/bookings${kept}${result}`);
}

/**
 * Create or update a hotel and its amenities.
 * @param form hotel form
 */
export async function saveHotel(form: FormData): Promise<void> {
  await requireStaff();
  const rawId = formId(form, 'hotel_id');
  const back = `/admin/hotels/${rawId || 'new'}`;
  const parsed = hotelSchema.safeParse({ ...Object.fromEntries(form), hotel_id: rawId || '' });
  if (!parsed.success) redirect(`${back}?error=hotel/invalid-input`);
  const { hotel_id: hotelId, ...input } = parsed.data;
  const fields = {
    ...input,
    description: input.description || null,
    phone: input.phone || null,
    email: input.email || null,
    address: input.address || null,
    postcode: input.postcode || null,
    updated_at: new Date().toISOString(),
  };
  const admin = createAdminClient();
  const result = hotelId
    ? await admin.from('hotels').update(fields).eq('id', hotelId).select('id').maybeSingle()
    : await admin.from('hotels').insert(fields).select('id').maybeSingle();
  if (result.error || !result.data) redirect(`${back}?error=${result.error?.code === '23505' ? 'hotel/slug-taken' : 'hotel/invalid-input'}`);
  const id = Number(result.data.id);

  const amenityIds = [...new Set(form.getAll('amenity_ids').map(String).filter((v) => /^\d{1,9}$/.test(v)).map(Number))];
  await admin.from('hotel_amenities').delete().eq('hotel_id', id);
  if (amenityIds.length > 0) {
    await admin.from('hotel_amenities').insert(amenityIds.map((amenityId) => ({ hotel_id: id, amenity_id: amenityId })));
  }
  revalidatePath('/', 'layout');
  redirect(`/admin/hotels/${id}?ok=ok/saved`);
}

/**
 * Create or update a room with its seven day prices.
 * @param form room form
 */
export async function saveRoom(form: FormData): Promise<void> {
  const { supabase } = await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const roomId = formId(form, 'room_id');
  const back = `/admin/hotels/${hotelId}/rooms/${roomId || 'new'}`;
  const parsed = roomSchema.safeParse({
    ...Object.fromEntries(form),
    room_id: roomId || '',
    prices: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => form.get(`price_${day}`)),
  });
  if (!parsed.success) redirect(`${back}?error=room/invalid-input`);
  const input = parsed.data;
  const { data, error } = await supabase.rpc('staff_save_room', {
    p_room_id: input.room_id,
    p_hotel_id: input.hotel_id,
    p_name: input.name,
    p_description: input.description || null,
    p_max_adults: input.max_adults,
    p_max_children: input.max_children,
    p_total_units: input.total_units,
    p_is_active: input.is_active,
    p_prices: input.prices,
  });
  if (error) redirect(`${back}?error=${codeFromError(error.message)}`);
  revalidatePath('/', 'layout');
  redirect(`/admin/hotels/${input.hotel_id}/rooms/${Number(data)}?ok=ok/saved`);
}

/** Result of an upload called from the browser. */
export interface UploadResult {
  error: string | null;
}

/**
 * Upload one photo for a hotel or a room, or the logo of a hotel. The file is
 * re-encoded to WebP on the server, so nothing but image data reaches
 * storage. Called from the browser once per file; it returns a message code
 * and does not redirect.
 * @param form form with hotel_id, optional room_id, optional target ("logo") and the file
 * @returns error code, or null when the photo was stored
 */
export async function uploadImage(form: FormData): Promise<UploadResult> {
  await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const roomId = formId(form, 'room_id');
  const isLogo = form.get('target') === 'logo' && !roomId;
  const file = form.get('file');
  if (!hotelId || !(file instanceof File) || file.size === 0 || file.size > MAX_UPLOAD_BYTES || !IMAGE_TYPES.has(file.type)) {
    return { error: 'image/invalid' };
  }
  const admin = createAdminClient();
  const owner = roomId
    ? await admin.from('rooms').select('id').eq('id', roomId).eq('hotel_id', hotelId).maybeSingle()
    : await admin.from('hotels').select('id, logo_path').eq('id', hotelId).maybeSingle();
  if (!owner.data) return { error: 'image/invalid' };

  let body: Buffer;
  try {
    body = (await toWebp(Buffer.from(await file.arrayBuffer()))).data;
  } catch {
    return { error: 'image/invalid' };
  }
  const folder = isLogo ? `logos/${hotelId}` : roomId ? `rooms/${roomId}` : `hotels/${hotelId}`;
  const path = `${folder}/${randomUUID()}.webp`;
  const upload = await admin.storage.from(BUCKET).upload(path, body, { contentType: 'image/webp', cacheControl: '31536000' });
  if (upload.error) return { error: 'image/invalid' };

  if (isLogo) {
    const updated = await admin.from('hotels').update({ logo_path: path }).eq('id', hotelId);
    if (updated.error) {
      await admin.storage.from(BUCKET).remove([path]);
      return { error: 'image/invalid' };
    }
    const previous = String((owner.data as { logo_path?: string | null }).logo_path ?? '');
    if (/^logos\/\d+\/[\w.-]+$/.test(previous)) await admin.storage.from(BUCKET).remove([previous]);
  } else {
    const table = roomId ? 'room_images' : 'hotel_images';
    const key = roomId ? { room_id: roomId } : { hotel_id: hotelId };
    const last = await admin.from(table).select('sort_order').match(key).order('sort_order', { ascending: false }).limit(1).maybeSingle();
    const inserted = await admin.from(table).insert({ ...key, path, sort_order: (last.data?.sort_order ?? -1) + 1 });
    if (inserted.error) {
      await admin.storage.from(BUCKET).remove([path]);
      return { error: 'image/invalid' };
    }
  }
  revalidatePath('/', 'layout');
  return { error: null };
}

/**
 * Remove the logo of a hotel, both the stored file and the reference.
 * @param form form with hotel_id
 */
export async function deleteLogo(form: FormData): Promise<void> {
  await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const admin = createAdminClient();
  const { data } = await admin.from('hotels').select('logo_path').eq('id', hotelId).maybeSingle();
  const path = String(data?.logo_path ?? '');
  await admin.from('hotels').update({ logo_path: null }).eq('id', hotelId);
  if (/^logos\/\d+\/[\w.-]+$/.test(path)) await admin.storage.from(BUCKET).remove([path]);
  revalidatePath('/', 'layout');
  redirect(`/admin/hotels/${hotelId}?ok=ok/deleted`);
}

/**
 * Change the order of the photos of a hotel or a room. The first photo is
 * the cover shown in search results.
 * @param form form with hotel_id, optional room_id, image_id and move ("first", "up" or "down")
 */
export async function moveImage(form: FormData): Promise<void> {
  await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const roomId = formId(form, 'room_id');
  const back = roomId ? `/admin/hotels/${hotelId}/rooms/${roomId}` : `/admin/hotels/${hotelId}`;
  const parsed = imageMoveSchema.safeParse({ hotel_id: hotelId, room_id: roomId || '', image_id: form.get('image_id'), move: form.get('move') });
  if (!parsed.success) redirect(`${back}?error=image/invalid`);
  const admin = createAdminClient();
  if (roomId) {
    const room = await admin.from('rooms').select('id').eq('id', roomId).eq('hotel_id', hotelId).maybeSingle();
    if (!room.data) redirect(`${back}?error=room/not-found`);
  }
  const table = roomId ? 'room_images' : 'hotel_images';
  const key = roomId ? { room_id: roomId } : { hotel_id: hotelId };
  const { data } = await admin.from(table).select('id, sort_order').match(key).order('sort_order').order('id');
  const ids = (data ?? []).map((row) => Number(row.id));
  const order = moveItem(ids, parsed.data.image_id, parsed.data.move);
  // Rewrite the positions that changed; the list of one hotel or room is short.
  await Promise.all(
    order.map((id, index) => ((data ?? []).find((row) => Number(row.id) === id)?.sort_order === index ? null : admin.from(table).update({ sort_order: index }).eq('id', id).match(key))),
  );
  revalidatePath('/', 'layout');
  redirect(`${back}?ok=ok/saved#photos`);
}

/**
 * Delete one photo of a hotel or a room, both the row and the stored file.
 * @param form form with hotel_id, optional room_id and image_id
 */
export async function deleteImage(form: FormData): Promise<void> {
  await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const roomId = formId(form, 'room_id');
  const imageId = formId(form, 'image_id');
  const back = roomId ? `/admin/hotels/${hotelId}/rooms/${roomId}` : `/admin/hotels/${hotelId}`;
  const admin = createAdminClient();
  const table = roomId ? 'room_images' : 'hotel_images';
  const key = roomId ? { room_id: roomId } : { hotel_id: hotelId };
  const { data } = await admin.from(table).delete().eq('id', imageId).match(key).select('path');
  const paths = (data ?? []).map((row) => String(row.path)).filter((path) => /^(hotels|rooms)\/\d+\/[\w.-]+$/.test(path));
  if (paths.length > 0) await admin.storage.from(BUCKET).remove(paths);
  revalidatePath('/', 'layout');
  redirect(`${back}?ok=ok/deleted#photos`);
}

/**
 * Create or update a client company.
 * @param form company form
 */
export async function saveCompany(form: FormData): Promise<void> {
  await requireStaff();
  const rawId = formId(form, 'company_id');
  const back = `/admin/companies/${rawId || 'new'}`;
  const parsed = companySchema.safeParse({ ...Object.fromEntries(form), company_id: rawId || '' });
  if (!parsed.success) redirect(`${back}?error=company/invalid-input`);
  const { company_id: companyId, ...input } = parsed.data;
  const fields = { ...input, tax_id: input.tax_id || null, phone: input.phone || null, email: input.email || null };
  const admin = createAdminClient();
  const result = companyId
    ? await admin.from('companies').update(fields).eq('id', companyId).select('id').maybeSingle()
    : await admin.from('companies').insert(fields).select('id').maybeSingle();
  if (result.error || !result.data) redirect(`${back}?error=company/invalid-input`);
  revalidatePath('/admin/companies');
  redirect(`/admin/companies/${Number(result.data.id)}?ok=ok/saved`);
}

/**
 * Add or edit a member of any company.
 * @param form member form with company_id
 */
export async function saveStaffMember(form: FormData): Promise<void> {
  await requireStaff();
  const companyId = formId(form, 'company_id');
  const memberId = formId(form, 'member_id');
  const back = `/admin/companies/${companyId}/members/${memberId || 'new'}`;
  const parsed = memberSchema.safeParse({ ...Object.fromEntries(form), member_id: memberId || '' });
  if (!companyId || !parsed.success) redirect(`${back}?error=member/invalid-input`);
  const code = await saveMember(createAdminClient(), companyId, parsed.data, null);
  revalidatePath('/', 'layout');
  redirect(code.startsWith('ok/') ? `/admin/companies/${companyId}?ok=${code}` : `${back}?error=${code}`);
}

/**
 * Make a member the company admin, or an ordinary member again.
 * @param form form with company_id, member_id and role
 */
export async function setMemberRole(form: FormData): Promise<void> {
  await requireStaff();
  const companyId = formId(form, 'company_id');
  const parsed = roleSchema.safeParse({ member_id: form.get('member_id'), role: form.get('role') });
  if (!companyId || !parsed.success) redirect('/admin/companies?error=member/invalid-input');
  const { data } = await createAdminClient()
    .from('members')
    .update({ role: parsed.data.role })
    .eq('id', parsed.data.member_id)
    .eq('company_id', companyId)
    .select('id');
  revalidatePath('/', 'layout');
  redirect(`/admin/companies/${companyId}?${data && data.length > 0 ? 'ok=ok/saved' : 'error=member/not-found'}`);
}

/**
 * Send the set-password e-mail to a member of any company.
 * @param form form with company_id and member_id
 */
export async function inviteMember(form: FormData): Promise<void> {
  await requireStaff();
  const companyId = formId(form, 'company_id');
  const admin = createAdminClient();
  const { data } = await admin.from('members').select('email').eq('id', formId(form, 'member_id')).eq('company_id', companyId).maybeSingle();
  if (!data) redirect(`/admin/companies/${companyId || ''}?error=member/not-found`);
  await sendAccessLink(admin, String(data.email));
  redirect(`/admin/companies/${companyId}?ok=ok/invited`);
}

const WEEK = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

/**
 * Create or update a dated rate plan of a room (for example a high season).
 * Two dated plans of one room may not share a day.
 * @param form form with hotel_id, room_id, optional rate_id, the dates and seven prices
 */
export async function saveRate(form: FormData): Promise<void> {
  await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const roomId = formId(form, 'room_id');
  const back = `/admin/hotels/${hotelId}/rooms/${roomId}`;
  const parsed = rateSchema.safeParse({
    rate_id: formId(form, 'rate_id') || '',
    room_id: roomId,
    hotel_id: hotelId,
    valid_from: form.get('valid_from'),
    valid_to: form.get('valid_to'),
    prices: WEEK.map((day) => form.get(`price_${day}`)),
  });
  if (!parsed.success) redirect(`${back}?error=rate/invalid-input#rates`);
  const input = parsed.data;
  const admin = createAdminClient();
  const room = await admin.from('rooms').select('id').eq('id', input.room_id).eq('hotel_id', input.hotel_id).maybeSingle();
  if (!room.data) redirect(`${back}?error=room/not-found`);
  const { data: others } = await admin.from('room_rates').select('id, valid_from, valid_to').eq('room_id', input.room_id).not('valid_from', 'is', null);
  const clash = (others ?? []).some(
    (other) => other.id !== input.rate_id && rangesOverlap(input.valid_from, input.valid_to, String(other.valid_from), String(other.valid_to)),
  );
  if (clash) redirect(`${back}?error=rate/overlap#rates`);

  const fields = {
    valid_from: input.valid_from,
    valid_to: input.valid_to,
    ...Object.fromEntries(WEEK.map((day, index) => [day, input.prices[index]])),
  };
  const result = input.rate_id
    ? await admin.from('room_rates').update(fields).eq('id', input.rate_id).eq('room_id', input.room_id).not('valid_from', 'is', null).select('id')
    : await admin.from('room_rates').insert({ ...fields, room_id: input.room_id }).select('id');
  if (result.error || !result.data || result.data.length === 0) redirect(`${back}?error=rate/invalid-input#rates`);
  revalidatePath('/', 'layout');
  redirect(`${back}?ok=ok/saved#rates`);
}

/**
 * Delete a dated rate plan. The default plan of a room cannot be deleted here.
 * @param form form with hotel_id, room_id and rate_id
 */
export async function deleteRate(form: FormData): Promise<void> {
  await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const roomId = formId(form, 'room_id');
  await createAdminClient().from('room_rates').delete().eq('id', formId(form, 'rate_id')).eq('room_id', roomId).not('valid_from', 'is', null);
  revalidatePath('/', 'layout');
  redirect(`/admin/hotels/${hotelId}/rooms/${roomId}?ok=ok/deleted#rates`);
}

/**
 * Add a system staff account and e-mail the link to set a password.
 * @param form form with email and name
 */
export async function addStaff(form: FormData): Promise<void> {
  await requireStaff();
  const parsed = staffSchema.safeParse({ email: form.get('email'), name: form.get('name') });
  if (!parsed.success) redirect('/admin/staff?error=staff/invalid-input');
  const admin = createAdminClient();
  const { error } = await admin.from('staff').insert(parsed.data);
  if (error) redirect(`/admin/staff?error=${error.code === '23505' ? 'staff/email-taken' : 'staff/invalid-input'}`);
  const sent = await sendAccessLink(admin, parsed.data.email);
  redirect(`/admin/staff?ok=${sent ? 'ok/invited' : 'ok/saved'}`);
}

/**
 * Turn a staff account on or off. Nobody can turn off their own account, so
 * at least one working account always remains.
 * @param form form with staff_id and active ("1" or "0")
 */
export async function setStaffActive(form: FormData): Promise<void> {
  const { staffId } = await requireStaff();
  const id = formId(form, 'staff_id');
  const active = form.get('active') === '1';
  if (!id) redirect('/admin/staff?error=staff/invalid-input');
  if (id === staffId && !active) redirect('/admin/staff?error=staff/self');
  await createAdminClient().from('staff').update({ is_active: active }).eq('id', id);
  redirect('/admin/staff?ok=ok/saved');
}

/**
 * Send the set-password e-mail to a staff account again.
 * @param form form with staff_id
 */
export async function inviteStaff(form: FormData): Promise<void> {
  await requireStaff();
  const admin = createAdminClient();
  const { data } = await admin.from('staff').select('email').eq('id', formId(form, 'staff_id')).maybeSingle();
  if (!data) redirect('/admin/staff?error=staff/invalid-input');
  await sendAccessLink(admin, String(data.email));
  redirect('/admin/staff?ok=ok/invited');
}

/**
 * Take units of a room off sale for a range of nights.
 * @param form form with hotel_id, room_id, date_from, date_to, units and note
 */
export async function addRoomBlock(form: FormData): Promise<void> {
  await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const roomId = formId(form, 'room_id');
  const back = `/admin/hotels/${hotelId}/rooms/${roomId}`;
  const parsed = blockSchema.safeParse({
    hotel_id: hotelId,
    room_id: roomId,
    date_from: form.get('date_from'),
    date_to: form.get('date_to'),
    units: form.get('units'),
    note: form.get('note') ?? '',
  });
  if (!parsed.success) redirect(`${back}?error=block/invalid-input#blocks`);
  const input = parsed.data;
  const admin = createAdminClient();
  const room = await admin.from('rooms').select('id').eq('id', input.room_id).eq('hotel_id', input.hotel_id).maybeSingle();
  if (!room.data) redirect(`${back}?error=room/not-found`);
  const { error } = await admin
    .from('room_blocks')
    .insert({ room_id: input.room_id, date_from: input.date_from, date_to: input.date_to, units: input.units, note: input.note || null });
  revalidatePath('/', 'layout');
  redirect(`${back}?${error ? 'error=block/invalid-input' : 'ok=ok/saved'}#blocks`);
}

/**
 * Delete a date block, putting the units back on sale.
 * @param form form with hotel_id, room_id and block_id
 */
export async function deleteRoomBlock(form: FormData): Promise<void> {
  await requireStaff();
  const hotelId = formId(form, 'hotel_id');
  const roomId = formId(form, 'room_id');
  await createAdminClient().from('room_blocks').delete().eq('id', formId(form, 'block_id')).eq('room_id', roomId);
  revalidatePath('/', 'layout');
  redirect(`/admin/hotels/${hotelId}/rooms/${roomId}?ok=ok/deleted#blocks`);
}
