import { NextResponse, type NextRequest } from 'next/server';
import { loadInbox } from '@/lib/inbox';
import { createClient } from '@/lib/supabase/server';

/**
 * Notifications of the signed-in user, polled by the bell in the top bar.
 * @param request request with "for" = staff or member
 * @returns items and the unread count as JSON
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const audience = request.nextUrl.searchParams.get('for');
  if (audience !== 'staff' && audience !== 'member') return NextResponse.json({ error: 'invalid-input' }, { status: 400 });
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ error: 'no-access' }, { status: 401 });
  return NextResponse.json(await loadInbox(supabase, audience), { headers: { 'Cache-Control': 'no-store' } });
}
