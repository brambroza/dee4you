import type { ReactNode } from 'react';
import { Nav } from '@/components/nav';
import { requireStaff } from '@/lib/auth';
import { loadInbox } from '@/lib/inbox';

/**
 * Layout of the system back office.
 * @param props page content
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { email, supabase } = await requireStaff();
  const inbox = await loadInbox(supabase, 'staff');
  return (
    <div className="min-h-screen pb-[76px] md:pb-0">
      <Nav
        home="/admin"
        badge="หลังบ้าน"
        links={[
          { href: '/admin', label: 'ภาพรวม', icon: 'home', match: ['=/admin'] },
          { href: '/admin/bookings', label: 'การจอง', icon: 'calendar', match: ['/admin/bookings'] },
          { href: '/admin/hotels', label: 'โรงแรม', icon: 'building', match: ['/admin/hotels'] },
          { href: '/admin/companies', label: 'บริษัท', icon: 'briefcase', match: ['/admin/companies'] },
          { href: '/admin/staff', label: 'เจ้าหน้าที่', icon: 'users', match: ['/admin/staff'] },
          { href: '/admin/pricing', label: 'ราคา', icon: 'tag', match: ['/admin/pricing'] },
          { href: '/admin/payment', label: 'รับชำระ', icon: 'wallet', match: ['/admin/payment'] },
          { href: '/admin/tax', label: 'ใบกำกับภาษี', icon: 'receipt', match: ['/admin/tax'] },
          { href: '/admin/notifications', label: 'แจ้งเตือน', icon: 'bell', match: ['/admin/notifications'] },
        ]}
        name="เจ้าหน้าที่ระบบ"
        detail={email}
        inbox={{ audience: 'staff', initial: inbox }}
      />
      {children}
    </div>
  );
}
