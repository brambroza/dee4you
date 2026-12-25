import type { Metadata } from 'next';
import { bangkokToday } from '@/lib/format';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ImageManager } from '@/components/image-manager';
import { RoomBlocks, type RoomBlock } from '@/components/room-blocks';
import { RatePlans } from '@/components/rate-plans';
import { SubmitButton } from '@/components/submit-button';
import { MarkupForm } from '@/components/markup-form';
import { Field, Notice } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { baht } from '@/lib/format';
import { amountLabel, pickMarkup, toAmount, withMarkup } from '@/lib/price-rules';
import type { RatePlan } from '@/lib/pricing';
import { addRoomBlock, deleteRoomBlock, deleteImage, deleteRate, moveImage, saveRate, saveRoom, uploadImage } from '../../../../actions';
import { saveMarkup, saveRoomCost } from '../../../../pricing/actions';

export const metadata: Metadata = { title: 'ห้องพัก' };

const DAYS = [
  ['mon', 'จันทร์'],
  ['tue', 'อังคาร'],
  ['wed', 'พุธ'],
  ['thu', 'พฤหัสบดี'],
  ['fri', 'ศุกร์'],
  ['sat', 'เสาร์'],
  ['sun', 'อาทิตย์'],
] as const;

/**
 * Add or edit a room: details, the price of each weekday and photos.
 * @param props route params (hotel id, room id or "new") and search parameters (ok, error)
 */
export default async function AdminRoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; roomId: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { id, roomId } = await params;
  const query = await searchParams;
  const { supabase } = await requireStaff();
  const isNew = roomId === 'new';
  if (!/^\d{1,10}$/.test(id) || (!isNew && !/^\d{1,10}$/.test(roomId))) notFound();
  const hotelId = Number(id);

  const { data: hotel } = await supabase.from('hotels').select('id, name').eq('id', hotelId).maybeSingle();
  if (!hotel) notFound();
  const { data: room } = isNew
    ? { data: null }
    : await supabase
        .from('rooms')
        .select(
          'id, name, description, max_adults, max_children, total_units, is_active, room_images(id, path, sort_order), room_rates(id, valid_from, valid_to, mon, tue, wed, thu, fri, sat, sun)',
        )
        .eq('id', Number(roomId))
        .eq('hotel_id', hotelId)
        .maybeSingle();
  if (!isNew && !room) notFound();
  const today = bangkokToday();
  const { data: blockRows } = room
    ? await supabase.from('room_blocks').select('id, date_from, date_to, units, note').eq('room_id', room.id).gte('date_to', today).order('date_from').limit(200)
    : { data: [] };
  const [{ data: costRow }, { data: markupRows }] = room
    ? await Promise.all([
        supabase.from('room_costs').select('mon, tue, wed, thu, fri, sat, sun').eq('room_id', room.id).is('valid_from', null).maybeSingle(),
        supabase.from('price_markups').select('hotel_id, room_id, kind, value').or(`room_id.eq.${room.id},hotel_id.eq.${hotelId},and(hotel_id.is.null,room_id.is.null)`),
      ])
    : [{ data: null }, { data: [] }];
  const cost = costRow as Record<(typeof DAYS)[number][0], number> | null;
  const markups = (markupRows ?? []) as { hotel_id: number | null; room_id: number | null; kind: string; value: number }[];
  const amountOf = (row: (typeof markups)[number] | undefined) => (row ? toAmount(row.kind, row.value) : null);
  const roomMarkup = amountOf(markups.find((row) => row.room_id !== null));
  const hotelMarkup = amountOf(markups.find((row) => row.hotel_id !== null));
  const globalMarkup = amountOf(markups.find((row) => row.hotel_id === null && row.room_id === null));
  const applied = pickMarkup(roomMarkup, hotelMarkup, globalMarkup);
  const upper = pickMarkup(null, hotelMarkup, globalMarkup);
  const rates = (room?.room_rates ?? []) as RatePlan[];
  const base = rates.find((rate) => rate.valid_from === null);
  const dated = rates.filter((rate) => rate.valid_from !== null).sort((a, b) => ((a.valid_from ?? '') < (b.valid_from ?? '') ? -1 : 1));
  const images = [...((room?.room_images ?? []) as { id: number; path: string; sort_order: number }[])].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <main className="mx-auto flex max-w-[860px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href={`/admin/hotels/${hotelId}`}>← กลับไป {hotel.name}</Link>
      </nav>
      <h1 className="text-[28px] leading-tight font-bold">{isNew ? 'เพิ่มห้อง' : room?.name}</h1>
      <Notice ok={text(query.ok)} error={text(query.error)} />
      <form action={saveRoom} className="card flex flex-col gap-4 p-5">
        <input type="hidden" name="hotel_id" value={hotelId} />
        <input type="hidden" name="room_id" value={isNew ? '' : roomId} />
        <Field label="ชื่อห้อง" htmlFor="name">
          <input id="name" name="name" type="text" required maxLength={200} defaultValue={room?.name ?? ''} className="input" />
        </Field>
        <Field label="รายละเอียด" htmlFor="description">
          <textarea id="description" name="description" rows={3} maxLength={2000} defaultValue={room?.description ?? ''} className="input h-auto py-2" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="ผู้ใหญ่สูงสุด" htmlFor="max_adults">
            <input id="max_adults" name="max_adults" type="number" required min={1} max={50} defaultValue={room?.max_adults || 2} className="input num" />
          </Field>
          <Field label="เด็กสูงสุด" htmlFor="max_children">
            <input id="max_children" name="max_children" type="number" required min={0} max={50} defaultValue={room?.max_children ?? 0} className="input num" />
          </Field>
          <Field label="จำนวนห้องที่ขาย" htmlFor="total_units">
            <input id="total_units" name="total_units" type="number" required min={0} max={1000} defaultValue={room?.total_units ?? 1} className="input num" />
          </Field>
        </div>
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 font-semibold">ราคาขายปกติต่อคืน (บาท)</legend>
          <p className="text-[13px] text-muted">ใช้ในวันที่ยังไม่มีราคาทุน เมื่อกรอกราคาทุนด้านล่างแล้ว ราคาขายของวันนั้น = ราคาทุน + markup</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DAYS.map(([key, label]) => (
              <Field key={key} label={label} htmlFor={`price_${key}`}>
                <input id={`price_${key}`} name={`price_${key}`} type="number" required min={1} max={1000000} defaultValue={base?.[key] ?? ''} className="input num" />
              </Field>
            ))}
          </div>
        </fieldset>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={room?.is_active ?? true} /> เปิดขาย
        </label>
        <div>
          <SubmitButton>บันทึกห้อง</SubmitButton>
        </div>
      </form>
      {!isNew && room ? (
        <section id="cost" className="card flex flex-col gap-4 p-5" aria-labelledby="cost-title">
          <div>
            <h2 id="cost-title" className="text-lg font-bold">
              ราคาทุนและ markup
            </h2>
            <p className="text-sm text-muted">เจ้าหน้าที่เท่านั้นที่เห็นส่วนนี้ ลูกค้าเห็นเฉพาะราคาขาย</p>
          </div>
          <form action={saveRoomCost} className="flex flex-col gap-3">
            <input type="hidden" name="hotel_id" value={hotelId} />
            <input type="hidden" name="room_id" value={room.id} />
            <fieldset className="flex flex-col gap-3">
              <legend className="mb-2 font-semibold">ราคาทุนต่อคืน (บาท)</legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {DAYS.map(([key, label]) => (
                  <Field key={key} label={label} htmlFor={`cost_${key}`}>
                    <input id={`cost_${key}`} name={`cost_${key}`} type="number" min={0} max={1000000} defaultValue={cost?.[key] || ''} className="input num" />
                  </Field>
                ))}
              </div>
              <p className="text-[13px] text-muted">เว้นว่างหรือ 0 = วันนั้นยังไม่มีราคาทุน ใช้ราคาขายปกติ ล้างทุกช่องเพื่อกลับไปใช้ราคาขายปกติทั้งหมด</p>
            </fieldset>
            <div>
              <SubmitButton>บันทึกราคาทุน</SubmitButton>
            </div>
          </form>
          <div className="border-t border-line pt-4">
            <MarkupForm
              scope="room"
              hotelId={hotelId}
              roomId={room.id}
              back={`/admin/hotels/${hotelId}/rooms/${room.id}`}
              current={roomMarkup}
              inherited={`${upper.from === 'hotel' ? 'โรงแรม' : 'ค่ากลาง'} ${amountLabel(upper.amount)}`}
              save={saveMarkup}
            />
          </div>
          <div className="overflow-x-auto border-t border-line pt-4">
            <table className="tbl">
              <caption className="mb-2 text-left text-sm font-semibold">ราคาขายที่ลูกค้าเห็น (ก่อนส่วนลด ไม่รวมช่วงราคาพิเศษ)</caption>
              <thead>
                <tr>
                  <th scope="col">วัน</th>
                  <th scope="col" className="text-right!">
                    ทุน
                  </th>
                  <th scope="col" className="text-right!">
                    Markup
                  </th>
                  <th scope="col" className="text-right!">
                    ราคาขาย
                  </th>
                  <th scope="col" className="text-right!">
                    กำไร
                  </th>
                </tr>
              </thead>
              <tbody>
                {DAYS.map(([key, label]) => {
                  const dayCost = cost?.[key] || 0;
                  const sell = dayCost > 0 ? withMarkup(dayCost, applied.amount) : (base?.[key] ?? 0);
                  return (
                    <tr key={key}>
                      <th scope="row">{label}</th>
                      <td className="num text-right!">{dayCost > 0 ? baht(dayCost) : '-'}</td>
                      <td className="num text-right!">{dayCost > 0 ? amountLabel(applied.amount) : 'ราคาขายปกติ'}</td>
                      <td className="num text-right! font-semibold">{sell > 0 ? baht(sell) : '-'}</td>
                      <td className="num text-right!">{dayCost > 0 ? baht(sell - dayCost) : '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-sm">
            <Link href={`/admin/pricing?room=${room.id}#promotions`}>เพิ่มโปรโมชันสำหรับห้องนี้</Link>
          </p>
        </section>
      ) : null}
      {!isNew && room ? <RatePlans plans={dated} base={base} hotelId={hotelId} roomId={room.id} save={saveRate} remove={deleteRate} /> : null}
      {!isNew && room ? (
        <RoomBlocks blocks={(blockRows ?? []) as RoomBlock[]} totalUnits={room.total_units} hotelId={hotelId} roomId={room.id} today={today} add={addRoomBlock} remove={deleteRoomBlock} />
      ) : null}
      {!isNew && room ? <ImageManager images={images} upload={uploadImage} remove={deleteImage} move={moveImage} hotelId={hotelId} roomId={room.id} /> : null}
    </main>
  );
}
