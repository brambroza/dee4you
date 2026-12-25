import { randomUUID } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import { AVATAR_BUCKET, AVATAR_SIDE, isAvatarPath, isAvatarUpload } from './profile';

/**
 * Store a profile picture: cut to a square, re-encode to WebP (which drops
 * the camera data), save under a random name and point the profile at it.
 * The old picture is deleted. Call only for the signed-in person.
 * @param admin service-role client
 * @param userId id of the sign-in
 * @param file uploaded file
 * @returns true when the picture was stored
 */
export async function storeAvatar(admin: SupabaseClient, userId: string, file: File): Promise<boolean> {
  if (!isAvatarUpload(file)) return false;
  let body: Buffer;
  try {
    body = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 50_000_000 }).rotate().resize(AVATAR_SIDE, AVATAR_SIDE, { fit: 'cover', position: 'attention' }).webp({ quality: 82 }).toBuffer();
  } catch {
    return false;
  }
  const path = `${randomUUID().replace(/-/g, '')}.webp`;
  const before = await admin.from('user_profiles').select('avatar_path').eq('user_id', userId).maybeSingle();
  const upload = await admin.storage.from(AVATAR_BUCKET).upload(path, body, { contentType: 'image/webp', cacheControl: '31536000' });
  if (upload.error) return false;
  const saved = await admin.from('user_profiles').upsert({ user_id: userId, avatar_path: path, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
  if (saved.error) {
    await admin.storage.from(AVATAR_BUCKET).remove([path]);
    return false;
  }
  const old = before.data?.avatar_path as string | null | undefined;
  if (isAvatarPath(old)) await admin.storage.from(AVATAR_BUCKET).remove([old]);
  return true;
}

/**
 * Remove the profile picture of a sign-in, file included.
 * @param admin service-role client
 * @param userId id of the sign-in
 * @returns true when the profile no longer has a picture
 */
export async function removeAvatar(admin: SupabaseClient, userId: string): Promise<boolean> {
  const before = await admin.from('user_profiles').select('avatar_path').eq('user_id', userId).maybeSingle();
  const old = before.data?.avatar_path as string | null | undefined;
  const saved = await admin.from('user_profiles').update({ avatar_path: null, updated_at: new Date().toISOString() }).eq('user_id', userId);
  if (saved.error) return false;
  if (isAvatarPath(old)) await admin.storage.from(AVATAR_BUCKET).remove([old]);
  return true;
}
