import { baht, thaiDate } from '@/lib/format';
import { messageFor } from '@/lib/messages';
import type { Quote } from '@/lib/price-rules';

/**
 * Price of a stay before booking: each night, the normal price when a
 * discount applies, the coupon and the total; plus a small form to try a
 * coupon code (it reloads the page with ?coupon=).
 * @param props the quote (null when the room cannot be priced), the path and parameters of the page for the coupon form, and the code typed
 */
export function PriceSummary({
  quote,
  path,
  keep,
  typed,
  totalLabel = 'ยอดรวม',
}: {
  quote: Quote | null;
  path: string;
  keep: Record<string, string | number>;
  typed: string;
  totalLabel?: string;
}) {
  const saved = quote ? quote.listTotal - quote.total - quote.couponAmount : 0;
  return (
    <>
      {quote && (quote.nights.length > 1 || saved > 0 || quote.couponAmount > 0) ? (
        <table className="w-full border-t border-line text-[13px]">
          <caption className="pt-3 pb-1 text-left text-muted">ราคาแต่ละคืน{saved > 0 || quote.couponAmount > 0 ? ' หลังหักส่วนลด (ราคาปกติขีดฆ่า)' : ''}</caption>
          <tbody>
            {quote.nights.map((night) => {
              const share = night.price;
              return (
                <tr key={night.night}>
                  <th scope="row" className="py-0.5 text-left font-normal">
                    {thaiDate(night.night, false)}
                  </th>
                  <td className="num py-0.5 text-right">
                    {night.list > share ? (
                      <>
                        <s className="mr-2 text-muted">
                          <span className="sr-only">ราคาปกติ </span>
                          {baht(night.list)}
                        </s>
                        <span className="sr-only">ราคาหลังลด </span>
                      </>
                    ) : null}
                    {baht(share)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
      {quote && (saved > 0 || quote.couponAmount > 0) ? (
        <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-line pt-3 text-[13px]">
          <dt className="text-muted">ราคาปกติ</dt>
          <dd className="num text-right">{baht(quote.listTotal)}</dd>
          {saved > 0 ? (
            <>
              <dt className="text-ok">ส่วนลด</dt>
              <dd className="num text-right text-ok">−{baht(saved)}</dd>
            </>
          ) : null}
          {quote.couponAmount > 0 ? (
            <>
              <dt className="text-ok">โค้ด {quote.couponCode}</dt>
              <dd className="num text-right text-ok">−{baht(quote.couponAmount)}</dd>
            </>
          ) : null}
        </dl>
      ) : null}
      <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
        <span className="font-semibold">{totalLabel}</span>
        <span className="num text-[28px] font-bold text-price">{baht(quote?.total ?? 0)} บาท</span>
      </div>
      <form method="get" action={path} className="flex flex-col gap-2 border-t border-line pt-3">
        {Object.entries(keep).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <label htmlFor="coupon" className="label">
          โค้ดส่วนลด (ถ้ามี)
        </label>
        <div className="flex gap-2">
          <input id="coupon" name="coupon" type="text" maxLength={20} autoComplete="off" autoCapitalize="characters" defaultValue={typed} className="input uppercase" />
          <button type="submit" className="btn-outline whitespace-nowrap">
            ใช้โค้ด
          </button>
        </div>
        {quote?.couponError ? (
          <p role="alert" className="text-[13px] text-warn">
            {messageFor(quote.couponError)}
          </p>
        ) : quote?.couponCode ? (
          <p className="text-[13px] text-ok">ใช้โค้ด {quote.couponCode} แล้ว ลด {baht(quote.couponAmount)} บาท</p>
        ) : (
          <p className="text-[13px] text-muted">กดใช้โค้ดก่อนกรอกข้อมูลผู้เข้าพัก หน้าจะโหลดใหม่</p>
        )}
      </form>
    </>
  );
}
