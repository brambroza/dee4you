import type { NextRequest } from 'next/server';
import { requireStaff } from '@/lib/auth';
import { EXPORT_COLUMNS, EXPORT_HEADER, exportRow, parseBookingFilter, type ExportBooking } from '@/lib/booking-export';
import { applyBookingFilter, bookingEmbeds, loadMemberIds } from '@/lib/booking-filter';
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
  const hotelColumns = 'name, province:provinces(name_th)';
  const columns = `${EXPORT_COLUMNS.replace(`hotel:hotels(${hotelColumns}), `, '')}, ${bookingEmbeds(filter, 'first_name, last_name, email, company_id, company:companies(name), group:groups(name)', hotelColumns)}`;
  const memberIds = await loadMemberIds(supabase, filter.term);

  const rows: ExportBooking[] = [];
  for (let offset = 0; offset < MAX_ROWS; offset += PAGE) {
    const query = applyBookingFilter(supabase.from('bookings').select(columns), filter, memberIds);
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
