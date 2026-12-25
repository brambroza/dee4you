import { thaiDate } from '@/lib/format';
import { ConfirmButton } from './confirm-button';
import { SubmitButton } from './submit-button';
import { Field } from './ui';

/** One date block of a room. */
export interface RoomBlock {
  id: number;
  date_from: string;
  date_to: string;
  units: number;
  note: string | null;
}

/**
 * Date blocks of a room: units taken off sale for a range of nights. Lists
 * blocks that have not ended and offers a form to add one.
 * @param props blocks, units the room sells, owning ids, today's date and the two server actions
 */
export function RoomBlocks({
  blocks,
  totalUnits,
  hotelId,
  roomId,
  today,
  add,
  remove,
}: {
  blocks: RoomBlock[];
  totalUnits: number;
  hotelId: number;
  roomId: number;
  today: string;
  add: (form: FormData) => Promise<void>;
  remove: (form: FormData) => Promise<void>;
}) {
  return (
    <section id="blocks" aria-labelledby="blocks-title" className="card flex flex-col gap-4 p-5">
      <div>
        <h2 id="blocks-title" className="font-semibold">
          ปิดห้องตามวันที่
        </h2>
        <p className="text-sm text-muted">ห้องที่ปิดจะไม่ถูกขายในคืนนั้น เช่น ปิดปรับปรุง หรือโรงแรมขายเองหมดแล้ว</p>
      </div>
      {blocks.length === 0 ? (
        <p className="text-sm text-muted">ไม่มีช่วงที่ปิดอยู่</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="tbl">
            <thead>
              <tr>
                <th scope="col">ตั้งแต่คืน</th>
                <th scope="col">ถึงคืน</th>
                <th scope="col" className="text-right">
                  ปิด (ห้อง)
                </th>
                <th scope="col">หมายเหตุ</th>
                <th scope="col">
                  <span className="sr-only">ลบ</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {blocks.map((block) => (
                <tr key={block.id}>
                  <td>{thaiDate(block.date_from)}</td>
                  <td>{thaiDate(block.date_to)}</td>
                  <td className="num text-right">{block.units >= totalUnits ? `${block.units} (ทั้งหมด)` : block.units}</td>
                  <td>{block.note ?? '-'}</td>
                  <td className="text-right">
                    <form action={remove}>
                      <input type="hidden" name="hotel_id" value={hotelId} />
                      <input type="hidden" name="room_id" value={roomId} />
                      <input type="hidden" name="block_id" value={block.id} />
                      <ConfirmButton message="เปิดขายช่วงนี้อีกครั้งใช่ไหม" className="btn-outline h-9 px-3 text-sm">
                        ลบ<span className="sr-only"> ช่วงปิด {thaiDate(block.date_from)}</span>
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <form action={add} className="flex flex-col gap-3 border-t border-line pt-4">
        <input type="hidden" name="hotel_id" value={hotelId} />
        <input type="hidden" name="room_id" value={roomId} />
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="ตั้งแต่คืนวันที่" htmlFor="block-from">
            <input id="block-from" name="date_from" type="date" required min={today} className="input" />
          </Field>
          <Field label="ถึงคืนวันที่" htmlFor="block-to">
            <input id="block-to" name="date_to" type="date" required min={today} className="input" />
          </Field>
          <Field label="จำนวนห้องที่ปิด" htmlFor="block-units">
            <input id="block-units" name="units" type="number" required min={1} max={1000} defaultValue={totalUnits || 1} className="input num" />
          </Field>
          <Field label="หมายเหตุ (ไม่บังคับ)" htmlFor="block-note">
            <input id="block-note" name="note" type="text" maxLength={200} className="input" />
          </Field>
        </div>
        <div>
          <SubmitButton>ปิดห้องช่วงนี้</SubmitButton>
        </div>
      </form>
    </section>
  );
}
