import type { SupabaseClient } from '@supabase/supabase-js';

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
