import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SubmitButton } from '@/components/submit-button';
import { Field, Notice } from '@/components/ui';
import { requireCompanyAdmin } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { loadProvinces } from '@/lib/queries';
import { saveGroup } from '../../actions';

export const metadata: Metadata = { title: 'กลุ่ม' };

const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

/**
 * Add or edit a group: name, quota (same every month or per month) and the
 * provinces its members may book in.
 * @param props route params (id or "new") and search parameters (error)
 */
export default async function GroupPage({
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

  const provinces = await loadProvinces(supabase);
  let name = '';
  let mode: 'all' | 'some' = 'all';
  let chosen = new Set<number>();
  const perNight = Array<number>(12).fill(0);
  const perMonth = Array<number>(12).fill(0);
  if (!isNew) {
    const { data } = await supabase
      .from('groups')
      .select('id, name, province_mode, group_quotas(month, per_night, per_month), group_provinces(province_id)')
      .eq('id', Number(id))
      .eq('company_id', member.company_id)
      .maybeSingle();
    if (!data) notFound();
    name = data.name;
    mode = data.province_mode;
    chosen = new Set((data.group_provinces as { province_id: number }[]).map((row) => Number(row.province_id)));
    for (const row of data.group_quotas as { month: number; per_night: number; per_month: number }[]) {
      perNight[row.month - 1] = row.per_night;
      perMonth[row.month - 1] = row.per_month;
    }
  }
  const varies = perNight.some((v) => v !== perNight[0]) || perMonth.some((v) => v !== perMonth[0]);

  return (
    <main className="mx-auto flex max-w-[860px] flex-col gap-5 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href="/team">← กลับไปกลุ่มและโควต้า</Link>
      </nav>
      <h1 className="text-[28px] leading-tight font-bold">{isNew ? 'เพิ่มกลุ่ม' : `แก้ไขกลุ่ม ${name}`}</h1>
      <Notice error={text(query.error)} />
      <form action={saveGroup} className="flex flex-col gap-5">
        <input type="hidden" name="group_id" value={isNew ? '' : id} />
        <section className="card flex flex-col gap-4 p-5">
          <Field label="ชื่อกลุ่ม" htmlFor="name">
            <input id="name" name="name" type="text" required maxLength={100} defaultValue={name} className="input" />
          </Field>
        </section>

        <section className="card flex flex-col gap-4 p-5">
          <h2 className="text-lg font-bold">โควต้า (บาท)</h2>
          <div className="flex flex-col gap-4">
            <input id="monthly" name="monthly" type="checkbox" defaultChecked={varies} className="peer sr-only" />
            <label
              htmlFor="monthly"
              className="flex min-h-11 cursor-pointer items-center gap-2 text-sm before:inline-block before:h-4 before:w-4 before:rounded before:border before:border-edge before:bg-white peer-checked:before:border-deep peer-checked:before:bg-deep peer-focus-visible:outline-2"
            >
              กำหนดแยกรายเดือน
            </label>
            <div className="grid gap-4 peer-checked:hidden sm:grid-cols-2">
              <Field label="ต่อคืน ทุกเดือน" htmlFor="per_night_all">
                <input id="per_night_all" name="per_night_all" type="number" min={0} max={100000000} defaultValue={perNight[0]} className="input num" />
              </Field>
              <Field label="ต่อเดือน ทุกเดือน" htmlFor="per_month_all">
                <input id="per_month_all" name="per_month_all" type="number" min={0} max={100000000} defaultValue={perMonth[0]} className="input num" />
              </Field>
            </div>
            <div className="hidden overflow-x-auto peer-checked:block">
              <table className="tbl min-w-[420px]">
                <thead>
                  <tr>
                    <th scope="col">เดือน</th>
                    <th scope="col">ต่อคืน</th>
                    <th scope="col">ต่อเดือน</th>
                  </tr>
                </thead>
                <tbody>
                  {MONTHS.map((label, index) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>
                        <input
                          name={`per_night_${index + 1}`}
                          aria-label={`ต่อคืน ${label}`}
                          type="number"
                          min={0}
                          max={100000000}
                          defaultValue={perNight[index]}
                          className="input num"
                        />
                      </td>
                      <td>
                        <input
                          name={`per_month_${index + 1}`}
                          aria-label={`ต่อเดือน ${label}`}
                          type="number"
                          min={0}
                          max={100000000}
                          defaultValue={perMonth[index]}
                          className="input num"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="group/prov card flex flex-col gap-4 p-5">
          <h2 className="text-lg font-bold">จังหวัดที่จองได้</h2>
          <fieldset className="flex flex-col gap-1">
            <legend className="sr-only">ขอบเขตจังหวัด</legend>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input id="mode-all" type="radio" name="province_mode" value="all" defaultChecked={mode === 'all'} /> ทุกจังหวัด
            </label>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="radio" name="province_mode" value="some" defaultChecked={mode === 'some'} /> เฉพาะจังหวัดที่เลือกด้านล่าง
            </label>
          </fieldset>
          <fieldset className="grid max-h-72 grid-cols-2 group-has-[#mode-all:checked]/prov:hidden gap-x-4 overflow-y-auto rounded-lg border border-line p-3 sm:grid-cols-3 md:grid-cols-4">
            <legend className="sr-only">จังหวัด</legend>
            {provinces.map((province) => (
              <label key={province.id} className="flex min-h-9 items-center gap-2 text-sm">
                <input type="checkbox" name="province_ids" value={province.id} defaultChecked={chosen.has(province.id)} /> {province.name_th}
              </label>
            ))}
          </fieldset>
        </section>
        <div>
          <SubmitButton>บันทึกกลุ่ม</SubmitButton>
        </div>
      </form>
    </main>
  );
}
