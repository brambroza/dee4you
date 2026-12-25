import type { Metadata } from 'next';
import Link from 'next/link';
import { BOOKING_COLUMNS, BookingTable, type BookingRow } from '@/components/booking-table';
import { Field, Notice, PageHeader, Pagination, Segments } from '@/components/ui';
import { requireMember } from '@/lib/auth';
import { STATUS } from '@/lib/format';
import { monthRange } from '@/lib/csv';
import { int, likeTerm, queryString, text, type ParamValue } from '@/lib/params';

export const metadata: Metadata = { title: 'รายการจอง' };

const PAGE_SIZE = 20;

/**
 * Booking list: own bookings, or the whole company for a company admin.
 * @param props search parameters (scope, status, q, month, page)
 */
export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase, member } = await requireMember();
  const isAdmin = member.role === 'admin';
  const scope = isAdmin && text(params.scope) === 'company' ? 'company' : 'mine';
  const status = text(params.status) in STATUS ? text(params.status) : '';
  const term = likeTerm(text(params.q, 60));
  const month = monthRange(text(params.month, 7));
  const page = int(params.page, 1, 1, 2000);

  let query = supabase
    .from('bookings')
    .select(`${BOOKING_COLUMNS}, member:members(first_name, last_name)`, { count: 'exact' });
  if (scope === 'mine') query = query.eq('member_id', member.id);
  if (status) query = query.eq('status', status);
  if (term) query = query.or(`code.ilike.%${term}%,guest_name.ilike.%${term}%`);
  if (month) query = query.gte('created_at', `${month.from}T00:00:00+07:00`).lt('created_at', `${month.to}T00:00:00+07:00`);
  const { data, count } = await query
    .order('created_at', { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const keep = { scope: scope === 'company' ? 'company' : null, status, q: text(params.q, 60), month: month ? month.from.slice(0, 7) : '' };

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6">
      <PageHeader title="รายการจอง">
        {isAdmin ? (
          <Segments
            items={[
              { label: 'ของฉัน', href: `/bookings${queryString({ status, q: keep.q, month: keep.month })}`, current: scope === 'mine' },
              { label: 'ทั้งองค์กร', href: `/bookings${queryString({ scope: 'company', status, q: keep.q, month: keep.month })}`, current: scope === 'company' },
            ]}
          />
        ) : null}
      </PageHeader>
      <Notice ok={text(params.ok)} error={text(params.error)} />
      <form method="get" className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
        {scope === 'company' ? <input type="hidden" name="scope" value="company" /> : null}
        <Field label="ค้นหา" htmlFor="q">
          <input id="q" name="q" type="search" defaultValue={keep.q} placeholder="เลขที่จอง หรือชื่อผู้เข้าพัก" className="input" />
        </Field>
        <Field label="สถานะ" htmlFor="status">
          <select id="status" name="status" defaultValue={status} className="input">
            <option value="">ทุกสถานะ</option>
            {Object.entries(STATUS).map(([key, value]) => (
              <option key={key} value={key}>
                {value.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="เดือนที่จอง" htmlFor="month">
          <input id="month" name="month" type="month" defaultValue={keep.month} className="input" />
        </Field>
        <button type="submit" className="btn-outline h-11">
          กรอง
        </button>
      </form>
      <p className="text-sm text-muted">
        พบ <span className="num font-semibold text-ink">{count ?? 0}</span> รายการ ·{' '}
        <a href={`/bookings/export${queryString(keep)}`} download className="underline">
          ส่งออก CSV
        </a>
        {' · '}
        <Link href={`/bookings/report${queryString({ scope: keep.scope })}`} className="underline">
          รายงานสรุปค่าใช้จ่าย (PDF)
        </Link>
      </p>
      <BookingTable rows={(data ?? []) as unknown as BookingRow[]} hrefBase="/bookings" />
      <Pagination page={page} pageSize={PAGE_SIZE} total={count ?? 0} path="/bookings" query={keep} />
    </main>
  );
}
