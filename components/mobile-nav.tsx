'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NavIcon } from './nav-icon';
import type { NavItem } from './site-header';

/** Entries shown in the bar itself before the rest moves under "more". */
const BAR_SLOTS = 5;

/**
 * Bottom bar for small screens. With more entries than fit, the last slot
 * opens a sheet that holds the rest.
 * @param props navigation items
 */
export function MobileNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const shown = items.length > BAR_SLOTS ? items.slice(0, BAR_SLOTS - 1) : items;
  const rest = items.slice(shown.length);
  const restCurrent = rest.some((item) => item.current);

  // Going to another page closes the sheet.
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const slot = (current: boolean): string =>
    `relative flex min-h-[60px] flex-1 flex-col items-center justify-center gap-0.5 px-1 text-center text-xs leading-tight ${current ? 'font-bold text-deep' : 'text-muted'}`;
  const mark = <span aria-hidden="true" className="absolute inset-x-3 top-0 h-[3px] rounded-b-full bg-deep" />;

  return (
    <>
      {open ? <button type="button" aria-label="ปิดเมนู" className="fixed inset-0 z-20 cursor-default bg-ink/30 md:hidden print:hidden" onClick={() => setOpen(false)} /> : null}
      <nav aria-label="เมนูหลัก" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white shadow-[0_-4px_16px_rgba(22,32,46,0.06)] md:hidden print:hidden">
        {open ? (
          <ul id="more-menu" className="grid grid-cols-3 gap-2 border-b border-line p-3">
            {rest.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={item.current ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-center text-[13px] leading-tight ${item.current ? 'bg-deep font-semibold text-white hover:text-white' : 'bg-tint text-ink hover:text-ink'}`}
                >
                  <NavIcon name={item.icon} />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex">
          {shown.map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.current ? 'page' : undefined} className={slot(item.current)}>
              {item.current ? mark : null}
              <NavIcon name={item.icon} size={22} />
              {item.label}
            </Link>
          ))}
          {rest.length > 0 ? (
            <button type="button" aria-expanded={open} aria-controls="more-menu" onClick={() => setOpen((value) => !value)} className={`cursor-pointer ${slot(restCurrent || open)}`}>
              {restCurrent ? mark : null}
              <NavIcon name="more" size={22} />
              เพิ่มเติม
            </button>
          ) : null}
        </div>
      </nav>
    </>
  );
}
