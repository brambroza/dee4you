import type { Metadata } from 'next';
import Link from 'next/link';
import { ExpenseReportView } from '@/components/expense-report';
import { PrintButton } from '@/components/print-button';
import { Field } from '@/components/ui';
import { requireMember } from '@/lib/auth';
import { EXPORT_COLUMNS, sheetDateTime, type ExportBooking } from '@/lib/booking-export';
import { EXPENSE_GROUPS, EXPENSE_MAX_ROWS, EXPENSE_STATUSES, buildExpenseReport, parseExpenseFilter } from '@/lib/expense-report';
import { queryString, text, type ParamValue } from '@/lib/params';

export const metadata: Metadata = { title: 'รายงานสรุปค่าใช้จ่าย' };

const PAGE = 1000;
const GROUPS = ['member', 'hotel'] as const;

/**
 * Expense summary of a member: the member's own charged bookings, or those
 * of the whole company for a company admin (scope=company), ready to print
 * or save as PDF. Row level security limits what is read.
 * @param props search parameters (scope, from, to, group)
 */
export default async function MemberExpenseReportPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase, member } = await requireMember();
  const company = member.role === 'admin' && text(params.scope) === 'company';
  const filter = parseExpenseFilter(params, company ? GROUPS : ['hotel']);
  const columns = `${EXPORT_COLUMNS}, member:members(first_name, last_name, email, company:companies(name))`;

  const rows: ExportBooking[] = [];
  let failed = false;
  let truncated = false;
  for (let offset = 0; offset < EXPENSE_MAX_ROWS; offset += PAGE) {
    let query = supabase.from('bookings').select(columns).in('status', EXPENSE_STATUSES).gte('check_in', filter.from).lte('check_in', filter.to);
    if (!company) query = query.eq('member_id', member.id);
    const { data, error } = await query.order('check_in').order('id').range(offset, offset + PAGE - 1);
    if (error) {
      failed = true;
      break;
    }
    rows.push(...((data ?? []) as unknown as ExportBooking[]));
    if (!data || data.length < PAGE) break;
    truncated = offset + PAGE >= EXPENSE_MAX_ROWS;
  }
  const { data: own } = await supabase.from('companies').select('name').eq('id', member.company_id).maybeSingle();
  const who = `${member.first_name} ${member.last_name}`.trim();
  const scope = company ? `บริษัท ${own?.name ?? ''} · พนักงานทุกคน` : `${own?.name ? `บริษัท ${own.name} · ` : ''}การจองของ ${who}`;

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6 print:max-w-none print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/bookings${queryString({ scope: company ? 'company' : null })}`} className="text-sm">
          ← รายการจอง
        </Link>
        <PrintButton>พิมพ์ / บันทึกเป็น PDF</PrintButton>
      </div>
      <form method="get" className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end print:hidden">
        {company ? <input type="hidden" name="scope" value="company" /> : null}
        <Field label="เข้าพักตั้งแต่" htmlFor="from">
          <input id="from" name="from" type="date" required defaultValue={filter.from} className="input" />
        </Field>
        <Field label="เข้าพักถึง" htmlFor="to">
          <input id="to" name="to" type="date" required defaultValue={filter.to} className="input" />
        </Field>
        {company ? (
          <Field label="จัดกลุ่มตาม" htmlFor="group">
            <select id="group" name="group" defaultValue={filter.group} className="input">
              {GROUPS.map((key) => (
                <option key={key} value={key}>
                  {EXPENSE_GROUPS[key].label}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <span className="hidden sm:block" />
        )}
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
