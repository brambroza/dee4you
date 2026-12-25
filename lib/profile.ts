/**
 * Personal details a signed-in person keeps on the account page: phone,
 * profile picture and details for a tax invoice. Pure helpers, no database here.
 */

/** Public bucket of profile pictures. */
export const AVATAR_BUCKET = 'avatars';
/** Largest picture file the server accepts, before it is made smaller. */
export const AVATAR_MAX_BYTES = 10 * 1024 * 1024;
/** File types accepted for a profile picture. */
export const AVATAR_TYPES: readonly string[] = ['image/jpeg', 'image/png', 'image/webp'];
/** Side of the stored square picture, in pixels. */
export const AVATAR_SIDE = 320;

/** Row of user_profiles as the pages use it. */
export interface UserProfile {
  phone: string;
  avatar_path: string | null;
  tax_name: string;
  tax_id: string;
  tax_branch: string;
  tax_address: string;
}

/** Profile of a person who saved nothing yet. */
export const EMPTY_PROFILE: UserProfile = { phone: '', avatar_path: null, tax_name: '', tax_id: '', tax_branch: '', tax_address: '' };

/**
 * Whether a stored picture path has the form the server writes: 32 hex digits and ".webp".
 * @param path stored path
 * @returns true for a valid path
 */
export function isAvatarPath(path: string | null | undefined): path is string {
  return typeof path === 'string' && /^[0-9a-f]{32}\.webp$/.test(path);
}

/**
 * Address of a profile picture.
 * @param path stored path
 * @param supabaseUrl base address of Supabase
 * @returns public address, or null when there is no valid picture
 */
export function avatarUrl(path: string | null | undefined, supabaseUrl: string | undefined = process.env.NEXT_PUBLIC_SUPABASE_URL): string | null {
  if (!isAvatarPath(path) || !supabaseUrl) return null;
  return `${supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/${AVATAR_BUCKET}/${path}`;
}

/**
 * Whether an uploaded file may be used as a profile picture.
 * @param file size in bytes and MIME type of the upload
 * @returns true when the type is a photo type and the size is within the limit
 */
export function isAvatarUpload(file: { size: number; type: string }): boolean {
  return file.size > 0 && file.size <= AVATAR_MAX_BYTES && AVATAR_TYPES.includes(file.type);
}

/**
 * Letter shown in place of a picture. A Thai name may start with a vowel
 * sign written before its consonant: the consonant is shown.
 * @param name name of the person
 * @returns one upper-case character, "?" for an empty name
 */
export function initialOf(name: string | null | undefined): string {
  const value = (name ?? '').trim();
  return (value.replace(/^[เแโใไ]+/, '')[0] ?? value[0] ?? '?').toUpperCase();
}

/**
 * Read a database row into a profile, with empty text for anything missing.
 * @param row row of user_profiles, or null when the person saved nothing
 * @returns profile with every field present
 */
export function toProfile(row: Partial<Record<keyof UserProfile, unknown>> | null | undefined): UserProfile {
  const value = (key: keyof UserProfile): string => (typeof row?.[key] === 'string' ? (row[key] as string) : '');
  return {
    phone: value('phone'),
    avatar_path: isAvatarPath(row?.avatar_path as string | null | undefined) ? (row?.avatar_path as string) : null,
    tax_name: value('tax_name'),
    tax_id: value('tax_id'),
    tax_branch: value('tax_branch'),
    tax_address: value('tax_address'),
  };
}

/**
 * Whether the saved tax details are enough for a tax invoice.
 * @param profile profile of the person
 * @returns true when name, 13-digit tax id and address are all there
 */
export function hasTaxDetails(profile: UserProfile): boolean {
  return profile.tax_name.trim() !== '' && /^\d{13}$/.test(profile.tax_id) && profile.tax_address.trim() !== '';
}
