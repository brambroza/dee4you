import type { SupabaseClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { addTravelBulk } from '@/app/window-actions';
import { bangkokToday, thaiDate } from '@/lib/format';
import { bulkResultText, hasOpenNights, ruleLabel, staysInWindow, type OpenStay, type TravelRule, type TravelWindow } from '@/lib/trips';
import { CheckAll } from './check-all';
import { SubmitButton } from './submit-button';
import { OPEN_STATUSES } from './travel-windows';
import { Chip, Field } from './ui';

/** Member as listed in the overview. */
interface TripMember {
  id: number;
  first_name: string;
  last_name: string;
  position: 'staff' | 'sales';
  is_active: boolean;
}

/**
 * Trips of a whole company: every active member with the travel windows and
 * monthly rules that open nights, who is sales but cannot book yet, and a
 * form that adds one window or rule for many members at once.
 * @param props client of the signed-in admin or staff, company id, this page's path, the member page prefix, and the outcome of the last bulk add
 */
export async function TripOverview({
  supabase,
  companyId,
  back,
  memberHref,
  result,
}: {
  supabase: SupabaseClient;
  companyId: number;
  back: string;
  memberHref: string;
  result: { added: number; skipped: number; kind: 'window' | 'rule' } | null;
}) {
  const today = bangkokToday();
  const { data: memberRows } = await supabase.from('members').select('id, first_name, last_name, position, is_active').eq('company_id', companyId).eq('is_active', true).order('first_name').limit(1000);
  const members = (memberRows ?? []) as TripMember[];
  const ids = members.map((row) => row.id);
  const [windowRows, ruleRows, stayRows] =
    ids.length > 0
      ? await Promise.all([
          supabase.from('member_travel_windows').select('id, member_id, date_from, date_to, note').in('member_id', ids).gte('date_to', today).order('date_from').limit(5000),
          supabase.from('member_travel_rules').select('id, member_id, day_from, day_to, note').in('member_id', ids).order('day_from').limit(5000),
          supabase.from('bookings').select('member_id, check_in, check_out').in('member_id', ids).in('status', OPEN_STATUSES).gt('check_out', today).limit(5000),
        ])
      : [{ data: [] }, { data: [] }, { data: [] }];
  const windows = (windowRows.data ?? []) as TravelWindow[];
  const rules = (ruleRows.data ?? []) as TravelRule[];
  const stays = (stayRows.data ?? []) as OpenStay[];
  const sales = members.filter((row) => row.position === 'sales');
  const blocked = sales.filter((row) => !hasOpenNights(row.id, windows, rules));
  /**
   * Display name of a member.
   * @param row member
   * @returns first and last name
   */
  const nameOf = (row: TripMember): string => `${row.first_name} ${row.last_name}`.trim() || '(ไม่มีชื่อ)';

  return (
    <>
      <p className="text-sm text-muted">
        พนักงานที่เปิดใช้งาน <span className="num font-semibold text-ink">{members.length}</span> คน · เป็นเซล <span className="num font-semibold text-ink">{sales.length}</span> คน · ช่วงวันเดินทางที่ยังไม่จบ{' '}
        <span className="num font-semibold text-ink">{windows.length}</span> ช่วง · กติการายเดือน <span className="num font-semibold text-ink">{rules.length}</span> ข้อ
      </p>
      {blocked.length > 0 ? (
        <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
          เซล {blocked.length} คนยังจองไม่ได้เลย เพราะไม่มีช่วงวันเดินทางหรือกติการายเดือน: {blocked.map(nameOf).join(', ')}
        </div>
      ) : null}

      <form id="bulk" action={addTravelBulk} className="card flex flex-col gap-4 p-5">
        <input type="hidden" name="back" value={back} />
        <div>
          <h2 className="font-semibold">ตั้งทริปให้หลายคนพร้อมกัน</h2>
          <p className="text-sm text-muted">เลือกพนักงาน แล้วเพิ่มช่วงวันที่หรือกติการายเดือนชุดเดียวกันให้ทุกคนที่เลือก มีผลกับการจองเฉพาะคนที่เป็นเซล</p>
        </div>
        {result ? (
          <div role="status" className={`rounded-lg border px-4 py-3 text-sm ${result.added > 0 ? 'border-ok bg-ok-bg text-ok' : 'border-warn bg-warn-bg text-warn'}`}>
            {bulkResultText(result.added, result.skipped, result.kind)}
          </div>
        ) : null}
        {members.length === 0 ? (
          <p className="text-sm text-muted">บริษัทนี้ยังไม่มีพนักงานที่เปิดใช้งาน</p>
        ) : (
          <>
            <CheckAll name="member_ids" pick="sales" pickLabel="เลือกเฉพาะเซล" />
            <div className="card overflow-x-auto">
              <table className="tbl min-w-[760px]">
                <thead>
                  <tr>
                    <th scope="col" className="w-[6%]">
                      <span className="sr-only">เลือก</span>
                    </th>
                    <th scope="col" className="w-[24%]">พนักงาน</th>
                    <th scope="col" className="w-[12%]">ประเภท</th>
                    <th scope="col" className="w-[36%]">ช่วงวันเดินทางที่ยังไม่จบ</th>
                    <th scope="col" className="w-[22%]">กติการายเดือน</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((row) => {
                    const own = windows.filter((item) => item.member_id === row.id);
                    const ownRules = rules.filter((item) => item.member_id === row.id);
                    const isSales = row.position === 'sales';
                    return (
                      <tr key={row.id}>
                        <td>
                          <input type="checkbox" name="member_ids" value={row.id} data-pick={isSales ? 'sales' : 'staff'} aria-label={`เลือก ${nameOf(row)}`} className="size-5" />
                        </td>
                        <th scope="row">
                          <Link href={`${memberHref}/${row.id}#windows`}>{nameOf(row)}</Link>
                        </th>
                        <td>{isSales ? own.length === 0 && ownRules.length === 0 ? <Chip tone="warn">เซล · จองไม่ได้</Chip> : <Chip tone="info">เซล</Chip> : <Chip tone="off">ทั่วไป</Chip>}</td>
                        <td>
                          {own.length === 0 ? (
                            <span className="text-muted">-</span>
                          ) : (
                            <ul className="flex flex-col gap-1 text-[13px]">
                              {own.slice(0, 4).map((item) => {
                                const booked = staysInWindow(item, stays);
                                return (
                                  <li key={item.id}>
                                    {thaiDate(item.date_from, false)} ถึง {thaiDate(item.date_to)}
                                    {item.note ? <span className="text-muted"> · {item.note}</span> : null}
                                    {booked > 0 ? <span className="text-muted"> · จอง {booked}</span> : null}
                                  </li>
                                );
                              })}
                              {own.length > 4 ? <li className="text-muted">และอีก {own.length - 4} ช่วง</li> : null}
                            </ul>
                          )}
                        </td>
                        <td className="text-[13px]">{ownRules.length === 0 ? <span className="text-muted">-</span> : ownRules.map((item) => <div key={item.id}>{ruleLabel(item)}</div>)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Field label="หมายเหตุ (ไม่บังคับ)" htmlFor="bulk-note">
              <input id="bulk-note" name="note" type="text" maxLength={200} placeholder="เช่น ทริปภาคเหนือ" className="input" />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <fieldset className="flex flex-col gap-3 rounded-lg border border-line p-4">
                <legend className="px-1 text-sm font-semibold">ช่วงวันที่</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="ตั้งแต่คืนวันที่" htmlFor="bulk-from">
                    <input id="bulk-from" name="date_from" type="date" min={today} className="input" />
                  </Field>
                  <Field label="ถึงคืนวันที่" htmlFor="bulk-to">
                    <input id="bulk-to" name="date_to" type="date" min={today} className="input" />
                  </Field>
                </div>
                <p className="text-xs text-muted">คนที่มีช่วงซ้อนกับวันที่นี้อยู่แล้วจะถูกข้าม</p>
                <div>
                  <SubmitButton name="kind" value="window">
                    เพิ่มช่วงวันที่ให้คนที่เลือก
                  </SubmitButton>
                </div>
              </fieldset>
              <fieldset className="flex flex-col gap-3 rounded-lg border border-line p-4">
                <legend className="px-1 text-sm font-semibold">กติการายเดือน (ใช้ซ้ำทุกเดือน)</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="ตั้งแต่วันที่ (ของทุกเดือน)" htmlFor="bulk-day-from">
                    <input id="bulk-day-from" name="day_from" type="number" min={1} max={31} placeholder="1" className="input num" />
                  </Field>
                  <Field label="ถึงวันที่" htmlFor="bulk-day-to">
                    <input id="bulk-day-to" name="day_to" type="number" min={1} max={31} placeholder="15" className="input num" />
                  </Field>
                </div>
                <p className="text-xs text-muted">คนที่มีกติกานี้อยู่แล้วจะถูกข้าม</p>
                <div>
                  <SubmitButton name="kind" value="rule" className="btn-outline">
                    เพิ่มกติการายเดือนให้คนที่เลือก
                  </SubmitButton>
                </div>
              </fieldset>
            </div>
          </>
        )}
      </form>
    </>
  );
}
