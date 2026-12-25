import Link from 'next/link';
import { bangkokToday } from '@/lib/format';
import { COMPANY_NAME_EN, COMPANY_NAME_TH } from './brand';

/** One link of the footer. */
export interface FooterLink {
  href: string;
  label: string;
}

/**
 * Footer of every page: the company that runs the service, with optional
 * links. Not printed.
 * @param props optional links (the public pages pass theirs)
 */
export function SiteFooter({ links = [] }: { links?: FooterLink[] }) {
  const year = bangkokToday().slice(0, 4);
  return (
    <footer className="mt-10 border-t border-line bg-white print:hidden">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-6 md:flex-row md:items-center md:justify-between md:px-6">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/mark.png" alt="" width={40} height={40} className="size-10 shrink-0" />
          <div className="leading-snug">
            <div className="font-semibold text-ink">{COMPANY_NAME_TH}</div>
            <div lang="en" className="text-[13px] tracking-wide text-muted">
              {COMPANY_NAME_EN}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2 md:items-end">
          {links.length > 0 ? (
            <nav aria-label="ลิงก์ท้ายหน้า" className="-mx-2 flex flex-wrap">
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="flex min-h-11 items-center px-2 text-sm text-soft hover:text-ink">
                  {link.label}
                </Link>
              ))}
            </nav>
          ) : null}
          <p className="text-[13px] text-muted">
            © {year} {COMPANY_NAME_TH} สงวนลิขสิทธิ์
          </p>
        </div>
      </div>
    </footer>
  );
}
