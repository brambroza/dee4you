import type { Metadata } from 'next';
import Link from 'next/link';
import { Brand } from '@/components/brand';
import { NavIcon } from '@/components/nav-icon';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: { default: 'จองที่พัก', template: '%s | Hotel Fleet Card' } };

/**
 * Layout of the public booking pages: no sign-in needed.
 * @param props page content
 */
export default function StayLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="bg-sky print:hidden">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 md:px-6">
          <Link href="/stay" className="flex min-h-11 items-center gap-2.5 text-ink hover:text-ink">
            <Brand />
          </Link>
          <nav aria-label="เมนูหลัก" className="flex grow flex-wrap items-center gap-1">
            <Link href="/stay" className="flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[15px] text-soft hover:bg-white/60 hover:text-ink">
              <NavIcon name="search" size={18} />
              ค้นหาที่พัก
            </Link>
            <Link href="/stay/find" className="flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[15px] text-soft hover:bg-white/60 hover:text-ink">
              <NavIcon name="calendar" size={18} />
              ตรวจสอบการจอง
            </Link>
            <Link href="/login" className="flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[15px] font-semibold text-deep ring-1 ring-deep/20 hover:bg-tint sm:ml-auto">
              พนักงานบริษัท เข้าสู่ระบบ
            </Link>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
