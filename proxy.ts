import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { passwordGateRedirect } from './lib/password-gate';
import { REMEMBER_COOKIE, isRemembered, sessionCookieOptions } from './lib/session';

/** Paths that do not need a signed-in user. */
const PUBLIC_PATHS = ['/login', '/auth/', '/stay', '/robots.txt', '/sitemap.xml'];

/**
 * Refreshes the Supabase session cookie on every request and sends visitors
 * who are not signed in to the login page. A person still on the password of
 * the old system is sent to the password form first.
 * @param request incoming request
 * @returns response, possibly a redirect
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  const remember = isRemembered(request.cookies.get(REMEMBER_COOKIE)?.value);
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) response.cookies.set(name, value, sessionCookieOptions(options, remember));
        },
      },
    },
  );
  const { data } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some((prefix) => path === prefix || path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`));
  if (!data.user && !isPublic) {
    const url = request.nextUrl.clone();
    // The front door for visitors is the public search; other pages ask for a sign-in.
    url.pathname = path === '/' ? '/stay' : '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
  const gate = passwordGateRedirect(data.user, path);
  if (gate) {
    const url = request.nextUrl.clone();
    url.pathname = gate;
    url.search = '';
    // 303 so a form post that hits the gate is followed with a GET.
    const redirectResponse = NextResponse.redirect(url, { status: 303 });
    // Keep a session cookie that was refreshed during this request.
    for (const cookie of response.cookies.getAll()) redirectResponse.cookies.set(cookie);
    return redirectResponse;
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
