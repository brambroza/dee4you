import type { SupabaseClient } from '@supabase/supabase-js';
import { parseLandingTemplate, type LandingTemplate } from './landing-template';
import { toProfile, type UserProfile } from './profile';
import { EMPTY_CONTACT, type ContactSettings, type FaqItem } from './site-content';

/** Quota of the signed-in member for the current month. */
export interface Quota {
  group_id: number;
  group_name: string;
  province_mode: 'all' | 'some';
  per_night: number;
  per_month: number;
  used: number;
  remaining: number;
  member_position: 'staff' | 'sales';
}

/**
 * Load the member's quota for the current month.
 * @param supabase client acting as the member
 * @returns quota, or null when the member has no group
 */
export async function loadQuota(supabase: SupabaseClient): Promise<Quota | null> {
  const { data } = await supabase.rpc('my_quota');
  return Array.isArray(data) && data[0] ? (data[0] as Quota) : null;
}

/**
 * Province ids the member's group may stay in.
 * @param supabase client acting as the member
 * @param quota the member's quota
 * @returns list of ids, or null when every province is allowed
 */
export async function loadAllowedProvinces(supabase: SupabaseClient, quota: Quota | null): Promise<number[] | null> {
  if (!quota || quota.province_mode !== 'some') return null;
  const { data } = await supabase.from('group_provinces').select('province_id').eq('group_id', quota.group_id);
  return (data ?? []).map((row) => Number(row.province_id));
}

/** Province for select boxes. */
export interface Province {
  id: number;
  name_th: string;
}

/**
 * Load every province ordered by Thai name.
 * @param supabase any client that may read provinces
 * @returns provinces
 */
export async function loadProvinces(supabase: SupabaseClient): Promise<Province[]> {
  const { data } = await supabase.from('provinces').select('id, name_th').order('name_th');
  return (data ?? []) as Province[];
}

/**
 * Pick the single related row from a PostgREST embed, which may come back as
 * an object or as an array with one element.
 * @param value embedded value
 * @returns the row or null
 */
export function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

/**
 * Load the questions of the public questions page.
 * @param supabase a client that may read faq_items (service role, or signed-in staff)
 * @returns every question, or null when the table could not be read
 */
export async function loadFaq(supabase: SupabaseClient): Promise<FaqItem[] | null> {
  const { data, error } = await supabase.from('faq_items').select('id, question, answer, sort_order, is_active').order('sort_order').order('id');
  return error ? null : ((data ?? []) as FaqItem[]);
}

/**
 * Load the details of the public contact page.
 * @param supabase a client that may read contact_settings (service role, or signed-in staff)
 * @returns the details; all empty when nothing is saved or the table could not be read
 */
export async function loadContact(supabase: SupabaseClient): Promise<ContactSettings> {
  const { data } = await supabase.from('contact_settings').select('intro, phone, email, line_id, facebook, address, hours, map_url').maybeSingle();
  const row = (data ?? {}) as Partial<Record<keyof ContactSettings, unknown>>;
  return Object.fromEntries((Object.keys(EMPTY_CONTACT) as (keyof ContactSettings)[]).map((key) => [key, typeof row[key] === 'string' ? row[key] : ''])) as unknown as ContactSettings;
}

/**
 * Load the design of the public landing page that staff picked.
 * @param supabase a client that may read site_settings (service role, or signed-in staff)
 * @returns the design; the default one when nothing is saved or the table could not be read
 */
export async function loadLandingTemplate(supabase: SupabaseClient): Promise<LandingTemplate> {
  const { data } = await supabase.from('site_settings').select('landing_template').maybeSingle();
  return parseLandingTemplate((data as { landing_template?: unknown } | null)?.landing_template);
}

/**
 * Load the personal details of a sign-in (phone, picture, tax invoice details).
 * @param supabase client of the signed-in person (reads the own row), or the service role
 * @param userId id of the sign-in
 * @returns profile; all empty when nothing is saved or the table could not be read
 */
export async function loadProfile(supabase: SupabaseClient, userId: string): Promise<UserProfile> {
  const { data } = await supabase.from('user_profiles').select('phone, avatar_path, tax_name, tax_id, tax_branch, tax_address').eq('user_id', userId).maybeSingle();
  return toProfile(data);
}
