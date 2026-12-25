import Link from 'next/link';
import { baht, thaiDate, type BookingStatus } from '@/lib/format';
import { one } from '@/lib/queries';
import { SubmitButton } from './submit-button';
import { StatusChip } from './ui';

/** Booking row as selected for lists. */
export interface BookingRow {
  id: number;
  code: string;
  check_in: string;
  check_out: string;
  nights: number;
  units: number;
  price_total: number;
  status: BookingStatus;
  guest_name: string | null;
  hotel: { name: string; province: { name_th: string } | { name_th: string }[] | null } | { name: string; province: { name_th: string } | { name_th: string }[] | null }[] | null;
  member?: { first_name: string; last_name: string; company?: { name: string } | { name: string }[] | null } | { first_name: string; last_name: string; company?: { name: string } | { name: string }[] | null }[] | null;
  /** Payment record of a booking from the public channel; absent for employee bookings. */
  pay?: { booking_id: number } | { booking_id: number }[] | null;
}

/** Columns selected for BookingRow. */
export const BOOKING_COLUMNS =
  'id, code, check_in, check_out, nights, units, price_total, status, guest_name, hotel:hotels(name, province:provinces(name_th))';

/**
 * One-click confirm for a booking that is waiting, used in the staff queue.
 * @param props server action, booking id and code, query string of the list to return to, and whether to fill the width
 */
function QuickConfirm({ action, id, code, query, wide = false }: { action: (form: FormData) => Promise<void>; id: number; code: string; query: string; wide?: boolean }) {
  return (
    <form action={action}>
      <input type="hidden" name="booking_id" value={id} />
      <input type="hidden" name="status" value="confirmed" />
      <input type="hidden" name="note" value="" />
      <input type="hidden" name="back" value="list" />
      <input type="hidden" name="back_query" value={query} />
      <SubmitButton className={`btn whitespace-nowrap ${wide ? 'w-full' : ''}`}>
        ยืนยัน<span className="sr-only">การจอง {code}</span>
      </SubmitButton>
    </form>
  );
}

/**
 * List of bookings: a table on wide screens, cards on phones.
 * @param props rows, link prefix for the detail page, whether to show the company, and an optional
 *   server action that adds a confirm button to rows waiting for confirmation, with the query
 *   string of the list so its filters survive the confirmation
 */
export function BookingTable({
  rows,
  hrefBase,
  showCompany = false,
  confirm,
  confirmQuery = '',
}: {
  rows: BookingRow[];
  hrefBase: string;
  showCompany?: boolean;
  confirm?: (form: FormData) => Promise<void>;
  confirmQuery?: string;
}) {
  if (rows.length === 0) return <div className="card p-8 text-center text-muted">ไม่มีรายการจอง</div>;
  const view = rows.map((row) => {
    const hotel = one(row.hotel);
    const member = one(row.member);
    return {
      row,
      hotelName: hotel?.name ?? 'ที่พักปิดให้บริการแล้ว',
      province: one(hotel?.province)?.name_th ?? '',
      who: row.guest_name ?? (member ? `${member.first_name} ${member.last_name}`.trim() : '-'),
      company: one(member?.company)?.name ?? (one(row.pay) ? 'ลูกค้าทั่วไป' : ''),
      dates: `${thaiDate(row.check_in, false)} – ${thaiDate(row.check_out)}`,
    };
  });
  return (
    <>
      <div className="card hidden overflow-x-auto md:block">
        <table className="tbl min-w-[880px]">
          <thead>
            <tr>
              <th scope="col" className="w-[15%]">เลขที่จอง</th>
              <th scope="col" className="w-[19%]">ผู้เข้าพัก</th>
              <th scope="col" className="w-[24%]">ที่พัก</th>
              <th scope="col" className="w-[17%]">เข้าพัก</th>
              <th scope="col" className="w-[6%] text-right!">คืน</th>
              <th scope="col" className="w-[9%] text-right! whitespace-nowrap">ยอด (บาท)</th>
              <th scope="col" className="w-[10%]">สถานะ</th>
              {confirm ? (
                <th scope="col">
                  <span className="sr-only">จัดการ</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody>
            {view.map(({ row, hotelName, province, who, company, dates }) => (
              <tr key={row.id}>
                <th scope="row" className="num">
                  <Link href={`${hrefBase}/${row.id}`}>{row.code}</Link>
                </th>
                <td>
                  <div>{who}</div>
                  {showCompany && company ? <div className="text-[13px] text-muted">{company}</div> : null}
                </td>
                <td>
                  <div>{hotelName}</div>
                  <div className="text-[13px] text-muted">{province}</div>
                </td>
                <td className="whitespace-nowrap">{dates}</td>
                <td className="num text-right!">{row.nights}</td>
                <td className="num text-right!">{baht(row.price_total)}</td>
                <td>
                  <StatusChip status={row.status} />
                </td>
                {confirm ? <td>{row.status === 'pending' ? <QuickConfirm action={confirm} id={row.id} code={row.code} query={confirmQuery} /> : null}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="flex flex-col gap-2.5 md:hidden">
        {view.map(({ row, hotelName, province, who, company, dates }) => (
          <li key={row.id} className="flex flex-col gap-1.5">
            <Link href={`${hrefBase}/${row.id}`} className="card flex flex-col gap-1.5 p-4 text-ink hover:text-ink">
              <div className="flex items-start justify-between gap-3">
                <span className="font-semibold">{hotelName}</span>
                <StatusChip status={row.status} />
              </div>
              <div className="text-[13px] text-muted">
                {province}
                {province ? ' · ' : ''}
                {dates} · {row.nights} คืน
              </div>
              <div className="flex items-end justify-between gap-3">
                <span className="text-[13px] text-muted">
                  <span className="num">{row.code}</span> · {who}
                  {showCompany && company ? ` · ${company}` : ''}
                </span>
                <span className="num font-bold">{baht(row.price_total)} บาท</span>
              </div>
            </Link>
            {confirm && row.status === 'pending' ? <QuickConfirm action={confirm} id={row.id} code={row.code} query={confirmQuery} wide /> : null}
          </li>
        ))}
      </ul>
    </>
  );
}
