import type { ReactNode } from 'react';
import { ConfirmButton } from '@/components/confirm-button';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookingFacts, DETAIL_COLUMNS, type BookingDetail, type BookingEvent } from '@/components/booking-detail';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { baht, thaiDateTime } from '@/lib/format';
import { PAYMENT, type PaymentStatus } from '@/lib/payment-text';
import { margin } from '@/lib/price-rules';
import { slipUrl } from '@/lib/public-booking';
import { stayPhotoUrl } from '@/lib/stay-photo';
import { createAdminClient } from '@/lib/supabase/server';
import { text, type ParamValue } from '@/lib/params';
import { one } from '@/lib/queries';
import { setBookingStatus } from '../../actions';
import { reviewPayment } from '../../payment/actions';
import { TaxCard } from '@/components/tax-card';
import { TAX_COLUMNS, toTaxDocument } from '@/lib/tax';

export const metadata: Metadata = { title: 'รายละเอียดการจอง' };

/**
 * One booking in the back office with the actions allowed for its status.
 * @param props route params (id) and search parameters (ok, error)
 */
export default async function AdminBookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  if (!/^\d{1,10}$/.test(id)) notFound();
  const { supabase } = await requireStaff();
  const { data } = await supabase
    .from('bookings')
    .select(
      `${DETAIL_COLUMNS}, checkin_lat, checkin_lng, checkin_photo, checkout_lat, checkout_lng, checkout_photo, hotel:hotels(name, phone), room:rooms(name), owner:members(first_name, last_name, email, mobile, company:companies(name))`,
    )
    .eq('id', Number(id))
    .maybeSingle();
  if (!data) notFound();
  const booking = data as unknown as BookingDetail;
  const { data: events } = await supabase
    .from('booking_events')
    .select('id, to_status, note, created_at, staff_id, member_id')
    .eq('booking_id', booking.id)
    .order('id');
  const hotel = one(data.hotel as never as { name: string; phone: string | null } | null);
  const owner = one(
    data.owner as never as { first_name: string; last_name: string; email: string; mobile: string | null; company: { name: string } | { name: string }[] | null } | null,
  );
  const extra: { label: string; value: ReactNode }[] = [
    { label: 'โทรโรงแรม', value: hotel?.phone ?? '-' },
    { label: 'ผู้จอง', value: owner ? `${owner.first_name} ${owner.last_name}`.trim() || owner.email : 'ไม่พบในระบบใหม่' },
    { label: 'บริษัท', value: one(owner?.company)?.name ?? '-' },
    { label: 'ติดต่อผู้จอง', value: owner ? [owner.email, owner.mobile].filter(Boolean).join(' · ') : '-' },
  ];
  const stay = data as unknown as {
    checkin_lat: number | null;
    checkin_lng: number | null;
    checkin_photo: string | null;
    checkout_lat: number | null;
    checkout_lng: number | null;
    checkout_photo: string | null;
  };
  const admin = createAdminClient();
  const [inPhoto, outPhoto] = await Promise.all([stayPhotoUrl(admin, stay.checkin_photo), stayPhotoUrl(admin, stay.checkout_photo)]);
  /**
   * Row showing where and with which photo a stay step was recorded.
   * @param label row label
   * @param lat latitude, if any
   * @param lng longitude, if any
   * @param photo signed photo link, if any
   * @returns row, or nothing when the step has not happened
   */
  const stayRow = (label: string, done: string | null, lat: number | null, lng: number | null, photo: string | null) =>
    done
      ? [
          {
            label,
            value: (
              <span className="flex flex-wrap gap-x-3">
                {lat !== null && lng !== null ? (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`} target="_blank" rel="noopener noreferrer">
                    {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)} (เปิดแผนที่)
                  </a>
                ) : (
                  <span className="text-warn">ไม่มีพิกัด</span>
                )}
                {photo ? (
                  <a href={photo} target="_blank" rel="noopener noreferrer">
                    ดูรูป
                  </a>
                ) : null}
              </span>
            ),
          },
        ]
      : [];
  extra.push(
    ...stayRow('พิกัดเช็คอิน', booking.checked_in_at, stay.checkin_lat, stay.checkin_lng, inPhoto),
    ...stayRow('พิกัดเช็คเอาท์', booking.checked_out_at, stay.checkout_lat, stay.checkout_lng, outPhoto),
  );
  const { data: payRow } = await supabase
    .from('public_bookings')
    .select('payment_status, due_at, slip_path, submitted_at, paid_at, refunded_at, want_tax_invoice, tax_name, tax_id, tax_branch, tax_address')
    .eq('booking_id', booking.id)
    .maybeSingle();
  const pay = payRow as {
    payment_status: PaymentStatus;
    due_at: string;
    slip_path: string | null;
    submitted_at: string | null;
    paid_at: string | null;
    refunded_at: string | null;
    want_tax_invoice: boolean;
    tax_name: string | null;
    tax_id: string | null;
    tax_branch: string | null;
    tax_address: string | null;
  } | null;
  const slip = pay ? await slipUrl(admin, pay.slip_path) : null;
  // Cost of the nights still booked: nights cancelled later drop out of booking_nights.
  const [{ data: costRows }, { data: nightRows }] = await Promise.all([
    supabase.from('booking_night_costs').select('night, cost').eq('booking_id', booking.id),
    supabase.from('booking_nights').select('night').eq('booking_id', booking.id),
  ]);
  const kept = new Set(((nightRows ?? []) as { night: string }[]).map((row) => row.night));
  const costs = ((costRows ?? []) as { night: string; cost: number }[]).filter((row) => kept.has(row.night));
  const costTotal = costs.length > 0 && costs.length === kept.size ? costs.reduce((sum, row) => sum + Number(row.cost), 0) : null;
  const profit = margin(booking.price_total, costTotal);
  if (profit && costTotal !== null) {
    extra.push({ label: 'ราคาทุน', value: `${baht(costTotal)} บาท` }, { label: 'กำไร', value: `${baht(profit.profit)} บาท (${profit.percent}%)` });
  } else if (costs.length > 0) {
    extra.push({ label: 'ราคาทุน', value: 'มีราคาทุนไม่ครบทุกคืน' });
  }
  if (pay) {
    extra.splice(1, 3, { label: 'ช่องทาง', value: 'บุคคลทั่วไป (ไม่มีบัญชี)' }, { label: 'ติดต่อผู้จอง', value: [booking.guest_email, booking.guest_phone].filter(Boolean).join(' · ') || '-' });
    if (pay.want_tax_invoice) {
      extra.push({
        label: 'ขอใบกำกับภาษี',
        value: (
          <span className="block whitespace-pre-line">
            {[pay.tax_name, `เลขผู้เสียภาษี ${pay.tax_id ?? '-'}${pay.tax_branch ? ` สาขา ${pay.tax_branch}` : ''}`, pay.tax_address].filter(Boolean).join('\n')}
          </span>
        ),
      });
    }
  }
  const canCheckOut = booking.status === 'checked_in';
  const [{ data: taxRows }, { data: taxSettings }] = pay
    ? await Promise.all([
        supabase.from('tax_documents').select(TAX_COLUMNS).eq('booking_id', booking.id).order('id'),
        supabase.from('tax_settings').select('seller_name, seller_tax_id, seller_address').maybeSingle(),
      ])
    : [{ data: [] }, { data: null }];
  const taxDocuments = ((taxRows ?? []) as unknown as Record<string, unknown>[]).map(toTaxDocument);
  const sellerReady = Boolean(taxSettings?.seller_name && taxSettings.seller_tax_id && taxSettings.seller_address);
  // A public booking is confirmed by accepting its payment, not by the plain button.
  const canConfirm = booking.status === 'pending' && !pay;
  const canReview = Boolean(pay) && booking.status === 'pending' && (pay?.payment_status === 'awaiting' || pay?.payment_status === 'submitted');
  const canCheckIn = booking.status === 'confirmed';
  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href="/admin/bookings">← กลับไปรายการจอง</Link>
      </nav>
      <h1 className="text-[28px] leading-tight font-bold">รายละเอียดการจอง</h1>
      <Notice ok={text(query.ok)} error={text(query.error)} />
      <div className="grid gap-6 md:grid-cols-[1.5fr_1fr] md:items-start">
        <BookingFacts
          booking={booking}
          hotelName={hotel?.name ?? 'ที่พักปิดให้บริการแล้ว'}
          roomName={one(data.room as never as { name: string } | null)?.name ?? '-'}
          extra={extra}
          events={(events ?? []) as BookingEvent[]}
        />
        <div className="flex flex-col gap-4">
          {pay ? (
            <section className="card flex flex-col gap-3 p-5" aria-labelledby="payment">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="payment" className="font-semibold">
                  การชำระเงิน PromptPay
                </h2>
                <Chip tone={PAYMENT[pay.payment_status].tone}>{PAYMENT[pay.payment_status].label}</Chip>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-muted">ยอดที่ต้องได้รับ</dt>
                <dd className="num font-semibold">{baht(booking.price_total)} บาท</dd>
                {pay.payment_status === 'awaiting' ? (
                  <>
                    <dt className="text-muted">ครบกำหนดชำระ</dt>
                    <dd className="num">{thaiDateTime(pay.due_at)}</dd>
                  </>
                ) : null}
                {pay.submitted_at ? (
                  <>
                    <dt className="text-muted">แนบสลิปเมื่อ</dt>
                    <dd className="num">{thaiDateTime(pay.submitted_at)}</dd>
                  </>
                ) : null}
                {pay.paid_at ? (
                  <>
                    <dt className="text-muted">รับชำระเมื่อ</dt>
                    <dd className="num">{thaiDateTime(pay.paid_at)}</dd>
                  </>
                ) : null}
                {pay.refunded_at ? (
                  <>
                    <dt className="text-muted">คืนเงินเมื่อ</dt>
                    <dd className="num">{thaiDateTime(pay.refunded_at)}</dd>
                  </>
                ) : null}
              </dl>
              {slip ? (
                <a href={slip} target="_blank" rel="noopener noreferrer" className="self-start">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={slip} alt="สลิปการโอนเงินที่ลูกค้าแนบ กดเพื่อเปิดขนาดเต็ม" className="max-h-80 rounded-lg border border-line" />
                </a>
              ) : pay.payment_status === 'awaiting' || pay.payment_status === 'submitted' ? (
                <p className="text-sm text-muted">ลูกค้ายังไม่ได้แนบสลิป</p>
              ) : null}
              {canReview ? (
                <>
                  <form action={reviewPayment} className="flex flex-col gap-2 border-t border-line pt-3">
                    <input type="hidden" name="booking_id" value={booking.id} />
                    <input type="hidden" name="action" value="approve" />
                    <input type="hidden" name="note" value="" />
                    <p className="text-sm text-muted">ตรวจยอดเงินเข้าบัญชีให้ตรงกับสลิปก่อนกด ระบบจะยืนยันการจองและแจ้งลูกค้า</p>
                    <ConfirmButton message={`ได้รับเงิน ${baht(booking.price_total)} บาท ครบแล้วใช่ไหม`} className="btn">
                      รับชำระแล้ว ยืนยันการจอง
                    </ConfirmButton>
                  </form>
                  {pay.payment_status === 'submitted' ? (
                    <form action={reviewPayment} className="flex flex-col gap-2 border-t border-line pt-3">
                      <input type="hidden" name="booking_id" value={booking.id} />
                      <input type="hidden" name="action" value="reject" />
                      <Field label="เหตุผลที่สลิปไม่ผ่าน" htmlFor="reject-note">
                        <input id="reject-note" name="note" type="text" maxLength={300} className="input" />
                      </Field>
                      <SubmitButton className="btn-outline">สลิปไม่ผ่าน ให้แนบใหม่</SubmitButton>
                    </form>
                  ) : null}
                </>
              ) : null}
              {pay.payment_status === 'refund_due' ? (
                <form action={reviewPayment} className="flex flex-col gap-2 border-t border-line pt-3">
                  <input type="hidden" name="booking_id" value={booking.id} />
                  <input type="hidden" name="action" value="refunded" />
                  <Field label="หมายเหตุการคืนเงิน" htmlFor="refund-note" hint="เช่น วันที่โอนคืน ยอดที่คืน">
                    <input id="refund-note" name="note" type="text" maxLength={300} className="input" />
                  </Field>
                  <ConfirmButton message="โอนเงินคืนลูกค้าแล้วใช่ไหม" className="btn">
                    บันทึกว่าคืนเงินแล้ว
                  </ConfirmButton>
                </form>
              ) : null}
            </section>
          ) : null}
          {pay && (pay.want_tax_invoice || pay.payment_status === 'paid' || taxDocuments.length > 0) ? (
            <TaxCard bookingId={booking.id} paid={pay.payment_status === 'paid'} buyer={pay} documents={taxDocuments} sellerReady={sellerReady} />
          ) : null}
          {canConfirm || canCheckIn ? (
            <form action={setBookingStatus} className="card flex flex-col gap-3 p-5">
              <h2 className="font-semibold">{canConfirm ? 'ยืนยันการจอง' : 'บันทึกการเข้าพัก'}</h2>
              <p className="text-sm text-muted">
                {canConfirm ? 'ยืนยันหลังติดต่อโรงแรมแล้วว่ามีห้อง' : 'กดเมื่อผู้เข้าพักเช็คอินแล้ว'}
              </p>
              <input type="hidden" name="booking_id" value={booking.id} />
              <input type="hidden" name="status" value={canConfirm ? 'confirmed' : 'checked_in'} />
              <input type="hidden" name="note" value="" />
              <SubmitButton>{canConfirm ? 'ยืนยันการจอง' : 'เช็คอินแล้ว'}</SubmitButton>
            </form>
          ) : null}
          {canCancel ? (
            <form action={setBookingStatus} className="card flex flex-col gap-3 p-5">
              <h2 className="font-semibold">ยกเลิกการจอง</h2>
              <input type="hidden" name="booking_id" value={booking.id} />
              <Field label="ค่าปรับ" htmlFor="status" hint="ค่าปรับ 50% นับโควต้าครึ่งหนึ่ง, 100% นับเต็ม">
                <select id="status" name="status" defaultValue="cancelled" className="input">
                  <option value="cancelled">ไม่มีค่าปรับ (คืนโควต้า)</option>
                  <option value="cancelled_fee_50">ค่าปรับ 50%</option>
                  <option value="cancelled_fee_100">ค่าปรับ 100%</option>
                </select>
              </Field>
              <Field label="เหตุผล" htmlFor="note">
                <input id="note" name="note" type="text" maxLength={500} className="input" />
              </Field>
              <ConfirmButton message="ยกเลิกการจองนี้ใช่ไหม ยกเลิกแล้วกู้คืนไม่ได้">ยกเลิกการจอง</ConfirmButton>
            </form>
          ) : null}
          {canCheckOut ? (
            <form action={setBookingStatus} className="card flex flex-col gap-3 p-5">
              <h2 className="font-semibold">บันทึกการออก</h2>
              <p className="text-sm text-muted">กดเมื่อผู้เข้าพักออกแล้วแต่ไม่ได้เช็คเอาท์เอง</p>
              <input type="hidden" name="booking_id" value={booking.id} />
              <input type="hidden" name="status" value="checked_out" />
              <input type="hidden" name="note" value="" />
              <SubmitButton>เช็คเอาท์แล้ว</SubmitButton>
            </form>
          ) : null}
          {!canCancel && !canCheckIn && !canCheckOut && pay?.payment_status !== 'refund_due' ? <div className="card p-5 text-sm text-muted">การจองนี้ปิดแล้ว เปลี่ยนสถานะไม่ได้</div> : null}
        </div>
      </div>
    </main>
  );
}
