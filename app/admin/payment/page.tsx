import type { Metadata } from 'next';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice, PageHeader } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { text, type ParamValue } from '@/lib/params';
import { promptPayQr } from '@/lib/payment-qr';
import { promptPayKind } from '@/lib/promptpay';
import { savePaymentSettings } from './actions';

export const metadata: Metadata = { title: 'รับชำระ' };

const KINDS = { mobile: 'เบอร์มือถือ', tax: 'เลขประจำตัวผู้เสียภาษี / บัตรประชาชน', ewallet: 'e-Wallet' } as const;

/**
 * PromptPay account for payments of public bookings, with a sample QR to try.
 * @param props search parameters (ok, error)
 */
export default async function AdminPaymentPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const { data } = await supabase.from('payment_settings').select('promptpay_id, promptpay_name, pay_minutes').maybeSingle();
  const id = String(data?.promptpay_id ?? '');
  const kind = promptPayKind(id);
  const sample = kind ? await promptPayQr(id, 1) : null;
  return (
    <main className="mx-auto flex max-w-[1000px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="รับชำระ" subtitle="บัญชี PromptPay ที่รับเงินจากการจองของบุคคลทั่วไป">
        {kind ? <Chip tone="ok">เปิดรับจองบุคคลทั่วไป</Chip> : <Chip tone="off">ยังไม่เปิดรับจองบุคคลทั่วไป</Chip>}
      </PageHeader>
      <Notice ok={text(params.ok)} error={text(params.error)} />
      <div className="flex flex-wrap items-start gap-4">
        <form action={savePaymentSettings} className="card flex min-w-0 flex-[3_1_380px] flex-col gap-4 p-5">
          <Field label="หมายเลข PromptPay" htmlFor="promptpay_id" hint="เบอร์มือถือ 10 หลัก เลขผู้เสียภาษีหรือบัตรประชาชน 13 หลัก หรือ e-Wallet 15 หลัก">
            <input id="promptpay_id" name="promptpay_id" type="text" inputMode="numeric" required maxLength={20} defaultValue={id} className="input" />
          </Field>
          <Field label="ชื่อบัญชีที่ลูกค้าจะเห็นตอนโอน" htmlFor="promptpay_name" hint="พิมพ์ให้ตรงกับชื่อที่แอปธนาคารแสดง ลูกค้าใช้ตรวจก่อนยืนยันการโอน">
            <input id="promptpay_name" name="promptpay_name" type="text" required maxLength={100} defaultValue={String(data?.promptpay_name ?? '')} className="input" />
          </Field>
          <Field label="เวลาที่กันห้องรอชำระ (นาที)" htmlFor="pay_minutes" hint="15 ถึง 1440 นาที ครบเวลาแล้วไม่แนบสลิป ระบบยกเลิกและปล่อยห้อง">
            <input id="pay_minutes" name="pay_minutes" type="number" required min={15} max={1440} defaultValue={Number(data?.pay_minutes ?? 60)} className="input" />
          </Field>
          <div>
            <SubmitButton>บันทึก</SubmitButton>
          </div>
          <p className="text-[13px] text-muted">ระบบไม่ได้เชื่อมกับธนาคาร: ลูกค้าโอนแล้วแนบสลิป เจ้าหน้าที่ตรวจยอดเงินเข้าบัญชีเองแล้วกดรับชำระในหน้าการจอง</p>
        </form>
        <section className="card flex min-w-0 flex-[2_1_260px] flex-col items-center gap-2 p-5 text-center" aria-labelledby="sample">
          <h2 id="sample" className="self-start font-semibold">
            QR ทดสอบ 1 บาท
          </h2>
          {sample && kind ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sample} alt="QR PromptPay ทดสอบ ยอด 1 บาท" width={220} height={220} className="rounded-lg border border-line bg-white" />
              <p className="text-sm">ประเภท: {KINDS[kind]}</p>
              <p className="text-[13px] text-muted">สแกนด้วยแอปธนาคารเพื่อดูว่าชื่อบัญชีถูกต้อง ไม่ต้องกดยืนยันการโอน</p>
            </>
          ) : (
            <p className="py-8 text-sm text-muted">บันทึกหมายเลข PromptPay ก่อน แล้ว QR ทดสอบจะแสดงตรงนี้</p>
          )}
        </section>
      </div>
    </main>
  );
}
