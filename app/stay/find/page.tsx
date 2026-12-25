import type { Metadata } from 'next';
import { Captcha } from '@/components/captcha';
import { SubmitButton } from '@/components/submit-button';
import { captchaSiteKey } from '@/lib/captcha';
import { Field, Notice } from '@/components/ui';
import { text, type ParamValue } from '@/lib/params';
import { findBooking } from '../actions';

export const metadata: Metadata = { title: 'ตรวจสอบการจอง' };

/**
 * Find a public booking by its number and the contact used to book.
 * @param props search parameters (error)
 */
export default async function FindBookingPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const query = await searchParams;
  return (
    <main data-reveal-group="up" className="mx-auto flex max-w-[520px] flex-col gap-6 px-4 py-8 md:px-6">
      <div>
        <h1 className="text-[28px] leading-tight font-bold">ตรวจสอบการจอง</h1>
        <p className="text-sm text-muted">สำหรับการจองแบบไม่ได้เข้าสู่ระบบ ใช้ดูสถานะ ชำระเงิน หรือแนบสลิป</p>
      </div>
      <Notice error={text(query.error)} />
      <form action={findBooking} className="card flex flex-col gap-4 p-5">
        <Field label="เลขที่จอง" htmlFor="code" hint="อยู่ในอีเมลยืนยัน เช่น 20270105/12345">
          <input id="code" name="code" type="text" required maxLength={20} inputMode="text" autoComplete="off" className="input" />
        </Field>
        <Field label="เบอร์มือถือหรืออีเมลที่ใช้จอง" htmlFor="contact">
          <input id="contact" name="contact" type="text" required maxLength={200} autoComplete="off" className="input" />
        </Field>
        <Captcha siteKey={captchaSiteKey()} />
        <SubmitButton>เปิดการจอง</SubmitButton>
      </form>
    </main>
  );
}
