import type { Metadata } from 'next';
import Link from 'next/link';
import { Brand } from '@/components/brand';
import { Motion, MotionFailSafe } from '@/components/motion';
import { NavIcon } from '@/components/nav-icon';
import { PublicNav } from '@/components/public-nav';
import { SiteFooter } from '@/components/site-footer';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: { default: 'จองที่พัก', template: '%s | Hotel Fleet Card' } };

/**
 * Layout of the public booking pages: no sign-in needed. Page animations
 * run here (see components/motion.tsx).
 * @param props page content
 */
export default function StayLayout({ children }: { children: ReactNode }) {
  return (
    <div className="motion flex min-h-screen flex-col pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-0 print:pb-0">
      <MotionFailSafe />
      <Motion />
      <header className="bg-sky print:hidden">
        <div className="mx-auto flex max-w-[1200px] items-center gap-x-4 px-4 py-2 md:px-6">
          <Link href="/stay" className="flex min-h-11 items-center gap-2.5 text-ink hover:text-ink">
            <Brand />
          </Link>
          {/* On phones these links are in the bar at the bottom. */}
          <nav aria-label="เมนูหลัก" className="hidden items-center gap-1 md:flex">
            <Link href="/stay" className="flex h-10 items-center gap-1.5 rounded-full px-3 text-[15px] text-soft hover:bg-white/60 hover:text-ink">
              <span className="hidden lg:block">
                <NavIcon name="search" size={18} />
              </span>
              ค้นหาที่พัก
            </Link>
            <Link href="/stay/find" className="flex h-10 items-center gap-1.5 rounded-full px-3 text-[15px] text-soft hover:bg-white/60 hover:text-ink">
              <span className="hidden lg:block">
                <NavIcon name="calendar" size={18} />
              </span>
              ตรวจสอบการจอง
            </Link>
            <Link href="/stay/faq" className="flex h-10 items-center gap-1.5 rounded-full px-3 text-[15px] text-soft hover:bg-white/60 hover:text-ink">
              <span className="hidden lg:block">
                <NavIcon name="help" size={18} />
              </span>
              คำถามที่พบบ่อย
            </Link>
            <Link href="/stay/contact" className="flex h-10 items-center gap-1.5 rounded-full px-3 text-[15px] text-soft hover:bg-white/60 hover:text-ink">
              <span className="hidden lg:block">
                <NavIcon name="phone" size={18} />
              </span>
              ติดต่อเรา
            </Link>
          </nav>
          <Link href="/login" className="ml-auto flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[15px] font-semibold text-deep ring-1 ring-deep/20 hover:bg-tint">
            <span className="lg:hidden">เข้าสู่ระบบ</span>
            <span className="hidden lg:inline">พนักงานบริษัท เข้าสู่ระบบ</span>
          </Link>
        </div>
      </header>
      <PublicNav />
      <div className="min-w-0 grow">{children}</div>
      <SiteFooter
        links={[
          { href: '/stay', label: 'ค้นหาที่พัก' },
          { href: '/stay/find', label: 'ตรวจสอบการจอง' },
          { href: '/stay/faq', label: 'คำถามที่พบบ่อย' },
          { href: '/stay/contact', label: 'ติดต่อเรา' },
          { href: '/login', label: 'พนักงานบริษัท เข้าสู่ระบบ' },
        ]}
      />
    </div>
  );
}
