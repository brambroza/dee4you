import Link from 'next/link';
import type { ReactNode } from 'react';
import { STATUS, type BookingStatus } from '@/lib/format';
import { isOk, messageFor } from '@/lib/messages';
import { queryString } from '@/lib/params';

const TONES = {
  warn: 'bg-warn-bg text-warn',
  ok: 'bg-ok-bg text-ok',
  info: 'bg-info-bg text-info',
  off: 'bg-off-bg text-muted',
} as const;

/**
 * Coloured label.
 * @param props tone and text
 */
export function Chip({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return <span className={`chip ${TONES[tone]}`}>{children}</span>;
}

/**
 * Label of a booking status.
 * @param props status value from the database
 */
export function StatusChip({ status }: { status: BookingStatus }) {
  const entry = STATUS[status] ?? STATUS.pending;
  return <Chip tone={entry.tone}>{entry.label}</Chip>;
}

/**
 * Message box for the "ok" and "error" codes passed in the URL.
 * @param props codes read from search parameters
 */
export function Notice({ ok, error }: { ok?: string; error?: string }) {
  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
        {messageFor(error)}
      </div>
    );
  }
  if (isOk(ok)) {
    return (
      <div role="status" className="rounded-lg border border-ok bg-ok-bg px-4 py-3 text-sm text-ok">
        {messageFor(ok)}
      </div>
    );
  }
  return null;
}

/**
 * Form field with a visible label.
 * @param props label text, id of the control, the control itself, an optional hint and classes for the wrapper (for example a grid span)
 */
export function Field({ label, htmlFor, children, hint, className }: { label: string; htmlFor: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label}
      </label>
      {children}
      {hint ? <div className="mt-1 text-xs text-muted">{hint}</div> : null}
    </div>
  );
}

/**
 * Page title with an optional line of text and actions on the right.
 * @param props title, subtitle and action elements
 */
export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div>
        <h1 className="text-[28px] leading-tight font-bold">{title}</h1>
        {subtitle ? <div className="text-sm text-muted">{subtitle}</div> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
    </div>
  );
}

/**
 * Previous / next links for a paged list.
 * @param props current page, page size, total rows, base path and other query values to keep
 */
export function Pagination({
  page,
  pageSize,
  total,
  path,
  query,
}: {
  page: number;
  pageSize: number;
  total: number;
  path: string;
  query: Record<string, string | number | null | undefined>;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav aria-label="หน้า" className="flex items-center justify-between gap-4 text-sm">
      {page > 1 ? (
        <Link className="btn-outline" href={`${path}${queryString({ ...query, page: page - 1 })}`}>
          ก่อนหน้า
        </Link>
      ) : (
        <span />
      )}
      <span className="num text-muted">
        หน้า {page} จาก {pages}
      </span>
      {page < pages ? (
        <Link className="btn-outline" href={`${path}${queryString({ ...query, page: page + 1 })}`}>
          ถัดไป
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}

/**
 * Tab-like links where one is current. They scroll sideways when they do not fit.
 * @param props items with label, link and whether it is current
 */
export function Segments({ items }: { items: { label: string; href: string; current: boolean }[] }) {
  return (
    <div className="flex max-w-full gap-1 overflow-x-auto rounded-[10px] bg-[#e4e8f0] p-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.current ? 'page' : undefined}
          className={`inline-flex min-h-10 shrink-0 items-center rounded-[7px] px-4 text-sm whitespace-nowrap ${item.current ? 'bg-white font-semibold text-ink' : 'text-muted hover:text-ink'}`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
