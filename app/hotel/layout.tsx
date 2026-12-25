import { SiteFooter } from '@/components/site-footer';
import type { ReactNode } from 'react';
import { Nav } from '@/components/nav';
import { requireHotelUser } from '@/lib/auth';
import { avatarUrl } from '@/lib/profile';
import { loadProfile } from '@/lib/queries';

/**
 * Layout of the area where a hotel keys its costs, closes rooms and sees its bookings.
 * @param props page content
 */
export default async function HotelLayout({ children }: { children: ReactNode }) {
  const { supabase, hotelUser, userId } = await requireHotelUser();
  const [{ data: hotel }, profile] = await Promise.all([supabase.from('hotels').select('name').eq('id', hotelUser.hotel_id).maybeSingle(), loadProfile(supabase, userId)]);
  return (
    <div className="flex min-h-screen flex-col pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-0">
      <Nav
        home="/hotel"
        badge="โรงแรม"
        links={[
          { href: '/hotel', label: 'ห้องและราคาทุน', icon: 'bed', match: ['=/hotel', '/hotel/rooms'] },
          { href: '/hotel/bookings', label: 'การจอง', icon: 'calendar', match: ['/hotel/bookings'] },
        ]}
        name={hotelUser.name || hotelUser.email}
        detail={String(hotel?.name ?? '')}
        avatar={avatarUrl(profile.avatar_path)}
      />
      <div className="min-w-0 grow">{children}</div>
      <SiteFooter />
    </div>
  );
}
