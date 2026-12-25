import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MemberForm, type MemberFormValues } from '@/components/member-form';
import { TravelWindows } from '@/components/travel-windows';
import { Notice } from '@/components/ui';
import { requireCompanyAdmin } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { saveCompanyMember } from '../../actions';

export const metadata: Metadata = { title: 'พนักงาน' };

/**
 * Add or edit a member of the admin's company.
 * @param props route params (id or "new") and search parameters (error)
 */
export default async function MemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { supabase, member } = await requireCompanyAdmin();
  const isNew = id === 'new';
  if (!isNew && !/^\d{1,10}$/.test(id)) notFound();

  const { data: groups } = await supabase.from('groups').select('id, name').eq('company_id', member.company_id).order('name');
  let values: MemberFormValues = { id: null, email: '', first_name: '', last_name: '', mobile: '', group_id: null, is_active: true, position: 'staff', per_night_limit: null, per_month_limit: null };
  if (!isNew) {
    const { data } = await supabase
      .from('members')
      .select('id, email, first_name, last_name, mobile, group_id, is_active, position, per_night_limit, per_month_limit')
      .eq('id', Number(id))
      .eq('company_id', member.company_id)
      .maybeSingle();
    if (!data) notFound();
    values = data as MemberFormValues;
  }

  return (
    <main className="mx-auto flex max-w-[720px] flex-col gap-5 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href="/team?tab=members">← กลับไปรายชื่อพนักงาน</Link>
      </nav>
      <h1 className="text-[28px] leading-tight font-bold">{isNew ? 'เพิ่มพนักงาน' : 'แก้ไขพนักงาน'}</h1>
      <Notice ok={text(query.ok)} error={text(query.error)} />
      <MemberForm action={saveCompanyMember} member={values} groups={(groups ?? []) as { id: number; name: string }[]} />
      {values.id !== null ? <TravelWindows supabase={supabase} memberId={values.id} back={`/team/members/${values.id}`} sales={values.position === 'sales'} /> : null}
    </main>
  );
}
