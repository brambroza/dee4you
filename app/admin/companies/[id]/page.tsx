import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { baht } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';
import { inviteMember, saveCompany, setMemberRole } from '../../actions';
import { saveCompanyDiscount } from '../../pricing/actions';

export const metadata: Metadata = { title: 'บริษัท' };

/**
 * Add or edit a company and manage its members and company admins.
 * @param props route params (id or "new") and search parameters (ok, error)
 */
export default async function AdminCompanyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { supabase } = await requireStaff();
  const isNew = id === 'new';
  if (!isNew && !/^\d{1,10}$/.test(id)) notFound();
  const companyId = isNew ? 0 : Number(id);

  const [companyResult, membersResult, groupsResult, usageResult] = isNew
    ? [{ data: null }, { data: [] }, { data: [] }, { data: [] }]
    : await Promise.all([
        supabase.from('companies').select('id, name, tax_id, phone, email, is_active, discount_kind, discount_value').eq('id', companyId).maybeSingle(),
        supabase
          .from('members')
          .select('id, email, first_name, last_name, role, is_active, group_id, auth_user_id, position')
          .eq('company_id', companyId)
          .order('first_name'),
        supabase.from('groups').select('id, name').eq('company_id', companyId),
        supabase.rpc('company_month_usage', { p_company_id: companyId }),
      ]);
  const used = new Map(((usageResult.data ?? []) as { member_id: number; used: number }[]).map((row) => [Number(row.member_id), Number(row.used)]));
  const company = companyResult.data;
  if (!isNew && !company) notFound();
  const members = (membersResult.data ?? []) as {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    role: 'admin' | 'member';
    is_active: boolean;
    group_id: number | null;
    auth_user_id: string | null;
    position: 'staff' | 'sales';
  }[];
  const groupName = new Map(((groupsResult.data ?? []) as { id: number; name: string }[]).map((group) => [group.id, group.name]));
  const hasAdmin = members.some((row) => row.role === 'admin' && row.is_active);

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href="/admin/companies">← กลับไปรายการบริษัท</Link>
      </nav>
      <h1 className="text-[28px] leading-tight font-bold">{isNew ? 'เพิ่มบริษัท' : company?.name}</h1>
      <Notice ok={text(query.ok)} error={text(query.error)} />

      <form action={saveCompany} className="card flex flex-col gap-4 p-5">
        <input type="hidden" name="company_id" value={isNew ? '' : companyId} />
        <h2 className="text-lg font-bold">ข้อมูลบริษัท</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="ชื่อบริษัท" htmlFor="name">
            <input id="name" name="name" type="text" required maxLength={200} defaultValue={company?.name ?? ''} className="input" />
          </Field>
          <Field label="เลขผู้เสียภาษี" htmlFor="tax_id">
            <input id="tax_id" name="tax_id" type="text" maxLength={30} defaultValue={company?.tax_id ?? ''} className="input" />
          </Field>
          <Field label="โทร" htmlFor="phone">
            <input id="phone" name="phone" type="text" maxLength={50} defaultValue={company?.phone ?? ''} className="input" />
          </Field>
          <Field label="อีเมล" htmlFor="email">
            <input id="email" name="email" type="email" maxLength={200} defaultValue={company?.email ?? ''} className="input" />
          </Field>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={company?.is_active ?? true} /> ใช้งาน
        </label>
        <div>
          <SubmitButton>บันทึกบริษัท</SubmitButton>
        </div>
      </form>
      {!isNew && company ? (
        <form action={saveCompanyDiscount} className="card flex flex-col gap-3 p-5">
          <input type="hidden" name="company_id" value={companyId} />
          <h2 className="text-lg font-bold">ส่วนลดประจำบริษัท</h2>
          <p className="text-sm text-muted">พนักงานของบริษัทนี้เห็นราคาที่หักส่วนลดแล้วทุกคืน หักต่อจากโปรโมชัน และนับโควต้าจากราคาหลังหัก</p>
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[200px] flex-1">
              <Field label="ชนิดส่วนลด" htmlFor="discount-kind">
                <select id="discount-kind" name="kind" defaultValue={(company.discount_kind as string | null) ?? 'none'} className="input">
                  <option value="none">ไม่มีส่วนลด</option>
                  <option value="percent">เปอร์เซ็นต์ (%) สูงสุด 90</option>
                  <option value="baht">บาทต่อห้องต่อคืน</option>
                </select>
              </Field>
            </div>
            <div className="w-36">
              <Field label="จำนวน" htmlFor="discount-value">
                <input id="discount-value" name="value" type="number" min={0} max={1000000} defaultValue={Number(company.discount_value) || ''} className="input num" />
              </Field>
            </div>
            <SubmitButton>บันทึกส่วนลด</SubmitButton>
          </div>
        </form>
      ) : null}

      {!isNew ? (
        <section className="flex flex-col gap-3" aria-labelledby="members">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="members" className="text-lg font-bold">
              พนักงาน ({members.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <Link href={`/admin/companies/${companyId}/trips`} className="btn-outline">
                ทริปของเซล
              </Link>
              <Link href={`/admin/companies/${companyId}/members/new`} className="btn-outline">
                เพิ่มพนักงาน
              </Link>
            </div>
          </div>
          {!hasAdmin ? (
            <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
              บริษัทนี้ยังไม่มีแอดมินบริษัท จึงไม่มีใครจัดการกลุ่มและโควต้าได้ กด &quot;ตั้งเป็นแอดมิน&quot; ที่พนักงานอย่างน้อย 1 คน
            </div>
          ) : null}
          <div className="card overflow-x-auto">
            <table className="tbl tbl-cards md:min-w-[940px]">
              <thead>
                <tr>
                  <th scope="col">ชื่อ</th>
                  <th scope="col">อีเมล</th>
                  <th scope="col">กลุ่ม</th>
                  <th scope="col" className="text-right! whitespace-nowrap">ใช้เดือนนี้ (บาท)</th>
                  <th scope="col">สถานะ</th>
                  <th scope="col">
                    <span className="sr-only">จัดการ</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {members.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">
                      <Link href={`/admin/companies/${companyId}/members/${row.id}`}>{`${row.first_name} ${row.last_name}`.trim() || '(ไม่มีชื่อ)'}</Link>
                      {row.role === 'admin' ? <span className="ml-2 text-[13px] font-normal text-deeper">แอดมินบริษัท</span> : null}
                      {row.position === 'sales' ? <span className="ml-2 text-[13px] font-normal text-muted">เซล</span> : null}
                    </th>
                    <td data-label="อีเมล" className="break-all">{row.email}</td>
                    <td data-label="กลุ่ม">{row.group_id ? (groupName.get(row.group_id) ?? '-') : '-'}</td>
                    <td data-label="ใช้เดือนนี้ (บาท)" className="num text-right!">{baht(used.get(row.id) ?? 0)}</td>
                    <td data-label="สถานะ">
                      {!row.is_active ? <Chip tone="off">ปิดใช้งาน</Chip> : row.auth_user_id ? <Chip tone="ok">ใช้งาน</Chip> : <Chip tone="warn">ยังไม่ตั้งรหัสผ่าน</Chip>}
                    </td>
                    <td data-label="">
                      <div className="flex flex-wrap gap-2">
                        <form action={setMemberRole}>
                          <input type="hidden" name="company_id" value={companyId} />
                          <input type="hidden" name="member_id" value={row.id} />
                          <input type="hidden" name="role" value={row.role === 'admin' ? 'member' : 'admin'} />
                          <button type="submit" className="btn-outline whitespace-nowrap">
                            {row.role === 'admin' ? 'ถอดแอดมิน' : 'ตั้งเป็นแอดมิน'}
                          </button>
                        </form>
                        {row.is_active && !row.auth_user_id ? (
                          <form action={inviteMember}>
                            <input type="hidden" name="company_id" value={companyId} />
                            <input type="hidden" name="member_id" value={row.id} />
                            <button type="submit" className="btn-outline whitespace-nowrap">
                              ส่งคำเชิญ
                            </button>
                          </form>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </main>
  );
}
