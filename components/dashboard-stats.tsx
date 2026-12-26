import Link from 'next/link';
import type { ReactNode } from 'react';
import { CHANNEL_INFO, barWidth, changePercent, sharePercent, type Channel, type Figures } from '@/lib/dashboard';
import { baht } from '@/lib/format';

/**
 * Change against the period before, as an arrow with a percentage.
 * @param props figure of this period and of the one before
 */
function Change({ current, previous }: { current: number; previous: number }) {
  const percent = changePercent(current, previous);
  if (percent === null) return <span className="text-[13px] text-muted">ไม่มีช่วงก่อนหน้าให้เทียบ</span>;
  const tone = percent > 0 ? 'bg-ok-bg text-ok' : percent < 0 ? 'bg-warn-bg text-warn' : 'bg-off-bg text-muted';
  return (
    <span className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
      <span className={`chip num ${tone}`}>
        <span aria-hidden="true">{percent > 0 ? '▲' : percent < 0 ? '▼' : '•'}</span> {percent > 0 ? 'เพิ่มขึ้น' : percent < 0 ? 'ลดลง' : 'เท่าเดิม'} {Math.abs(percent)}%
      </span>
      เทียบช่วงก่อนหน้า
    </span>
  );
}

/**
 * One headline figure of the period: amount, number of bookings and the change.
 * @param props title, optional channel (for its colour mark), figures of this period and the one before, whether it leads the row
 */
export function StatCard({ title, channel, now, before, lead = false }: { title: string; channel?: Channel; now: Figures; before: Figures; lead?: boolean }) {
  return (
    <div className={`card flex flex-col gap-2 p-5 ${lead ? 'bg-linear-to-br from-white to-tint' : ''}`}>
      <p className="flex items-center gap-2 text-sm text-soft">
        {channel ? <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${CHANNEL_INFO[channel].swatch}`} /> : null}
        {title}
      </p>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className={`num leading-none font-bold ${lead ? 'text-[40px]' : 'text-[32px]'}`}>{baht(now.amount)}</span>
        <span className="text-sm text-muted">บาท</span>
      </p>
      <p className="text-sm text-muted">
        <span className="num font-semibold text-ink">{baht(now.bookings)}</span> รายการจอง
        {now.bookings > 0 ? (
          <>
            {' '}
            · เฉลี่ย <span className="num">{baht(Math.round(now.amount / now.bookings))}</span> บาท
          </>
        ) : null}
      </p>
      <Change current={now.amount} previous={before.amount} />
    </div>
  );
}

/**
 * One bar split by channel, with the share and figures of each in a list below.
 * @param props figures per channel and the channels to show, in drawing order
 */
export function ShareBar({ figures, channels }: { figures: Record<Channel, Figures>; channels: Channel[] }) {
  const total = channels.reduce((sum, channel) => sum + figures[channel].amount, 0);
  return (
    <div className="flex flex-col gap-3">
      {total > 0 ? (
        <div aria-hidden="true" className="flex h-7 gap-[2px]">
          {channels
            .filter((channel) => figures[channel].amount > 0)
            .map((channel) => (
              // The shares are written in the list below: white text on the orange part would be too faint.
              <div key={channel} className={`min-w-1 rounded-[4px] ${CHANNEL_INFO[channel].swatch}`} style={{ flexGrow: figures[channel].amount, flexBasis: 0 }} />
            ))}
        </div>
      ) : (
        <div aria-hidden="true" className="h-7 rounded-[4px] bg-off-bg" />
      )}
      <ul className="flex flex-col gap-2 text-sm">
        {channels.map((channel) => (
          <li key={channel} className="flex flex-wrap items-center gap-x-2">
            <span aria-hidden="true" className={`size-2.5 rounded-[3px] ${CHANNEL_INFO[channel].swatch}`} />
            <span>{CHANNEL_INFO[channel].label}</span>
            <span className="num ml-auto font-semibold">{sharePercent(figures[channel].amount, total)}%</span>
            <span className="num w-full pl-[18px] text-[13px] text-muted">
              {baht(figures[channel].amount)} บาท · {baht(figures[channel].bookings)} รายการ
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One line of a ranking. */
export interface RankRow {
  key: string | number;
  name: string;
  note?: string;
  href?: string;
  amount: number;
  bookings: number;
}

/**
 * Ranking as horizontal bars: name, amount and a bar against the largest amount.
 * @param props rows (largest first), colour class of the bars and the text shown without rows
 */
export function RankBars({ rows, swatch, empty }: { rows: RankRow[]; swatch: string; empty: ReactNode }) {
  if (rows.length === 0) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;
  const max = Math.max(...rows.map((row) => row.amount));
  return (
    <ol className="flex flex-col gap-3.5">
      {rows.map((row, index) => (
        <li key={row.key} className="flex flex-col gap-1.5">
          <div className="flex items-baseline gap-2 text-sm">
            <span aria-hidden="true" className="num w-5 shrink-0 text-right text-[12px] text-muted">
              {index + 1}
            </span>
            <span className="min-w-0 grow">
              {row.href ? (
                <Link href={row.href} className="font-medium break-words">
                  {row.name}
                </Link>
              ) : (
                <span className="font-medium break-words">{row.name}</span>
              )}
              {row.note ? <span className="block text-[12px] leading-tight text-muted">{row.note}</span> : null}
            </span>
            <span className="shrink-0 text-right">
              <span className="num font-semibold">{baht(row.amount)}</span>
              <span className="block text-[12px] leading-tight text-muted">
                <span className="num">{baht(row.bookings)}</span> รายการ
              </span>
            </span>
          </div>
          <div aria-hidden="true" className="ml-7 h-2 rounded-full bg-off-bg">
            <div className={`h-2 rounded-full ${swatch}`} style={{ width: `${barWidth(row.amount, max)}%` }} />
          </div>
        </li>
      ))}
    </ol>
  );
}
