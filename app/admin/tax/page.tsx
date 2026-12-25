import type { Metadata } from 'next';
import Link from 'next/link';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice, PageHeader } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { bangkokToday, thaiDate } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';
import { TAX_COLUMNS, TAX_SHORT, money, taxTotals, toTaxDocument } from '@/lib/tax';
import { saveTaxSettings } from './actions';

export const metadata: Metadata = { title: 'ใบกำกับภาษี' };

const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

/**
 * First day of a month and of the month after it.
 * @param month "YYYY-MM"
 * @returns both dates as "YYYY-MM-DD"
 */
function monthRange(month: string): { from: string; to: string } {
  const year = Number(month.slice(0, 4));
  const index = Number(month.slice(5, 7));
  const next = index === 12 ? `${year + 1}-01` : `${year}-${String(index + 1).padStart(2, '0')}`;
  return { from: `${month}-01`, to: `${next}-01` };
}

/**
 * Seller details for tax documents and the documents issued in a month, with
 * the sums needed for the monthly VAT report.
 * @param props search parameters (month, ok, error)
 */
export default async function AdminTaxPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase } = await requireStaff();
  const today = bangkokToday();
  const asked = text(params.month, 7);
  const month = /^20\d\d-(0[1-9]|1[0-2])$/.test(asked) ? asked : today.slice(0, 7);
  const range = monthRange(month);
  const [{ data: settings }, { data: rows }] = await Promise.all([
    supabase.from('tax_settings').select('seller_name, seller_tax_id, seller_branch, seller_address, seller_phone, vat_rate, invoice_prefix, credit_prefix').maybeSingle(),
    supabase.from('tax_documents').select(TAX_COLUMNS).gte('issue_date', range.from).lt('issue_date', range.to).order('id').limit(2000),
  ]);
  const documents = ((rows ?? []) as unknown as Record<string, unknown>[]).map(toTaxDocument);
  const totals = taxTotals(documents);
  const ready = Boolean(settings?.seller_name && settings.seller_tax_id && settings.seller_address);
  const numbers = new Map(documents.map((item) => [item.id, item.number]));

  return (
    <main className="mx-auto flex max-w-[1100px] flex-col gap-6 px-4 py-6 md:px-6">
      <PageHeader title="ใบกำกับภาษี" subtitle="ออกให้การจองของบุคคลทั่วไปที่ขอใบกำกับภาษี โดยอัตโนมัติเมื่อรับชำระเงิน">
        {ready ? <Chip tone="ok">พร้อมออกเอกสาร</Chip> : <Chip tone="warn">ยังไม่ได้กรอกข้อมูลผู้ขาย</Chip>}
      </PageHeader>
      <Notice ok={text(params.ok)} error={text(params.error)} />

      <section className="card flex flex-col gap-4 p-5" aria-labelledby="list-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="list-title" className="text-lg font-bold">
            เอกสารเดือน {MONTHS[Number(month.slice(5, 7)) - 1]} {Number(month.slice(0, 4)) + 543} ({documents.length})
          </h2>
          <form method="get" className="flex items-end gap-2">
            <Field label="เดือน" htmlFor="month">
              <input id="month" name="month" type="month" defaultValue={month} max={today.slice(0, 7)} className="input" />
            </Field>
            <button type="submit" className="btn-outline">
              แสดง
            </button>
          </form>
        </div>
        {documents.length === 0 ? (
          <p className="text-muted">ไม่มีเอกสารที่ออกในเดือนนี้</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">เลขที่</th>
                  <th scope="col">วันที่</th>
                  <th scope="col">ชนิด</th>
                  <th scope="col">ลูกค้า</th>
                  <th scope="col" className="text-right!">
                    มูลค่า
                  </th>
                  <th scope="col" className="text-right!">
                    VAT
                  </th>
                  <th scope="col" className="text-right!">
                    รวม
                  </th>
                </tr>
              </thead>
              <tbody>
                {documents.map((item) => {
                  const sign = item.kind === 'credit' ? -1 : 1;
                  return (
                    <tr key={item.id}>
                      <th scope="row" className="num whitespace-nowrap">
                        <Link href={`/admin/tax/${item.id}`}>{item.number}</Link>
                      </th>
                      <td className="whitespace-nowrap">{thaiDate(item.issue_date)}</td>
                      <td className="whitespace-nowrap">
                        {TAX_SHORT[item.kind]}
                        {item.ref_id ? <span className="num block text-[13px] text-muted">อ้างถึง {numbers.get(item.ref_id) ?? 'ใบของเดือนก่อน'}</span> : null}
                      </td>
                      <td>
                        {item.buyer_name}
                        <span className="num block text-[13px] text-muted">{item.buyer_tax_id}</span>
                      </td>
                      <td className="num text-right!">{money(sign * item.net)}</td>
                      <td className="num text-right!">{money(sign * item.vat)}</td>
                      <td className="num text-right!">{money(sign * item.total)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="font-bold">
                  <th scope="row" colSpan={4} className="text-right!">
                    รวมทั้งเดือน (ใบกำกับภาษี หัก ใบลดหนี้)
                  </th>
                  <td className="num text-right!">{money(totals.net)}</td>
                  <td className="num text-right!">{money(totals.vat)}</td>
                  <td className="num text-right!">{money(totals.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <form id="seller" action={saveTaxSettings} className="card flex flex-col gap-4 p-5">
        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-lg font-bold">ข้อมูลผู้ขายบนเอกสาร</legend>
          <p className="text-sm text-muted">ใช้กับเอกสารที่ออกหลังจากบันทึก เอกสารที่ออกไปแล้วไม่เปลี่ยน</p>
          <Field label="ชื่อบริษัทตามทะเบียนภาษีมูลค่าเพิ่ม" htmlFor="seller_name">
            <input id="seller_name" name="seller_name" type="text" required maxLength={200} defaultValue={String(settings?.seller_name ?? '')} className="input" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="เลขประจำตัวผู้เสียภาษี 13 หลัก" htmlFor="seller_tax_id">
              <input id="seller_tax_id" name="seller_tax_id" type="text" inputMode="numeric" required maxLength={17} defaultValue={String(settings?.seller_tax_id ?? '')} className="input num" />
            </Field>
            <Field label="สำนักงานใหญ่ / สาขาที่" htmlFor="seller_branch" hint="เช่น สำนักงานใหญ่ หรือ สาขาที่ 00001">
              <input id="seller_branch" name="seller_branch" type="text" required maxLength={100} defaultValue={String(settings?.seller_branch ?? 'สำนักงานใหญ่')} className="input" />
            </Field>
          </div>
          <Field label="ที่อยู่ตามทะเบียน" htmlFor="seller_address">
            <textarea id="seller_address" name="seller_address" required maxLength={500} rows={3} defaultValue={String(settings?.seller_address ?? '')} className="input h-auto py-2" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="โทรศัพท์ (ไม่บังคับ)" htmlFor="seller_phone">
              <input id="seller_phone" name="seller_phone" type="text" maxLength={50} defaultValue={String(settings?.seller_phone ?? '')} className="input" />
            </Field>
            <Field label="อัตรา VAT (%)" htmlFor="vat_rate">
              <input id="vat_rate" name="vat_rate" type="number" required min={0} max={30} step="0.01" defaultValue={Number(settings?.vat_rate ?? 7)} className="input num" />
            </Field>
            <Field label="อักษรนำเลขที่ใบกำกับภาษี" htmlFor="invoice_prefix" hint="A–Z ไม่เกิน 6 ตัว">
              <input id="invoice_prefix" name="invoice_prefix" type="text" required maxLength={6} pattern="[A-Za-z]{1,6}" defaultValue={String(settings?.invoice_prefix ?? 'INV')} className="input" />
            </Field>
            <Field label="อักษรนำเลขที่ใบลดหนี้" htmlFor="credit_prefix" hint="ต้องต่างจากใบกำกับภาษี">
              <input id="credit_prefix" name="credit_prefix" type="text" required maxLength={6} pattern="[A-Za-z]{1,6}" defaultValue={String(settings?.credit_prefix ?? 'CN')} className="input" />
            </Field>
          </div>
        </fieldset>
        <div>
          <SubmitButton>บันทึกข้อมูลผู้ขาย</SubmitButton>
        </div>
        <p className="text-[13px] text-muted">เลขที่เอกสารเรียงต่อกันไม่ข้าม แยกตามชนิดและปี เช่น INV2026-000001 เอกสารที่ออกแล้วแก้ไขหรือลบไม่ได้ ถ้าผิดให้ออกใบลดหนี้ในหน้าการจอง</p>
      </form>
    </main>
  );
}
