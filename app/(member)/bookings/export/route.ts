import type { NextRequest } from 'next/server';
import { requireMember } from '@/lib/auth';
import { EXPORT_COLUMNS, EXPORT_HEADER, exportRow, type ExportBooking } from '@/lib/booking-export';
import { monthRange, toCsv } from '@/lib/csv';
import { STATUS, bangkokToday } from '@/lib/format';
import { likeTerm } from '@/lib/params';

const PAGE = 1000;
const MAX_ROWS = 20_000;

/**
 * Download bookings as CSV: the member's own, or the whole company for a
 * company admin (scope=company). Row level security limits what is read.
 * @param request request with scope, status, q and month (YYYY-MM, by booking date)
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { supabase, member } = await requireMember();
  const params = request.nextUrl.searchParams;
  const company = member.role === 'admin' && params.get('scope') === 'company';
  const status = (params.get('status') ?? '') in STATUS ? (params.get('status') as string) : '';
  const term = likeTerm((params.get('q') ?? '').slice(0, 60));
  const month = monthRange(params.get('month'));
  const columns = `${EXPORT_COLUMNS}, member:members(first_name, last_name, email, company:companies(name), group:groups(name))`;

  const rows: ExportBooking[] = [];
  for (let offset = 0; offset < MAX_ROWS; offset += PAGE) {
    let query = supabase.from('bookings').select(columns);
    if (!company) query = query.eq('member_id', member.id);
    if (status) query = query.eq('status', status);
    if (term) query = query.or(`code.ilike.%${term}%,guest_name.ilike.%${term}%`);
    if (month) query = query.gte('created_at', `${month.from}T00:00:00+07:00`).lt('created_at', `${month.to}T00:00:00+07:00`);
    const { data, error } = await query.order('created_at', { ascending: false }).order('id').range(offset, offset + PAGE - 1);
    if (error) return new Response('ส่งออกไม่สำเร็จ', { status: 500 });
    rows.push(...((data ?? []) as unknown as ExportBooking[]));
    if (!data || data.length < PAGE) break;
  }
  const name = `bookings-${company ? 'company' : 'mine'}-${month ? month.from.slice(0, 7) : bangkokToday()}.csv`;
  return new Response(toCsv(EXPORT_HEADER, rows.map(exportRow)), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' },
  });
}
