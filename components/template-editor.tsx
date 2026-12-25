'use client';

import { useState } from 'react';
import { SMS_MAX_LENGTH, renderTemplate, smsSegments, type Channel } from '@/lib/notify-text';
import { SubmitButton } from './submit-button';

/**
 * Editor of one notification text with a live count and a preview.
 * @param props server action, event and channel, stored text, placeholders with sample values, and whether the text differs from the default
 */
export function TemplateEditor({
  action,
  event,
  channel,
  subject: initialSubject,
  body: initialBody,
  sample,
  custom,
}: {
  action: (form: FormData) => Promise<void>;
  event: string;
  channel: Channel;
  subject: string;
  body: string;
  sample: Record<string, string>;
  custom: boolean;
}) {
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const isSms = channel === 'sms';
  const segments = smsSegments(body);
  const tooLong = isSms && body.length > SMS_MAX_LENGTH;

  return (
    <div className="flex min-w-0 flex-[5_1_420px] flex-wrap items-start gap-4">
      <form action={action} className="card flex min-w-0 flex-[3_1_380px] flex-col gap-4 p-5">
        <input type="hidden" name="event" value={event} />
        <input type="hidden" name="channel" value={channel} />
        {!isSms ? (
          <div>
            <label htmlFor="tpl-subject" className="label">
              หัวเรื่องอีเมล
            </label>
            <input id="tpl-subject" name="subject" className="input" maxLength={150} required value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
        ) : null}
        <div>
          <label htmlFor="tpl-body" className="label">
            ข้อความ
          </label>
          <textarea
            id="tpl-body"
            name="body"
            rows={isSms ? 5 : 10}
            required
            maxLength={isSms ? SMS_MAX_LENGTH : 4000}
            aria-describedby={isSms ? 'tpl-count' : undefined}
            className="box-border w-full rounded-lg border border-edge bg-white px-3 py-2.5 text-sm leading-normal text-ink"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          {isSms ? (
            <div id="tpl-count" aria-live="polite" className={`num mt-1 text-[13px] ${segments > 1 || tooLong ? 'text-warn' : 'text-muted'}`}>
              {body.length} ตัวอักษรก่อนแทนตัวแปร ใช้ราว {segments} เครดิตต่อผู้รับ (ภาษาไทย 70 ตัวอักษรต่อข้อความ ยาวกว่านั้นนับ 67 ต่อท่อน สูงสุด {SMS_MAX_LENGTH})
            </div>
          ) : null}
        </div>
        <div>
          <div className="label">แทรกตัวแปรต่อท้ายข้อความ</div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(sample).map((token) => (
              <button key={token} type="button" className="min-h-11 cursor-pointer rounded-lg border border-edge bg-white px-2.5 text-[13px] text-ink hover:bg-ground" onClick={() => setBody((text) => text + token)}>
                {token}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <SubmitButton name="intent" value="save">
            บันทึกข้อความ
          </SubmitButton>
          {custom ? (
            <button type="submit" name="intent" value="reset" formNoValidate className="btn-outline">
              คืนค่าเริ่มต้น
            </button>
          ) : null}
        </div>
      </form>
      <div className="flex min-w-0 flex-[2_1_240px] flex-col gap-2">
        <div className="text-xs text-muted">ตัวอย่างที่ผู้รับเห็น</div>
        {!isSms ? <div className="card p-4 text-sm font-semibold [overflow-wrap:anywhere]">{renderTemplate(subject, sample) || '(ยังไม่มีหัวเรื่อง)'}</div> : null}
        <div className="rounded-[14px] bg-tint px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{renderTemplate(body, sample) || '(ยังไม่มีข้อความ)'}</div>
        <div className="text-[13px] text-muted">ค่าในตัวอย่างเป็นข้อมูลสมมติ</div>
      </div>
    </div>
  );
}
