import type { SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { bangkokToday, thaiDate } from '@/lib/format';
import { one } from '@/lib/queries';
import { stayStep, type StayState } from '@/lib/stay';
import { StayPanel } from './stay-panel';

/**
 * Card at the top of the member home page when the member has a stay to
 * check in to or out of today. Renders nothing otherwise.
 * @param props Supabase client of the member, member id and the two server actions
 */
export async function StayToday({
  supabase,
  memberId,
  checkIn,
  checkOut,
}: {
  supabase: SupabaseClient;
  memberId: number;
  checkIn: (form: FormData) => Promise<void>;
  checkOut: (form: FormData) => Promise<void>;
}) {
  const today = bangkokToday();
  const { data } = await supabase
    .from('bookings')
    .select('id, code, status, check_in, check_out, checked_in_at, hotel:hotels(name), room:rooms(name)')
    .eq('member_id', memberId)
    .in('status', ['confirmed', 'checked_in'])
    .lte('check_in', today)
    .order('check_in', { ascending: false })
    .limit(20);
  const rows = ((data ?? []) as unknown as (StayState & { id: number; hotel: unknown; room: unknown })[])
    .map((row) => ({ row, step: stayStep(row, today) }))
    .filter((item) => item.step.mode !== null)
    .slice(0, 2);
  if (rows.length === 0) return null;
  return (
    <section aria-label="ที่พักของคุณวันนี้" className="flex flex-col gap-3">
      {rows.map(({ row, step }) => (
        <div key={row.id} className="card flex flex-col gap-3 border-2 border-deep p-5">
          <div>
            <p className="text-sm text-muted">{step.mode === 'in' ? 'คุณมีที่พักวันนี้' : 'คุณกำลังเข้าพัก'}</p>
            <h2 className="text-xl font-bold">{one(row.hotel as { name: string } | null)?.name ?? 'ที่พัก'}</h2>
            <p className="text-sm">
              {one(row.room as { name: string } | null)?.name ?? ''} · {thaiDate(row.check_in, false)} ถึง {thaiDate(row.check_out, false)} ·{' '}
              <Link href={`/bookings/${row.id}`} className="underline">
                ดูใบจอง
              </Link>
            </p>
          </div>
          <StayPanel bookingId={row.id} mode={step.mode as 'in' | 'out'} nightsLeft={step.nightsLeft} action={step.mode === 'in' ? checkIn : checkOut} />
        </div>
      ))}
    </section>
  );
}
