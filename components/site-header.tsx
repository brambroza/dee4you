import Link from 'next/link';
import { baht } from '@/lib/format';
import { initialOf } from '@/lib/profile';
import type { Audience, Inbox } from '@/lib/inbox-text';
import { Brand } from './brand';
import { InboxBell } from './inbox-bell';
import { MobileNav } from './mobile-nav';
import { NavIcon, type NavIconName } from './nav-icon';

/** One navigation entry. */
export interface NavItem {
  href: string;
  label: string;
  icon: NavIconName;
  current: boolean;
}

/**
 * Pastel top bar in one row: brand, the menu as pills (they scroll sideways
 * when they do not fit) and the signed-in user. On small screens the menu
 * moves to a bar at the bottom.
 * @param props navigation items, who is signed in, optional profile picture address, quota, badge and notifications for the bell
 */
export function SiteHeader({
  home,
  items,
  name,
  detail,
  avatar,
  remaining,
  badge,
  inbox,
}: {
  home: string;
  items: NavItem[];
  name: string;
  detail: string;
  avatar?: string | null;
  remaining?: number | null;
  badge?: string;
  inbox?: { audience: Audience; initial: Inbox };
}) {
  // A Thai name may start with a vowel sign written before its consonant: show the consonant.
  const initial = initialOf(name);
  // Many entries (the back office): keep everything on one row by showing the account as its initial only.
  const compact = items.length > 5;
  return (
    <>
      <header className="bg-sky print:hidden">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3 px-4 py-2 md:px-6">
          <Link href={home} className="flex min-h-11 min-w-0 items-center gap-2.5 text-ink hover:text-ink md:shrink-0">
            <Brand compact={compact} />
            {badge ? <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-deep ring-1 ring-deep/20">{badge}</span> : null}
          </Link>
          <nav aria-label="เมนูหลัก" className="hidden min-w-0 grow gap-0.5 overflow-x-auto md:flex">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.current ? 'page' : undefined}
                className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full text-[15px] whitespace-nowrap transition-colors ${compact ? 'px-2.5' : 'px-3.5'} ${
                  item.current ? 'bg-deep font-semibold text-white shadow-sm hover:text-white' : 'text-soft hover:bg-white/60 hover:text-ink'
                }`}
              >
                {compact ? null : <NavIcon name={item.icon} size={18} />}
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            {typeof remaining === 'number' ? (
              <div className="hidden rounded-xl bg-white/80 px-3 py-1.5 text-[13px] leading-tight ring-1 ring-white lg:block">
                <div className="text-soft">โควต้าคงเหลือเดือนนี้</div>
                <div className="num font-semibold">{baht(remaining)} บาท</div>
              </div>
            ) : null}
            {inbox ? <InboxBell audience={inbox.audience} initial={inbox.initial} /> : null}
            <Link href="/account" title={`บัญชีของฉัน: ${name} ${detail}`.trim()} className={`flex min-h-11 items-center gap-2 rounded-full p-1 text-ink hover:bg-white/60 hover:text-ink ${compact ? '' : 'xl:pr-3'}`}>
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover ring-1 ring-deep/15" />
              ) : (
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[15px] font-bold text-deep ring-1 ring-deep/15">
                  {initial}
                </span>
              )}
              <span className={compact ? 'sr-only' : 'sr-only xl:not-sr-only xl:flex xl:max-w-[12rem] xl:flex-col xl:text-[13px] xl:leading-tight'}>
                <span className="sr-only">บัญชีของฉัน: </span>
                <span className="truncate font-semibold">{name}</span> <span className="truncate text-soft">{detail}</span>
              </span>
            </Link>
            <form action="/auth/signout" method="post">
              <button type="submit" title="ออกจากระบบ" className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full text-soft hover:bg-white/60 hover:text-ink">
                <NavIcon name="signout" size={18} />
                <span className="sr-only">ออกจากระบบ</span>
              </button>
            </form>
          </div>
        </div>
        {typeof remaining === 'number' ? (
          <div className="num border-t border-white/60 px-4 py-1.5 text-[13px] text-soft md:px-6 lg:hidden">
            โควต้าคงเหลือเดือนนี้ <span className="font-semibold text-ink">{baht(remaining)} บาท</span>
          </div>
        ) : null}
      </header>
      <MobileNav items={items} />
    </>
  );
}
