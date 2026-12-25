import { createServerClient } from '@supabase/ssr';
import { createClient as createPlainClient, type SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { REMEMBER_COOKIE, isRemembered, sessionCookieOptions } from '../session';

/**
 * Read a required environment variable.
 * @param name variable name
 * @returns its value
 */
function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/**
 * Supabase client acting as the signed-in user (row level security applies).
 * Use in server components, server actions and route handlers.
 * @param remember whether session cookies outlive the browser session; read
 *   from the remember cookie when not given
 * @returns client bound to the request cookies
 */
export async function createClient(remember?: boolean): Promise<SupabaseClient> {
  const store = await cookies();
  const keep = remember ?? isRemembered(store.get(REMEMBER_COOKIE)?.value);
  return createServerClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('NEXT_PUBLIC_SUPABASE_ANON_KEY'), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, sessionCookieOptions(options, keep));
        } catch {
          // Server components cannot set cookies; the proxy refreshes the session instead.
        }
      },
    },
  });
}

/**
 * Supabase client with the service role key. It bypasses row level security,
 * so call it only after checking who the caller is, and only on the server.
 * @returns admin client
 */
export function createAdminClient(): SupabaseClient {
  return createPlainClient(env('NEXT_PUBLIC_SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
