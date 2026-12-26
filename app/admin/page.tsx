import type { Metadata } from 'next';
import Link from 'next/link';
import { BOOKING_COLUMNS, BookingTable, type BookingRow } from '@/components/booking-table';
import { RankBars, ShareBar, StatCard } from '@/components/dashboard-stats';
import { MonthChart } from '@/components/month-chart';
import { PageHeader, Segments } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/server';
import { addDays, baht, bangkokToday, thaiDate, thaiDateTime } from '@/lib/format';
import { SCHEDULER_HEALTH_TEXT, SCHEDULER_JOBS, schedulerHealth, schedulerProblems, type SchedulerJob } from '@/lib/scheduler';
import { CHANNELS, CHANNEL_INFO, DASH_RANGES, DASH_RANGE_LABEL, dashRange, rangeDates, sumChannels, toDashboard } from '@/lib/dashboard';
import { queryString, text, type ParamValue } from '@/lib/params';
import { setBookingStatus } from './actions';

export const metadata: Metadata = { title: 'ภาพรวม' };

/**
 * One figure of the overview, linking to the list behind it.
 * @param props label, value, optional note and link
 */
function Tile({ label, value, note, href }: { label: string; value: string; note?: string; href: string }) {
  return (
    <Link href={href} className="card flex flex-col gap-1 p-4 text-ink hover:border-deep hover:text-ink">
      <span className="text-sm text-muted">{label}</span>
      <span className="num text-[28px] leading-tight font-bold">{value}</span>
      {note ? <span className="text-[13px] text-muted">{note}</span> : null}
    </Link>
  );
}

/** A public booking waiting for staff: a slip to check or a refund to make. */
interface PayRow {
  booking_id: number;
  booking: { code: string; guest_name: string | null; price_total: number } | { code: string; guest_name: string | null; price_total: number }[] | null;
}

/**
 * Overview of the back office: what waits for staff today, and charts of the
 * bookings by channel, company, salesperson and general customers.
 * @param props search parameters; "range" picks the period of the charts
 */
export default async function AdminHome({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const { supabase } = await requireStaff();
  const range = dashRange(text((await searchParams).range));
  // The scheduler does both every few minutes; doing them here too keeps this page exact.
  const service = createAdminClient();
  const [, , schedule] = await Promise.all([service.rpc('close_past_stays'), service.rpc('expire_unpaid_bookings'), service.rpc('scheduler_status')]);
  const jobs = (schedule.data ?? []) as SchedulerJob[];
  const jobProblems = schedulerProblems(jobs);
  const [slips, refunds] = await Promise.all([
    supabase.from('public_bookings').select('booking_id, submitted_at, booking:bookings(code, guest_name, price_total)').eq('payment_status', 'submitted').order('submitted_at').limit(10),
    supabase.from('public_bookings').select('booking_id, booking:bookings(code, guest_name, price_total)').eq('payment_status', 'refund_due').limit(10),
  ]);
  const payQueue = [
    ...((slips.data ?? []) as never as PayRow[]).map((row) => ({ ...row, kind: 'รอตรวจสลิป' })),
    ...((refunds.data ?? []) as never as PayRow[]).map((row) => ({ ...row, kind: 'รอคืนเงิน' })),
  ];
  const today = bangkokToday();
  const tomorrow = addDays(today, 1);
  const period = rangeDates(range, today);
  const count = (status: string, checkIn?: string) => {
    const query = supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', status);
    return checkIn ? query.eq('check_in', checkIn) : query;
  };
  const [pending, arrivingToday, arrivingTomorrow, overdue, stats, oldest] = await Promise.all([
    count('pending'),
    count('confirmed', today),
    count('confirmed', tomorrow),
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending').lte('check_in', tomorrow),
    supabase.rpc('staff_dashboard', { p_from: period.from, p_to: period.to }),
    supabase
      .from('bookings')
      .select(`${BOOKING_COLUMNS}, member:members(first_name, last_name, company_id, company:companies(name))`)
      .eq('status', 'pending')
      .order('check_in')
      .order('created_at')
      .limit(5),
  ]);
  const board = toDashboard(stats.data, today);
  const thisMonth = board.months.at(-1)?.total ?? { bookings: 0, amount: 0 };
  // Bookings without a known channel exist only in old data: show that series only when it has something.
  const channels = CHANNELS.filter((channel) => channel !== 'other' || board.current.other.bookings > 0 || board.months.some((point) => point.channels.other.bookings > 0));
  const now = sumChannels(board.current);
  const before = sumChannels(board.previous);
  const periodText = `${thaiDate(period.from)} ถึง ${thaiDate(period.to)}`;

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="ภาพรวม" subtitle={`วันนี้ ${thaiDate(today)}`} />
      {(overdue.count ?? 0) > 0 ? (
        <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
          มี {overdue.count} คำขอจองที่เข้าพักวันนี้หรือพรุ่งนี้ (หรือเลยวันเข้าพักแล้ว) แต่ยังไม่ได้ยืนยัน{' '}
          <Link href={`/admin/bookings${queryString({ tab: 'pending', to: tomorrow })}`} className="font-semibold text-warn underline">
            เปิดรายการ
          </Link>
        </div>
      ) : null}
      {payQueue.length > 0 ? (
        <section className="card flex flex-col gap-2 p-4" aria-labelledby="pay-queue">
          <h2 id="pay-queue" className="font-semibold">
            การชำระเงินของลูกค้าทั่วไปที่รอคุณ ({payQueue.length})
          </h2>
          <ul className="flex flex-col text-sm">
            {payQueue.map((row) => {
              const item = Array.isArray(row.booking) ? row.booking[0] : row.booking;
              return (
                <li key={`${row.kind}-${row.booking_id}`} className="flex flex-wrap items-center gap-x-3 border-t border-line py-1 first:border-t-0">
                  <span className={`chip ${row.kind === 'รอตรวจสลิป' ? 'bg-info-bg text-info' : 'bg-warn-bg text-warn'}`}>{row.kind}</span>
                  <Link href={`/admin/bookings/${row.booking_id}`} className="flex min-h-11 items-center">
                    {item?.code ?? row.booking_id}
                  </Link>
                  <span>{item?.guest_name ?? ''}</span>
                  <span className="num ml-auto">{baht(item?.price_total ?? 0)} บาท</span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="รอยืนยัน" value={baht(pending.count ?? 0)} note="คำขอจองทั้งหมดที่รออยู่" href="/admin/bookings" />
        <Tile label="เข้าพักวันนี้" value={baht(arrivingToday.count ?? 0)} note="ยืนยันแล้ว รอเช็คอิน" href={`/admin/bookings${queryString({ tab: 'confirmed', from: today, to: today })}`} />
        <Tile label="เข้าพักพรุ่งนี้" value={baht(arrivingTomorrow.count ?? 0)} note="ยืนยันแล้ว" href={`/admin/bookings${queryString({ tab: 'confirmed', from: tomorrow, to: tomorrow })}`} />
        <Tile label="จองเดือนนี้" value={baht(thisMonth.bookings)} note={`ยอดที่คิด ${baht(thisMonth.amount)} บาท`} href="/admin/bookings?tab=all" />
      </div>

      <section id="stats" className="flex scroll-mt-4 flex-col gap-4" aria-labelledby="stats-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="stats-title" className="text-lg font-bold">
              ยอดจอง
            </h2>
            <p className="text-sm text-muted">
              {periodText} · นับตามวันที่จอง ยอดที่คิดหักรายการยกเลิกแล้ว
            </p>
          </div>
          <Segments items={DASH_RANGES.map((item) => ({ label: DASH_RANGE_LABEL[item], href: `/admin${queryString({ range: item === 'month' ? null : item })}#stats`, current: item === range }))} />
        </div>
        {stats.error ? (
          <p role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
            โหลดตัวเลขสรุปไม่ได้ กรุณาลองใหม่
          </p>
        ) : null}
        <div className="grid gap-3 md:grid-cols-3">
          <StatCard title="ยอดรวมทุกช่องทาง" now={now} before={before} lead />
          <StatCard title={CHANNEL_INFO.company.label} channel="company" now={board.current.company} before={board.previous.company} />
          <StatCard title={CHANNEL_INFO.public.label} channel="public" now={board.current.public} before={board.previous.public} />
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          <div className="card flex flex-col gap-4 p-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h3 className="font-semibold">ยอดที่คิดรายเดือน 12 เดือนล่าสุด (บาท)</h3>
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-soft">
                {channels.map((channel) => (
                  <li key={channel} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${CHANNEL_INFO[channel].swatch}`} />
                    {CHANNEL_INFO[channel].label}
                  </li>
                ))}
              </ul>
            </div>
            <MonthChart months={board.months} channels={channels} />
          </div>
          <div className="card flex flex-col gap-4 p-5">
            <h3 className="font-semibold">สัดส่วนตามช่องทาง</h3>
            <ShareBar figures={board.current} channels={channels} />
          </div>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          <div className="card flex flex-col gap-4 p-5">
            <h3 className="font-semibold">แยกตามบริษัท</h3>
            <RankBars
              swatch={CHANNEL_INFO.company.swatch}
              empty="ช่วงนี้ยังไม่มีการจองจากบริษัท"
              rows={board.companies.slice(0, 8).map((row) => ({
                key: row.company_id,
                name: row.company_name,
                note: `พนักงานที่จอง ${baht(row.members)} คน`,
                href: `/admin/bookings${queryString({ tab: 'all', company: row.company_id })}`,
                amount: row.amount,
                bookings: row.bookings,
              }))}
            />
            {board.companies.length > 8 ? <p className="text-[13px] text-muted">แสดง 8 อันดับแรก จาก {board.companies.length} บริษัท</p> : null}
          </div>
          <div className="card flex flex-col gap-4 p-5">
            <h3 className="font-semibold">พนักงานขาย 10 อันดับแรก</h3>
            <RankBars
              swatch={CHANNEL_INFO.company.swatch}
              empty="ช่วงนี้ยังไม่มีการจองจากพนักงานขาย"
              rows={board.members.map((row) => ({ key: row.member_id, name: row.member_name, note: row.company_name, amount: row.amount, bookings: row.bookings }))}
            />
          </div>
          <div className="card flex flex-col gap-4 p-5">
            <h3 className="font-semibold">ลูกค้าทั่วไป: โรงแรมที่จองมากที่สุด</h3>
            <RankBars
              swatch={CHANNEL_INFO.public.swatch}
              empty="ช่วงนี้ยังไม่มีการจองจากลูกค้าทั่วไป"
              rows={board.publicHotels.map((row) => ({ key: row.hotel_id, name: row.hotel_name, amount: row.amount, bookings: row.bookings }))}
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="next">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="next" className="text-lg font-bold">
            รอยืนยัน เข้าพักเร็วที่สุดก่อน
          </h2>
          <Link href="/admin/bookings">ดูคิวทั้งหมด</Link>
        </div>
        <BookingTable rows={(oldest.data ?? []) as unknown as BookingRow[]} hrefBase="/admin/bookings" showCompany confirm={setBookingStatus} />
      </section>

      <section className="card flex flex-col gap-2 p-4" aria-labelledby="scheduler">
        <h2 id="scheduler" className="font-semibold">
          งานอัตโนมัติ
        </h2>
        {jobProblems.length > 0 ? (
          <p role="alert" className="text-sm text-warn">
            มีงานอัตโนมัติที่ไม่ทำงานตามรอบ กรุณาแจ้งผู้ดูแลระบบ
          </p>
        ) : null}
        <ul className="flex flex-col text-sm">
          {Object.entries(SCHEDULER_JOBS).map(([name, info]) => {
            const job = jobs.find((row) => row.job_name === name);
            const health = job ? schedulerHealth(job) : 'off';
            const good = health === 'ok' || health === 'waiting';
            return (
              <li key={name} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line py-2 first:border-t-0">
                <span>{info.label}</span>
                <span className="text-muted">{info.every}</span>
                <span className="ml-auto text-muted">{job?.last_run ? `ล่าสุด ${thaiDateTime(job.last_run)}` : ''}</span>
                <span className={`chip ${good ? 'bg-ok-bg text-ok' : 'bg-warn-bg text-warn'}`}>{job ? SCHEDULER_HEALTH_TEXT[health] : 'ยังไม่ได้ตั้ง'}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
