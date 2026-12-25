import { saving } from '@/lib/price-rules';
import type { ReactNode } from 'react';
import { STATUS, baht, thaiDate, thaiDateTime, type BookingStatus } from '@/lib/format';
import { StatusChip } from './ui';

/** Booking with related names, as shown on a detail page. */
export interface BookingDetail {
  id: number;
  code: string;
  check_in: string;
  check_out: string;
  nights: number;
  units: number;
  adults: number;
  children: number;
  price_total: number;
  coupon_code: string | null;
  coupon_amount: number;
  booking_nights: { list_price: number | null }[];
  status: BookingStatus;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  cancel_note: string | null;
  created_at: string;
  checked_in_at: string | null;
  checked_out_at: string | null;
}

/** One status change. */
export interface BookingEvent {
  id: number;
  to_status: BookingStatus;
  note: string | null;
  created_at: string;
  staff_id: number | null;
  member_id: number | null;
}

/** Columns selected for BookingDetail. */
export const DETAIL_COLUMNS =
  'id, code, check_in, check_out, nights, units, adults, children, price_total, coupon_code, coupon_amount, booking_nights(list_price), status, guest_name, guest_email, guest_phone, cancel_note, created_at, member_id, checked_in_at, checked_out_at';

/**
 * Facts of one booking and its history.
 * @param props booking, names of the hotel/room/company, events and extra rows
 */
export function BookingFacts({
  booking,
  hotelName,
  roomName,
  extra,
  events,
}: {
  booking: BookingDetail;
  hotelName: string;
  roomName: string;
  extra?: { label: string; value: ReactNode }[];
  events: BookingEvent[];
}) {
  const rows: { label: string; value: ReactNode }[] = [
    { label: 'ที่พัก', value: hotelName },
    { label: 'ห้อง', value: roomName },
    { label: 'เข้าพัก', value: thaiDate(booking.check_in) },
    { label: 'ออก', value: thaiDate(booking.check_out) },
    { label: 'จำนวน', value: `${booking.units} ห้อง × ${booking.nights} คืน` },
    { label: 'ผู้เข้าพัก', value: booking.guest_name ?? '-' },
    { label: 'ผู้ใหญ่ / เด็ก', value: `${booking.adults} / ${booking.children}` },
    { label: 'เบอร์โทร', value: booking.guest_phone ?? '-' },
    ...(extra ?? []),
    { label: 'สร้างเมื่อ', value: thaiDateTime(booking.created_at) },
  ];
  if (booking.checked_in_at) rows.push({ label: 'เช็คอินเมื่อ', value: thaiDateTime(booking.checked_in_at) });
  if (booking.checked_out_at) rows.push({ label: 'เช็คเอาท์เมื่อ', value: thaiDateTime(booking.checked_out_at) });
  if (booking.cancel_note) rows.push({ label: 'หมายเหตุยกเลิก', value: booking.cancel_note });
  return (
    <div className="flex flex-col gap-6">
      <section className="card flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="num text-sm text-muted">{booking.code}</div>
          <StatusChip status={booking.status} />
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="text-muted">{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
        <SavingLines priceTotal={booking.price_total} couponAmount={booking.coupon_amount} couponCode={booking.coupon_code} nights={booking.booking_nights ?? []} />
        <div className="flex items-baseline justify-between gap-3 border-t border-line pt-4">
          <span className="font-semibold">ยอดรวม</span>
          <span className="num text-[28px] font-bold text-price">{baht(booking.price_total)} บาท</span>
        </div>
      </section>
      <section className="card p-5" aria-labelledby="history">
        <h2 id="history" className="mb-3 font-semibold">
          ประวัติ
        </h2>
        {events.length === 0 ? (
          <p className="text-sm text-muted">การจองนี้ย้ายมาจากระบบเดิม ไม่มีประวัติการเปลี่ยนสถานะ</p>
        ) : (
          <ol className="flex flex-col gap-2.5 text-sm">
            {events.map((event) => (
              <li key={event.id} className="flex gap-3">
                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-deep" />
                <span>
                  <span className="block">{STATUS[event.to_status]?.label ?? event.to_status}</span>
                  <span className="block text-[13px] text-muted">
                    {thaiDateTime(event.created_at)} · {event.staff_id ? 'เจ้าหน้าที่' : 'ผู้จอง'}
                    {event.note ? ` · ${event.note}` : ''}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

/**
 * Normal price and discounts of a booking, shown above its total. Renders
 * nothing when the booking saved nothing or predates discounts.
 * @param props amount to pay, coupon of the booking and its nights
 */
export function SavingLines({ priceTotal, couponAmount, couponCode, nights }: { priceTotal: number; couponAmount: number; couponCode: string | null; nights: { list_price: number | null }[] }) {
  const saved = saving(priceTotal, couponAmount, nights);
  if (saved.list === null || saved.discount + saved.coupon <= 0) return null;
  return (
    <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-line pt-4 text-sm">
      <dt className="text-muted">ราคาปกติ</dt>
      <dd className="num text-right">{baht(saved.list)}</dd>
      {saved.discount > 0 ? (
        <>
          <dt className="text-ok">ส่วนลด</dt>
          <dd className="num text-right text-ok">−{baht(saved.discount)}</dd>
        </>
      ) : null}
      {saved.coupon > 0 ? (
        <>
          <dt className="text-ok">โค้ด {couponCode ?? ''}</dt>
          <dd className="num text-right text-ok">−{baht(saved.coupon)}</dd>
        </>
      ) : null}
    </dl>
  );
}
