import { SiteFooter } from '@/components/site-footer';
import type { ReactNode } from 'react';
import { Nav } from '@/components/nav';
import { requireMember } from '@/lib/auth';
import { loadInbox } from '@/lib/inbox';
import { avatarUrl } from '@/lib/profile';
import { loadProfile, loadQuota, one } from '@/lib/queries';

/**
 * Layout of the booking area for company members.
 * @param props page content
 */
export default async function MemberLayout({ children }: { children: ReactNode }) {
  const { supabase, member, userId } = await requireMember();
  const [quota, company, inbox, profile] = await Promise.all([
    loadQuota(supabase),
    supabase.from('companies').select('name').eq('id', member.company_id).maybeSingle(),
    loadInbox(supabase, 'member'),
    loadProfile(supabase, userId),
  ]);
  const links: Parameters<typeof Nav>[0]['links'] = [
    { href: '/', label: 'ค้นหาที่พัก', icon: 'search', match: ['/', '/hotels'] },
    { href: '/bookings', label: 'รายการจอง', icon: 'calendar', match: ['/bookings'] },
  ];
  if (member.role === 'admin') links.push({ href: '/team', label: 'กลุ่มและโควต้า', icon: 'users', match: ['/team'] });
  const fullName = `${member.first_name} ${member.last_name}`.trim() || member.email;
  return (
    <div className="flex min-h-screen flex-col pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-0">
      <Nav
        home="/"
        links={links}
        name={fullName}
        avatar={avatarUrl(profile.avatar_path)}
        detail={one(company.data)?.name ?? ''}
        remaining={quota ? quota.remaining : null}
        inbox={{ audience: 'member', initial: inbox }}
      />
      <div className="min-w-0 grow">{children}</div>
      <SiteFooter />
    </div>
  );
}
