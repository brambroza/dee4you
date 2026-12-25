'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavIcon } from './nav-icon';
import type { NavItem } from './site-header';

/** Entries shown in the bar itself before the rest moves under "more". */
const BAR_SLOTS = 5;

/**
 * Bottom bar for small screens: a rounded bar that floats above the page,
 * clear of the screen edges and the home indicator. The current entry is
 * marked with a tinted pill. With more entries than fit, the last slot opens
 * a floating sheet that holds the rest.
 * @param props navigation items
 */
export function MobileNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const shown = items.length > BAR_SLOTS ? items.slice(0, BAR_SLOTS - 1) : items;
  const rest = items.slice(shown.length);
  const restCurrent = rest.some((item) => item.current);

  // Going to another page closes the sheet. Done while rendering, not in an
  // effect, so the closed sheet is never painted open on the new page.
  const [shownPath, setShownPath] = useState(path);
  if (shownPath !== path) {
    setShownPath(path);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const slot = (current: boolean): string =>
    `flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-center text-xs leading-tight transition-colors ${current ? 'bg-tint font-bold text-deep hover:text-deep' : 'text-muted hover:text-ink'}`;

  return (
    <>
      {open ? <button type="button" aria-label="ปิดเมนู" className="fixed inset-0 z-20 cursor-default bg-ink/30 md:hidden print:hidden" onClick={() => setOpen(false)} /> : null}
      <nav
        aria-label="เมนูหลัก"
        className="pointer-events-none fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 mx-auto flex max-w-[480px] flex-col gap-2 md:hidden print:hidden"
      >
        {open ? (
          <ul id="more-menu" className="pointer-events-auto grid grid-cols-3 gap-2 rounded-3xl bg-white p-3 shadow-[0_10px_30px_-8px_rgba(22,32,46,0.35)] ring-1 ring-line">
            {rest.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-2xl px-1 text-center text-[13px] leading-tight ${item.current ? 'bg-deep font-semibold text-white hover:text-white' : 'bg-tint text-ink hover:text-ink'}`}
                >
                  <NavIcon name={item.icon} />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="pointer-events-auto flex gap-1 rounded-full bg-white/95 p-1.5 shadow-[0_10px_30px_-8px_rgba(22,32,46,0.35)] ring-1 ring-line backdrop-blur">
          {shown.map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.current ? 'page' : undefined} className={slot(item.current)}>
              <NavIcon name={item.icon} size={22} />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          ))}
          {rest.length > 0 ? (
            <button type="button" aria-expanded={open} aria-controls="more-menu" onClick={() => setOpen((value) => !value)} className={`cursor-pointer ${slot(restCurrent || open)}`}>
              <NavIcon name="more" size={22} />
              <span className="max-w-full truncate">เพิ่มเติม</span>
            </button>
          ) : null}
        </div>
      </nav>
    </>
  );
}
