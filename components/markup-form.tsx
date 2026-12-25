import { SubmitButton } from '@/components/submit-button';
import { amountLabel, type Amount } from '@/lib/price-rules';

/**
 * Form for the markup of the whole system, a hotel or a room.
 * @param props scope with its ids, page to return to, the own markup (null when inherited), a text for the inherited value and the save action
 */
export function MarkupForm({
  scope,
  hotelId,
  roomId,
  back,
  current,
  inherited,
  save,
}: {
  scope: 'global' | 'hotel' | 'room';
  hotelId?: number;
  roomId?: number;
  back: string;
  current: Amount | null;
  inherited?: string;
  save: (form: FormData) => Promise<void>;
}) {
  const prefix = `markup-${scope}`;
  return (
    <form action={save} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="scope" value={scope} />
      <input type="hidden" name="back" value={back} />
      {hotelId ? <input type="hidden" name="hotel_id" value={hotelId} /> : null}
      {roomId ? <input type="hidden" name="room_id" value={roomId} /> : null}
      <div className="min-w-[200px] flex-1">
        <label htmlFor={`${prefix}-kind`} className="label">
          ชนิด markup
        </label>
        <select id={`${prefix}-kind`} name="kind" defaultValue={current?.kind ?? (scope === 'global' ? 'percent' : 'inherit')} className="input">
          {scope !== 'global' ? <option value="inherit">ใช้ค่าจากระดับบน{inherited ? ` (${inherited})` : ''}</option> : null}
          <option value="percent">เปอร์เซ็นต์ของราคาทุน (%)</option>
          <option value="baht">จำนวนเงินต่อคืน (บาท)</option>
        </select>
      </div>
      <div className="w-36">
        <label htmlFor={`${prefix}-value`} className="label">
          จำนวน
        </label>
        <input id={`${prefix}-value`} name="value" type="number" min={0} max={1000000} defaultValue={current?.value ?? ''} className="input num" />
      </div>
      <SubmitButton>บันทึก markup</SubmitButton>
      <p className="w-full text-[13px] text-muted">ตอนนี้: {current ? amountLabel(current) : `ใช้ค่าจากระดับบน${inherited ? ` (${inherited})` : ''}`}</p>
    </form>
  );
}
