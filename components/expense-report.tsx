import { baht, thaiDate } from '@/lib/format';
import { EXPENSE_GROUPS, type ExpenseGroupKey, type ExpenseReport } from '@/lib/expense-report';

/**
 * One figure of the summary at the top of the report.
 * @param props label and value
 */
function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line px-4 py-3">
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="num text-xl font-bold">{value}</dd>
    </div>
  );
}

/**
 * Expense summary laid out for the screen and for printing on A4 landscape.
 * @param props the report, how it is grouped, the period, a line describing
 * the filters, the time it was made and whether rows were cut off
 */
export function ExpenseReportView({
  report,
  group,
  from,
  to,
  scope,
  madeAt,
  truncated = false,
}: {
  report: ExpenseReport;
  group: ExpenseGroupKey;
  from: string;
  to: string;
  scope: string;
  madeAt: string;
  truncated?: boolean;
}) {
  // Lines name the hotel, except in a report by hotel, where they name the
  // company; the group heading says the rest. Every table has ten columns of
  // the same width, so the groups line up.
  const showCompany = group === 'hotel';
  const showHotel = !showCompany;
  return (
    <article className="report-page flex flex-col gap-5 rounded-xl border border-line bg-white p-5 text-sm md:p-7 print:gap-3 print:border-0 print:p-0 print:text-[9.5pt]" aria-labelledby="report-title">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.png" alt="Hotel Fleet Card" width={149} height={48} className="mb-2 h-10 w-auto" />
          <h1 id="report-title" className="text-xl font-bold">
            รายงานสรุปค่าใช้จ่ายการจองห้องพัก
          </h1>
          <p>
            วันเข้าพัก {thaiDate(from)} ถึง {thaiDate(to)}
          </p>
          <p className="text-muted">{scope}</p>
        </div>
        <dl className="text-right text-[13px] text-muted">
          <dt className="inline">จัดกลุ่มตาม </dt>
          <dd className="inline text-ink">{EXPENSE_GROUPS[group].label}</dd>
          <br />
          <dt className="inline">ออกรายงานเมื่อ </dt>
          <dd className="num inline text-ink">{madeAt}</dd>
        </dl>
      </header>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 print:grid-cols-4">
        <Figure label="จำนวนการจอง" value={baht(report.bookings)} />
        <Figure label="ห้อง × คืน" value={baht(report.roomNights)} />
        <Figure label="ยอดจอง (บาท)" value={baht(report.total)} />
        <Figure label="ยอดที่คิด (บาท)" value={baht(report.charged)} />
      </dl>

      {truncated ? (
        <p role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-warn">
          รายการมีมากกว่าที่รายงานแสดงได้ ยอดรวมจึงยังไม่ครบ กรุณาเลือกช่วงวันที่ให้สั้นลง หรือกรองเพิ่ม
        </p>
      ) : null}

      {report.groups.length === 0 ? (
        <p className="rounded-lg border border-line p-8 text-center text-muted">ไม่มีการจองที่มีค่าใช้จ่ายในช่วงวันที่นี้</p>
      ) : (
        report.groups.map((entry) => (
          <section key={entry.name} aria-label={entry.name} className="flex flex-col gap-1">
            <h2 className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-ink pb-1 text-base font-bold break-after-avoid">
              <span>{entry.name}</span>
              <span className="num text-sm font-semibold">
                {baht(entry.bookings)} รายการ · {baht(entry.charged)} บาท
              </span>
            </h2>
            <div className="overflow-x-auto print:overflow-visible">
              <table className="w-full min-w-[920px] table-fixed border-collapse text-left print:min-w-0">
                <colgroup>
                  {[11, 14, 16, 11, 11, 11, 8, 6, 6, 6].map((width, index) => (
                    <col key={index} style={{ width: `${width}%` }} />
                  ))}
                </colgroup>
                <thead>
                  <tr className="border-b border-line text-[12px] text-muted print:text-[8.5pt]">
                    <th scope="col" className="py-1.5 pr-3 font-medium">เลขที่จอง</th>
                    <th scope="col" className="py-1.5 pr-3 font-medium">ผู้เข้าพัก</th>
                    {showCompany ? <th scope="col" className="py-1.5 pr-3 font-medium">บริษัท</th> : null}
                    {showHotel ? <th scope="col" className="py-1.5 pr-3 font-medium">โรงแรม</th> : null}
                    <th scope="col" className="py-1.5 pr-3 font-medium">จังหวัด</th>
                    <th scope="col" className="py-1.5 pr-3 font-medium whitespace-nowrap">เข้าพัก</th>
                    <th scope="col" className="py-1.5 pr-3 font-medium whitespace-nowrap">ออก</th>
                    <th scope="col" className="py-1.5 pr-3 font-medium">สถานะ</th>
                    <th scope="col" className="py-1.5 pr-3 text-right font-medium whitespace-nowrap">ห้อง × คืน</th>
                    <th scope="col" className="py-1.5 pr-3 text-right font-medium whitespace-nowrap">ยอดจอง</th>
                    <th scope="col" className="py-1.5 text-right font-medium whitespace-nowrap">ยอดที่คิด</th>
                  </tr>
                </thead>
                <tbody>
                  {entry.lines.map((line) => (
                    <tr key={line.code} className="border-b border-line align-top break-inside-avoid [overflow-wrap:anywhere]">
                      <th scope="row" className="num py-1.5 pr-3 font-normal whitespace-nowrap">{line.code}</th>
                      <td className="py-1.5 pr-3">
                        {line.guest || '-'}
                        {group !== 'member' && line.booker && line.booker !== line.guest ? <span className="block text-[12px] text-muted print:text-[8pt]">จองโดย {line.booker}</span> : null}
                      </td>
                      {showCompany ? <td className="py-1.5 pr-3">{line.company || '-'}</td> : null}
                      {showHotel ? (
                        <td className="py-1.5 pr-3">
                          {line.hotel || '-'}
                          {line.room ? <span className="block text-[12px] text-muted print:text-[8pt]">{line.room}</span> : null}
                        </td>
                      ) : null}
                      <td className="py-1.5 pr-3">{line.province || '-'}</td>
                      <td className="num py-1.5 pr-3 whitespace-nowrap">{thaiDate(line.checkIn)}</td>
                      <td className="num py-1.5 pr-3 whitespace-nowrap">{thaiDate(line.checkOut)}</td>
                      <td className="py-1.5 pr-3">{line.statusLabel}</td>
                      <td className="num py-1.5 pr-3 text-right whitespace-nowrap">
                        {line.units} × {line.nights}
                      </td>
                      <td className="num py-1.5 pr-3 text-right">{baht(line.total)}</td>
                      <td className="num py-1.5 text-right font-semibold">{baht(line.charged)}</td>
                    </tr>
                  ))}
                </tbody>
                {/* A table footer repeats on every printed page; as a row group the sub total prints once, after the last line. */}
                <tfoot className="print:table-row-group">
                  <tr className="font-bold break-inside-avoid">
                    <th scope="row" colSpan={7} className="py-1.5 pr-3 text-right">
                      รวม {entry.name}
                    </th>
                    <td className="num py-1.5 pr-3 text-right">{baht(entry.roomNights)}</td>
                    <td className="num py-1.5 pr-3 text-right">{baht(entry.total)}</td>
                    <td className="num py-1.5 text-right">{baht(entry.charged)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        ))
      )}

      {report.groups.length > 0 ? (
        <p className="flex flex-wrap justify-end gap-x-6 gap-y-1 border-t-2 border-ink pt-2 text-base font-bold break-inside-avoid">
          <span>รวมทั้งสิ้น {baht(report.bookings)} รายการ</span>
          <span className="num">{baht(report.roomNights)} ห้อง × คืน</span>
          <span className="num">ยอดจอง {baht(report.total)} บาท</span>
          <span className="num">ยอดที่คิด {baht(report.charged)} บาท</span>
        </p>
      ) : null}

      <p className="text-[12px] text-muted print:text-[8pt]">
        หมายเหตุ: นับการจองตามวันเข้าพัก รวมเฉพาะการจองที่ยืนยันแล้ว เข้าพักแล้ว เช็คเอาท์แล้ว และที่ยกเลิกแบบมีค่าปรับ ไม่รวมคำขอที่รอยืนยันและการยกเลิกที่ไม่มีค่าปรับ
        ยอดที่คิดของการยกเลิกค่าปรับ 50% คือครึ่งหนึ่งของยอดจอง (ปัดเศษขึ้น) และค่าปรับ 100% คือเต็มยอดจอง
      </p>
    </article>
  );
}
