import { randomUUID } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { toWebp } from '../scripts/legacy-import/media';
import { isStayPhotoPath } from './stay';

/** Private bucket of check-in and check-out photos. */
export const STAY_BUCKET = 'stay-photos';
const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
/**
 * Store the optional photo of a check-in or check-out: re-encode to WebP,
 * save in the private bucket and write the path on the booking. Call only
 * after the database accepted the step for the signed-in member.
 * @param admin service-role client
 * @param bookingId booking the photo belongs to
 * @param kind "in" for check-in, "out" for check-out
 * @param file uploaded file
 * @returns true when the photo was stored
 */
export async function storeStayPhoto(admin: SupabaseClient, bookingId: number, kind: 'in' | 'out', file: File): Promise<boolean> {
  if (file.size === 0 || file.size > MAX_BYTES || !TYPES.has(file.type)) return false;
  let body: Buffer;
  try {
    body = (await toWebp(Buffer.from(await file.arrayBuffer()))).data;
  } catch {
    return false;
  }
  const path = `bookings/${bookingId}/${kind}-${randomUUID()}.webp`;
  const upload = await admin.storage.from(STAY_BUCKET).upload(path, body, { contentType: 'image/webp' });
  if (upload.error) return false;
  const column = kind === 'in' ? 'checkin_photo' : 'checkout_photo';
  const saved = await admin.from('bookings').update({ [column]: path }).eq('id', bookingId);
  if (saved.error) {
    await admin.storage.from(STAY_BUCKET).remove([path]);
    return false;
  }
  return true;
}

/**
 * Short-lived link to a stay photo, for staff pages.
 * @param admin service-role client
 * @param path stored path
 * @returns signed URL valid for ten minutes, or null
 */
export async function stayPhotoUrl(admin: SupabaseClient, path: string | null | undefined): Promise<string | null> {
  if (!isStayPhotoPath(path)) return null;
  const { data } = await admin.storage.from(STAY_BUCKET).createSignedUrl(path, 600);
  return data?.signedUrl ?? null;
}
