'use client';

import { usePathname } from 'next/navigation';
import { MobileNav } from './mobile-nav';

/**
 * Bottom bar of the public pages on small screens: search, "find my booking",
 * questions and contact within reach of the thumb. Wider screens use the
 * links in the header.
 */
export function PublicNav() {
  const path = usePathname();
  const finding = path.startsWith('/stay/find') || path.startsWith('/stay/booking');
  const faq = path.startsWith('/stay/faq');
  const contact = path.startsWith('/stay/contact');
  return (
    <MobileNav
      items={[
        { href: '/stay', label: 'ค้นหาที่พัก', icon: 'search', current: path.startsWith('/stay') && !finding && !faq && !contact },
        { href: '/stay/find', label: 'เช็คการจอง', icon: 'calendar', current: finding },
        { href: '/stay/faq', label: 'คำถามพบบ่อย', icon: 'help', current: faq },
        { href: '/stay/contact', label: 'ติดต่อเรา', icon: 'phone', current: contact },
      ]}
    />
  );
}
