import type { Metadata } from 'next';
import Link from 'next/link';
import { BOOKING_COLUMNS, BookingTable, type BookingRow } from '@/components/booking-table';
import { Field, Notice, PageHeader, Pagination } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { BOOKING_TABS, parseBookingFilter } from '@/lib/booking-export';
import {
  PEOPLE_MAX_ROWS,
  PERSON_COLUMNS,
  applyBookingFilter,
  bookingEmbeds,
  bookingFilterQuery,
  loadMemberIds,
  summarisePeople,
  type PersonBooking,
  type PersonSummary,
} from '@/lib/booking-filter';
import { baht } from '@/lib/format';
import { int, queryString, text, type ParamValue } from '@/lib/params';
import { setBookingStatus } from '../actions';

export const metadata: Metadata = { title: 'การจอง' };

const PAGE_SIZE = 25;
const PEOPLE_PAGE = 1000;
const TABS = BOOKING_TABS;
const HOTEL_COLUMNS = 'name, province:provinces(name_th)';
const LIST_COLUMNS = BOOKING_COLUMNS.replace(`, hotel:hotels(${HOTEL_COLUMNS})`, '');
const KIND_LABEL: Record<PersonSummary['kind'], string> = { member: 'พนักงาน', public: 'ลูกค้าทั่วไป', other: 'ไม่มีบัญชีแล้ว' };

/**
 * Bookings added up per employee or public customer, each line linking to
 * the booking list of that person.
 * @param props lines, the filter parameters to keep in the links, and whether rows were cut off
 */
function PeopleTable({ people, keep, truncated }: { people: PersonSummary[]; keep: Record<string, string | number | null>; truncated: boolean }) {
  if (people.length === 0) return <div className="card p-8 text-center text-muted">ไม่มีรายการจอง</div>;
  return (
    <>
      {truncated ? (
        <p role="status" className="text-sm text-warn">
          รายการจองเกิน {PEOPLE_MAX_ROWS.toLocaleString('th-TH')} รายการ ยอดด้านล่างนับเฉพาะ {PEOPLE_MAX_ROWS.toLocaleString('th-TH')} รายการล่าสุด กรุณากรองช่วงวันที่ให้แคบลง
        </p>
      ) : null}
      <div className="card overflow-x-auto">
        <table className="tbl min-w-[720px]">
          <thead>
            <tr>
              <th scope="col" className="w-[30%]">ชื่อ</th>
              <th scope="col" className="w-[14%]">ประเภท</th>
              <th scope="col" className="w-[28%]">บริษัท / ติดต่อ</th>
              <th scope="col" className="w-[9%] text-right!">จอง</th>
              <th scope="col" className="w-[9%] text-right! whitespace-nowrap">ห้อง-คืน</th>
              <th scope="col" className="w-[10%] text-right! whitespace-nowrap">ยอดจอง (บาท)</th>
            </tr>
          </thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.key}>
                <th scope="row">
                  <Link href={`/admin/bookings${queryString({ ...keep, view: null, q: null, member: null, ...person.link })}`}>{person.name}</Link>
                </th>
                <td>{KIND_LABEL[person.kind]}</td>
                <td className="text-[13px] text-muted">{person.detail || '-'}</td>
                <td className="num text-right!">{person.bookings}</td>
                <td className="num text-right!">{baht(person.roomNights)}</td>
                <td className="num text-right!">{baht(person.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/**
 * Booking queue of the back office, split by status, as a list of bookings
 * or added up per employee / public customer.
 * @param props search parameters (tab, view, q, company, member, channel, hotel, date, from, to, page)
 */
export default async function AdminBookingsPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const filter = parseBookingFilter(params);
  const { tab, term, companyId, hotelTerm, from, to, rawHotel, memberId, channel, dateBy, view } = filter;
  const page = int(params.page, 1, 1, 5000);
  const memberIds = await loadMemberIds(supabase, term);
  const embeds = bookingEmbeds(filter, 'first_name, last_name, company_id, company:companies(name)', HOTEL_COLUMNS);

  let rows: BookingRow[] = [];
  let people: PersonSummary[] = [];
  let total = 0;
  let truncated = false;
  let failed = false;
  if (view === 'people') {
    const found: PersonBooking[] = [];
    for (let offset = 0; offset < PEOPLE_MAX_ROWS; offset += PEOPLE_PAGE) {
      const query = applyBookingFilter(supabase.from('bookings').select(`${PERSON_COLUMNS}, ${embeds}`), filter, memberIds);
      const { data, error } = await query.order('created_at', { ascending: false }).order('id').range(offset, offset + PEOPLE_PAGE - 1);
      if (error) {
        failed = true;
        break;
      }
      found.push(...((data ?? []) as unknown as PersonBooking[]));
      if (!data || data.length < PEOPLE_PAGE) break;
      truncated = offset + PEOPLE_PAGE >= PEOPLE_MAX_ROWS;
    }
    people = summarisePeople(found);
    total = found.length;
  } else {
    const query = applyBookingFilter(supabase.from('bookings').select(`${LIST_COLUMNS}, ${embeds}`, { count: 'exact' }), filter, memberIds);
    // The queue shows the oldest waiting request first; other tabs show the newest.
    const list = await query.order('created_at', { ascending: tab.key === 'pending' }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
    failed = Boolean(list.error);
    rows = (list.data ?? []) as unknown as BookingRow[];
    total = list.count ?? 0;
  }

  const [companies, chosen, ...counts] = await Promise.all([
    supabase.from('companies').select('id, name').order('name'),
    memberId ? supabase.from('members').select('first_name, last_name, company:companies(name)').eq('id', memberId).maybeSingle() : Promise.resolve({ data: null }),
    ...TABS.slice(0, 4).map((item) => supabase.from('bookings').select('id', { count: 'exact', head: true }).in('status', item.statuses)),
  ]);
  const keep = bookingFilterQuery(filter);
  const filtered = Boolean(term || companyId || hotelTerm || from || to || memberId || channel !== 'all');
  const chosenMember = chosen.data as { first_name: string; last_name: string } | null;
  const chosenName = memberId ? (chosenMember ? `${chosenMember.first_name} ${chosenMember.last_name}`.trim() : `รหัส ${memberId}`) : '';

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
      <nav aria-label="มุมมอง" className="flex flex-wrap gap-2">
        {(
          [
            { key: 'list', label: 'รายการจอง' },
            { key: 'people', label: 'แยกตามรายชื่อ' },
          ] as const
        ).map((item) => (
          <Link
            key={item.key}
            href={`/admin/bookings${queryString({ ...keep, view: item.key === 'people' ? 'people' : null })}`}
            aria-current={item.key === view ? 'page' : undefined}
            className={`inline-flex min-h-11 items-center rounded-lg border px-4 text-sm ${item.key === view ? 'border-deep bg-tint font-semibold text-deeper' : 'border-edge bg-white text-ink'}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
        <input type="hidden" name="tab" value={tab.key} />
        {view === 'people' ? <input type="hidden" name="view" value="people" /> : null}
        {memberId ? <input type="hidden" name="member" value={memberId} /> : null}
        <Field label="ค้นหา" htmlFor="q">
          <input id="q" name="q" type="search" defaultValue={filter.rawTerm} placeholder="เลขที่จอง ชื่อลูกค้า/พนักงาน เบอร์โทร อีเมล" className="input" />
        </Field>
        <Field label="ผู้จอง" htmlFor="channel">
          <select id="channel" name="channel" defaultValue={channel} className="input">
            <option value="all">ทั้งหมด</option>
            <option value="member">พนักงานบริษัท</option>
            <option value="public">ลูกค้าทั่วไป</option>
          </select>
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
          <input id="hotel" name="hotel" type="search" defaultValue={rawHotel} placeholder="ชื่อโรงแรม" className="input" />
        </Field>
        <Field label="กรองวันที่ตาม" htmlFor="date">
          <select id="date" name="date" defaultValue={dateBy} className="input">
            <option value="stay">วันเข้าพัก</option>
            <option value="created">วันที่ทำรายการจอง</option>
          </select>
        </Field>
        <Field label="ตั้งแต่วันที่" htmlFor="from">
          <input id="from" name="from" type="date" defaultValue={from} className="input" />
        </Field>
        <Field label="ถึงวันที่" htmlFor="to">
          <input id="to" name="to" type="date" defaultValue={to} className="input" />
        </Field>
        <button type="submit" className="btn-outline h-11">
          กรอง
        </button>
      </form>
      {memberId ? (
        <p className="text-sm">
          กำลังดูเฉพาะพนักงาน <span className="font-semibold">{chosenName}</span>
          {' · '}
          <Link href={`/admin/bookings${queryString({ ...keep, member: null })}`} className="underline">
            ดูทุกคน
          </Link>
        </p>
      ) : null}
      <p className="text-sm text-muted">
        พบ <span className="num font-semibold text-ink">{total}</span> รายการ
        {view === 'people' ? (
          <>
            {' จาก '}
            <span className="num font-semibold text-ink">{people.length}</span> คน
          </>
        ) : null}
        {filtered ? (
          <>
            {' · '}
            <Link href={`/admin/bookings${queryString({ tab: tab.key, view: keep.view })}`} className="underline">
              ล้างตัวกรอง
            </Link>
          </>
        ) : null}
        {' · '}
        <a href={`/admin/bookings/export${queryString({ ...keep, view: null })}`} download className="underline">
          ส่งออก CSV
        </a>
        {' · '}
        <Link href={`/admin/bookings/report${queryString({ company: companyId || null, hotel: rawHotel, ...(dateBy === 'stay' ? { from, to } : {}) })}`} className="underline">
          รายงานสรุปค่าใช้จ่าย (PDF)
        </Link>
      </p>
      {failed ? (
        <div role="alert" className="card p-6 text-warn">
          โหลดรายการไม่ได้ กรุณาลองใหม่
        </div>
      ) : view === 'people' ? (
        <PeopleTable people={people} keep={keep} truncated={truncated} />
      ) : (
        <>
          <BookingTable rows={rows} hrefBase="/admin/bookings" showCompany confirm={setBookingStatus} confirmQuery={queryString({ ...keep, page: page > 1 ? page : null })} />
          <Pagination page={page} pageSize={PAGE_SIZE} total={total} path="/admin/bookings" query={keep} />
        </>
      )}
    </main>
  );
}
