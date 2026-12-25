import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Captcha, Honeypot } from '@/components/captcha';
import { PhotoButton } from '@/components/hotel-gallery';
import { SubmitButton } from '@/components/submit-button';
import { Field, Notice } from '@/components/ui';
import { captchaSiteKey } from '@/lib/captcha';
import { mediaUrl, thaiDate } from '@/lib/format';
import { HONEYPOT_FIELD } from '@/lib/guard';
import { int, parseStay, queryString, text, type ParamValue } from '@/lib/params';
import { PriceSummary } from '@/components/price-summary';
import { vatParts } from '@/lib/payment-text';
import { couponCode, parseQuote } from '@/lib/price-rules';
import { isHotelSlug } from '@/lib/seo';
import { createAdminClient } from '@/lib/supabase/server';
import { createPublicBooking } from '../../actions';

export const metadata: Metadata = { title: 'กรอกข้อมูลการจอง' };

/**
 * Review a public booking and fill in the guest before paying.
 * @param props route params (slug) and search parameters (room, in, out, units, guests, error)
 */
export default async function PublicBookPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, ParamValue>> }) {
  const { slug } = await params;
  const query = await searchParams;
  if (!isHotelSlug(slug.toLowerCase())) notFound();
  const admin = createAdminClient();
  const stay = parseStay(query);
  const roomId = int(query.room, 0, 0, 2_000_000_000);
  const units = int(query.units, 1, 1, 5);
  const { data: hotel } = await admin.from('hotels').select('id, slug, name, hotel_images(path, sort_order)').eq('slug', slug.toLowerCase()).eq('is_active', true).maybeSingle();
  if (!hotel || !roomId) notFound();
  const typed = text(query.coupon, 20).toUpperCase();
  const [roomResult, offersResult, settings, quoteResult] = await Promise.all([
    admin.from('rooms').select('id, name, max_adults, max_children, room_images(path, sort_order)').eq('id', roomId).eq('hotel_id', hotel.id).eq('is_active', true).maybeSingle(),
    admin.rpc('public_room_offers', { p_hotel_id: hotel.id, p_check_in: stay.checkIn, p_check_out: stay.checkOut }),
    admin.from('payment_settings').select('promptpay_id, pay_minutes').maybeSingle(),
    admin.rpc('public_stay_quote', { p_room_id: roomId, p_check_in: stay.checkIn, p_check_out: stay.checkOut, p_units: units, p_coupon: couponCode(typed) || null }),
  ]);
  const room = roomResult.data;
  if (!room) notFound();
  const offer = ((offersResult.data ?? []) as { room_id: number; stay_price: number | null; units_left: number | null }[]).find((o) => Number(o.room_id) === room.id);
  // Photos beside the summary: those of the room, or of the hotel when the room has none.
  const photosOf = (rows: unknown): string[] =>
    [...((rows ?? []) as { path: string; sort_order: number }[])]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((row) => mediaUrl(row.path))
      .filter((url): url is string => url !== null);
  const roomPhotos = photosOf(room.room_images);
  const photos = roomPhotos.length > 0 ? roomPhotos : photosOf(hotel.hotel_images);
  const { quote } = parseQuote(quoteResult.data);
  if (quote && typed && !couponCode(typed)) quote.couponError = 'coupon/not-found';
  const total = quote?.total ?? 0;
  const { net, vat } = vatParts(total);
  const open = Boolean(settings.data?.promptpay_id);
  const available = open && quote !== null && (offer?.units_left ?? 0) >= units;
  const minutes = Number(settings.data?.pay_minutes ?? 60);
  const backHref = `/stay/${hotel.slug}${queryString({ in: stay.checkIn, out: stay.checkOut, guests: stay.guests })}`;
  const money = (value: number) => value.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href={backHref}>← กลับไปเลือกห้อง</Link>
      </nav>
      <h1 data-reveal className="text-[28px] leading-tight font-bold">
        กรอกข้อมูลการจอง
      </h1>
      <Notice error={text(query.error)} />
      {!available ? (
        <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
          {open ? 'ห้องนี้ไม่ว่างหรือยังไม่มีราคาในช่วงวันที่เลือก กรุณากลับไปเลือกห้องหรือวันที่ใหม่' : 'ยังไม่เปิดรับจองออนไลน์สำหรับบุคคลทั่วไป'}
        </div>
      ) : null}
      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-start">
        <form action={createPublicBooking} data-reveal="left" className="card relative flex flex-col gap-4 p-5">
          <input type="hidden" name="slug" value={hotel.slug} />
          <input type="hidden" name="room_id" value={room.id} />
          <input type="hidden" name="check_in" value={stay.checkIn} />
          <input type="hidden" name="check_out" value={stay.checkOut} />
          <input type="hidden" name="units" value={units} />
          <input type="hidden" name="coupon" value={quote?.couponCode ?? ''} />
          <h2 className="text-lg font-bold">ผู้เข้าพักและช่องทางติดต่อ</h2>
          <Field label="ชื่อ-นามสกุล ผู้เข้าพัก" htmlFor="guest_name">
            <input id="guest_name" name="guest_name" type="text" required maxLength={200} autoComplete="name" className="input" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="เบอร์มือถือ" htmlFor="guest_phone" hint="ใช้ค้นหาการจองและรับ SMS">
              <input id="guest_phone" name="guest_phone" type="tel" required maxLength={20} autoComplete="tel" inputMode="tel" placeholder="0812345678" className="input" />
            </Field>
            <Field label="อีเมล" htmlFor="guest_email" hint="ใช้รับลิงก์ชำระเงินและใบยืนยัน">
              <input id="guest_email" name="guest_email" type="email" required maxLength={200} autoComplete="email" className="input" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="ผู้ใหญ่" htmlFor="adults">
              <input id="adults" name="adults" type="number" min={1} max={Math.max(room.max_adults * units, 1)} defaultValue={Math.min(stay.guests, Math.max(room.max_adults * units, 1))} required className="input" />
            </Field>
            <Field label="เด็ก" htmlFor="children">
              <input id="children" name="children" type="number" min={0} max={room.max_children * units} defaultValue={0} required className="input" />
            </Field>
          </div>

          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
              <input type="checkbox" name="want_tax" className="size-[18px] accent-deep" />
              ต้องการใบกำกับภาษี
            </label>
            <div className="hidden flex-col gap-3 [label:has(:checked)+&]:flex">
              <Field label="ชื่อบุคคลหรือบริษัทตามใบกำกับภาษี" htmlFor="tax_name">
                <input id="tax_name" name="tax_name" type="text" maxLength={200} autoComplete="organization" className="input" />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="เลขประจำตัวผู้เสียภาษี 13 หลัก" htmlFor="tax_id">
                  <input id="tax_id" name="tax_id" type="text" inputMode="numeric" maxLength={17} className="input" />
                </Field>
                <Field label="สาขา (ถ้ามี)" htmlFor="tax_branch" hint="เช่น สำนักงานใหญ่ หรือ 00001">
                  <input id="tax_branch" name="tax_branch" type="text" maxLength={100} className="input" />
                </Field>
              </div>
              <Field label="ที่อยู่ตามใบกำกับภาษี" htmlFor="tax_address">
                <textarea id="tax_address" name="tax_address" rows={3} maxLength={500} autoComplete="street-address" className="box-border w-full rounded-lg border border-edge bg-white px-3 py-2.5 text-sm text-ink" />
              </Field>
              <p className="text-[13px] text-muted">เจ้าหน้าที่จะจัดส่งใบกำกับภาษีให้ทางอีเมลหลังเข้าพัก</p>
            </div>
          </div>

          <label className="flex min-h-11 cursor-pointer items-start gap-2 border-t border-line pt-4 text-sm">
            <input type="checkbox" name="accept" required className="mt-0.5 size-[18px] shrink-0 accent-deep" />
            <span>ข้าพเจ้ารับทราบว่าการจองจะสมบูรณ์เมื่อชำระเงินและเจ้าหน้าที่ยืนยันแล้ว และยินยอมให้ใช้ชื่อ เบอร์โทร และอีเมลนี้เพื่อการจองและติดต่อเรื่องการเข้าพักครั้งนี้</span>
          </label>
          <Honeypot name={HONEYPOT_FIELD} />
          <Captcha siteKey={captchaSiteKey()} />
          <SubmitButton>จองและไปหน้าชำระเงิน</SubmitButton>
          <p className="text-[13px] text-muted">ระบบจะกันห้องไว้ {minutes} นาทีเพื่อรอการชำระเงินผ่าน PromptPay ไม่ต้องสมัครสมาชิก</p>
        </form>

        <aside data-reveal="right" data-reveal-delay={0.1} className="card order-first flex flex-col gap-3 overflow-hidden p-5 text-sm md:sticky md:top-4 md:order-none">
          {photos.length > 0 ? (
            <div className="relative -mx-5 -mt-5 mb-1 h-44 bg-tint">
              <PhotoButton images={photos} name={`${room.name} · ${hotel.name}`} />
            </div>
          ) : null}
          <h2 className="text-lg font-bold">{hotel.name}</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
            <dt className="text-muted">ห้อง</dt>
            <dd>{room.name}</dd>
            <dt className="text-muted">เข้าพัก</dt>
            <dd>{thaiDate(stay.checkIn)}</dd>
            <dt className="text-muted">ออก</dt>
            <dd>{thaiDate(stay.checkOut)}</dd>
            <dt className="text-muted">จำนวน</dt>
            <dd className="num">
              {units} ห้อง × {stay.nights} คืน
            </dd>
          </dl>
          <PriceSummary quote={quote} path={`/stay/${hotel.slug}/book`} keep={{ room: room.id, in: stay.checkIn, out: stay.checkOut, units, guests: stay.guests }} typed={typed} totalLabel="ยอดชำระ" />
          <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-line pt-3 text-[13px]">
            <dt className="text-muted">ราคาก่อน VAT</dt>
            <dd className="num text-right">{money(net)}</dd>
            <dt className="text-muted">VAT 7%</dt>
            <dd className="num text-right">{money(vat)}</dd>
          </dl>
          <p className="text-[13px] text-muted">ราคารวมภาษีมูลค่าเพิ่มแล้ว ยอดสุดท้ายคำนวณโดยระบบตอนกดจอง</p>
        </aside>
      </div>
    </main>
  );
}
