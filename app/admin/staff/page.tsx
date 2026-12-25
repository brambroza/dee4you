import type { Metadata } from 'next';
import { ConfirmButton } from '@/components/confirm-button';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice, PageHeader } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { thaiDate } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';
import { addStaff, inviteStaff, setStaffActive } from '../actions';

export const metadata: Metadata = { title: 'เจ้าหน้าที่' };

/**
 * System staff accounts: list, add, invite again, turn on or off.
 * @param props search parameters (ok, error)
 */
export default async function AdminStaffPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase, staffId } = await requireStaff();
  const { data } = await supabase.from('staff').select('id, email, name, is_active, auth_user_id, created_at').order('id');
  const staff = (data ?? []) as { id: number; email: string; name: string; is_active: boolean; auth_user_id: string | null; created_at: string }[];

  return (
    <main className="mx-auto flex max-w-[1000px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="เจ้าหน้าที่" subtitle="ผู้ที่เข้าหลังบ้านได้ ยืนยันการจอง และแก้ข้อมูลโรงแรมกับบริษัท" />
      <Notice ok={text(params.ok)} error={text(params.error)} />
      <div className="card overflow-x-auto">
        <table className="tbl tbl-cards md:min-w-[680px]">
          <thead>
            <tr>
              <th scope="col">ชื่อ</th>
              <th scope="col">อีเมล</th>
              <th scope="col">เพิ่มเมื่อ</th>
              <th scope="col">สถานะ</th>
              <th scope="col">
                <span className="sr-only">จัดการ</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {staff.map((row) => (
              <tr key={row.id}>
                <th scope="row">
                  {row.name || '(ไม่มีชื่อ)'}
                  {row.id === staffId ? <span className="ml-2 text-[13px] font-normal text-muted">คุณ</span> : null}
                </th>
                <td data-label="อีเมล" className="break-all">{row.email}</td>
                <td data-label="เพิ่มเมื่อ" className="whitespace-nowrap">{thaiDate(row.created_at.slice(0, 10))}</td>
                <td data-label="สถานะ">
                  {!row.is_active ? <Chip tone="off">ปิดใช้งาน</Chip> : row.auth_user_id ? <Chip tone="ok">ใช้งาน</Chip> : <Chip tone="warn">ยังไม่ตั้งรหัสผ่าน</Chip>}
                </td>
                <td data-label="">
                  <div className="flex flex-wrap gap-2">
                    {row.is_active && !row.auth_user_id ? (
                      <form action={inviteStaff}>
                        <input type="hidden" name="staff_id" value={row.id} />
                        <button type="submit" className="btn-outline whitespace-nowrap">
                          ส่งคำเชิญ
                        </button>
                      </form>
                    ) : null}
                    {row.id !== staffId ? (
                      <form action={setStaffActive}>
                        <input type="hidden" name="staff_id" value={row.id} />
                        <input type="hidden" name="active" value={row.is_active ? '0' : '1'} />
                        {row.is_active ? (
                          <ConfirmButton message={`ปิดบัญชี ${row.email} ใช่ไหม เขาจะเข้าหลังบ้านไม่ได้`} className="btn-danger whitespace-nowrap">
                            ปิดใช้งาน
                          </ConfirmButton>
                        ) : (
                          <button type="submit" className="btn-outline whitespace-nowrap">
                            เปิดใช้งาน
                          </button>
                        )}
                      </form>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form action={addStaff} className="card flex flex-col gap-4 p-5">
        <h2 className="text-lg font-bold">เพิ่มเจ้าหน้าที่</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="ชื่อ" htmlFor="name">
            <input id="name" name="name" type="text" required maxLength={100} className="input" />
          </Field>
          <Field label="อีเมล" htmlFor="email" hint="ระบบจะส่งอีเมลให้ตั้งรหัสผ่าน">
            <input id="email" name="email" type="email" required maxLength={200} autoComplete="off" className="input" />
          </Field>
        </div>
        <div>
          <SubmitButton>เพิ่มและส่งคำเชิญ</SubmitButton>
        </div>
      </form>
    </main>
  );
}
