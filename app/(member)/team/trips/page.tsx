import type { Metadata } from 'next';
import Link from 'next/link';
import { TripOverview } from '@/components/trip-overview';
import { Notice, PageHeader } from '@/components/ui';
import { requireCompanyAdmin } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { parseBulkResult } from '@/lib/trips';

export const metadata: Metadata = { title: 'ทริปของเซล' };

/**
 * Company admin: travel windows and monthly rules of the whole company, and
 * a form to add one for many members at once.
 * @param props search parameters (ok, error, added, skipped, kind)
 */
export default async function TeamTripsPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase, member } = await requireCompanyAdmin();
  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href="/team?tab=members">← กลับไปรายชื่อพนักงาน</Link>
      </nav>
      <PageHeader title="ทริปของเซล" subtitle="ช่วงวันเดินทางและกติการายเดือนที่เปิดให้เซลจองได้ ของทั้งบริษัท" />
      <Notice ok={text(params.ok)} error={text(params.error)} />
      <TripOverview
        supabase={supabase}
        companyId={member.company_id}
        back="/team/trips"
        memberHref="/team/members"
        result={parseBulkResult(text(params.added), text(params.skipped), text(params.kind))}
      />
    </main>
  );
}
