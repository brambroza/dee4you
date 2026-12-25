import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PrintButton } from '@/components/print-button';
import { TaxDocumentView } from '@/components/tax-document';
import { text, type ParamValue } from '@/lib/params';
import { loadPublicBooking } from '@/lib/public-booking';
import { createAdminClient } from '@/lib/supabase/server';
import { TAX_COLUMNS, toTaxDocument } from '@/lib/tax';

// The link holds the access token: keep it out of search engines and of the "Referer" header.
export const metadata: Metadata = { title: 'เอกสารภาษี', robots: { index: false, follow: false }, referrer: 'no-referrer' };

/**
 * A tax document of a public booking, for whoever holds the booking link.
 * @param props route params (booking id, document id) and search parameters (t = access token)
 */
export default async function PublicTaxDocumentPage({ params, searchParams }: { params: Promise<{ id: string; docId: string }>; searchParams: Promise<Record<string, ParamValue>> }) {
  const { id, docId } = await params;
  const token = text((await searchParams).t, 64);
  if (!/^\d{1,10}$/.test(id) || !/^\d{1,10}$/.test(docId) || !/^[0-9a-f]{64}$/.test(token)) notFound();
  const admin = createAdminClient();
  const booking = await loadPublicBooking(admin, Number(id), token);
  if (!booking) notFound();
  // The document must belong to the booking the token opens.
  const { data } = await admin.from('tax_documents').select(TAX_COLUMNS).eq('id', Number(docId)).eq('booking_id', booking.id).maybeSingle();
  if (!data) notFound();
  const document = toTaxDocument(data as unknown as Record<string, unknown>);
  const { data: ref } = document.ref_id ? await admin.from('tax_documents').select(TAX_COLUMNS).eq('id', document.ref_id).eq('booking_id', booking.id).maybeSingle() : { data: null };
  return (
    <main className="mx-auto flex max-w-[860px] flex-col gap-4 px-4 py-6 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/stay/booking/${booking.id}?t=${token}`} className="text-sm">
          ← กลับไปที่การจอง
        </Link>
        <PrintButton>พิมพ์ / บันทึกเป็น PDF</PrintButton>
      </div>
      <TaxDocumentView document={document} invoice={ref ? toTaxDocument(ref as unknown as Record<string, unknown>) : null} />
    </main>
  );
}
