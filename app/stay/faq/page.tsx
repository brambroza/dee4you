import type { Metadata } from 'next';
import Link from 'next/link';
import { LANDING_FAQ, faqJsonLd, isIndexable } from '@/lib/landing';
import { loadFaq } from '@/lib/queries';
import { visibleFaq } from '@/lib/site-content';
import { createAdminClient } from '@/lib/supabase/server';

const TITLE = 'คำถามที่พบบ่อยเรื่องโรงแรมเซลและโรงแรมพนักงานขาย';
const DESCRIPTION = 'คำตอบเรื่องการจองโรงแรมสำหรับเซลและพนักงานขาย: การจองโดยไม่ต้องสมัครสมาชิก การชำระด้วย PromptPay ราคารวม VAT และการขอใบกำกับภาษีเพื่อเบิกบริษัท';

// Staff edit the questions in the back office: read them on every request.
export const dynamic = 'force-dynamic';

/**
 * Title and description for search engines; indexing follows the deployment switch.
 */
export function generateMetadata(): Metadata {
  const indexable = isIndexable();
  return {
    title: 'คำถามที่พบบ่อย',
    description: DESCRIPTION,
    alternates: { canonical: '/stay/faq' },
    robots: { index: indexable, follow: indexable },
    openGraph: { title: TITLE, description: DESCRIPTION, type: 'website', locale: 'th_TH', siteName: 'Hotel Fleet Card', url: '/stay/faq' },
  };
}

/**
 * Public questions page. The questions come from the back office
 * (/admin/content); the built-in ones are shown when they cannot be read.
 */
export default async function FaqPage() {
  const faq = visibleFaq(await loadFaq(createAdminClient()), LANDING_FAQ);
  return (
    <main className="mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-8 md:px-6">
      <div data-reveal className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-deeper">ศูนย์ช่วยเหลือ</p>
        <h1 className="text-[28px] leading-tight font-bold md:text-[34px]">{TITLE}</h1>
        <p className="text-muted">รวมคำตอบเรื่องการจอง การชำระเงิน และเอกสารสำหรับเบิกบริษัท</p>
      </div>

      {faq.length > 0 ? (
        <div data-reveal-group="up" className="flex flex-col gap-2">
          {faq.map((item) => (
            <details key={item.question} className="card group px-5 py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden="true" className="text-xl text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pb-4 whitespace-pre-line text-soft">{item.answer}</p>
            </details>
          ))}
        </div>
      ) : (
        <div className="card p-8 text-center text-muted">ยังไม่มีคำถามที่พบบ่อย</div>
      )}
      {faq.length > 0 ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd(faq) }} /> : null}

      <section data-reveal aria-labelledby="more-help" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-tint px-6 py-6">
        <div>
          <h2 id="more-help" className="text-lg font-bold">
            ยังไม่พบคำตอบที่ต้องการ
          </h2>
          <p className="text-sm text-soft">ติดต่อเจ้าหน้าที่ หรือเปิดดูสถานะการจองของคุณ</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/stay/contact" className="btn">
            ติดต่อเรา
          </Link>
          <Link href="/stay/find" className="btn-outline">
            ตรวจสอบการจอง
          </Link>
        </div>
      </section>
    </main>
  );
}
