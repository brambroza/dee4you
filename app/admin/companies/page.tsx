import type { Metadata } from 'next';
import Link from 'next/link';
import { Chip, Notice, PageHeader } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';

export const metadata: Metadata = { title: 'บริษัท' };

/**
 * Client companies with their head counts.
 * @param props search parameters (ok, error)
 */
export default async function AdminCompaniesPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const { data } = await supabase.from('companies').select('id, name, phone, is_active, members(count), groups(count)').order('name');
  const companies = (data ?? []) as unknown as {
    id: number;
    name: string;
    phone: string | null;
    is_active: boolean;
    members: { count: number }[];
    groups: { count: number }[];
  }[];
  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6">
      <PageHeader title="บริษัท" subtitle="บริษัทลูกค้า พนักงาน และผู้ที่เป็นแอดมินบริษัท">
        <Link href="/admin/companies/new" className="btn">
          เพิ่มบริษัท
        </Link>
      </PageHeader>
      <Notice ok={text(params.ok)} error={text(params.error)} />
      <div className="card overflow-x-auto">
        <table className="tbl tbl-cards md:min-w-[640px]">
          <thead>
            <tr>
              <th scope="col">บริษัท</th>
              <th scope="col">โทร</th>
              <th scope="col" className="text-right!">พนักงาน</th>
              <th scope="col" className="text-right!">กลุ่ม</th>
              <th scope="col">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id}>
                <th scope="row">
                  <Link href={`/admin/companies/${company.id}`}>{company.name}</Link>
                </th>
                <td data-label="โทร">{company.phone ?? '-'}</td>
                <td data-label="พนักงาน" className="num text-right!">{company.members[0]?.count ?? 0}</td>
                <td data-label="กลุ่ม" className="num text-right!">{company.groups[0]?.count ?? 0}</td>
                <td data-label="สถานะ">{company.is_active ? <Chip tone="ok">ใช้งาน</Chip> : <Chip tone="off">ปิด</Chip>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
