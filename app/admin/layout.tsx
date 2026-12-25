import { SiteFooter } from '@/components/site-footer';
import type { ReactNode } from 'react';
import { Nav } from '@/components/nav';
import { requireStaff } from '@/lib/auth';
import { loadInbox } from '@/lib/inbox';
import { avatarUrl } from '@/lib/profile';
import { loadProfile } from '@/lib/queries';

/**
 * Layout of the system back office.
 * @param props page content
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { email, supabase, userId } = await requireStaff();
  const [inbox, profile] = await Promise.all([loadInbox(supabase, 'staff'), loadProfile(supabase, userId)]);
  return (
    <div className="flex min-h-screen flex-col pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-0">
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
          { href: '/admin/content', label: 'เนื้อหาเว็บ', icon: 'page', match: ['/admin/content'] },
        ]}
        name="เจ้าหน้าที่ระบบ"
        detail={email}
        avatar={avatarUrl(profile.avatar_path)}
        inbox={{ audience: 'staff', initial: inbox }}
      />
      <div className="min-w-0 grow">{children}</div>
      <SiteFooter />
    </div>
  );
}
