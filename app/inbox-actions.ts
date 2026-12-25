'use server';

import { createClient } from '@/lib/supabase/server';

/**
 * Remember that the signed-in user has opened the bell, so its items count as read.
 */
export async function markInboxSeen(): Promise<void> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return;
  await supabase.rpc('mark_inbox_seen');
}
