import type { Metadata } from 'next';
import Link from 'next/link';
import { Chip, Notice, PageHeader } from '@/components/ui';
import { requireHotelUser } from '@/lib/auth';
import { baht, bangkokToday } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';
import { WEEKDAYS } from '@/lib/price-rules';

export const metadata: Metadata = { title: 'ห้องและราคาทุน' };

/** Room of the hotel with its cost plans and coming date blocks. */
interface RoomRow {
  id: number;
  name: string;
  total_units: number;
  is_active: boolean;
  room_costs: ({ valid_from: string | null; valid_to: string | null } & Record<(typeof WEEKDAYS)[number][0], number>)[];
  room_blocks: { date_to: string }[];
}

/**
 * Rooms of the hotel with the cost the hotel has keyed.
 * @param props search parameters (ok, error)
 */
export default async function HotelHomePage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase, hotelUser } = await requireHotelUser();
  const today = bangkokToday();
  const { data } = await supabase
    .from('rooms')
    .select('id, name, total_units, is_active, room_costs(valid_from, valid_to, mon, tue, wed, thu, fri, sat, sun), room_blocks(date_to)')
    .eq('hotel_id', hotelUser.hotel_id)
    .order('id');
  const rooms = (data ?? []) as unknown as RoomRow[];
  const missing = rooms.filter((room) => room.is_active && !room.room_costs.some((cost) => cost.valid_from === null)).length;

  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="ห้องและราคาทุน" subtitle="ราคาทุนคือราคาที่โรงแรมขายให้เราต่อห้องต่อคืน รวม VAT เมื่อบันทึกแล้วราคาขายหน้าเว็บจะเปลี่ยนตามทันที" />
      <Notice ok={text(params.ok)} error={text(params.error)} />
      {missing > 0 ? (
        <div role="status" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
          มี {missing} ห้องที่เปิดขายแต่ยังไม่ได้กรอกราคาทุน
        </div>
      ) : null}
      {rooms.length === 0 ? (
        <div className="card p-6 text-muted">โรงแรมนี้ยังไม่มีห้องในระบบ กรุณาติดต่อเจ้าหน้าที่</div>
      ) : (
        <ul className="flex flex-col gap-3">
          {rooms.map((room) => {
            const base = room.room_costs.find((cost) => cost.valid_from === null);
            const values = base ? WEEKDAYS.map(([key]) => base[key]).filter((value) => value > 0) : [];
            const dated = room.room_costs.filter((cost) => cost.valid_to !== null && cost.valid_to >= today).length;
            const blocks = room.room_blocks.filter((block) => block.date_to >= today).length;
            return (
              <li key={room.id} className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                <div className="min-w-0 grow">
                  <Link href={`/hotel/rooms/${room.id}`} className="text-lg font-bold">
                    {room.name}
                  </Link>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {room.is_active ? <Chip tone="ok">เปิดขาย {room.total_units} ห้อง</Chip> : <Chip tone="off">ปิดขาย</Chip>}
                    {dated > 0 ? <Chip tone="info">ราคาตามช่วงวัน {dated} ช่วง</Chip> : null}
                    {blocks > 0 ? <Chip tone="warn">ปิดห้อง {blocks} ช่วง</Chip> : null}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted">ราคาทุนปกติต่อคืน</div>
                  {values.length > 0 ? (
                    <div className="num text-xl font-bold">
                      {Math.min(...values) === Math.max(...values) ? baht(values[0]) : `${baht(Math.min(...values))} – ${baht(Math.max(...values))}`} บาท
                    </div>
                  ) : (
                    <div className="text-sm font-semibold text-warn">ยังไม่ได้กรอก</div>
                  )}
                </div>
                <Link href={`/hotel/rooms/${room.id}`} className="btn-outline">
                  แก้ไข<span className="sr-only"> {room.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
