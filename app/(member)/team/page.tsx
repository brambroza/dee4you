import { ConfirmButton } from '@/components/confirm-button';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Chip, Notice, PageHeader, Segments } from '@/components/ui';
import { requireCompanyAdmin } from '@/lib/auth';
import { baht, bangkokToday } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';
import { deleteGroup, resendInvite } from './actions';

export const metadata: Metadata = { title: 'กลุ่มและโควต้า' };

/**
 * Company admin: groups with this month's quota, and the staff list with the
 * quota each person has used this month.
 * @param props search parameters (tab, ok, error)
 */
export default async function TeamPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase, member } = await requireCompanyAdmin();
  const tab = text(params.tab) === 'members' ? 'members' : 'groups';
  const thisMonth = bangkokToday().slice(0, 7);
  const month = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Bangkok', month: 'numeric' }).format(new Date()));

  const [groupsResult, membersResult, usageResult] = await Promise.all([
    supabase
      .from('groups')
      .select('id, name, province_mode, group_quotas(month, per_night, per_month), group_provinces(province_id)')
      .eq('company_id', member.company_id)
      .order('name'),
    supabase
      .from('members')
      .select('id, email, first_name, last_name, role, is_active, group_id, auth_user_id, position, per_month_limit')
      .eq('company_id', member.company_id)
      .order('first_name'),
    supabase.rpc('company_month_usage', { p_company_id: member.company_id }),
  ]);
  const used = new Map(((usageResult.data ?? []) as { member_id: number; used: number }[]).map((row) => [Number(row.member_id), Number(row.used)]));
  const groups = (groupsResult.data ?? []) as {
    id: number;
    name: string;
    province_mode: 'all' | 'some';
    group_quotas: { month: number; per_night: number; per_month: number }[];
    group_provinces: { province_id: number }[];
  }[];
  const members = membersResult.data ?? [];
  const groupName = new Map(groups.map((group) => [group.id, group.name]));
  const monthLimit = new Map(groups.map((group) => [group.id, group.group_quotas.find((row) => row.month === month)?.per_month ?? 0]));
  /**
   * Monthly amount a member may book: the personal limit, else the group's quota.
   * @param row member with group and personal limit
   * @returns baht, or null when the member has neither
   */
  const limitOf = (row: { group_id: number | null; per_month_limit?: number | null }): number | null =>
    typeof row.per_month_limit === 'number' ? row.per_month_limit : row.group_id ? (monthLimit.get(row.group_id) ?? 0) : null;
  const totalUsed = [...used.values()].reduce((sum, value) => sum + value, 0);
  const countByGroup = new Map<number, number>();
  for (const row of members) if (row.group_id) countByGroup.set(row.group_id, (countByGroup.get(row.group_id) ?? 0) + 1);

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 py-6 md:px-6">
      <PageHeader title="กลุ่มและโควต้า" subtitle="กำหนดวงเงินและจังหวัดที่แต่ละกลุ่มจองได้">
        <Link href="/team/trips" className="btn-outline">
          ทริปของเซล
        </Link>
        <Link href={tab === 'groups' ? '/team/groups/new' : '/team/members/new'} className="btn">
          {tab === 'groups' ? 'เพิ่มกลุ่ม' : 'เพิ่มพนักงาน'}
        </Link>
      </PageHeader>
      <Notice ok={text(params.ok)} error={text(params.error)} />
      <div className="flex">
        <Segments
          items={[
            { label: `กลุ่ม (${groups.length})`, href: '/team', current: tab === 'groups' },
            { label: `พนักงาน (${members.length})`, href: '/team?tab=members', current: tab === 'members' },
          ]}
        />
      </div>

      {tab === 'groups' ? (
        groups.length === 0 ? (
          <div className="card p-8 text-center text-muted">ยังไม่มีกลุ่ม</div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {groups.map((group) => {
              const quota = group.group_quotas.find((row) => row.month === month);
              const people = countByGroup.get(group.id) ?? 0;
              return (
                <li key={group.id} className="card flex flex-col gap-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-bold">{group.name}</h2>
                    <Chip tone="off">{people} คน</Chip>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-muted">ต่อคืน (เดือนนี้)</dt>
                      <dd className="num text-lg font-semibold">{baht(quota?.per_night ?? 0)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">ต่อเดือน (เดือนนี้)</dt>
                      <dd className="num text-lg font-semibold">{baht(quota?.per_month ?? 0)}</dd>
                    </div>
                  </dl>
                  <div className="text-sm text-muted">
                    {group.province_mode === 'all' ? 'จองได้ทุกจังหวัด' : `จองได้ ${group.group_provinces.length} จังหวัด`}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/team/groups/${group.id}`} className="btn-outline">
                      แก้ไข
                    </Link>
                    {people === 0 ? (
                      <form action={deleteGroup}>
                        <input type="hidden" name="group_id" value={group.id} />
                        <ConfirmButton message={`ลบกลุ่ม ${group.name} ใช่ไหม`}>ลบกลุ่ม</ConfirmButton>
                      </form>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )
      ) : (
        <>
        <p className="text-sm text-muted">
          เดือนนี้ทั้งบริษัทใช้ไป <span className="num font-semibold text-ink">{baht(totalUsed)}</span> บาท ·{' '}
          <a href={`/bookings/export?scope=company&month=${thisMonth}`} download className="underline">
            ส่งออกรายการจองเดือนนี้ (CSV)
          </a>
        </p>
        <div className="card overflow-x-auto">
          <table className="tbl tbl-cards md:min-w-[860px]">
            <thead>
              <tr>
                <th scope="col">ชื่อ</th>
                <th scope="col">อีเมล</th>
                <th scope="col">กลุ่ม</th>
                <th scope="col" className="text-right! whitespace-nowrap">ใช้เดือนนี้ / วงเงิน (บาท)</th>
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
                    <Link href={`/team/members/${row.id}`}>{`${row.first_name} ${row.last_name}`.trim() || '(ไม่มีชื่อ)'}</Link>
                    {row.role === 'admin' ? <span className="ml-2 text-[13px] font-normal text-muted">แอดมิน</span> : null}
                    {row.position === 'sales' ? <span className="ml-2 text-[13px] font-normal text-muted">เซล</span> : null}
                  </th>
                  <td data-label="อีเมล" className="break-all">{row.email}</td>
                  <td data-label="กลุ่ม">{row.group_id ? (groupName.get(row.group_id) ?? '-') : <span className="text-warn">ไม่มีกลุ่ม</span>}</td>
                  <td data-label="ใช้เดือนนี้ / วงเงิน (บาท)" className="num text-right! whitespace-nowrap">
                    <span className={limitOf(row) !== null && (used.get(row.id) ?? 0) >= (limitOf(row) ?? 0) && (used.get(row.id) ?? 0) > 0 ? 'font-semibold text-warn' : ''}>
                      {baht(used.get(row.id) ?? 0)}
                    </span>
                    <span className="text-muted"> / {limitOf(row) !== null ? baht(limitOf(row)) : '-'}</span>
                  </td>
                  <td data-label="สถานะ">
                    {!row.is_active ? <Chip tone="off">ปิดใช้งาน</Chip> : row.auth_user_id ? <Chip tone="ok">ใช้งาน</Chip> : <Chip tone="warn">ยังไม่ตั้งรหัสผ่าน</Chip>}
                  </td>
                  <td data-label="">
                    {row.is_active && !row.auth_user_id ? (
                      <form action={resendInvite}>
                        <input type="hidden" name="member_id" value={row.id} />
                        <button type="submit" className="btn-outline whitespace-nowrap">
                          ส่งคำเชิญ
                        </button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </main>
  );
}
