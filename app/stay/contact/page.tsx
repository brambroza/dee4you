import type { Metadata } from 'next';
import Link from 'next/link';
import { COMPANY_NAME_EN, COMPANY_NAME_TH } from '@/components/brand';
import { NavIcon, type NavIconName } from '@/components/nav-icon';
import { isIndexable } from '@/lib/landing';
import { loadContact } from '@/lib/queries';
import { contactChannels, safeHttps, type ContactChannel } from '@/lib/site-content';
import { createAdminClient } from '@/lib/supabase/server';

const DESCRIPTION = 'ช่องทางติดต่อ Hotel Fleet Card ระบบจองโรงแรมสำหรับเซลและพนักงานขาย: โทรศัพท์ LINE อีเมล และเวลาทำการ';

// Staff edit the contact details in the back office: read them on every request.
export const dynamic = 'force-dynamic';

const ICONS: Record<ContactChannel['kind'], NavIconName> = { phone: 'phone', line: 'chat', email: 'mail', facebook: 'users', hours: 'calendar', address: 'building' };

/**
 * Title and description for search engines; indexing follows the deployment switch.
 */
export function generateMetadata(): Metadata {
  const indexable = isIndexable();
  return {
    title: 'ติดต่อเรา',
    description: DESCRIPTION,
    alternates: { canonical: '/stay/contact' },
    robots: { index: indexable, follow: indexable },
    openGraph: { title: 'ติดต่อเรา', description: DESCRIPTION, type: 'website', locale: 'th_TH', siteName: 'Hotel Fleet Card', url: '/stay/contact' },
  };
}

/**
 * Public contact page. The details come from the back office (/admin/content);
 * only the ones that are filled in are shown.
 */
export default async function ContactPage() {
  const settings = await loadContact(createAdminClient());
  const channels = contactChannels(settings);
  const map = safeHttps(settings.map_url);
  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-6 px-4 py-8 md:px-6">
      <div data-reveal className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-deeper">Hotel Fleet Card</p>
        <h1 className="text-[28px] leading-tight font-bold md:text-[34px]">ติดต่อเรา</h1>
        <p className="whitespace-pre-line text-muted">{settings.intro.trim() || 'สอบถามเรื่องการจอง การชำระเงิน หรือการใช้ระบบสำหรับทีมขายของบริษัท'}</p>
      </div>

      {channels.length > 0 ? (
        <ul data-reveal-group="up" className="grid gap-3 sm:grid-cols-2">
          {channels.map((channel) => {
            const wide = channel.kind === 'address';
            const body = (
              <>
                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-tint text-deep">
                  <NavIcon name={ICONS[channel.kind]} size={24} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-[13px] text-muted">{channel.label}</span>
                  <span className={`font-semibold [overflow-wrap:anywhere] whitespace-pre-line ${channel.href ? 'text-deep' : 'text-ink'}`}>{channel.value}</span>
                </span>
              </>
            );
            return (
              <li key={channel.kind} className={wide ? 'sm:col-span-2' : ''}>
                {channel.href ? (
                  <a href={channel.href} {...(channel.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="card lift flex min-h-[76px] items-center gap-4 p-4 hover:border-deep">
                    {body}
                  </a>
                ) : (
                  <div className="card flex min-h-[76px] items-center gap-4 p-4">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="card p-8 text-center text-muted">ยังไม่ได้ระบุช่องทางติดต่อ กรุณาดูคำถามที่พบบ่อย หรือตรวจสอบการจองของคุณจากลิงก์ด้านล่าง</div>
      )}

      {map ? (
        <div data-reveal>
          <a href={map} target="_blank" rel="noopener noreferrer" className="btn-outline">
            เปิดแผนที่
          </a>
        </div>
      ) : null}

      <section data-reveal aria-labelledby="company" className="card flex flex-col gap-1 p-5">
        <h2 id="company" className="text-[13px] font-normal text-muted">
          ผู้ให้บริการ
        </h2>
        <p className="font-semibold">{COMPANY_NAME_TH}</p>
        <p lang="en" className="text-[13px] tracking-wide text-muted">
          {COMPANY_NAME_EN}
        </p>
      </section>

      <section data-reveal aria-labelledby="self-help" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-tint px-6 py-6">
        <div>
          <h2 id="self-help" className="text-lg font-bold">
            หาคำตอบได้เองทันที
          </h2>
          <p className="text-sm text-soft">ดูคำถามที่พบบ่อย หรือเปิดการจองด้วยเลขที่จอง</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/stay/faq" className="btn">
            คำถามที่พบบ่อย
          </Link>
          <Link href="/stay/find" className="btn-outline">
            ตรวจสอบการจอง
          </Link>
        </div>
      </section>
    </main>
  );
}
