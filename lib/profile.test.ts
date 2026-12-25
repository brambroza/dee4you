import { describe, expect, it } from 'vitest';
import { AVATAR_MAX_BYTES, EMPTY_PROFILE, avatarUrl, hasTaxDetails, initialOf, isAvatarPath, isAvatarUpload, toProfile } from './profile';
import { profileSchema, taxProfileSchema } from './schemas';

const PATH = '0123456789abcdef0123456789abcdef.webp';
/** A 13-digit number with a correct check digit. */
const TAX_ID = '1101700230708';

describe('profile picture', () => {
  it('accepts only a path the server writes', () => {
    expect(isAvatarPath(PATH)).toBe(true);
    expect(isAvatarPath('../' + PATH)).toBe(false);
    expect(isAvatarPath('0123.webp')).toBe(false);
    expect(isAvatarPath(PATH.replace('.webp', '.png'))).toBe(false);
    expect(isAvatarPath(PATH.toUpperCase())).toBe(false);
    expect(isAvatarPath(null)).toBe(false);
    expect(isAvatarPath(undefined)).toBe(false);
  });
  it('builds the public address', () => {
    expect(avatarUrl(PATH, 'https://x.supabase.co/')).toBe(`https://x.supabase.co/storage/v1/object/public/avatars/${PATH}`);
    expect(avatarUrl(PATH, undefined)).toBeNull();
    expect(avatarUrl('javascript:alert(1)', 'https://x.supabase.co')).toBeNull();
    expect(avatarUrl(null, 'https://x.supabase.co')).toBeNull();
  });
  it('accepts photos within the size limit only', () => {
    expect(isAvatarUpload({ size: 1000, type: 'image/jpeg' })).toBe(true);
    expect(isAvatarUpload({ size: AVATAR_MAX_BYTES, type: 'image/webp' })).toBe(true);
    expect(isAvatarUpload({ size: AVATAR_MAX_BYTES + 1, type: 'image/png' })).toBe(false);
    expect(isAvatarUpload({ size: 0, type: 'image/png' })).toBe(false);
    expect(isAvatarUpload({ size: 1000, type: 'image/svg+xml' })).toBe(false);
    expect(isAvatarUpload({ size: 1000, type: 'text/html' })).toBe(false);
  });
  it('picks the letter shown without a picture', () => {
    expect(initialOf('สมชาย')).toBe('ส');
    expect(initialOf('เกศินี')).toBe('ก');
    expect(initialOf(' john ')).toBe('J');
    expect(initialOf('เ')).toBe('เ');
    expect(initialOf('')).toBe('?');
    expect(initialOf(null)).toBe('?');
  });
});

describe('toProfile', () => {
  it('is empty for a person who saved nothing', () => {
    expect(toProfile(null)).toEqual(EMPTY_PROFILE);
    expect(toProfile(undefined)).toEqual(EMPTY_PROFILE);
  });
  it('keeps text and drops anything else', () => {
    expect(toProfile({ phone: '081', avatar_path: PATH, tax_name: 'A', tax_id: TAX_ID, tax_branch: 'สำนักงานใหญ่', tax_address: 'x' })).toEqual({ phone: '081', avatar_path: PATH, tax_name: 'A', tax_id: TAX_ID, tax_branch: 'สำนักงานใหญ่', tax_address: 'x' });
    expect(toProfile({ phone: 12, avatar_path: '../x', tax_name: null })).toEqual(EMPTY_PROFILE);
  });
});

describe('hasTaxDetails', () => {
  it('needs name, 13-digit id and address', () => {
    const full = { ...EMPTY_PROFILE, tax_name: 'A', tax_id: TAX_ID, tax_address: 'x' };
    expect(hasTaxDetails(full)).toBe(true);
    expect(hasTaxDetails({ ...full, tax_name: ' ' })).toBe(false);
    expect(hasTaxDetails({ ...full, tax_id: '123' })).toBe(false);
    expect(hasTaxDetails({ ...full, tax_address: '' })).toBe(false);
    expect(hasTaxDetails(EMPTY_PROFILE)).toBe(false);
  });
});

describe('account forms', () => {
  it('reads name and phone', () => {
    expect(profileSchema.parse({ first_name: ' สมชาย ', last_name: ' ใจดี ', phone: ' 081-234-5678 ' })).toEqual({ first_name: 'สมชาย', last_name: 'ใจดี', phone: '081-234-5678' });
    expect(profileSchema.parse({ first_name: 'Ops', last_name: '', phone: '' })).toEqual({ first_name: 'Ops', last_name: '', phone: '' });
  });
  it('refuses an empty name, an oversized name and a phone with letters', () => {
    expect(profileSchema.safeParse({ first_name: '  ', last_name: '', phone: '' }).success).toBe(false);
    expect(profileSchema.safeParse({ first_name: 'x'.repeat(101), last_name: '', phone: '' }).success).toBe(false);
    expect(profileSchema.safeParse({ first_name: 'A', last_name: '', phone: 'call me' }).success).toBe(false);
    expect(profileSchema.safeParse({ first_name: 'A', last_name: '', phone: '0'.repeat(31) }).success).toBe(false);
  });
  it('accepts complete tax details and removes spaces and dashes from the id', () => {
    expect(taxProfileSchema.parse({ tax_name: ' บริษัท ก จำกัด ', tax_id: '1-1017-00230-70-8', tax_branch: 'สำนักงานใหญ่', tax_address: ' 1 ถนนตัวอย่าง ' })).toEqual({ tax_name: 'บริษัท ก จำกัด', tax_id: TAX_ID, tax_branch: 'สำนักงานใหญ่', tax_address: '1 ถนนตัวอย่าง' });
  });
  it('accepts all-empty tax details, which clears them', () => {
    expect(taxProfileSchema.parse({ tax_name: '', tax_id: '', tax_branch: '', tax_address: '' })).toEqual({ tax_name: '', tax_id: '', tax_branch: '', tax_address: '' });
  });
  it('refuses partial or invalid tax details', () => {
    expect(taxProfileSchema.safeParse({ tax_name: 'A', tax_id: '', tax_branch: '', tax_address: '' }).success).toBe(false);
    expect(taxProfileSchema.safeParse({ tax_name: 'A', tax_id: TAX_ID, tax_branch: '', tax_address: '' }).success).toBe(false);
    expect(taxProfileSchema.safeParse({ tax_name: '', tax_id: TAX_ID, tax_branch: '', tax_address: 'x' }).success).toBe(false);
    expect(taxProfileSchema.safeParse({ tax_name: 'A', tax_id: '1101700230709', tax_branch: '', tax_address: 'x' }).success).toBe(false);
    expect(taxProfileSchema.safeParse({ tax_name: 'A', tax_id: '12345', tax_branch: '', tax_address: 'x' }).success).toBe(false);
    expect(taxProfileSchema.safeParse({ tax_name: '', tax_id: '', tax_branch: 'สาขา 1', tax_address: '' }).success).toBe(false);
  });
});
