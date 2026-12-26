import type { Metadata } from 'next';
import { ConfirmButton } from '@/components/confirm-button';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice, PageHeader, Segments } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { LANDING_TEMPLATES, landingPreviewHref } from '@/lib/landing-template';
import { loadContact, loadLandingTemplate } from '@/lib/queries';
import type { FaqItem } from '@/lib/site-content';
import { deleteFaq, saveContact, saveFaq, saveLandingTemplate } from './actions';

export const metadata: Metadata = { title: 'เนื้อหาเว็บ' };

const PATH = '/admin/content';

/**
 * Fields of one question, shared by the "add" form and the edit forms.
 * @param props the question to edit (none for a new one) and the order suggested for a new one
 */
function FaqFields({ item, nextOrder = 0 }: { item?: FaqItem; nextOrder?: number }) {
  const key = item ? String(item.id) : 'new';
  return (
    <>
      <input type="hidden" name="id" value={item?.id ?? ''} />
      <Field label="คำถาม" htmlFor={`question-${key}`}>
        <input id={`question-${key}`} name="question" type="text" required maxLength={300} defaultValue={item?.question ?? ''} className="input" />
      </Field>
      <Field label="คำตอบ" htmlFor={`answer-${key}`} hint="ขึ้นบรรทัดใหม่ได้ ไม่เกิน 2,000 ตัวอักษร">
        <textarea id={`answer-${key}`} name="answer" required maxLength={2000} rows={4} defaultValue={item?.answer ?? ''} className="input h-auto py-2" />
      </Field>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="ลำดับ" htmlFor={`order-${key}`} hint="เลขน้อยขึ้นก่อน" className="w-28">
          <input id={`order-${key}`} name="sort_order" type="number" min={0} max={9999} required defaultValue={item?.sort_order ?? nextOrder} className="input" />
        </Field>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={item?.is_active ?? true} className="size-[18px] accent-deep" /> แสดงบนเว็บ
        </label>
      </div>
    </>
  );
}

/**
 * Back office for the public questions page and contact page.
 * @param props search parameters (tab, ok, error)
 */
export default async function AdminContentPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const tabParam = text(params.tab);
  const tab = tabParam === 'contact' || tabParam === 'landing' ? tabParam : 'faq';
  return (
    <main className="mx-auto flex max-w-[1000px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="เนื้อหาเว็บ" subtitle="คำถามที่พบบ่อย ช่องทางติดต่อ และแบบหน้าแรกของเว็บสำหรับบุคคลทั่วไป" />
      <div className="max-w-full self-start">
        <Segments
          items={[
            { label: 'คำถามที่พบบ่อย', href: PATH, current: tab === 'faq' },
            { label: 'ติดต่อเรา', href: `${PATH}?tab=contact`, current: tab === 'contact' },
            { label: 'แบบหน้าแรก', href: `${PATH}?tab=landing`, current: tab === 'landing' },
          ]}
        />
      </div>
      <Notice ok={text(params.ok)} error={text(params.error)} />
      {tab === 'faq' ? <FaqTab supabase={supabase} /> : tab === 'contact' ? <ContactTab supabase={supabase} /> : <LandingTab supabase={supabase} />}
    </main>
  );
}

type Client = Awaited<ReturnType<typeof requireStaff>>['supabase'];

/**
 * Questions: add one, then edit, hide or remove the existing ones.
 * @param props database client of the signed-in staff
 */
async function FaqTab({ supabase }: { supabase: Client }) {
  const { data, error } = await supabase.from('faq_items').select('id, question, answer, sort_order, is_active').order('sort_order').order('id');
  if (error) return <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">อ่านคำถามไม่ได้ ฐานข้อมูลอาจยังไม่ได้อัปเดต (migration site_content)</div>;
  const items = (data ?? []) as FaqItem[];
  const nextOrder = Math.min(9999, (items[items.length - 1]?.sort_order ?? 0) + 10);
  return (
    <>
      <p className="text-sm text-muted">
        แสดงที่{' '}
        <a href="/stay/faq" target="_blank" rel="noopener noreferrer">
          /stay/faq
        </a>{' '}
        เรียงตามลำดับ เฉพาะข้อที่เลือก “แสดงบนเว็บ”
      </p>
      <details className="card group px-5 py-1" open={items.length === 0}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-deep [&::-webkit-details-marker]:hidden">
          เพิ่มคำถามใหม่
          <span aria-hidden="true" className="text-xl transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <form action={saveFaq} className="flex flex-col gap-4 pt-1 pb-4">
          <FaqFields nextOrder={nextOrder} />
          <div>
            <SubmitButton>เพิ่มคำถาม</SubmitButton>
          </div>
        </form>
      </details>

      <section aria-labelledby="faq-list" className="flex flex-col gap-2">
        <h2 id="faq-list" className="text-lg font-bold">
          คำถามทั้งหมด <span className="num text-sm font-normal text-muted">({items.length})</span>
        </h2>
        {items.length === 0 ? <div className="card p-8 text-center text-muted">ยังไม่มีคำถาม</div> : null}
        {items.map((item) => (
          <details key={item.id} className="card group px-5 py-1">
            <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
              <span className="num w-10 shrink-0 text-sm text-muted">{item.sort_order}</span>
              <span className="min-w-0 grow font-semibold">{item.question}</span>
              {item.is_active ? <Chip tone="ok">แสดง</Chip> : <Chip tone="off">ซ่อน</Chip>}
              <span aria-hidden="true" className="text-xl text-muted transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="flex flex-col gap-3 pb-4">
              <form action={saveFaq} className="flex flex-col gap-4">
                <FaqFields item={item} />
                <div>
                  <SubmitButton>บันทึก</SubmitButton>
                </div>
              </form>
              <form action={deleteFaq} className="border-t border-line pt-3">
                <input type="hidden" name="id" value={item.id} />
                <ConfirmButton message={`ลบคำถาม “${item.question}” ใช่ไหม ลบแล้วกู้คืนไม่ได้`} label={`ลบคำถาม ${item.question}`}>
                  ลบคำถามนี้
                </ConfirmButton>
              </form>
            </div>
          </details>
        ))}
      </section>
    </>
  );
}

/**
 * Contact details shown on the public contact page.
 * @param props database client of the signed-in staff
 */
async function ContactTab({ supabase }: { supabase: Client }) {
  const contact = await loadContact(supabase);
  return (
    <form action={saveContact} className="card flex flex-col gap-4 p-5">
      <p className="text-sm text-muted">
        แสดงที่{' '}
        <a href="/stay/contact" target="_blank" rel="noopener noreferrer">
          /stay/contact
        </a>{' '}
        ช่องที่เว้นว่างจะไม่แสดงบนเว็บ
      </p>
      <Field label="ข้อความแนะนำใต้หัวข้อ" htmlFor="intro" hint="ไม่เกิน 500 ตัวอักษร เว้นว่างเพื่อใช้ข้อความเริ่มต้น">
        <textarea id="intro" name="intro" maxLength={500} rows={2} defaultValue={contact.intro} className="input h-auto py-2" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="โทรศัพท์" htmlFor="phone" hint="ตัวเลข เว้นวรรค ขีด วงเล็บ และ + เท่านั้น">
          <input id="phone" name="phone" type="tel" inputMode="tel" maxLength={30} pattern="[0-9+() \-]*" defaultValue={contact.phone} className="input" />
        </Field>
        <Field label="อีเมล" htmlFor="email">
          <input id="email" name="email" type="email" maxLength={200} defaultValue={contact.email} className="input" />
        </Field>
        <Field label="LINE ID" htmlFor="line_id" hint="บัญชีทางการขึ้นต้นด้วย @ เช่น @hotelfleet">
          <input id="line_id" name="line_id" type="text" maxLength={41} autoCapitalize="none" defaultValue={contact.line_id} className="input" />
        </Field>
        <Field label="เวลาทำการ" htmlFor="hours" hint="เช่น จันทร์-ศุกร์ 9:00-18:00 น.">
          <input id="hours" name="hours" type="text" maxLength={200} defaultValue={contact.hours} className="input" />
        </Field>
        <Field label="ลิงก์เพจ Facebook" htmlFor="facebook" hint="ต้องขึ้นต้นด้วย https://">
          <input id="facebook" name="facebook" type="url" maxLength={300} placeholder="https://" defaultValue={contact.facebook} className="input" />
        </Field>
        <Field label="ลิงก์แผนที่" htmlFor="map_url" hint="ลิงก์ Google Maps ต้องขึ้นต้นด้วย https://">
          <input id="map_url" name="map_url" type="url" maxLength={500} placeholder="https://" defaultValue={contact.map_url} className="input" />
        </Field>
      </div>
      <Field label="ที่อยู่" htmlFor="address">
        <textarea id="address" name="address" maxLength={500} rows={3} autoComplete="off" defaultValue={contact.address} className="input h-auto py-2" />
      </Field>
      <div>
        <SubmitButton>บันทึกช่องทางติดต่อ</SubmitButton>
      </div>
    </form>
  );
}

/**
 * Design of the public landing page: one choice out of the available designs,
 * each with a small colour sample and a link to look at it before saving.
 * @param props database client of the signed-in staff
 */
async function LandingTab({ supabase }: { supabase: Client }) {
  const { error } = await supabase.from('site_settings').select('id').maybeSingle();
  if (error) return <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">อ่านการตั้งค่าไม่ได้ ฐานข้อมูลอาจยังไม่ได้อัปเดต (migration landing_template) หน้าแรกจะใช้แบบเดิมไปก่อน</div>;
  const current = await loadLandingTemplate(supabase);
  return (
    <form action={saveLandingTemplate} className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        เลือกแบบของหน้าแรก{' '}
        <a href="/stay" target="_blank" rel="noopener noreferrer">
          /stay
        </a>{' '}
        เนื้อหา ช่องค้นหา และโรงแรมตัวอย่างเหมือนกันทุกแบบ ต่างกันที่หน้าตา กด “ดูตัวอย่าง” เพื่อดูก่อนบันทึกได้ (เห็นเฉพาะเจ้าหน้าที่)
      </p>
      <fieldset className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <legend className="sr-only">แบบหน้าแรก</legend>
        {LANDING_TEMPLATES.map((option) => (
          <div key={option.key} className="card flex flex-col gap-3 p-4 has-[:checked]:border-deep has-[:checked]:ring-2 has-[:checked]:ring-deep/25">
            <div aria-hidden="true" className="flex h-24 items-end gap-2 overflow-hidden rounded-lg border border-line p-3" style={{ background: option.swatch[0] }}>
              <span className="h-full grow rounded-md" style={{ background: option.swatch[1] }} />
              <span className="h-1/2 w-1/4 rounded-md" style={{ background: option.swatch[2] }} />
            </div>
            <label className="flex min-h-11 cursor-pointer items-start gap-3">
              <input type="radio" name="landing_template" value={option.key} defaultChecked={option.key === current} required className="mt-1 size-[18px] shrink-0 accent-deep" />
              <span className="flex flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-2 font-semibold">
                  {option.label}
                  {option.key === current ? <Chip tone="ok">ใช้อยู่</Chip> : null}
                </span>
                <span className="text-sm text-muted">{option.description}</span>
              </span>
            </label>
            <a href={landingPreviewHref(option.key)} target="_blank" rel="noopener noreferrer" aria-label={`ดูตัวอย่างแบบ ${option.label}`} className="mt-auto inline-flex min-h-11 items-center text-sm font-semibold">
              ดูตัวอย่าง →
            </a>
          </div>
        ))}
      </fieldset>
      <div>
        <SubmitButton>บันทึกแบบหน้าแรก</SubmitButton>
      </div>
    </form>
  );
}
