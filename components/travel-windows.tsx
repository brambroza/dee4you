import type { SupabaseClient } from '@supabase/supabase-js';
import { addTravelWindow, deleteTravelWindow } from '@/app/window-actions';
import { bangkokToday, thaiDate } from '@/lib/format';
import { ConfirmButton } from './confirm-button';
import { SubmitButton } from './submit-button';
import { Field } from './ui';

/**
 * Travel windows of one member: the ranges of nights a sales member may
 * book. Lists windows that have not ended and offers a form to add one.
 * @param props client of the signed-in admin or staff, member id, page to return to, and whether the member is sales
 */
export async function TravelWindows({
  supabase,
  memberId,
  back,
  sales,
}: {
  supabase: SupabaseClient;
  memberId: number;
  back: string;
  sales: boolean;
}) {
  const today = bangkokToday();
  const { data } = await supabase
    .from('member_travel_windows')
    .select('id, date_from, date_to, note')
    .eq('member_id', memberId)
    .gte('date_to', today)
    .order('date_from')
    .limit(60);
  const windows = (data ?? []) as { id: number; date_from: string; date_to: string; note: string | null }[];
  return (
    <section id="windows" aria-labelledby="windows-title" className="card flex flex-col gap-4 p-5">
      <div>
        <h2 id="windows-title" className="font-semibold">
          ช่วงวันเดินทางที่จองได้
        </h2>
        <p className="text-sm text-muted">
          {sales
            ? 'พนักงานคนนี้เป็นเซล จองได้เฉพาะคืนที่อยู่ในช่วงด้านล่าง'
            : 'ใช้เมื่อประเภทพนักงานเป็น "เซล" เท่านั้น ตอนนี้พนักงานคนนี้จองได้ทุกวัน'}
        </p>
      </div>
      {windows.length === 0 ? (
        <p className="text-sm text-muted">ยังไม่มีช่วงวันเดินทาง</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {windows.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm">
              <span>
                {thaiDate(item.date_from)} ถึง {thaiDate(item.date_to)}
                {item.note ? <span className="text-muted"> · {item.note}</span> : null}
              </span>
              <form action={deleteTravelWindow}>
                <input type="hidden" name="window_id" value={item.id} />
                <input type="hidden" name="back" value={back} />
                <ConfirmButton message="ลบช่วงวันเดินทางนี้ใช่ไหม" className="btn-outline h-9 px-3 text-sm">
                  ลบ<span className="sr-only"> ช่วง {thaiDate(item.date_from)}</span>
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form action={addTravelWindow} className="flex flex-col gap-3 border-t border-line pt-4">
        <input type="hidden" name="member_id" value={memberId} />
        <input type="hidden" name="back" value={back} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="ตั้งแต่คืนวันที่" htmlFor="window-from">
            <input id="window-from" name="date_from" type="date" required min={today} className="input" />
          </Field>
          <Field label="ถึงคืนวันที่" htmlFor="window-to">
            <input id="window-to" name="date_to" type="date" required min={today} className="input" />
          </Field>
          <Field label="หมายเหตุ (ไม่บังคับ)" htmlFor="window-note">
            <input id="window-note" name="note" type="text" maxLength={200} placeholder="เช่น ทริปภาคเหนือ" className="input" />
          </Field>
        </div>
        <div>
          <SubmitButton>เพิ่มช่วงวันเดินทาง</SubmitButton>
        </div>
      </form>
    </section>
  );
}
