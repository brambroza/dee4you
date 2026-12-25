import Link from 'next/link';
import { ConfirmButton } from '@/components/confirm-button';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field } from '@/components/ui';
import { baht, thaiDate } from '@/lib/format';
import { TAX_SHORT, remaining, type TaxDocument } from '@/lib/tax';
import { issueCreditNote, issueTaxInvoice, saveTaxBuyer } from '@/app/admin/tax/actions';

/** Buyer details kept with a public booking. */
export interface TaxBuyer {
  want_tax_invoice: boolean;
  tax_name: string | null;
  tax_id: string | null;
  tax_branch: string | null;
  tax_address: string | null;
}

/**
 * Tax documents of a public booking for staff: the documents issued, the
 * buyer details, issuing an invoice by hand and issuing a credit note.
 * @param props booking id, whether it is paid, buyer details, documents and whether the seller details are complete
 */
export function TaxCard({ bookingId, paid, buyer, documents, sellerReady }: { bookingId: number; paid: boolean; buyer: TaxBuyer; documents: TaxDocument[]; sellerReady: boolean }) {
  const invoices = documents.filter((item) => item.kind === 'invoice');
  const open = invoices.filter((item) => remaining(item, documents) > 0);
  const canIssue = paid && open.length === 0;
  const hasBuyer = buyer.want_tax_invoice && Boolean(buyer.tax_name && buyer.tax_id && buyer.tax_address);
  return (
    <section id="tax" className="card flex flex-col gap-4 p-5" aria-labelledby="tax-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="tax-title" className="font-semibold">
          ใบกำกับภาษี
        </h2>
        {open.length > 0 ? <Chip tone="ok">ออกแล้ว</Chip> : buyer.want_tax_invoice ? <Chip tone="warn">{paid ? 'รอออกเอกสาร' : 'ออกเมื่อรับชำระ'}</Chip> : <Chip tone="off">ลูกค้าไม่ได้ขอ</Chip>}
      </div>

      {documents.length > 0 ? (
        <ul className="flex flex-col">
          {documents.map((item) => (
            <li key={item.id} className="flex flex-wrap items-baseline gap-x-3 border-t border-line py-2 first:border-t-0">
              <Link href={`/admin/tax/${item.id}`} className="num font-semibold">
                {item.number}
              </Link>
              <span className="text-sm">{TAX_SHORT[item.kind]}</span>
              <span className="text-sm text-muted">{thaiDate(item.issue_date)}</span>
              <span className="num ml-auto">
                {item.kind === 'credit' ? '−' : ''}
                {baht(item.total)} บาท
              </span>
              {item.kind === 'invoice' && remaining(item, documents) !== item.total ? <span className="num w-full text-right text-[13px] text-muted">คงเหลือหลังลดหนี้ {baht(remaining(item, documents))} บาท</span> : null}
              {item.reason ? <span className="w-full text-[13px] text-muted">เหตุผล: {item.reason}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {canIssue ? (
        <>
          {!sellerReady ? (
            <p role="status" className="rounded-lg border border-warn bg-warn-bg px-3 py-2 text-sm text-warn">
              ยังไม่ได้กรอกข้อมูลผู้ขาย จึงยังออกเอกสารไม่ได้ <Link href="/admin/tax#seller">ไปกรอกข้อมูลผู้ขาย</Link>
            </p>
          ) : null}
          <form action={saveTaxBuyer} className="flex flex-col gap-3 border-t border-line pt-3">
            <input type="hidden" name="booking_id" value={bookingId} />
            <h3 className="text-sm font-semibold">ข้อมูลผู้ซื้อบนใบกำกับภาษี</h3>
            <Field label="ชื่อบุคคลหรือบริษัท" htmlFor="tax_name">
              <input id="tax_name" name="tax_name" type="text" required maxLength={200} defaultValue={buyer.tax_name ?? ''} className="input" />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="เลขประจำตัวผู้เสียภาษี 13 หลัก" htmlFor="tax_id">
                <input id="tax_id" name="tax_id" type="text" inputMode="numeric" required maxLength={17} defaultValue={buyer.tax_id ?? ''} className="input num" />
              </Field>
              <Field label="สาขา (ไม่บังคับ)" htmlFor="tax_branch">
                <input id="tax_branch" name="tax_branch" type="text" maxLength={100} defaultValue={buyer.tax_branch ?? ''} className="input" />
              </Field>
            </div>
            <Field label="ที่อยู่" htmlFor="tax_address">
              <textarea id="tax_address" name="tax_address" required maxLength={500} rows={2} defaultValue={buyer.tax_address ?? ''} className="input h-auto py-2" />
            </Field>
            <div>
              <SubmitButton>บันทึกข้อมูลผู้ซื้อ</SubmitButton>
            </div>
          </form>
          {hasBuyer && sellerReady ? (
            <form action={issueTaxInvoice} className="border-t border-line pt-3">
              <input type="hidden" name="booking_id" value={bookingId} />
              <ConfirmButton message="ออกใบกำกับภาษีตามข้อมูลผู้ซื้อนี้ใช่ไหม ออกแล้วแก้ไขหรือลบไม่ได้ ถ้าผิดต้องออกใบลดหนี้" className="btn">
                ออกใบกำกับภาษี
              </ConfirmButton>
            </form>
          ) : null}
        </>
      ) : null}

      {open.map((invoice) => (
        <form key={invoice.id} action={issueCreditNote} className="flex flex-col gap-3 border-t border-line pt-3">
          <input type="hidden" name="booking_id" value={bookingId} />
          <input type="hidden" name="invoice_id" value={invoice.id} />
          <h3 className="text-sm font-semibold">
            ออกใบลดหนี้ของ <span className="num">{invoice.number}</span>
          </h3>
          <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
            <Field label="ยอดที่ลด (บาท รวม VAT)" htmlFor={`credit-amount-${invoice.id}`} hint={`ไม่เกิน ${baht(remaining(invoice, documents))}`}>
              <input id={`credit-amount-${invoice.id}`} name="amount" type="number" inputMode="numeric" required min={1} max={remaining(invoice, documents)} defaultValue={remaining(invoice, documents)} className="input num" />
            </Field>
            <Field label="เหตุผล" htmlFor={`credit-reason-${invoice.id}`} hint="เช่น ข้อมูลผู้ซื้อผิด ลดราคา คืนเงินบางส่วน">
              <input id={`credit-reason-${invoice.id}`} name="reason" type="text" required maxLength={300} className="input" />
            </Field>
          </div>
          <div>
            <ConfirmButton message="ออกใบลดหนี้ใช่ไหม ออกแล้วแก้ไขหรือลบไม่ได้" className="btn-outline">
              ออกใบลดหนี้
            </ConfirmButton>
          </div>
          <p className="text-[13px] text-muted">ถ้าข้อมูลผู้ซื้อผิด: ออกใบลดหนี้เต็มจำนวน แก้ข้อมูลผู้ซื้อ แล้วออกใบกำกับภาษีใบใหม่</p>
        </form>
      ))}
    </section>
  );
}
