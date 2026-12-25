import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SavingLines } from '@/components/booking-detail';
import { ConfirmButton } from '@/components/confirm-button';
import { PrintButton } from '@/components/print-button';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Notice, StatusChip } from '@/components/ui';
import { baht, thaiDate, thaiDateTime } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';
import { promptPayQr } from '@/lib/payment-qr';
import { PAYMENT, payStep } from '@/lib/payment-text';
import { maskPromptPay } from '@/lib/promptpay';
import { loadPublicBooking } from '@/lib/public-booking';
import { createAdminClient } from '@/lib/supabase/server';
import { TAX_SHORT } from '@/lib/tax';
import { cancelPublicBooking, uploadSlip } from '../../actions';

// The link holds the access token: keep it out of search engines and of the
// "Referer" header sent to other sites.
export const metadata: Metadata = { title: 'การจองของคุณ', robots: { index: false, follow: false }, referrer: 'no-referrer' };

/**
 * A public booking for whoever holds its link: pay by PromptPay, attach the
 * slip, follow the status.
 * @param props route params (id) and search parameters (t = access token, ok, error)
 */
export default async function PublicBookingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, ParamValue>> }) {
  const { id } = await params;
  const query = await searchParams;
  const token = text(query.t, 64);
  if (!/^\d{1,10}$/.test(id) || !/^[0-9a-f]{64}$/.test(token)) notFound();
  const admin = createAdminClient();
  await admin.rpc('expire_unpaid_bookings');
  const booking = await loadPublicBooking(admin, Number(id), token);
  if (!booking) notFound();
  const step = payStep(booking.payment, booking.status, booking.dueAt);
  const { data: settings } = await admin.from('payment_settings').select('promptpay_id, promptpay_name').maybeSingle();
  const payId = String(settings?.promptpay_id ?? '');
  const { data: taxRows } = await admin.from('tax_documents').select('id, kind, number, issue_date, total').eq('booking_id', booking.id).order('id');
  const taxDocuments = (taxRows ?? []) as { id: number; kind: 'invoice' | 'credit'; number: string; issue_date: string; total: number }[];
  const qr = step === 'pay' ? await promptPayQr(payId, booking.priceTotal) : null;
  const payment = PAYMENT[booking.payment];
  const rows: [string, string][] = [
    ['ที่พัก', booking.hotelName],
    ['ห้อง', booking.roomName],
    ['เข้าพัก', thaiDate(booking.checkIn)],
    ['ออก', thaiDate(booking.checkOut)],
    ['จำนวน', `${booking.units} ห้อง × ${booking.nights} คืน`],
    ['ผู้เข้าพัก', booking.guestName],
    ['ผู้ใหญ่ / เด็ก', `${booking.adults} / ${booking.children}`],
    ['ติดต่อ', `${booking.guestPhone} · ${booking.guestEmail}`],
  ];
  if (booking.wantTax) rows.push(['ใบกำกับภาษี', `ออกในนาม ${booking.taxName ?? '-'}`]);
  if (booking.hotelPhone && step === 'done') rows.push(['โทรที่พัก', booking.hotelPhone]);
  if (booking.cancelNote) rows.push(['หมายเหตุ', booking.cancelNote]);
  const hidden = (
    <>
      <input type="hidden" name="booking_id" value={booking.id} />
      <input type="hidden" name="token" value={token} />
    </>
  );

  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-6 px-4 py-6 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold">การจองของคุณ</h1>
          <div className="num text-sm text-muted">เลขที่จอง {booking.code}</div>
        </div>
        <PrintButton>พิมพ์</PrintButton>
      </div>
      <Notice ok={text(query.ok)} error={text(query.error)} />

      <div data-reveal-group="up" className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-start">
        <section className="card flex flex-col gap-4 p-5" aria-labelledby="facts">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="facts" className="font-semibold">
              รายละเอียด
            </h2>
            <span className="flex flex-wrap gap-1.5">
              <StatusChip status={booking.status} />
              <Chip tone={payment.tone}>{payment.label}</Chip>
            </span>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted">{label}</dt>
                <dd className="[overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
          <SavingLines priceTotal={booking.priceTotal} couponAmount={booking.couponAmount} couponCode={booking.couponCode} nights={booking.nightRows} />
          <div className="flex items-baseline justify-between gap-3 border-t border-line pt-4">
            <span className="font-semibold">ยอดรวม (รวม VAT)</span>
            <span className="num text-[28px] font-bold text-price">{baht(booking.priceTotal)} บาท</span>
          </div>
          {taxDocuments.length > 0 ? (
            <div className="flex flex-col gap-1 border-t border-line pt-4 print:hidden">
              <h3 className="text-sm font-semibold">เอกสารภาษี</h3>
              <ul className="flex flex-col gap-1 text-sm">
                {taxDocuments.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-baseline gap-x-3">
                    <Link href={`/stay/booking/${booking.id}/tax/${item.id}?t=${token}`} className="num font-semibold">
                      {TAX_SHORT[item.kind]} {item.number}
                    </Link>
                    <span className="text-muted">{thaiDate(item.issue_date)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <div className="flex flex-col gap-4 print:hidden">
          {step === 'pay' ? (
            <section className="card flex flex-col gap-4 p-5" aria-labelledby="pay">
              <h2 id="pay" className="font-semibold">
                ชำระเงินด้วย PromptPay
              </h2>
              {qr ? (
                <>
                  <div className="flex flex-col items-center gap-2 rounded-xl bg-tint p-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qr} alt={`QR PromptPay สำหรับชำระ ${baht(booking.priceTotal)} บาท`} width={240} height={240} className="rounded-lg bg-white" />
                    <div className="num text-xl font-bold">{baht(booking.priceTotal)} บาท</div>
                    <div className="text-center text-sm">
                      <div>ชื่อบัญชี {String(settings?.promptpay_name ?? '')}</div>
                      <div className="num text-muted">พร้อมเพย์ {maskPromptPay(payId)}</div>
                    </div>
                  </div>
                  <div className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
                    กรุณาชำระและแนบสลิปภายใน <span className="num font-semibold">{thaiDateTime(booking.dueAt)}</span> น. หลังจากนั้นระบบจะปล่อยห้อง
                  </div>
                  <ol className="list-decimal pl-5 text-sm">
                    <li>เปิดแอปธนาคาร เลือกสแกน QR แล้วสแกนรูปนี้</li>
                    <li>ตรวจชื่อบัญชีและยอดเงินให้ตรง แล้วยืนยันการโอน</li>
                    <li>บันทึกสลิป แล้วแนบด้านล่าง</li>
                  </ol>
                </>
              ) : (
                <p className="text-sm text-warn">ยังแสดง QR ไม่ได้ กรุณาติดต่อเจ้าหน้าที่</p>
              )}
              <SlipForm action={uploadSlip} hidden={hidden} label="แนบสลิปการโอนเงิน" />
            </section>
          ) : null}
          {step === 'wait' ? (
            <section className="card flex flex-col gap-3 p-5" aria-labelledby="wait">
              <h2 id="wait" className="font-semibold">
                ได้รับสลิปแล้ว รอเจ้าหน้าที่ตรวจ
              </h2>
              <p className="text-sm">เมื่อตรวจแล้วจะแจ้งผลทางอีเมล {booking.guestEmail} และสถานะในหน้านี้จะเปลี่ยนเป็น ยืนยันแล้ว ห้องยังถูกกันไว้ให้คุณ</p>
              {booking.slipsLeft > 0 ? (
                <details className="text-sm">
                  <summary className="flex min-h-11 cursor-pointer items-center text-deep">แนบสลิปผิด ต้องการแนบใหม่</summary>
                  <SlipForm action={uploadSlip} hidden={hidden} label="แนบสลิปใหม่แทนของเดิม" />
                </details>
              ) : null}
            </section>
          ) : null}
          {step === 'done' ? (
            <section className="card flex flex-col gap-2 p-5" aria-labelledby="done">
              <h2 id="done" className="font-semibold text-ok">
                ชำระเงินแล้ว การจองได้รับการยืนยัน
              </h2>
              <p className="text-sm">แสดงเลขที่จองและชื่อผู้เข้าพักที่เคาน์เตอร์ตอนเช็คอิน เก็บลิงก์หน้านี้หรือพิมพ์ไว้ได้</p>
            </section>
          ) : null}
          {step === 'closed' ? (
            <section className="card flex flex-col gap-2 p-5" aria-labelledby="closed">
              <h2 id="closed" className="font-semibold">
                {booking.payment === 'refund_due' ? 'การจองถูกยกเลิก รอคืนเงิน' : booking.payment === 'refunded' ? 'การจองถูกยกเลิก คืนเงินแล้ว' : booking.payment === 'expired' || booking.payment === 'awaiting' ? 'หมดเวลาชำระเงิน' : 'การจองนี้ปิดแล้ว'}
              </h2>
              <p className="text-sm">
                {booking.payment === 'refund_due'
                  ? 'เจ้าหน้าที่จะติดต่อเพื่อคืนเงินตามช่องทางที่ให้ไว้'
                  : booking.payment === 'expired' || booking.payment === 'awaiting'
                    ? 'ระบบปล่อยห้องแล้ว ถ้ายังต้องการเข้าพัก กรุณาจองใหม่ ถ้าโอนเงินไปแล้ว กรุณาติดต่อเจ้าหน้าที่พร้อมเลขที่จองนี้'
                    : 'ถ้ามีข้อสงสัย กรุณาติดต่อเจ้าหน้าที่พร้อมเลขที่จองนี้'}
              </p>
              {booking.hotelSlug ? (
                <Link href={`/stay/${booking.hotelSlug}`} className="btn-outline self-start">
                  จองที่พักนี้อีกครั้ง
                </Link>
              ) : null}
            </section>
          ) : null}
          {step === 'pay' ? (
            <form action={cancelPublicBooking} className="card flex flex-col gap-3 p-5">
              <h2 className="font-semibold">ไม่ต้องการห้องนี้แล้ว</h2>
              {hidden}
              <ConfirmButton message="ยกเลิกการจองนี้ใช่ไหม ยกเลิกแล้วกู้คืนไม่ได้">ยกเลิกการจองนี้</ConfirmButton>
              <p className="text-[13px] text-muted">ยกเลิกเองได้เฉพาะก่อนแนบสลิป หลังจากนั้นกรุณาติดต่อเจ้าหน้าที่</p>
            </form>
          ) : null}
          <p className="text-[13px] text-muted">ลิงก์ของหน้านี้ใช้เปิดการจองได้โดยไม่ต้องเข้าสู่ระบบ อย่าส่งต่อให้ผู้อื่น ถ้าทำลิงก์หาย ใช้เมนู ตรวจสอบการจอง</p>
        </div>
      </div>
    </main>
  );
}

/**
 * Form to attach a slip image.
 * @param props server action, hidden id and token fields, and the label of the file field
 */
function SlipForm({ action, hidden, label }: { action: (form: FormData) => Promise<void>; hidden: React.ReactNode; label: string }) {
  return (
    <form action={action} className="flex flex-col gap-3 border-t border-line pt-4">
      {hidden}
      <div>
        <label htmlFor="slip" className="label">
          {label} (JPG PNG WebP ไม่เกิน 8 MB)
        </label>
        <input id="slip" name="slip" type="file" accept="image/jpeg,image/png,image/webp" required className="block min-h-11 w-full text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border file:border-edge file:bg-white file:px-3 file:text-sm" />
      </div>
      <SubmitButton>ส่งสลิป</SubmitButton>
    </form>
  );
}
