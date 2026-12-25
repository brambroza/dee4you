import { redirect } from 'next/navigation';
import type { SupabaseClient } from '@supabase/supabase-js';
import { PASSWORD_GATE_PAGE, mustChangePassword } from './password-gate';
import { createClient } from './supabase/server';

/** Member row of the signed-in user. */
export interface Member {
  id: number;
  company_id: number;
  group_id: number | null;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'member';
}

/** Hotel account of the signed-in user. */
export interface HotelUser {
  id: number;
  hotel_id: number;
  email: string;
  name: string;
}

/** Who is making the request. */
export interface Viewer {
  supabase: SupabaseClient;
  userId: string;
  email: string;
  member: Member | null;
  staffId: number | null;
  hotelUser: HotelUser | null;
}

/**
 * Load the signed-in user with the member and staff rows. Redirects to the
 * login page when nobody is signed in, and to the password form when the
 * person still uses the password of the old system (the proxy does the same;
 * this covers pages rendered straight after a form action).
 * @returns viewer
 */
export async function getViewer(): Promise<Viewer> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/login');
  if (mustChangePassword(data.user)) redirect(PASSWORD_GATE_PAGE);
  const [memberResult, staffResult, hotelResult] = await Promise.all([
    supabase
      .from('members')
      .select('id, company_id, group_id, email, first_name, last_name, role')
      .eq('auth_user_id', data.user.id)
      .eq('is_active', true)
      .maybeSingle(),
    supabase.rpc('current_staff_id'),
    supabase.from('hotel_users').select('id, hotel_id, email, name').eq('auth_user_id', data.user.id).eq('is_active', true).maybeSingle(),
  ]);
  return {
    supabase,
    userId: data.user.id,
    email: data.user.email ?? '',
    member: (memberResult.data as Member | null) ?? null,
    staffId: typeof staffResult.data === 'number' ? staffResult.data : null,
    hotelUser: (hotelResult.data as HotelUser | null) ?? null,
  };
}

/**
 * Require a company member. Staff are sent to the back office; a login with
 * no access is sent to the login page.
 * @returns viewer with a member
 */
export async function requireMember(): Promise<Viewer & { member: Member }> {
  const viewer = await getViewer();
  if (!viewer.member) redirect(viewer.staffId ? '/admin/bookings' : viewer.hotelUser ? '/hotel' : '/login?error=no-access');
  return viewer as Viewer & { member: Member };
}

/**
 * Require a company admin.
 * @returns viewer with an admin member
 */
export async function requireCompanyAdmin(): Promise<Viewer & { member: Member }> {
  const viewer = await requireMember();
  if (viewer.member.role !== 'admin') redirect('/');
  return viewer;
}

/**
 * Require system staff.
 * @returns viewer with a staff id
 */
export async function requireStaff(): Promise<Viewer & { staffId: number }> {
  const viewer = await getViewer();
  if (!viewer.staffId) redirect(viewer.member ? '/' : viewer.hotelUser ? '/hotel' : '/login?error=no-access');
  return viewer as Viewer & { staffId: number };
}

/**
 * Require a hotel account. Members and staff are sent to their own area.
 * @returns viewer with a hotel account
 */
export async function requireHotelUser(): Promise<Viewer & { hotelUser: HotelUser }> {
  const viewer = await getViewer();
  if (!viewer.hotelUser) redirect(viewer.staffId ? '/admin' : viewer.member ? '/' : '/login?error=no-access');
  return viewer as Viewer & { hotelUser: HotelUser };
}
