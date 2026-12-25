import type { NextRequest } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { EXPORT_COLUMNS, EXPORT_HEADER, exportRow, parseBookingFilter, type ExportBooking } from '@/lib/booking-export';
import { toCsv } from '@/lib/csv';
import { bangkokToday } from '@/lib/format';

const PAGE = 1000;
const MAX_ROWS = 20_000;

/**
 * Download the bookings of the back office queue as CSV, with the same
 * filters as the list. Staff only.
 * @param request request with the filter parameters
 */
export async function GET(request: NextRequest): Promise<Response> {
  const { supabase } = await requireStaff();
  const filter = parseBookingFilter(Object.fromEntries(request.nextUrl.searchParams));
  const member = `member:members${filter.companyId ? '!inner' : ''}(first_name, last_name, email, company_id, company:companies(name), group:groups(name))`;
  const columns = `${filter.hotelTerm ? EXPORT_COLUMNS.replace('hotel:hotels(', 'hotel:hotels!inner(') : EXPORT_COLUMNS}, ${member}`;

  const rows: ExportBooking[] = [];
  for (let offset = 0; offset < MAX_ROWS; offset += PAGE) {
    let query = supabase.from('bookings').select(columns);
    if (filter.hotelTerm) query = query.ilike('hotel.name', `%${filter.hotelTerm}%`);
    if (filter.from) query = query.gte('check_in', filter.from);
    if (filter.to) query = query.lte('check_in', filter.to);
    if (filter.tab.statuses.length > 0) query = query.in('status', filter.tab.statuses);
    if (filter.term) query = query.or(`code.ilike.%${filter.term}%,guest_name.ilike.%${filter.term}%`);
    if (filter.companyId) query = query.eq('member.company_id', filter.companyId);
    const { data, error } = await query.order('created_at', { ascending: false }).order('id').range(offset, offset + PAGE - 1);
    if (error) return new Response('ส่งออกไม่สำเร็จ', { status: 500 });
    rows.push(...((data ?? []) as unknown as ExportBooking[]));
    if (!data || data.length < PAGE) break;
  }
  return new Response(toCsv(EXPORT_HEADER, rows.map(exportRow)), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="bookings-${filter.tab.key}-${bangkokToday()}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
