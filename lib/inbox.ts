/**
 * Reads the in-app notifications of the signed-in user.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { toInboxItems, type Audience, type Inbox, type InboxRow } from './inbox-text';

const LIMIT = 10;

/**
 * Load the newest notifications and the unread count. Row level security
 * narrows the rows to the caller.
 * @param supabase client of the signed-in user
 * @param audience which side of the app is asking
 * @returns items, newest first, and how many are unread
 */
export async function loadInbox(supabase: SupabaseClient, audience: Audience): Promise<Inbox> {
  const [{ data: seen }, { data: rows }] = await Promise.all([
    supabase.from('inbox_seen').select('seen_at').maybeSingle(),
    supabase
      .from('inbox_items')
      .select('id, created_at, event, booking_id, hotel_id, hotel:hotels(name), booking:bookings(code, hotel:hotels(name))')
      .eq('audience', audience)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(LIMIT),
  ]);
  const seenAt = (seen?.seen_at as string | undefined) ?? null;
  const items = toInboxItems((rows ?? []) as never as InboxRow[], seenAt, audience);
  let unread = items.filter((item) => item.unread).length;
  if (unread === LIMIT) {
    let query = supabase.from('inbox_items').select('id', { count: 'exact', head: true }).eq('audience', audience);
    if (seenAt) query = query.gt('created_at', seenAt);
    unread = (await query).count ?? unread;
  }
  return { items, unread };
}
