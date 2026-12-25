import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MemberForm, type MemberFormValues } from '@/components/member-form';
import { TravelWindows } from '@/components/travel-windows';
import { Notice } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { saveStaffMember } from '../../../../actions';

export const metadata: Metadata = { title: 'พนักงาน' };

/**
 * Add or edit a member of any company from the back office.
 * @param props route params (company id, member id or "new") and search parameters (error)
 */
export default async function AdminMemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; memberId: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { id, memberId } = await params;
  const query = await searchParams;
  const { supabase } = await requireStaff();
  const isNew = memberId === 'new';
  if (!/^\d{1,10}$/.test(id) || (!isNew && !/^\d{1,10}$/.test(memberId))) notFound();
  const companyId = Number(id);

  const [company, groups] = await Promise.all([
    supabase.from('companies').select('id, name').eq('id', companyId).maybeSingle(),
    supabase.from('groups').select('id, name').eq('company_id', companyId).order('name'),
  ]);
  if (!company.data) notFound();
  let values: MemberFormValues = { id: null, email: '', first_name: '', last_name: '', mobile: '', group_id: null, is_active: true, position: 'staff', per_night_limit: null, per_month_limit: null };
  if (!isNew) {
    const { data } = await supabase
      .from('members')
      .select('id, email, first_name, last_name, mobile, group_id, is_active, position, per_night_limit, per_month_limit')
      .eq('id', Number(memberId))
      .eq('company_id', companyId)
      .maybeSingle();
    if (!data) notFound();
    values = data as MemberFormValues;
  }

  return (
    <main className="mx-auto flex max-w-[720px] flex-col gap-5 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href={`/admin/companies/${companyId}`}>← กลับไป {company.data.name}</Link>
      </nav>
      <h1 className="text-[28px] leading-tight font-bold">{isNew ? 'เพิ่มพนักงาน' : 'แก้ไขพนักงาน'}</h1>
      <Notice ok={text(query.ok)} error={text(query.error)} />
      <MemberForm action={saveStaffMember} member={values} groups={(groups.data ?? []) as { id: number; name: string }[]} hidden={{ company_id: companyId }} />
      {values.id !== null ? <TravelWindows supabase={supabase} memberId={values.id} back={`/admin/companies/${companyId}/members/${values.id}`} sales={values.position === 'sales'} /> : null}
    </main>
  );
}
