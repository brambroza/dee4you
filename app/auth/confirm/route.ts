import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const TYPES: readonly string[] = ['invite', 'recovery', 'email', 'magiclink'];

/**
 * Target of the links in invitation and password e-mails. Exchanges the
 * one-time token for a session, then opens the set-password page.
 * @param request request with "token_hash" and "type"
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get('token_hash') ?? '';
  const type = url.searchParams.get('type') ?? '';
  const target = url.clone();
  target.search = '';
  if (/^[A-Za-z0-9_-]{10,200}$/.test(tokenHash) && TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
    if (!error) {
      target.pathname = '/auth/set-password';
      return NextResponse.redirect(target);
    }
  }
  target.pathname = '/login';
  target.searchParams.set('error', 'auth/invalid-link');
  return NextResponse.redirect(target);
}
