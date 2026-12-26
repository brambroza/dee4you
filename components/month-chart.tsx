'use client';

import { useState } from 'react';
import { CHANNEL_INFO, axisScale, compact, thaiMonth, type Channel, type MonthPoint } from '@/lib/dashboard';
import { baht } from '@/lib/format';

/**
 * Stacked columns: the amount of each month, split by channel. Pointing at or
 * focusing a month shows its figures; a table for screen readers follows.
 * @param props the months (oldest first) and the channels to draw, bottom first
 */
export function MonthChart({ months, channels }: { months: MonthPoint[]; channels: Channel[] }) {
  const [active, setActive] = useState<number | null>(null);
  const scale = axisScale(Math.max(0, ...months.map((point) => point.total.amount)));
  const shown = active === null ? null : months[active];
  // Keep the note inside the chart: hang it left, centre or right of its column.
  const side = active === null ? '' : active < 2 ? 'left-0' : active > months.length - 3 ? 'right-0' : 'left-1/2 -translate-x-1/2';

  return (
    <div className="flex flex-col gap-2">
      <div className="relative h-[240px] pl-12">
        {scale.ticks.map((tick) => (
          <div key={tick} aria-hidden="true" className="absolute right-0 left-0 flex items-center" style={{ bottom: `${(tick / scale.top) * 100}%`, height: 0 }}>
            <span className="num w-12 shrink-0 pr-2 text-right text-[11px] text-muted">{compact(tick)}</span>
            <span className={`h-px grow ${tick === 0 ? 'bg-edge' : 'bg-line'}`} />
          </div>
        ))}
        <div className="relative grid h-full" style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}>
          {months.map((point, index) => {
            const parts = channels.filter((channel) => point.channels[channel].amount > 0);
            return (
              <div key={point.month} className="relative h-full">
                <button
                  type="button"
                  aria-label={`${thaiMonth(point.month, true)} ยอด ${baht(point.total.amount)} บาท ${baht(point.total.bookings)} รายการ`}
                  aria-describedby={active === index ? 'month-chart-note' : undefined}
                  className={`flex h-full w-full cursor-default flex-col-reverse items-center gap-[2px] rounded-t-md focus-visible:outline-2 focus-visible:outline-ink ${active === index ? 'bg-tint/70' : ''}`}
                  onMouseEnter={() => setActive(index)}
                  onMouseLeave={() => setActive((now) => (now === index ? null : now))}
                  onFocus={() => setActive(index)}
                  onBlur={() => setActive((now) => (now === index ? null : now))}
                >
                  {parts.map((channel, place) => (
                    <span
                      key={channel}
                      className={`w-[58%] max-w-6 min-h-[3px] ${CHANNEL_INFO[channel].swatch} ${place === parts.length - 1 ? 'rounded-t-[4px]' : ''}`}
                      style={{ height: `${(point.channels[channel].amount / scale.top) * 100}%` }}
                    />
                  ))}
                </button>
                {active === index && shown ? (
                  <div id="month-chart-note" role="tooltip" className={`pointer-events-none absolute top-0 z-10 w-max max-w-[240px] rounded-lg border border-line bg-white px-3 py-2 text-left text-[13px] shadow-[0_10px_30px_-12px_rgb(22_32_46/0.45)] ${side}`}>
                    <p className="font-semibold">{thaiMonth(shown.month, true)}</p>
                    {channels.map((channel) => (
                      <p key={channel} className="flex items-center gap-2 whitespace-nowrap">
                        <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${CHANNEL_INFO[channel].swatch}`} />
                        <span className="text-muted">{CHANNEL_INFO[channel].label}</span>
                        <span className="num ml-auto pl-3 font-semibold">{baht(shown.channels[channel].amount)}</span>
                      </p>
                    ))}
                    <p className="mt-1 border-t border-line pt-1 whitespace-nowrap text-muted">
                      รวม <span className="num font-semibold text-ink">{baht(shown.total.amount)}</span> บาท · {baht(shown.total.bookings)} รายการ
                    </p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      <div aria-hidden="true" className="grid pl-12 text-center text-[11px] text-muted" style={{ gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` }}>
        {months.map((point, index) => (
          <span key={point.month} className={`leading-tight ${index % 2 === (months.length - 1) % 2 ? '' : 'max-sm:invisible'}`}>
            {thaiMonth(point.month)}
            {point.month.endsWith('-01') || index === 0 ? <span className="block">{(Number(point.month.slice(0, 4)) + 543) % 100}</span> : null}
          </span>
        ))}
      </div>
      {/* A table ignores the 1px width of "sr-only", so the wrapper carries it. */}
      <div className="sr-only">
      <table>
        <caption>ยอดจองรายเดือน แยกตามช่องทาง (บาท)</caption>
        <thead>
          <tr>
            <th scope="col">เดือน</th>
            {channels.map((channel) => (
              <th key={channel} scope="col">
                {CHANNEL_INFO[channel].label}
              </th>
            ))}
            <th scope="col">รวม</th>
            <th scope="col">รายการ</th>
          </tr>
        </thead>
        <tbody>
          {months.map((point) => (
            <tr key={point.month}>
              <th scope="row">{thaiMonth(point.month, true)}</th>
              {channels.map((channel) => (
                <td key={channel}>{baht(point.channels[channel].amount)}</td>
              ))}
              <td>{baht(point.total.amount)}</td>
              <td>{baht(point.total.bookings)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
