import { thaiDate } from '@/lib/format';
import type { RatePlan } from '@/lib/pricing';
import { ConfirmButton } from './confirm-button';
import { SubmitButton } from './submit-button';
import { Field } from './ui';

const DAYS = [
  ['mon', 'จ.'],
  ['tue', 'อ.'],
  ['wed', 'พ.'],
  ['thu', 'พฤ.'],
  ['fri', 'ศ.'],
  ['sat', 'ส.'],
  ['sun', 'อา.'],
] as const;

/**
 * Fields of one dated rate plan: the two dates and seven prices.
 * @param props prefix for element ids and the plan being edited, if any
 */
function RateFields({ prefix, plan, fallback }: { prefix: string; plan?: RatePlan; fallback?: RatePlan }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="ตั้งแต่วันที่" htmlFor={`${prefix}-from`}>
          <input id={`${prefix}-from`} name="valid_from" type="date" required defaultValue={plan?.valid_from ?? ''} className="input" />
        </Field>
        <Field label="ถึงวันที่ (รวมคืนนี้)" htmlFor={`${prefix}-to`}>
          <input id={`${prefix}-to`} name="valid_to" type="date" required defaultValue={plan?.valid_to ?? ''} className="input" />
        </Field>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {DAYS.map(([key, label]) => (
          <Field key={key} label={label} htmlFor={`${prefix}-${key}`}>
            <input
              id={`${prefix}-${key}`}
              name={`price_${key}`}
              type="number"
              required
              min={1}
              max={1000000}
              defaultValue={plan?.[key] ?? fallback?.[key] ?? ''}
              className="input num px-2"
            />
          </Field>
        ))}
      </div>
    </>
  );
}

/**
 * Dated rate plans of a room (high season, holidays): list with edit and
 * delete, and a form to add one.
 * @param props plans, the default plan used to prefill, owning ids and the two server actions
 */
export function RatePlans({
  plans,
  base,
  hotelId,
  roomId,
  save,
  remove,
}: {
  plans: RatePlan[];
  base?: RatePlan;
  hotelId: number;
  roomId: number;
  save: (form: FormData) => Promise<void>;
  remove: (form: FormData) => Promise<void>;
}) {
  const hidden = (
    <>
      <input type="hidden" name="hotel_id" value={hotelId} />
      <input type="hidden" name="room_id" value={roomId} />
    </>
  );
  return (
    <section id="rates" className="card flex scroll-mt-4 flex-col gap-4 p-5" aria-labelledby="rates-title">
      <div>
        <h2 id="rates-title" className="text-lg font-bold">
          ราคาตามช่วงวันที่ ({plans.length})
        </h2>
        <p className="text-sm text-muted">ใช้แทนราคาปกติเฉพาะคืนที่อยู่ในช่วง เช่น high season หรือวันหยุดยาว ช่วงวันที่ซ้อนกันไม่ได้</p>
      </div>
      {plans.map((plan) => (
        <details key={plan.id} className="rounded-lg border border-line">
          <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-2 text-sm">
            <span className="font-semibold">
              {thaiDate(plan.valid_from)} – {thaiDate(plan.valid_to)}
            </span>
            <span className="num text-muted">
              {Math.min(...DAYS.map(([key]) => plan[key])).toLocaleString('th-TH')}–{Math.max(...DAYS.map(([key]) => plan[key])).toLocaleString('th-TH')} บาท
            </span>
          </summary>
          <div className="flex flex-col gap-3 border-t border-line p-3">
            <form action={save} className="flex flex-col gap-3">
              {hidden}
              <input type="hidden" name="rate_id" value={plan.id} />
              <RateFields prefix={`rate-${plan.id}`} plan={plan} />
              <div>
                <SubmitButton className="btn-outline">บันทึกช่วงนี้</SubmitButton>
              </div>
            </form>
            <form action={remove}>
              {hidden}
              <input type="hidden" name="rate_id" value={plan.id} />
              <ConfirmButton message="ลบช่วงราคานี้ใช่ไหม คืนในช่วงนี้จะกลับไปใช้ราคาปกติ">ลบช่วงนี้</ConfirmButton>
            </form>
          </div>
        </details>
      ))}
      <form action={save} className="flex flex-col gap-3 border-t border-line pt-4">
        {hidden}
        <h3 className="font-semibold">เพิ่มช่วงราคา</h3>
        <RateFields prefix="rate-new" fallback={base} />
        <div>
          <SubmitButton>เพิ่มช่วงราคา</SubmitButton>
        </div>
      </form>
    </section>
  );
}
