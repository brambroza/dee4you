import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { Field, Notice } from '@/components/ui';
import { requireMember } from '@/lib/auth';
import { baht, thaiDate } from '@/lib/format';
import { messageFor } from '@/lib/messages';
import { int, parseStay, queryString, text, type ParamValue } from '@/lib/params';
import { PriceSummary } from '@/components/price-summary';
import { couponCode, parseQuote } from '@/lib/price-rules';
import { loadQuota } from '@/lib/queries';
import { createBooking } from '../../../actions';

export const metadata: Metadata = { title: 'ยืนยันการจอง' };

/**
 * Review a booking and fill in the guest before sending it.
 * @param props route params (slug) and search parameters (room, in, out, units, error)
 */
export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const { supabase, member } = await requireMember();
  const stay = parseStay(query);
  const roomId = int(query.room, 0, 0, 2_000_000_000);
  const units = int(query.units, 1, 1, 20);

  const { data: hotel } = await supabase.from('hotels').select('id, slug, name').eq('slug', slug.toLowerCase()).maybeSingle();
  if (!hotel || !roomId) notFound();
  const typed = text(query.coupon, 20).toUpperCase();
  const [roomResult, quoteResult, quota] = await Promise.all([
    supabase.from('rooms').select('id, name, max_adults, max_children').eq('id', roomId).eq('hotel_id', hotel.id).maybeSingle(),
    supabase.rpc('my_stay_quote', { p_room_id: roomId, p_check_in: stay.checkIn, p_check_out: stay.checkOut, p_units: units, p_coupon: couponCode(typed) || null }),
    loadQuota(supabase),
  ]);
  const room = roomResult.data;
  if (!room) notFound();
  const { quote, error: quoteError } = parseQuote(quoteResult.data);
  // A code that cannot be a code never reaches the database: say so here.
  if (quote && typed && !couponCode(typed)) quote.couponError = 'coupon/not-found';
  const total = quote?.total ?? 0;
  const after = quota ? quota.remaining - total : 0;
  const backHref = `/hotels/${hotel.slug}${queryString({ in: stay.checkIn, out: stay.checkOut, guests: stay.guests })}`;

  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href={backHref}>← กลับไปเลือกห้อง</Link>
      </nav>
      <h1 className="text-[28px] leading-tight font-bold">ยืนยันการจอง</h1>
      <Notice error={text(query.error)} />
      <div className="grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-start">
        <form action={createBooking} className="card flex flex-col gap-4 p-5">
          <input type="hidden" name="slug" value={hotel.slug} />
          <input type="hidden" name="room_id" value={room.id} />
          <input type="hidden" name="check_in" value={stay.checkIn} />
          <input type="hidden" name="check_out" value={stay.checkOut} />
          <input type="hidden" name="units" value={units} />
          <input type="hidden" name="coupon" value={quote?.couponCode ?? ''} />
          <h2 className="text-lg font-bold">ผู้เข้าพัก</h2>
          <Field label="ชื่อ-นามสกุล ผู้เข้าพัก" htmlFor="guest_name">
            <input
              id="guest_name"
              name="guest_name"
              type="text"
              required
              maxLength={200}
              autoComplete="name"
              defaultValue={`${member.first_name} ${member.last_name}`.trim()}
              className="input"
            />
          </Field>
          <Field label="เบอร์โทร" htmlFor="guest_phone">
            <input id="guest_phone" name="guest_phone" type="tel" maxLength={30} autoComplete="tel" inputMode="tel" className="input" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="ผู้ใหญ่" htmlFor="adults">
              <input id="adults" name="adults" type="number" min={1} max={Math.max(room.max_adults * units, 1)} defaultValue={Math.min(stay.guests, Math.max(room.max_adults * units, 1))} required className="input" />
            </Field>
            <Field label="เด็ก" htmlFor="children">
              <input id="children" name="children" type="number" min={0} max={room.max_children * units} defaultValue={0} required className="input" />
            </Field>
          </div>
          <SubmitButton>ส่งคำขอจอง</SubmitButton>
          <p className="text-[13px] text-muted">เจ้าหน้าที่จะยืนยันกลับ แล้วสถานะจะเปลี่ยนเป็น ยืนยันแล้ว</p>
        </form>

        <aside className="card order-first flex flex-col gap-3 p-5 text-sm md:sticky md:top-4 md:order-none">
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
          {quoteError ? (
            <p role="alert" className="rounded-lg bg-warn-bg px-3 py-2.5 text-[13px] text-warn">
              {messageFor(quoteError)}
            </p>
          ) : null}
          <PriceSummary quote={quote} path={`/hotels/${hotel.slug}/book`} keep={{ room: room.id, in: stay.checkIn, out: stay.checkOut, units, guests: stay.guests }} typed={typed} />
          {quota ? (
            <div className={`flex justify-between gap-3 rounded-lg px-3 py-2.5 text-[13px] ${after >= 0 ? 'bg-ok-bg text-ok' : 'bg-warn-bg text-warn'}`}>
              <span>โควต้าเดือนนี้หลังจอง</span>
              <span className="num font-bold">{baht(after)} บาท</span>
            </div>
          ) : null}
          <p className="text-[13px] text-muted">ราคาสุดท้ายคำนวณโดยระบบตอนส่งคำขอ</p>
        </aside>
      </div>
    </main>
  );
}
