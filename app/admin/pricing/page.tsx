import type { Metadata } from 'next';
import Link from 'next/link';
import { ConfirmButton } from '@/components/confirm-button';
import { MarkupForm } from '@/components/markup-form';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice, PageHeader } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { bangkokToday, thaiDate } from '@/lib/format';
import { int, text, type ParamValue } from '@/lib/params';
import { AUDIENCES, amountLabel, toAmount, type Audience } from '@/lib/price-rules';
import { addCoupon, addPromotion, deletePromotion, saveMarkup, setCouponActive, setPromotionActive } from './actions';

export const metadata: Metadata = { title: 'ราคาและส่วนลด' };

/** A promotion row with the names of its hotel and room. */
interface PromotionRow {
  id: number;
  name: string;
  date_from: string;
  date_to: string;
  kind: string;
  value: number;
  audience: Audience;
  is_active: boolean;
  hotel: { id: number; name: string } | null;
  room: { id: number; name: string; hotel: { id: number; name: string } | null } | null;
}

/** A coupon row. */
interface CouponRow {
  id: number;
  code: string;
  kind: string;
  value: number;
  audience: Audience;
  valid_from: string;
  valid_to: string;
  max_uses: number | null;
  min_total: number;
  note: string | null;
  is_active: boolean;
}

/**
 * Markup of the whole system, promotions and coupon codes.
 * @param props search parameters (ok, error, hotel and room to prefill a promotion)
 */
export default async function AdminPricingPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const today = bangkokToday();
  const forHotel = int(params.hotel, 0, 0, 2_000_000_000);
  const forRoom = int(params.room, 0, 0, 2_000_000_000);
  const [markup, overrides, promotions, coupons, hotels, uses, room] = await Promise.all([
    supabase.from('price_markups').select('kind, value').is('hotel_id', null).is('room_id', null).maybeSingle(),
    supabase.from('price_markups').select('id', { count: 'exact', head: true }).or('hotel_id.not.is.null,room_id.not.is.null'),
    supabase
      .from('promotions')
      .select('id, name, date_from, date_to, kind, value, audience, is_active, hotel:hotels(id, name), room:rooms(id, name, hotel:hotels(id, name))')
      .order('date_from', { ascending: false })
      .limit(200),
    supabase.from('coupons').select('id, code, kind, value, audience, valid_from, valid_to, max_uses, min_total, note, is_active').order('id', { ascending: false }).limit(200),
    supabase.from('hotels').select('id, name').eq('is_active', true).order('name').limit(1000),
    supabase.from('bookings').select('coupon_id').not('coupon_id', 'is', null).neq('status', 'cancelled').limit(10000),
    forRoom ? supabase.from('rooms').select('id, name, hotel_id').eq('id', forRoom).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const global = toAmount(markup.data?.kind, markup.data?.value);
  const used = new Map<number, number>();
  for (const row of (uses.data ?? []) as { coupon_id: number }[]) used.set(row.coupon_id, (used.get(row.coupon_id) ?? 0) + 1);
  const promoRows = (promotions.data ?? []) as unknown as PromotionRow[];
  const couponRows = (coupons.data ?? []) as CouponRow[];
  const hotelRows = (hotels.data ?? []) as { id: number; name: string }[];
  const lockedRoom = room.data as { id: number; name: string; hotel_id: number } | null;
  const lockedHotel = lockedRoom ? lockedRoom.hotel_id : forHotel;

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="ราคาและส่วนลด" subtitle="ราคาขาย = ราคาทุน + markup แล้วหักโปรโมชัน ส่วนลดบริษัท และโค้ดส่วนลด ตามลำดับ" />
      <Notice ok={text(params.ok)} error={text(params.error)} />

      <section className="card flex flex-col gap-3 p-5" aria-labelledby="markup">
        <h2 id="markup" className="text-lg font-bold">
          Markup กลาง
        </h2>
        <p className="text-sm text-muted">
          ใช้กับทุกห้องที่มีราคาทุนและไม่ได้ตั้ง markup ของโรงแรมหรือของห้องเอง ห้องที่ยังไม่มีราคาทุนขายราคาเดิมต่อไป ตั้งราคาทุนและ markup เฉพาะได้ที่หน้าโรงแรมและหน้าห้อง
          {overrides.count ? ` (ตอนนี้มี ${overrides.count} รายการที่ตั้งเฉพาะ)` : ''}
        </p>
        <MarkupForm scope="global" back="/admin/pricing" current={global} save={saveMarkup} />
      </section>

      <section className="card flex flex-col gap-4 p-5" aria-labelledby="promotions">
        <h2 id="promotions" className="text-lg font-bold">
          โปรโมชันตามช่วงวัน ({promoRows.length})
        </h2>
        <p className="text-sm text-muted">ลดราคาคืนที่อยู่ในช่วงวันเข้าพักที่กำหนดโดยอัตโนมัติ ลูกค้าเห็นราคาเดิมขีดฆ่า ถ้าคืนหนึ่งตรงหลายโปรโมชัน ใช้อันที่ลดมากที่สุดอันเดียว</p>
        <form action={addPromotion} className="grid gap-3 rounded-lg border border-line p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="ชื่อโปรโมชัน" htmlFor="promo-name">
            <input id="promo-name" name="name" type="text" required maxLength={100} className="input" />
          </Field>
          {lockedRoom ? (
            <div>
              <span className="label">ใช้กับ</span>
              <input type="hidden" name="hotel_id" value={lockedRoom.hotel_id} />
              <input type="hidden" name="room_id" value={lockedRoom.id} />
              <p className="flex min-h-11 items-center text-sm">
                ห้อง {lockedRoom.name}
                <Link href="/admin/pricing#promotions" className="ml-2">
                  เปลี่ยน
                </Link>
              </p>
            </div>
          ) : (
            <Field label="ใช้กับ" htmlFor="promo-hotel" hint="โปรเฉพาะห้อง: กดจากหน้าห้อง">
              <select id="promo-hotel" name="hotel_id" defaultValue={lockedHotel || ''} className="input">
                <option value="">ทุกโรงแรม</option>
                {hotelRows.map((hotel) => (
                  <option key={hotel.id} value={hotel.id}>
                    {hotel.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="คืนเข้าพักตั้งแต่" htmlFor="promo-from">
            <input id="promo-from" name="date_from" type="date" required defaultValue={today} className="input" />
          </Field>
          <Field label="ถึงคืนวันที่" htmlFor="promo-to">
            <input id="promo-to" name="date_to" type="date" required defaultValue={today} className="input" />
          </Field>
          <Field label="ชนิดส่วนลด" htmlFor="promo-kind">
            <select id="promo-kind" name="kind" defaultValue="percent" className="input">
              <option value="percent">เปอร์เซ็นต์ (%) สูงสุด 90</option>
              <option value="baht">บาทต่อห้องต่อคืน</option>
            </select>
          </Field>
          <Field label="จำนวน" htmlFor="promo-value">
            <input id="promo-value" name="value" type="number" required min={1} max={1000000} className="input num" />
          </Field>
          <Field label="ช่องทาง" htmlFor="promo-audience">
            <select id="promo-audience" name="audience" defaultValue="all" className="input">
              {Object.entries(AUDIENCES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <div className="flex items-end">
            <SubmitButton>เพิ่มโปรโมชัน</SubmitButton>
          </div>
        </form>
        {promoRows.length === 0 ? (
          <p className="text-sm text-muted">ยังไม่มีโปรโมชัน</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">โปรโมชัน</th>
                  <th scope="col">ใช้กับ</th>
                  <th scope="col">คืนเข้าพัก</th>
                  <th scope="col" className="text-right!">
                    ลด
                  </th>
                  <th scope="col">ช่องทาง</th>
                  <th scope="col">สถานะ</th>
                  <th scope="col">
                    <span className="sr-only">จัดการ</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {promoRows.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">{row.name}</th>
                    <td>{row.room ? `${row.room.hotel?.name ?? ''} · ${row.room.name}` : (row.hotel?.name ?? 'ทุกโรงแรม')}</td>
                    <td className="num whitespace-nowrap">
                      {thaiDate(row.date_from)} – {thaiDate(row.date_to)}
                    </td>
                    <td className="num text-right!">{amountLabel(toAmount(row.kind, row.value))}</td>
                    <td>{AUDIENCES[row.audience]}</td>
                    <td>{!row.is_active ? <Chip tone="off">ปิด</Chip> : row.date_to < today ? <Chip tone="off">ผ่านไปแล้ว</Chip> : row.date_from > today ? <Chip tone="info">ยังไม่ถึง</Chip> : <Chip tone="ok">ใช้อยู่</Chip>}</td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <form action={setPromotionActive}>
                          <input type="hidden" name="id" value={row.id} />
                          <input type="hidden" name="active" value={row.is_active ? '' : 'on'} />
                          <button type="submit" className="btn-outline whitespace-nowrap">
                            {row.is_active ? 'ปิด' : 'เปิด'}
                            <span className="sr-only"> โปรโมชัน {row.name}</span>
                          </button>
                        </form>
                        <form action={deletePromotion}>
                          <input type="hidden" name="id" value={row.id} />
                          <ConfirmButton message={`ลบโปรโมชัน ${row.name} ใช่ไหม การจองที่ทำไปแล้วไม่เปลี่ยนราคา`}>
                            ลบ<span className="sr-only"> โปรโมชัน {row.name}</span>
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card flex flex-col gap-4 p-5" aria-labelledby="coupons">
        <h2 id="coupons" className="text-lg font-bold">
          โค้ดส่วนลด ({couponRows.length})
        </h2>
        <p className="text-sm text-muted">ลูกค้ากรอกโค้ดตอนจอง ส่วนลดคิดจากยอดรวมหลังหักโปรโมชันและส่วนลดบริษัทแล้ว ใช้ได้ 1 โค้ดต่อการจอง การจองที่ถูกยกเลิกแบบไม่มีค่าปรับคืนสิทธิ์โค้ด</p>
        <form action={addCoupon} className="grid gap-3 rounded-lg border border-line p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="โค้ด" htmlFor="coupon-code" hint="A-Z และ 0-9 จำนวน 4 ถึง 20 ตัว">
            <input id="coupon-code" name="code" type="text" required minLength={4} maxLength={20} pattern="[A-Za-z0-9]{4,20}" autoCapitalize="characters" className="input uppercase" />
          </Field>
          <Field label="ชนิดส่วนลด" htmlFor="coupon-kind">
            <select id="coupon-kind" name="kind" defaultValue="percent" className="input">
              <option value="percent">เปอร์เซ็นต์ (%) สูงสุด 90</option>
              <option value="baht">บาทต่อการจอง</option>
            </select>
          </Field>
          <Field label="จำนวน" htmlFor="coupon-value">
            <input id="coupon-value" name="value" type="number" required min={1} max={1000000} className="input num" />
          </Field>
          <Field label="ช่องทาง" htmlFor="coupon-audience">
            <select id="coupon-audience" name="audience" defaultValue="all" className="input">
              {Object.entries(AUDIENCES).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="จองได้ตั้งแต่วันที่" htmlFor="coupon-from">
            <input id="coupon-from" name="valid_from" type="date" required defaultValue={today} className="input" />
          </Field>
          <Field label="ถึงวันที่" htmlFor="coupon-to">
            <input id="coupon-to" name="valid_to" type="date" required defaultValue={today} className="input" />
          </Field>
          <Field label="จำนวนครั้งที่ใช้ได้" htmlFor="coupon-max" hint="เว้นว่าง = ไม่จำกัด">
            <input id="coupon-max" name="max_uses" type="number" min={1} max={1000000} className="input num" />
          </Field>
          <Field label="ยอดจองขั้นต่ำ (บาท)" htmlFor="coupon-min">
            <input id="coupon-min" name="min_total" type="number" min={0} max={1000000} defaultValue={0} className="input num" />
          </Field>
          <div className="sm:col-span-2 lg:col-span-3">
            <Field label="หมายเหตุภายใน" htmlFor="coupon-note">
              <input id="coupon-note" name="note" type="text" maxLength={200} className="input" />
            </Field>
          </div>
          <div className="flex items-end">
            <SubmitButton>เพิ่มโค้ด</SubmitButton>
          </div>
        </form>
        {couponRows.length === 0 ? (
          <p className="text-sm text-muted">ยังไม่มีโค้ดส่วนลด</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">โค้ด</th>
                  <th scope="col" className="text-right!">
                    ลด
                  </th>
                  <th scope="col">ช่องทาง</th>
                  <th scope="col">ช่วงวันที่จอง</th>
                  <th scope="col" className="text-right!">
                    ใช้แล้ว
                  </th>
                  <th scope="col" className="text-right!">
                    ขั้นต่ำ
                  </th>
                  <th scope="col">สถานะ</th>
                  <th scope="col">
                    <span className="sr-only">จัดการ</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {couponRows.map((row) => {
                  const count = used.get(row.id) ?? 0;
                  return (
                    <tr key={row.id}>
                      <th scope="row">
                        <span className="num">{row.code}</span>
                        {row.note ? <span className="block text-[13px] font-normal text-muted">{row.note}</span> : null}
                      </th>
                      <td className="num text-right!">{amountLabel(toAmount(row.kind, row.value))}</td>
                      <td>{AUDIENCES[row.audience]}</td>
                      <td className="num whitespace-nowrap">
                        {thaiDate(row.valid_from)} – {thaiDate(row.valid_to)}
                      </td>
                      <td className="num text-right!">
                        {count}
                        {row.max_uses ? ` / ${row.max_uses}` : ''}
                      </td>
                      <td className="num text-right!">{row.min_total ? row.min_total.toLocaleString('th-TH') : '-'}</td>
                      <td>
                        {!row.is_active ? (
                          <Chip tone="off">ปิด</Chip>
                        ) : row.valid_to < today ? (
                          <Chip tone="off">หมดอายุ</Chip>
                        ) : row.max_uses && count >= row.max_uses ? (
                          <Chip tone="warn">ใช้ครบแล้ว</Chip>
                        ) : row.valid_from > today ? (
                          <Chip tone="info">ยังไม่เริ่ม</Chip>
                        ) : (
                          <Chip tone="ok">ใช้ได้</Chip>
                        )}
                      </td>
                      <td>
                        <form action={setCouponActive}>
                          <input type="hidden" name="id" value={row.id} />
                          <input type="hidden" name="active" value={row.is_active ? '' : 'on'} />
                          <button type="submit" className="btn-outline whitespace-nowrap">
                            {row.is_active ? 'ปิด' : 'เปิด'}
                            <span className="sr-only"> โค้ด {row.code}</span>
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
