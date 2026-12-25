import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PrintButton } from '@/components/print-button';
import { TaxDocumentView } from '@/components/tax-document';
import { requireStaff } from '@/lib/auth';
import { TAX_COLUMNS, toTaxDocument } from '@/lib/tax';

export const metadata: Metadata = { title: 'เอกสารภาษี' };

/**
 * One tax invoice or credit note, ready to print.
 * @param props route params (document id)
 */
export default async function AdminTaxDocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireStaff();
  if (!/^\d{1,10}$/.test(id)) notFound();
  const { data } = await supabase.from('tax_documents').select(TAX_COLUMNS).eq('id', Number(id)).maybeSingle();
  if (!data) notFound();
  const document = toTaxDocument(data as unknown as Record<string, unknown>);
  const { data: ref } = document.ref_id ? await supabase.from('tax_documents').select(TAX_COLUMNS).eq('id', document.ref_id).maybeSingle() : { data: null };
  return (
    <main className="mx-auto flex max-w-[860px] flex-col gap-4 px-4 py-6 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <nav aria-label="เส้นทาง" className="flex flex-wrap gap-x-4 text-sm">
          <Link href="/admin/tax">← เอกสารภาษีทั้งหมด</Link>
          <Link href={`/admin/bookings/${document.booking_id}#tax`}>ไปที่การจอง</Link>
        </nav>
        <PrintButton>พิมพ์ / บันทึกเป็น PDF</PrintButton>
      </div>
      <TaxDocumentView document={document} invoice={ref ? toTaxDocument(ref as unknown as Record<string, unknown>) : null} />
    </main>
  );
}
