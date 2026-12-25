'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { markInboxSeen } from '@/app/inbox-actions';
import { thaiDateTime } from '@/lib/format';
import { freshItems, type Audience, type Inbox, type InboxItem } from '@/lib/inbox-text';

const POLL_MS = 30_000;
const SNACKBAR_MS = 8_000;

/**
 * Bell in the top bar with the newest notifications, and a snackbar that
 * appears when a new one arrives while the page is open.
 * @param props which side of the app this is and the items loaded with the page
 */
export function InboxBell({ audience, initial }: { audience: Audience; initial: Inbox }) {
  const [inbox, setInbox] = useState<Inbox>(initial);
  const [open, setOpen] = useState(false);
  const [snack, setSnack] = useState<{ item: InboxItem; more: number } | null>(null);
  const lastId = useRef(initial.items[0]?.id ?? 0);
  const box = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    if (document.visibilityState !== 'visible') return;
    const response = await fetch(`/api/inbox?for=${audience}`, { cache: 'no-store', redirect: 'manual' }).catch(() => null);
    if (!response?.ok) return;
    const next = (await response.json().catch(() => null)) as Inbox | null;
    if (!next || !Array.isArray(next.items)) return;
    const fresh = freshItems(next.items, lastId.current);
    lastId.current = Math.max(lastId.current, next.items[0]?.id ?? 0);
    setInbox(next);
    if (fresh[0]) setSnack({ item: fresh[0], more: fresh.length - 1 });
  }, [audience]);

  useEffect(() => {
    const timer = window.setInterval(() => void refresh(), POLL_MS);
    const onVisible = () => void refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  useEffect(() => {
    if (!snack) return;
    const timer = window.setTimeout(() => setSnack(null), SNACKBAR_MS);
    return () => window.clearTimeout(timer);
  }, [snack]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onDown = (event: PointerEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  /** Open or close the list. Opening counts every item as read. */
  function toggle(): void {
    if (open) {
      setOpen(false);
      setInbox((current) => ({ unread: 0, items: current.items.map((item) => ({ ...item, unread: false })) }));
      return;
    }
    setOpen(true);
    setSnack(null);
    if (inbox.unread > 0) {
      setInbox((current) => ({ ...current, unread: 0 }));
      void markInboxSeen();
    }
  }

  return (
    <>
      <div ref={box} className="relative">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls="inbox-panel"
          aria-label={inbox.unread > 0 ? `แจ้งเตือน ยังไม่อ่าน ${inbox.unread} รายการ` : 'แจ้งเตือน'}
          className="relative flex size-11 cursor-pointer items-center justify-center rounded-lg text-ink hover:bg-white/60"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" />
            <path d="M10 20a2 2 0 0 0 4 0" />
          </svg>
          {inbox.unread > 0 ? (
            <span aria-hidden="true" className="num absolute top-0.5 right-0.5 flex min-w-5 items-center justify-center rounded-full bg-warn px-1 text-xs leading-5 font-semibold text-white">
              {inbox.unread > 99 ? '99+' : inbox.unread}
            </span>
          ) : null}
        </button>
        {open ? (
          <div id="inbox-panel" className="card absolute right-0 z-30 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden shadow-lg">
            <h2 className="border-b border-line px-4 py-3 text-sm font-semibold">แจ้งเตือน</h2>
            {inbox.items.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted">ยังไม่มีแจ้งเตือน</p>
            ) : (
              <ul className="max-h-[60vh] overflow-y-auto">
                {inbox.items.map((item) => (
                  <li key={item.id} className="border-b border-line last:border-b-0">
                    <Link href={item.href} onClick={() => setOpen(false)} className={`block px-4 py-3 text-ink hover:bg-ground hover:text-ink ${item.unread ? 'bg-tint' : ''}`}>
                      <span className={`block text-sm ${item.unread ? 'font-semibold' : ''}`}>
                        {item.unread ? <span className="sr-only">ใหม่: </span> : null}
                        {item.title}
                      </span>
                      <span className="block text-[13px] text-soft [overflow-wrap:anywhere]">{item.detail}</span>
                      <span className="num block text-xs text-muted">{thaiDateTime(item.at)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : null}
      </div>
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[84px] z-40 flex justify-center px-4 md:bottom-6 print:hidden">
        {snack ? (
          <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lg">
            <div className="min-w-0 grow">
              <div className="font-semibold">{snack.item.title}</div>
              <div className="[overflow-wrap:anywhere]">
                {snack.item.detail}
                {snack.more > 0 ? ` และอีก ${snack.more} รายการ` : ''}
              </div>
            </div>
            <Link href={snack.item.href} onClick={() => setSnack(null)} className="flex min-h-11 items-center rounded-lg px-2 font-semibold text-white underline hover:text-white">
              ดู
            </Link>
            <button type="button" onClick={() => setSnack(null)} aria-label="ปิดแจ้งเตือน" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white hover:bg-white/15">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        ) : null}
      </div>
    </>
  );
}
