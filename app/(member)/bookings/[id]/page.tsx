import { ConfirmButton } from '@/components/confirm-button';
import { PrintButton } from '@/components/print-button';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingFacts, DETAIL_COLUMNS, type BookingDetail, type BookingEvent } from '@/components/booking-detail';
import { Field, Notice } from '@/components/ui';
import { requireMember } from '@/lib/auth';
import { StayPanel } from '@/components/stay-panel';
import { baht, bangkokToday, thaiDate } from '@/lib/format';
import { nightRows, stayStep } from '@/lib/stay';
import { text, type ParamValue } from '@/lib/params';
import { one } from '@/lib/queries';
import { cancelBooking, cancelNights, checkIn, checkOut } from '../../actions';

export const metadata: Metadata = { title: 'รายละเอียดการจอง' };

/**
 * One booking with its history and, when allowed, a cancel form.
 * @param props route params (id) and search parameters (ok, error)
 */
export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  if (!/^\d{1,10}$/.test(id)) notFound();
  const { supabase, member } = await requireMember();
  const { data } = await supabase
    .from('bookings')
    .select(`${DETAIL_COLUMNS}, hotel:hotels(name, slug, phone, address, postcode, lat, lng, is_active, province:provinces(name_th), district:districts(name_th)), room:rooms(name), owner:members(first_name, last_name)`)
    .eq('id', Number(id))
    .maybeSingle();
  if (!data) notFound();
  const booking = data as unknown as BookingDetail & { member_id: number | null };
  const { data: events } = await supabase
    .from('booking_events')
    .select('id, to_status, note, created_at, staff_id, member_id')
    .eq('booking_id', booking.id)
    .order('id');
  const { data: storedNights } = await supabase.from('booking_nights').select('night, price').eq('booking_id', booking.id).order('night');
  const isOwner = booking.member_id === member.id;
  const nights = nightRows(booking, (storedNights ?? []) as { night: string; price: number }[]);
  const canCancelNights = isOwner && nights.length > 1 && nights.some((row) => row.canCancel);
  const step = isOwner ? stayStep(booking) : { mode: null, nightsLeft: 0 };
  const owner = one(data.owner as never as { first_name: string; last_name: string } | null);
  const hotel = one(
    data.hotel as never as {
      name: string;
      slug: string;
      phone: string | null;
      address: string | null;
      postcode: string | null;
      lat: number | null;
      lng: number | null;
      is_active: boolean;
      province: { name_th: string } | { name_th: string }[] | null;
      district: { name_th: string } | { name_th: string }[] | null;
    } | null,
  );
  const place = hotel ? [hotel.address, one(hotel.district)?.name_th, one(hotel.province)?.name_th, hotel.postcode].filter(Boolean).join(' ') : '';
  const mapQuery = hotel ? (hotel.lat !== null && hotel.lng !== null ? `${hotel.lat},${hotel.lng}` : `${hotel.name} ${place}`) : '';
  const extra = [
    ...(place ? [{ label: 'ที่อยู่', value: place }] : []),
    ...(hotel?.phone ? [{ label: 'โทรโรงแรม', value: <a href={`tel:${hotel.phone.replace(/[^0-9+]/g, '')}`}>{hotel.phone}</a> }] : []),
    ...(hotel
      ? [
          {
            label: 'แผนที่',
            value: (
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`} target="_blank" rel="noopener noreferrer">
                เปิดใน Google Maps
              </a>
            ),
          },
        ]
      : []),
    ...(owner ? [{ label: 'ผู้จอง', value: `${owner.first_name} ${owner.last_name}`.trim() }] : []),
  ];
  const canCancel =
    booking.member_id === member.id && (booking.status === 'pending' || booking.status === 'confirmed') && booking.check_in > bangkokToday();

  return (
    <main className="mx-auto flex max-w-[760px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm print:hidden">
        <Link href="/bookings">← กลับไปรายการจอง</Link>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] leading-tight font-bold">
          <span className="print:hidden">รายละเอียดการจอง</span>
          <span className="hidden print:inline">ใบจองห้องพัก · Hotel Fleet Card</span>
        </h1>
        <PrintButton>พิมพ์ใบจอง</PrintButton>
      </div>
      <div className="print:hidden">
        <Notice ok={text(query.ok)} error={text(query.error)} />
      </div>
      {step.mode ? (
        <section aria-labelledby="stay-title" className="card flex flex-col gap-3 border-2 border-deep p-5 print:hidden">
          <h2 id="stay-title" className="text-xl font-bold">
            {step.mode === 'in' ? 'ถึงที่พักแล้ว กดเช็คอิน' : 'ออกจากที่พัก กดเช็คเอาท์'}
          </h2>
          <StayPanel bookingId={booking.id} mode={step.mode} nightsLeft={step.nightsLeft} action={step.mode === 'in' ? checkIn : checkOut} />
        </section>
      ) : null}
      {booking.status === 'pending' ? (
        <p className="hidden text-sm print:block">การจองนี้ยังรอเจ้าหน้าที่ยืนยัน ยังใช้เป็นหลักฐานเข้าพักไม่ได้</p>
      ) : null}
      <BookingFacts
        booking={booking}
        hotelName={hotel?.name ?? 'ที่พักปิดให้บริการแล้ว'}
        roomName={one(data.room as never as { name: string } | null)?.name ?? '-'}
        extra={extra}
        events={(events ?? []) as BookingEvent[]}
      />
      {nights.length > 1 ? (
        <section id="nights" aria-labelledby="nights-title" className="card flex flex-col gap-3 p-5">
          <h2 id="nights-title" className="font-semibold">
            รายคืน
          </h2>
          <form action={cancelNights} className="flex flex-col gap-3">
            <input type="hidden" name="booking_id" value={booking.id} />
            <ul className="flex flex-col divide-y divide-line">
              {nights.map((row) => (
                <li key={row.night} className="flex min-h-11 items-center justify-between gap-3 py-1.5 text-sm">
                  {canCancelNights && row.canCancel ? (
                    <label className="flex min-h-11 grow items-center gap-2 print:hidden">
                      <input type="checkbox" name="nights" value={row.night} /> คืนวันที่ {thaiDate(row.night)}
                    </label>
                  ) : null}
                  <span className={canCancelNights && row.canCancel ? 'hidden print:inline' : ''}>คืนวันที่ {thaiDate(row.night)}</span>
                  <span className="num whitespace-nowrap">{baht(row.price)} บาท</span>
                </li>
              ))}
            </ul>
            {canCancelNights ? (
              <div className="flex flex-col gap-3 print:hidden">
                <p className="text-sm text-muted">
                  ติ๊กคืนที่ไม่ได้พักเพื่อยกเลิกเฉพาะคืนนั้น ไม่มีค่าปรับ โควต้าคืนทันที ยกเลิกได้จากคืนแรกหรือคืนสุดท้ายเข้ามา (คืนที่เหลือต้องต่อเนื่องกัน)
                </p>
                <Field label="เหตุผล (ไม่บังคับ)" htmlFor="nights-note">
                  <input id="nights-note" name="note" type="text" maxLength={300} className="input" />
                </Field>
                <div>
                  <ConfirmButton message="ยกเลิกคืนที่ติ๊กไว้ใช่ไหม ยกเลิกแล้วกู้คืนไม่ได้" className="btn-outline">
                    ยกเลิกคืนที่เลือก
                  </ConfirmButton>
                </div>
              </div>
            ) : null}
          </form>
        </section>
      ) : null}
      {canCancel ? (
        <form action={cancelBooking} className="card flex flex-col gap-3 p-5 print:hidden">
          <h2 className="font-semibold">ยกเลิกทั้งการจอง</h2>
          <p className="text-sm text-muted">ยกเลิกเองได้ก่อนวันเข้าพัก ไม่มีค่าปรับ และโควต้าจะคืนทันที</p>
          <input type="hidden" name="booking_id" value={booking.id} />
          <Field label="เหตุผล (ไม่บังคับ)" htmlFor="note">
            <input id="note" name="note" type="text" maxLength={500} className="input" />
          </Field>
          <div>
            <ConfirmButton message="ยกเลิกการจองนี้ใช่ไหม ยกเลิกแล้วกู้คืนไม่ได้">ยกเลิกการจองนี้</ConfirmButton>
          </div>
        </form>
      ) : null}
    </main>
  );
}
