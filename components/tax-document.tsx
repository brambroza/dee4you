import { thaiDate } from '@/lib/format';
import { TAX_TITLE, bahtText, money, taxIdText, type TaxDocument } from '@/lib/tax';

/**
 * One row of the amount summary.
 * @param props label, amount and whether it is the closing line
 */
function AmountRow({ label, amount, strong = false }: { label: string; amount: number; strong?: boolean }) {
  return (
    <tr className={strong ? 'font-bold' : undefined}>
      <th scope="row" className={`py-1 pr-4 text-left ${strong ? 'font-bold' : 'font-normal'}`}>
        {label}
      </th>
      <td className="num py-1 text-right whitespace-nowrap">{money(amount)}</td>
    </tr>
  );
}

/**
 * A tax invoice or credit note laid out for the screen and for printing.
 * @param props the document and, for a credit note, the invoice it refers to
 */
export function TaxDocumentView({ document, invoice }: { document: TaxDocument; invoice?: TaxDocument | null }) {
  const credit = document.kind === 'credit';
  const rate = `${Number(document.vat_rate)}%`;
  return (
    <article className="card flex flex-col gap-5 bg-white p-6 text-[15px] md:p-8" aria-labelledby="doc-title">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-[60%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.png" alt="Hotel Fleet Card" width={149} height={48} className="mb-3 h-12 w-auto" />
          <div className="text-lg font-bold">{document.seller_name}</div>
          <div className="whitespace-pre-line">{document.seller_address}</div>
          {document.seller_phone ? <div>โทร {document.seller_phone}</div> : null}
          <div>
            เลขประจำตัวผู้เสียภาษี <span className="num">{taxIdText(document.seller_tax_id)}</span> ({document.seller_branch})
          </div>
        </div>
        <div className="text-right">
          <h1 id="doc-title" className="text-xl font-bold">
            {TAX_TITLE[document.kind]}
          </h1>
          <dl className="mt-2 grid grid-cols-[auto_auto] justify-end gap-x-3 gap-y-0.5 text-left">
            <dt className="text-muted">เลขที่</dt>
            <dd className="num font-semibold">{document.number}</dd>
            <dt className="text-muted">วันที่</dt>
            <dd>{thaiDate(document.issue_date)}</dd>
          </dl>
        </div>
      </header>

      <section aria-label="ผู้ซื้อ" className="rounded-lg border border-line p-4">
        <div className="text-sm text-muted">ลูกค้า</div>
        <div className="font-semibold">{document.buyer_name}</div>
        <div className="whitespace-pre-line">{document.buyer_address}</div>
        <div>
          เลขประจำตัวผู้เสียภาษี <span className="num">{taxIdText(document.buyer_tax_id)}</span>
          {document.buyer_branch ? ` (${document.buyer_branch})` : ''}
        </div>
      </section>

      {credit && invoice ? (
        <p>
          อ้างถึงใบกำกับภาษีเลขที่ <span className="num font-semibold">{invoice.number}</span> ลงวันที่ {thaiDate(invoice.issue_date)}
        </p>
      ) : null}

      <table className="w-full border-collapse">
        <thead>
          <tr className="border-y border-line text-left">
            <th scope="col" className="py-2 pr-4">
              รายการ
            </th>
            <th scope="col" className="py-2 text-right whitespace-nowrap">
              จำนวนเงิน (บาท)
            </th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-line align-top">
            <td className="py-3 pr-4">
              {credit ? 'ลดหนี้: ' : ''}
              {document.description}
            </td>
            <td className="num py-3 text-right whitespace-nowrap">{money(document.total)}</td>
          </tr>
        </tbody>
      </table>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {credit ? (
            <p>
              <span className="text-muted">เหตุผลที่ลดหนี้: </span>
              {document.reason}
            </p>
          ) : null}
          <p>
            <span className="text-muted">จำนวนเงินรวม (ตัวอักษร): </span>
            <span className="font-semibold">{bahtText(document.total)}</span>
          </p>
        </div>
        <table className="ml-auto">
          <tbody>
            {credit && invoice ? (
              <>
                <AmountRow label="มูลค่าตามใบกำกับภาษีเดิม" amount={invoice.net} />
                <AmountRow label="มูลค่าที่ถูกต้อง" amount={Math.round((invoice.net - document.net) * 100) / 100} />
                <AmountRow label="ผลต่าง" amount={document.net} />
              </>
            ) : (
              <AmountRow label="มูลค่าก่อนภาษีมูลค่าเพิ่ม" amount={document.net} />
            )}
            <AmountRow label={`ภาษีมูลค่าเพิ่ม ${rate}`} amount={document.vat} />
            <AmountRow label={credit ? 'รวมเงินที่ลดหนี้' : 'จำนวนเงินรวมทั้งสิ้น'} amount={document.total} strong />
          </tbody>
        </table>
      </div>

      <footer className="flex flex-wrap justify-between gap-4 border-t border-line pt-4 text-sm text-muted">
        <span>ราคารวมภาษีมูลค่าเพิ่มแล้ว</span>
        {document.issued_by ? <span>ผู้ออกเอกสาร: {document.issued_by}</span> : null}
      </footer>
    </article>
  );
}
