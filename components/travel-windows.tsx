import type { SupabaseClient } from '@supabase/supabase-js';
import { addTravelRule, addTravelWindow, deleteTravelRule, deleteTravelWindow, updateTravelWindow } from '@/app/window-actions';
import { bangkokToday, thaiDate, thaiDateTime } from '@/lib/format';
import { deleteWindowQuestion, eventLabel, ruleLabel, staysInWindow, type OpenStay, type TravelEvent, type TravelRule, type TravelWindow } from '@/lib/trips';
import { ConfirmButton } from './confirm-button';
import { SubmitButton } from './submit-button';
import { Field } from './ui';

/** Booking statuses that still hold a room. */
export const OPEN_STATUSES = ['pending', 'confirmed', 'checked_in'];

/**
 * Travel windows of one member: the nights a sales member may book, as dated
 * ranges and as monthly rules, with forms to add, change and delete them and
 * the history of changes.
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
  const [windowRows, ruleRows, stayRows, eventRows] = await Promise.all([
    supabase.from('member_travel_windows').select('id, member_id, date_from, date_to, note').eq('member_id', memberId).gte('date_to', today).order('date_from').limit(60),
    supabase.from('member_travel_rules').select('id, member_id, day_from, day_to, note').eq('member_id', memberId).order('day_from').limit(6),
    supabase.from('bookings').select('member_id, check_in, check_out').eq('member_id', memberId).in('status', OPEN_STATUSES).gt('check_out', today).limit(500),
    supabase
      .from('travel_window_events')
      .select('id, action, date_from, date_to, day_from, day_to, note, staff_id, actor_member_id, created_at')
      .eq('member_id', memberId)
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(15),
  ]);
  const windows = (windowRows.data ?? []) as TravelWindow[];
  const rules = (ruleRows.data ?? []) as TravelRule[];
  const stays = (stayRows.data ?? []) as OpenStay[];
  const events = (eventRows.data ?? []) as TravelEvent[];
  const actorIds = [...new Set(events.map((event) => event.actor_member_id).filter((id): id is number => id !== null))];
  const { data: actors } = actorIds.length > 0 ? await supabase.from('members').select('id, first_name, last_name').in('id', actorIds) : { data: [] };
  const actorName = new Map(((actors ?? []) as { id: number; first_name: string; last_name: string }[]).map((row) => [row.id, `${row.first_name} ${row.last_name}`.trim()]));
  /**
   * Who made a change.
   * @param event history line
   * @returns name of the company admin, or a general word for staff
   */
  const who = (event: TravelEvent): string => (event.staff_id !== null ? 'เจ้าหน้าที่ระบบ' : (event.actor_member_id !== null && actorName.get(event.actor_member_id)) || 'แอดมินบริษัท');
  const blocked = sales && windows.length === 0 && rules.length === 0;

  return (
    <section id="windows" aria-labelledby="windows-title" className="card flex flex-col gap-4 p-5">
      <div>
        <h2 id="windows-title" className="font-semibold">
          ช่วงวันเดินทางที่จองได้
        </h2>
        <p className="text-sm text-muted">
          {sales
            ? 'พนักงานคนนี้เป็นเซล จองได้เฉพาะคืนที่อยู่ในช่วงวันหรือกติการายเดือนด้านล่าง'
            : 'ใช้เมื่อประเภทพนักงานเป็น "เซล" เท่านั้น ตอนนี้พนักงานคนนี้จองได้ทุกวัน'}
        </p>
      </div>
      {blocked ? (
        <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
          เซลคนนี้ยังจองไม่ได้เลย เพราะยังไม่มีช่วงวันเดินทางหรือกติการายเดือน เพิ่มอย่างน้อย 1 รายการด้านล่าง
        </div>
      ) : null}

      <h3 className="text-sm font-semibold">ช่วงวันที่</h3>
      {windows.length === 0 ? (
        <p className="text-sm text-muted">ยังไม่มีช่วงวันเดินทาง</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {windows.map((item) => {
            const booked = staysInWindow(item, stays);
            return (
              <li key={item.id} className="flex flex-col gap-2 py-2 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span>
                    {thaiDate(item.date_from)} ถึง {thaiDate(item.date_to)}
                    {item.note ? <span className="text-muted"> · {item.note}</span> : null}
                    {booked > 0 ? <span className="text-muted"> · มีการจอง {booked} รายการ</span> : null}
                  </span>
                  <form action={deleteTravelWindow}>
                    <input type="hidden" name="window_id" value={item.id} />
                    <input type="hidden" name="back" value={back} />
                    <ConfirmButton message={deleteWindowQuestion(booked)} className="btn-outline h-9 px-3 text-sm">
                      ลบ<span className="sr-only"> ช่วง {thaiDate(item.date_from)}</span>
                    </ConfirmButton>
                  </form>
                </div>
                <details>
                  <summary className="cursor-pointer text-deep">
                    แก้ไข<span className="sr-only"> ช่วง {thaiDate(item.date_from)}</span>
                  </summary>
                  <form action={updateTravelWindow} className="mt-2 flex flex-col gap-3">
                    <input type="hidden" name="window_id" value={item.id} />
                    <input type="hidden" name="back" value={back} />
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field label="ตั้งแต่คืนวันที่" htmlFor={`edit-from-${item.id}`}>
                        <input id={`edit-from-${item.id}`} name="date_from" type="date" required defaultValue={item.date_from} className="input" />
                      </Field>
                      <Field label="ถึงคืนวันที่" htmlFor={`edit-to-${item.id}`}>
                        <input id={`edit-to-${item.id}`} name="date_to" type="date" required min={today} defaultValue={item.date_to} className="input" />
                      </Field>
                      <Field label="หมายเหตุ (ไม่บังคับ)" htmlFor={`edit-note-${item.id}`}>
                        <input id={`edit-note-${item.id}`} name="note" type="text" maxLength={200} defaultValue={item.note ?? ''} className="input" />
                      </Field>
                    </div>
                    {booked > 0 ? <p className="text-xs text-muted">การจองที่มีอยู่จะไม่ถูกยกเลิก แม้ช่วงใหม่จะไม่ครอบคลุมวันที่จองไว้</p> : null}
                    <div>
                      <SubmitButton className="btn-outline">บันทึกการแก้ไข</SubmitButton>
                    </div>
                  </form>
                </details>
              </li>
            );
          })}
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

      <h3 className="border-t border-line pt-4 text-sm font-semibold">กติการายเดือน (ใช้ซ้ำทุกเดือน)</h3>
      {rules.length === 0 ? (
        <p className="text-sm text-muted">ยังไม่มีกติการายเดือน</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {rules.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm">
              <span>
                {ruleLabel(item)}
                {item.note ? <span className="text-muted"> · {item.note}</span> : null}
              </span>
              <form action={deleteTravelRule}>
                <input type="hidden" name="rule_id" value={item.id} />
                <input type="hidden" name="back" value={back} />
                <ConfirmButton message="ลบกติการายเดือนนี้ใช่ไหม การจองที่มีอยู่จะไม่ถูกยกเลิก" className="btn-outline h-9 px-3 text-sm">
                  ลบ<span className="sr-only"> กติกา {ruleLabel(item)}</span>
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form action={addTravelRule} className="flex flex-col gap-3">
        <input type="hidden" name="member_id" value={memberId} />
        <input type="hidden" name="back" value={back} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="ตั้งแต่วันที่ (ของทุกเดือน)" htmlFor="rule-from">
            <input id="rule-from" name="day_from" type="number" required min={1} max={31} placeholder="1" className="input num" />
          </Field>
          <Field label="ถึงวันที่" htmlFor="rule-to" hint="น้อยกว่าวันเริ่ม = ข้ามไปเดือนถัดไป">
            <input id="rule-to" name="day_to" type="number" required min={1} max={31} placeholder="15" className="input num" />
          </Field>
          <Field label="หมายเหตุ (ไม่บังคับ)" htmlFor="rule-note">
            <input id="rule-note" name="note" type="text" maxLength={200} className="input" />
          </Field>
        </div>
        <div>
          <SubmitButton className="btn-outline">เพิ่มกติการายเดือน</SubmitButton>
        </div>
      </form>

      {events.length > 0 ? (
        <details className="border-t border-line pt-4 text-sm">
          <summary className="cursor-pointer font-semibold">ประวัติการเปลี่ยนแปลง ({events.length} รายการล่าสุด)</summary>
          <ul className="mt-2 flex flex-col divide-y divide-line">
            {events.map((event) => (
              <li key={event.id} className="py-2">
                <div>{eventLabel(event)}</div>
                <div className="text-xs text-muted">
                  {thaiDateTime(event.created_at)} · {who(event)}
                </div>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
