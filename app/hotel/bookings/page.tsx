import type { Metadata } from 'next';
import { PageHeader, Segments, StatusChip } from '@/components/ui';
import { requireHotelUser } from '@/lib/auth';
import { addDays, baht, bangkokToday, thaiDate, type BookingStatus } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';

export const metadata: Metadata = { title: 'การจองของโรงแรม' };

/** A confirmed stay as the hotel sees it. */
interface HotelBooking {
  id: number;
  code: string;
  status: BookingStatus;
  check_in: string;
  check_out: string;
  nights: number;
  units: number;
  adults: number;
  children: number;
  guest_name: string | null;
  guest_phone: string | null;
  room_name: string | null;
  cost_total: number | null;
}

const VIEWS = {
  coming: { label: 'กำลังจะมาถึง', from: 0, to: 365 },
  past: { label: '90 วันที่ผ่านมา', from: -90, to: -1 },
} as const;

/**
 * Confirmed bookings of the hotel, read only.
 * @param props search parameters (view: coming or past)
 */
export default async function HotelBookingsPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireHotelUser();
  const view = text(params.view) === 'past' ? 'past' : 'coming';
  const today = bangkokToday();
  const { data, error } = await supabase.rpc('hotel_bookings', { p_from: addDays(today, VIEWS[view].from), p_to: addDays(today, VIEWS[view].to) });
  const rows = [...((data ?? []) as HotelBooking[])];
  if (view === 'past') rows.reverse();

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="การจองของโรงแรม" subtitle="เฉพาะการจองที่เจ้าหน้าที่ยืนยันแล้ว ดูได้อย่างเดียว ถ้าต้องการแก้ไขหรือยกเลิก กรุณาติดต่อเจ้าหน้าที่" />
      <Segments items={(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((key) => ({ label: VIEWS[key].label, href: `/hotel/bookings?view=${key}`, current: key === view }))} />
      {error ? (
        <div role="alert" className="card p-6 text-warn">
          โหลดรายการจองไม่ได้ กรุณาลองใหม่
        </div>
      ) : rows.length === 0 ? (
        <div className="card p-6 text-muted">{view === 'coming' ? 'ยังไม่มีการจองที่กำลังจะมาถึง' : 'ไม่มีการจองในช่วง 90 วันที่ผ่านมา'}</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="tbl tbl-cards">
            <thead>
              <tr>
                <th scope="col">เลขที่จอง</th>
                <th scope="col">ผู้เข้าพัก</th>
                <th scope="col">ห้อง</th>
                <th scope="col">เข้าพัก</th>
                <th scope="col">ออก</th>
                <th scope="col" className="text-right!">
                  ห้อง × คืน
                </th>
                <th scope="col" className="text-right!">
                  ยอดราคาทุน
                </th>
                <th scope="col">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <th scope="row" className="num whitespace-nowrap">
                    {row.code}
                  </th>
                  <td data-label="ผู้เข้าพัก">
                    {row.guest_name ?? '-'}
                    <span className="block text-[13px] text-muted">
                      {row.guest_phone ? `${row.guest_phone} · ` : ''}ผู้ใหญ่ {row.adults}
                      {row.children > 0 ? ` เด็ก ${row.children}` : ''}
                    </span>
                  </td>
                  <td data-label="ห้อง">{row.room_name ?? '-'}</td>
                  <td data-label="เข้าพัก" className="num whitespace-nowrap">{thaiDate(row.check_in)}</td>
                  <td data-label="ออก" className="num whitespace-nowrap">{thaiDate(row.check_out)}</td>
                  <td data-label="ห้อง × คืน" className="num text-right! whitespace-nowrap">
                    {row.units} × {row.nights}
                  </td>
                  <td data-label="ยอดราคาทุน" className="num text-right!">{row.cost_total ? baht(row.cost_total) : '-'}</td>
                  <td data-label="สถานะ">
                    <StatusChip status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-[13px] text-muted">ยอดราคาทุนคิดจากราคาทุนที่โรงแรมกรอกไว้ ณ วันที่ลูกค้าจอง แสดง - เมื่อการจองทำก่อนมีราคาทุน</p>
    </main>
  );
}
