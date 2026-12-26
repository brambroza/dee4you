import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TripOverview } from '@/components/trip-overview';
import { Notice, PageHeader } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { parseBulkResult } from '@/lib/trips';

export const metadata: Metadata = { title: 'ทริปของเซล' };

/**
 * Back office: travel windows and monthly rules of one company, and a form
 * to add one for many members at once.
 * @param props route params (company id) and search parameters (ok, error, added, skipped, kind)
 */
export default async function AdminCompanyTripsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { supabase } = await requireStaff();
  if (!/^\d{1,10}$/.test(id)) notFound();
  const companyId = Number(id);
  const { data: company } = await supabase.from('companies').select('id, name').eq('id', companyId).maybeSingle();
  if (!company) notFound();
  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href={`/admin/companies/${companyId}`}>← กลับไป {company.name}</Link>
      </nav>
      <PageHeader title="ทริปของเซล" subtitle={`ช่วงวันเดินทางและกติการายเดือนที่เปิดให้เซลจองได้ ของ ${company.name}`} />
      <Notice ok={text(query.ok)} error={text(query.error)} />
      <TripOverview
        supabase={supabase}
        companyId={companyId}
        back={`/admin/companies/${companyId}/trips`}
        memberHref={`/admin/companies/${companyId}/members`}
        result={parseBulkResult(text(query.added), text(query.skipped), text(query.kind))}
      />
    </main>
  );
}
