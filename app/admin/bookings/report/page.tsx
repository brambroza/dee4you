import type { Metadata } from 'next';
import Link from 'next/link';
import { ExpenseReportView } from '@/components/expense-report';
import { PrintButton } from '@/components/print-button';
import { Field } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { EXPORT_COLUMNS, sheetDateTime, type ExportBooking } from '@/lib/booking-export';
import { EXPENSE_GROUPS, EXPENSE_MAX_ROWS, EXPENSE_STATUSES, buildExpenseReport, parseExpenseFilter } from '@/lib/expense-report';
import type { ParamValue } from '@/lib/params';

export const metadata: Metadata = { title: 'รายงานสรุปค่าใช้จ่าย' };

const PAGE = 1000;
const GROUPS = ['company', 'hotel'] as const;

/**
 * Expense summary of the back office: charged bookings by check-in date,
 * grouped by company or hotel, ready to print or save as PDF. Staff only.
 * @param props search parameters (from, to, company, hotel, group)
 */
export default async function AdminExpenseReportPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const filter = parseExpenseFilter(params, GROUPS);
  const member = `member:members${filter.companyId ? '!inner' : ''}(first_name, last_name, email, company_id, company:companies(name))`;
  const columns = `${filter.hotelTerm ? EXPORT_COLUMNS.replace('hotel:hotels(', 'hotel:hotels!inner(') : EXPORT_COLUMNS}, ${member}`;

  const rows: ExportBooking[] = [];
  let failed = false;
  let truncated = false;
  for (let offset = 0; offset < EXPENSE_MAX_ROWS; offset += PAGE) {
    let query = supabase.from('bookings').select(columns).in('status', EXPENSE_STATUSES).gte('check_in', filter.from).lte('check_in', filter.to);
    if (filter.hotelTerm) query = query.ilike('hotel.name', `%${filter.hotelTerm}%`);
    if (filter.companyId) query = query.eq('member.company_id', filter.companyId);
    const { data, error } = await query.order('check_in').order('id').range(offset, offset + PAGE - 1);
    if (error) {
      failed = true;
      break;
    }
    rows.push(...((data ?? []) as unknown as ExportBooking[]));
    if (!data || data.length < PAGE) break;
    truncated = offset + PAGE >= EXPENSE_MAX_ROWS;
  }
  const { data: companies } = await supabase.from('companies').select('id, name').order('name');
  const company = (companies ?? []).find((item) => item.id === filter.companyId);
  const scope = [company ? `บริษัท ${company.name}` : 'ทุกบริษัท', filter.rawHotel ? `โรงแรมที่ชื่อมีคำว่า "${filter.rawHotel}"` : 'ทุกโรงแรม'].join(' · ');

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6 print:max-w-none print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/admin/bookings" className="text-sm">
          ← การจองทั้งหมด
        </Link>
        <PrintButton>พิมพ์ / บันทึกเป็น PDF</PrintButton>
      </div>
      <form method="get" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr_1.3fr_1fr_auto] lg:items-end print:hidden">
        <Field label="เข้าพักตั้งแต่" htmlFor="from">
          <input id="from" name="from" type="date" required defaultValue={filter.from} className="input" />
        </Field>
        <Field label="เข้าพักถึง" htmlFor="to">
          <input id="to" name="to" type="date" required defaultValue={filter.to} className="input" />
        </Field>
        <Field label="บริษัท" htmlFor="company">
          <select id="company" name="company" defaultValue={filter.companyId || ''} className="input">
            <option value="">ทุกบริษัท</option>
            {(companies ?? []).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="โรงแรม" htmlFor="hotel">
          <input id="hotel" name="hotel" type="search" defaultValue={filter.rawHotel} placeholder="ชื่อโรงแรม" className="input" />
        </Field>
        <Field label="จัดกลุ่มตาม" htmlFor="group">
          <select id="group" name="group" defaultValue={filter.group} className="input">
            {GROUPS.map((key) => (
              <option key={key} value={key}>
                {EXPENSE_GROUPS[key].label}
              </option>
            ))}
          </select>
        </Field>
        <button type="submit" className="btn h-11">
          แสดงรายงาน
        </button>
      </form>
      {failed ? (
        <div role="alert" className="card p-6 text-warn">
          โหลดรายงานไม่ได้ กรุณาลองใหม่
        </div>
      ) : (
        <ExpenseReportView
          report={buildExpenseReport(rows, filter.group)}
          group={filter.group}
          from={filter.from}
          to={filter.to}
          scope={scope}
          madeAt={sheetDateTime(new Date().toISOString())}
          truncated={truncated}
        />
      )}
    </main>
  );
}
