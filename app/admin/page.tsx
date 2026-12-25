import type { Metadata } from 'next';
import Link from 'next/link';
import { BOOKING_COLUMNS, BookingTable, type BookingRow } from '@/components/booking-table';
import { PageHeader } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { createAdminClient } from '@/lib/supabase/server';
import { addDays, baht, bangkokToday, thaiDate, thaiDateTime } from '@/lib/format';
import { SCHEDULER_HEALTH_TEXT, SCHEDULER_JOBS, schedulerHealth, schedulerProblems, type SchedulerJob } from '@/lib/scheduler';
import { queryString } from '@/lib/params';
import { setBookingStatus } from './actions';

export const metadata: Metadata = { title: 'ภาพรวม' };

interface CompanyMonth {
  company_id: number;
  company_name: string;
  bookings: number;
  amount: number;
}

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
 * Overview of the back office: what waits for staff today and how the month
 * is going per company.
 */
export default async function AdminHome() {
  const { supabase } = await requireStaff();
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
  const count = (status: string, checkIn?: string) => {
    const query = supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', status);
    return checkIn ? query.eq('check_in', checkIn) : query;
  };
  const [pending, arrivingToday, arrivingTomorrow, overdue, month, oldest] = await Promise.all([
    count('pending'),
    count('confirmed', today),
    count('confirmed', tomorrow),
    supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending').lte('check_in', tomorrow),
    supabase.rpc('staff_month_summary'),
    supabase
      .from('bookings')
      .select(`${BOOKING_COLUMNS}, member:members(first_name, last_name, company_id, company:companies(name))`)
      .eq('status', 'pending')
      .order('check_in')
      .order('created_at')
      .limit(5),
  ]);
  const companies = ((month.data ?? []) as CompanyMonth[]).map((row) => ({ ...row, bookings: Number(row.bookings), amount: Number(row.amount) }));
  const monthBookings = companies.reduce((sum, row) => sum + row.bookings, 0);
  const monthAmount = companies.reduce((sum, row) => sum + row.amount, 0);
  const top = Math.max(1, ...companies.map((row) => row.amount));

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
        <Tile label="จองเดือนนี้" value={baht(monthBookings)} note={`ยอดที่คิด ${baht(monthAmount)} บาท`} href="/admin/bookings?tab=all" />
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="next">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="next" className="text-lg font-bold">
            รอยืนยัน เข้าพักเร็วที่สุดก่อน
          </h2>
          <Link href="/admin/bookings">ดูคิวทั้งหมด</Link>
        </div>
        <BookingTable rows={(oldest.data ?? []) as unknown as BookingRow[]} hrefBase="/admin/bookings" showCompany confirm={setBookingStatus} />
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="by-company">
        <h2 id="by-company" className="text-lg font-bold">
          การจองเดือนนี้ แยกตามบริษัท
        </h2>
        {companies.length === 0 ? (
          <div className="card p-8 text-center text-muted">เดือนนี้ยังไม่มีการจอง</div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="tbl tbl-cards md:min-w-[640px]">
              <thead>
                <tr>
                  <th scope="col" className="w-[34%]">บริษัท</th>
                  <th scope="col" className="w-[12%] text-right!">รายการ</th>
                  <th scope="col" className="w-[18%] text-right! whitespace-nowrap">ยอดที่คิด (บาท)</th>
                  <th scope="col">
                    <span className="sr-only">สัดส่วน</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {companies.map((row) => (
                  <tr key={row.company_id}>
                    <th scope="row">
                      <Link href={`/admin/bookings${queryString({ tab: 'all', company: row.company_id })}`}>{row.company_name}</Link>
                    </th>
                    <td data-label="รายการ" className="num text-right!">{baht(row.bookings)}</td>
                    <td data-label="ยอดที่คิด (บาท)" className="num text-right!">{baht(row.amount)}</td>
                    <td data-label="" aria-hidden="true">
                      <div className="h-2.5 rounded-full bg-tint">
                        <div className="h-2.5 rounded-full bg-deep" style={{ width: `${Math.max(2, Math.round((row.amount / top) * 100))}%` }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
