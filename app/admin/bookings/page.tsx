import type { Metadata } from 'next';
import Link from 'next/link';
import { BOOKING_COLUMNS, BookingTable, type BookingRow } from '@/components/booking-table';
import { Field, Notice, PageHeader, Pagination } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { BOOKING_TABS, parseBookingFilter } from '@/lib/booking-export';
import { int, queryString, text, type ParamValue } from '@/lib/params';
import { setBookingStatus } from '../actions';

export const metadata: Metadata = { title: 'การจอง' };

const PAGE_SIZE = 25;
const TABS = BOOKING_TABS;

/**
 * Booking queue of the back office, split by status.
 * @param props search parameters (tab, q, company, hotel, from, to, page)
 */
export default async function AdminBookingsPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const { tab, term, companyId, hotelTerm, from, to, rawTerm, rawHotel } = parseBookingFilter(params);
  const page = int(params.page, 1, 1, 5000);

  const memberEmbed = companyId
    ? 'member:members!inner(first_name, last_name, company_id, company:companies(name))'
    : 'member:members(first_name, last_name, company_id, company:companies(name))';
  const columns = hotelTerm ? BOOKING_COLUMNS.replace('hotel:hotels(', 'hotel:hotels!inner(') : BOOKING_COLUMNS;
  let query = supabase.from('bookings').select(`${columns}, ${memberEmbed}`, { count: 'exact' });
  if (hotelTerm) query = query.ilike('hotel.name', `%${hotelTerm}%`);
  if (from) query = query.gte('check_in', from);
  if (to) query = query.lte('check_in', to);
  if (tab.statuses.length > 0) query = query.in('status', tab.statuses);
  if (term) query = query.or(`code.ilike.%${term}%,guest_name.ilike.%${term}%`);
  if (companyId) query = query.eq('member.company_id', companyId);
  // The queue shows the oldest waiting request first; other tabs show the newest.
  const ordered = tab.key === 'pending' ? query.order('created_at', { ascending: true }) : query.order('created_at', { ascending: false });

  const [list, companies, ...counts] = await Promise.all([
    ordered.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1),
    supabase.from('companies').select('id, name').order('name'),
    ...TABS.slice(0, 4).map((item) => supabase.from('bookings').select('id', { count: 'exact', head: true }).in('status', item.statuses)),
  ]);
  const keep = { tab: tab.key, q: rawTerm, company: companyId || null, hotel: rawHotel, from, to };
  const filtered = Boolean(term || companyId || hotelTerm || from || to);

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6">
      <PageHeader title="การจอง" subtitle="ยืนยัน เช็คอิน หรือยกเลิกคำขอจองจากทุกบริษัท" />
      <Notice ok={text(params.ok)} error={text(params.error)} />
      <nav aria-label="สถานะ" className="flex flex-wrap gap-2">
        {TABS.map((item, index) => (
          <Link
            key={item.key}
            href={`/admin/bookings${queryString({ ...keep, tab: item.key })}`}
            aria-current={item.key === tab.key ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm ${item.key === tab.key ? 'border-deep bg-tint font-semibold text-deeper' : 'border-edge bg-white text-ink'}`}
          >
            {item.label}
            {index < 4 ? <span className="num text-[13px] text-muted">{counts[index]?.count ?? 0}</span> : null}
          </Link>
        ))}
      </nav>
      <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.2fr_1.2fr_1fr_1fr_auto] lg:items-end">
        <input type="hidden" name="tab" value={tab.key} />
        <Field label="ค้นหา" htmlFor="q">
          <input id="q" name="q" type="search" defaultValue={keep.q} placeholder="เลขที่จอง หรือชื่อผู้เข้าพัก" className="input" />
        </Field>
        <Field label="บริษัท" htmlFor="company">
          <select id="company" name="company" defaultValue={companyId || ''} className="input">
            <option value="">ทุกบริษัท</option>
            {(companies.data ?? []).map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="โรงแรม" htmlFor="hotel">
          <input id="hotel" name="hotel" type="search" defaultValue={keep.hotel} placeholder="ชื่อโรงแรม" className="input" />
        </Field>
        <Field label="เข้าพักตั้งแต่" htmlFor="from">
          <input id="from" name="from" type="date" defaultValue={from} className="input" />
        </Field>
        <Field label="เข้าพักถึง" htmlFor="to">
          <input id="to" name="to" type="date" defaultValue={to} className="input" />
        </Field>
        <button type="submit" className="btn-outline h-11">
          กรอง
        </button>
      </form>
      <p className="text-sm text-muted">
        พบ <span className="num font-semibold text-ink">{list.count ?? 0}</span> รายการ
        {filtered ? (
          <>
            {' · '}
            <Link href={`/admin/bookings${queryString({ tab: tab.key })}`} className="underline">
              ล้างตัวกรอง
            </Link>
          </>
        ) : null}
        {' · '}
        <a href={`/admin/bookings/export${queryString(keep)}`} download className="underline">
          ส่งออก CSV
        </a>
        {' · '}
        <Link href={`/admin/bookings/report${queryString({ company: companyId || null, hotel: rawHotel, from, to })}`} className="underline">
          รายงานสรุปค่าใช้จ่าย (PDF)
        </Link>
      </p>
      <BookingTable rows={(list.data ?? []) as unknown as BookingRow[]} hrefBase="/admin/bookings" showCompany confirm={setBookingStatus} confirmQuery={queryString({ ...keep, page: page > 1 ? page : null })} />
      <Pagination page={page} pageSize={PAGE_SIZE} total={list.count ?? 0} path="/admin/bookings" query={keep} />
    </main>
  );
}
