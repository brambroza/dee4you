import type { Metadata } from 'next';
import Link from 'next/link';
import { Chip, Field, Notice, PageHeader, Pagination } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { baht } from '@/lib/format';
import { int, likeTerm, text, type ParamValue } from '@/lib/params';
import { loadProvinces, one } from '@/lib/queries';

export const metadata: Metadata = { title: 'โรงแรม' };

const PAGE_SIZE = 25;

/**
 * Hotel list of the back office.
 * @param props search parameters (q, province, state, page)
 */
export default async function AdminHotelsPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const term = likeTerm(text(params.q, 60));
  const provinceId = int(params.province, 0, 0, 32000);
  const state = ['on', 'off'].includes(text(params.state)) ? text(params.state) : '';
  const page = int(params.page, 1, 1, 2000);

  let query = supabase
    .from('hotels')
    .select('id, slug, name, price_start, is_active, province:provinces(name_th), rooms(count), hotel_images(count)', { count: 'exact' });
  if (term) query = query.or(`name.ilike.%${term}%,slug.ilike.%${term}%`);
  if (provinceId) query = query.eq('province_id', provinceId);
  if (state) query = query.eq('is_active', state === 'on');
  const [list, provinces] = await Promise.all([
    query.order('name').range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1),
    loadProvinces(supabase),
  ]);
  const hotels = (list.data ?? []) as unknown as {
    id: number;
    slug: string;
    name: string;
    price_start: number;
    is_active: boolean;
    province: { name_th: string } | { name_th: string }[] | null;
    rooms: { count: number }[];
    hotel_images: { count: number }[];
  }[];

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6">
      <PageHeader title="โรงแรม" subtitle="ข้อมูลที่พัก ห้อง ราคา และรูป">
        <Link href="/admin/hotels/new" className="btn">
          เพิ่มโรงแรม
        </Link>
      </PageHeader>
      <Notice ok={text(params.ok)} error={text(params.error)} />
      <form method="get" className="grid gap-3 sm:grid-cols-[2fr_1.3fr_1fr_auto] sm:items-end">
        <Field label="ค้นหา" htmlFor="q">
          <input id="q" name="q" type="search" defaultValue={text(params.q, 60)} placeholder="ชื่อโรงแรม" className="input" />
        </Field>
        <Field label="จังหวัด" htmlFor="province">
          <select id="province" name="province" defaultValue={provinceId || ''} className="input">
            <option value="">ทุกจังหวัด</option>
            {provinces.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name_th}
              </option>
            ))}
          </select>
        </Field>
        <Field label="สถานะ" htmlFor="state">
          <select id="state" name="state" defaultValue={state} className="input">
            <option value="">ทั้งหมด</option>
            <option value="on">เปิดขาย</option>
            <option value="off">ปิด</option>
          </select>
        </Field>
        <button type="submit" className="btn-outline h-11">
          กรอง
        </button>
      </form>
      <p className="text-sm text-muted">
        พบ <span className="num font-semibold text-ink">{list.count ?? 0}</span> โรงแรม
      </p>
      <div className="card overflow-x-auto">
        <table className="tbl tbl-cards md:min-w-[760px]">
          <thead>
            <tr>
              <th scope="col">โรงแรม</th>
              <th scope="col">จังหวัด</th>
              <th scope="col" className="text-right!">ห้อง</th>
              <th scope="col" className="text-right!">รูป</th>
              <th scope="col" className="text-right! whitespace-nowrap">เริ่มต้น (บาท)</th>
              <th scope="col">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {hotels.map((hotel) => (
              <tr key={hotel.id}>
                <th scope="row">
                  <Link href={`/admin/hotels/${hotel.id}`}>{hotel.name}</Link>
                </th>
                <td data-label="จังหวัด">{one(hotel.province)?.name_th ?? '-'}</td>
                <td data-label="ห้อง" className="num text-right!">{hotel.rooms[0]?.count ?? 0}</td>
                <td data-label="รูป" className="num text-right!">{hotel.hotel_images[0]?.count ?? 0}</td>
                <td data-label="เริ่มต้น (บาท)" className="num text-right!">{baht(hotel.price_start)}</td>
                <td data-label="สถานะ">{hotel.is_active ? <Chip tone="ok">เปิดขาย</Chip> : <Chip tone="off">ปิด</Chip>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={list.count ?? 0}
        path="/admin/hotels"
        query={{ q: text(params.q, 60), province: provinceId || null, state }}
      />
    </main>
  );
}
