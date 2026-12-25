import { NextResponse, type NextRequest } from 'next/server';
import { REMEMBER_COOKIE } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

/**
 * Sign the user out. POST only, so a link on another site cannot trigger it.
 * @param request sign-out request
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const url = request.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  const response = NextResponse.redirect(url, { status: 303 });
  response.cookies.delete(REMEMBER_COOKIE);
  return response;
}
