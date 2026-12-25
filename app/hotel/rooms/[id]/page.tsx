import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmButton } from '@/components/confirm-button';
import { RoomBlocks, type RoomBlock } from '@/components/room-blocks';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice } from '@/components/ui';
import { requireHotelUser } from '@/lib/auth';
import { baht, bangkokToday, thaiDate } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';
import { WEEKDAYS } from '@/lib/price-rules';
import { addBlock, deleteBlock, deleteCost, saveCost } from '../../actions';

export const metadata: Metadata = { title: 'ราคาทุนของห้อง' };

/** A cost plan of the room. */
type CostPlan = { id: number; valid_from: string | null; valid_to: string | null } & Record<(typeof WEEKDAYS)[number][0], number>;

/**
 * Seven inputs for the cost of each weekday.
 * @param props prefix of the input ids and the plan to prefill
 */
function CostInputs({ prefix, plan }: { prefix: string; plan?: CostPlan }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {WEEKDAYS.map(([key, label]) => (
        <Field key={key} label={label} htmlFor={`${prefix}_${key}`}>
          <input id={`${prefix}_${key}`} name={`cost_${key}`} type="number" inputMode="numeric" min={0} max={1000000} defaultValue={plan?.[key] || ''} className="input num" />
        </Field>
      ))}
    </div>
  );
}

/**
 * One room for the hotel: its normal cost, costs for date ranges and date blocks.
 * @param props route params (room id) and search parameters (ok, error)
 */
export default async function HotelRoomPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, ParamValue>> }) {
  const { id } = await params;
  const query = await searchParams;
  const { supabase, hotelUser } = await requireHotelUser();
  if (!/^\d{1,10}$/.test(id)) notFound();
  const today = bangkokToday();
  const { data: room } = await supabase
    .from('rooms')
    .select('id, name, total_units, is_active, max_adults, room_costs(id, valid_from, valid_to, mon, tue, wed, thu, fri, sat, sun)')
    .eq('id', Number(id))
    .eq('hotel_id', hotelUser.hotel_id)
    .maybeSingle();
  if (!room) notFound();
  const { data: blockRows } = await supabase.from('room_blocks').select('id, date_from, date_to, units, note').eq('room_id', room.id).gte('date_to', today).order('date_from').limit(200);
  const plans = (room.room_costs ?? []) as CostPlan[];
  const base = plans.find((plan) => plan.valid_from === null);
  const dated = plans.filter((plan) => plan.valid_from !== null).sort((a, b) => ((a.valid_from ?? '') < (b.valid_from ?? '') ? -1 : 1));

  return (
    <main className="mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href="/hotel">← กลับไปรายการห้อง</Link>
      </nav>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-[28px] leading-tight font-bold">{room.name}</h1>
        {room.is_active ? <Chip tone="ok">เปิดขาย {room.total_units} ห้อง</Chip> : <Chip tone="off">ปิดขาย</Chip>}
      </div>
      <Notice ok={text(query.ok)} error={text(query.error)} />

      <form id="cost" action={saveCost} className="card flex flex-col gap-4 p-5">
        <input type="hidden" name="room_id" value={room.id} />
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-lg font-bold">ราคาทุนปกติต่อคืน (บาท รวม VAT)</legend>
          <p className="text-sm text-muted">ราคาที่โรงแรมขายให้เราต่อ 1 ห้อง 1 คืน แยกตามวันเข้าพัก วันที่เว้นว่างถือว่ายังไม่มีราคาทุน</p>
          <CostInputs prefix="cost" plan={base} />
        </fieldset>
        <div>
          <ConfirmButton message="บันทึกราคาทุนนี้ใช่ไหม ราคาขายหน้าเว็บจะเปลี่ยนตามทันที การจองที่ทำไปแล้วไม่เปลี่ยน" className="btn">
            บันทึกราคาทุนปกติ
          </ConfirmButton>
        </div>
      </form>

      <section id="dated" className="card flex flex-col gap-4 p-5" aria-labelledby="dated-title">
        <div>
          <h2 id="dated-title" className="text-lg font-bold">
            ราคาทุนตามช่วงวัน ({dated.length})
          </h2>
          <p className="text-sm text-muted">สำหรับ high season หรือวันหยุดยาว ใช้แทนราคาทุนปกติเฉพาะคืนที่อยู่ในช่วง ช่วงวันของห้องเดียวกันซ้อนกันไม่ได้</p>
        </div>
        {dated.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">ช่วงคืนเข้าพัก</th>
                  {WEEKDAYS.map(([key, label]) => (
                    <th key={key} scope="col" className="text-right!">
                      {label.slice(0, 2)}
                    </th>
                  ))}
                  <th scope="col">
                    <span className="sr-only">จัดการ</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {dated.map((plan) => (
                  <tr key={plan.id}>
                    <th scope="row" className="whitespace-nowrap">
                      {thaiDate(plan.valid_from)} – {thaiDate(plan.valid_to)}
                      {(plan.valid_to ?? '') < today ? <span className="ml-2 text-[13px] font-normal text-muted">ผ่านไปแล้ว</span> : null}
                    </th>
                    {WEEKDAYS.map(([key]) => (
                      <td key={key} className="num text-right!">
                        {plan[key] > 0 ? baht(plan[key]) : '-'}
                      </td>
                    ))}
                    <td>
                      <form action={deleteCost}>
                        <input type="hidden" name="room_id" value={room.id} />
                        <input type="hidden" name="cost_id" value={plan.id} />
                        <ConfirmButton message={`ลบราคาทุนช่วง ${thaiDate(plan.valid_from)} ถึง ${thaiDate(plan.valid_to)} ใช่ไหม คืนในช่วงนี้จะกลับไปใช้ราคาทุนปกติทันที`}>
                          ลบ<span className="sr-only"> ช่วง {thaiDate(plan.valid_from)}</span>
                        </ConfirmButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        <form action={saveCost} className="flex flex-col gap-3 border-t border-line pt-4">
          <input type="hidden" name="room_id" value={room.id} />
          <h3 className="font-semibold">เพิ่มช่วงวัน</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="คืนเข้าพักตั้งแต่" htmlFor="valid_from">
              <input id="valid_from" name="valid_from" type="date" required min={today} className="input" />
            </Field>
            <Field label="ถึงคืนวันที่" htmlFor="valid_to">
              <input id="valid_to" name="valid_to" type="date" required min={today} className="input" />
            </Field>
          </div>
          <fieldset className="flex flex-col gap-2">
            <legend className="label">ราคาทุนต่อคืนในช่วงนี้ (บาท)</legend>
            <CostInputs prefix="dated" />
          </fieldset>
          <div>
            <ConfirmButton message="เพิ่มราคาทุนช่วงนี้ใช่ไหม ราคาขายของคืนในช่วงนี้จะเปลี่ยนตามทันที" className="btn">
              เพิ่มราคาทุนตามช่วงวัน
            </ConfirmButton>
          </div>
        </form>
      </section>

      <RoomBlocks blocks={(blockRows ?? []) as RoomBlock[]} totalUnits={room.total_units} hotelId={hotelUser.hotel_id} roomId={room.id} today={today} add={addBlock} remove={deleteBlock} />
    </main>
  );
}
