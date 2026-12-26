import { SubmitButton } from './submit-button';
import { Field } from './ui';

/** Member values shown in the form. */
export interface MemberFormValues {
  id: number | null;
  email: string;
  first_name: string;
  last_name: string;
  mobile: string | null;
  group_id: number | null;
  is_active: boolean;
  position: 'staff' | 'sales';
  per_night_limit: number | null;
  per_month_limit: number | null;
}

/**
 * Form to add or edit a member.
 * @param props server action, current values, groups to choose from and hidden fields
 */
export function MemberForm({
  action,
  member,
  groups,
  hidden,
}: {
  action: (form: FormData) => Promise<void>;
  member: MemberFormValues;
  groups: { id: number; name: string }[];
  hidden?: Record<string, string | number>;
}) {
  const isNew = member.id === null;
  return (
    <form action={action} className="card flex flex-col gap-4 p-5">
      {Object.entries(hidden ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <input type="hidden" name="member_id" value={member.id ?? ''} />
      <Field label="อีเมล" htmlFor="email" hint={isNew ? 'ระบบจะส่งอีเมลให้ตั้งรหัสผ่าน' : 'เปลี่ยนอีเมลไม่ได้'}>
        <input id="email" name="email" type="email" required maxLength={200} defaultValue={member.email} readOnly={!isNew} autoComplete="off" className="input" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="ชื่อ" htmlFor="first_name">
          <input id="first_name" name="first_name" type="text" required maxLength={100} defaultValue={member.first_name} className="input" />
        </Field>
        <Field label="นามสกุล" htmlFor="last_name">
          <input id="last_name" name="last_name" type="text" maxLength={100} defaultValue={member.last_name} className="input" />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="เบอร์โทร" htmlFor="mobile">
          <input id="mobile" name="mobile" type="tel" inputMode="tel" maxLength={30} defaultValue={member.mobile ?? ''} className="input" />
        </Field>
        <Field label="กลุ่ม" htmlFor="group_id" hint="ไม่มีกลุ่ม จะจองไม่ได้">
          <select id="group_id" name="group_id" defaultValue={member.group_id ?? ''} className="input">
            <option value="">ไม่มีกลุ่ม</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <fieldset className="flex flex-col gap-3 border-t border-line pt-4">
        <legend className="font-semibold">สิทธิ์การจองเฉพาะคนนี้</legend>
        <Field label="ประเภทพนักงาน" htmlFor="position" hint="เซล จองได้เฉพาะช่วงวันเดินทางที่กำหนดไว้ด้านล่าง ถ้ายังไม่มีช่วงหรือกติการายเดือน เซลจะจองไม่ได้เลย">
          <select id="position" name="position" defaultValue={member.position} className="input">
            <option value="staff">พนักงานทั่วไป (จองได้ทุกวัน)</option>
            <option value="sales">เซล (จองได้เฉพาะช่วงวันเดินทาง)</option>
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="ราคาห้องสูงสุดต่อคืน (บาท)" htmlFor="per_night_limit" hint="เว้นว่าง = ใช้ตามกลุ่ม">
            <input id="per_night_limit" name="per_night_limit" type="number" min={0} max={100000000} defaultValue={member.per_night_limit ?? ''} className="input num" />
          </Field>
          <Field label="วงเงินต่อเดือน (บาท)" htmlFor="per_month_limit" hint="เว้นว่าง = ใช้ตามกลุ่ม">
            <input id="per_month_limit" name="per_month_limit" type="number" min={0} max={100000000} defaultValue={member.per_month_limit ?? ''} className="input num" />
          </Field>
        </div>
      </fieldset>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={member.is_active} /> เปิดใช้งาน
      </label>
      <div>
        <SubmitButton>{isNew ? 'เพิ่มและส่งคำเชิญ' : 'บันทึก'}</SubmitButton>
      </div>
    </form>
  );
}
