import type { ReactNode } from 'react';
import { Nav } from '@/components/nav';
import { requireHotelUser } from '@/lib/auth';

/**
 * Layout of the area where a hotel keys its costs, closes rooms and sees its bookings.
 * @param props page content
 */
export default async function HotelLayout({ children }: { children: ReactNode }) {
  const { supabase, hotelUser } = await requireHotelUser();
  const { data: hotel } = await supabase.from('hotels').select('name').eq('id', hotelUser.hotel_id).maybeSingle();
  return (
    <div className="min-h-screen pb-[76px] md:pb-0">
      <Nav
        home="/hotel"
        badge="โรงแรม"
        links={[
          { href: '/hotel', label: 'ห้องและราคาทุน', icon: 'bed', match: ['=/hotel', '/hotel/rooms'] },
          { href: '/hotel/bookings', label: 'การจอง', icon: 'calendar', match: ['/hotel/bookings'] },
        ]}
        name={hotelUser.name || hotelUser.email}
        detail={String(hotel?.name ?? '')}
      />
      {children}
    </div>
  );
}
