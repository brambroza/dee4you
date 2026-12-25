'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import { messageFor } from '@/lib/messages';
import { shrink } from './image-upload';

/**
 * Profile picture with buttons to change or remove it. The photo is made
 * smaller in the browser, then the server cuts it to a square.
 * @param props current picture address (null for none), letter shown without a picture, and the two server actions
 */
export function AvatarUpload({
  url,
  initial,
  upload,
  remove,
}: {
  url: string | null;
  initial: string;
  upload: (form: FormData) => Promise<{ error: string | null }>;
  remove: () => Promise<{ error: string | null }>;
}) {
  const router = useRouter();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);

  /**
   * Run one of the actions and show its result.
   * @param work the action to run
   * @param done text shown on success
   */
  async function run(work: () => Promise<{ error: string | null }>, done: string): Promise<void> {
    setBusy(true);
    setFailed(false);
    setStatus('กำลังบันทึก…');
    const result = await work().catch(() => ({ error: 'unknown' }));
    if (input.current) input.current.value = '';
    setBusy(false);
    setFailed(Boolean(result.error));
    setStatus(result.error ? messageFor(result.error) : done);
    if (!result.error) router.refresh();
  }

  /** Send the picked photo. */
  async function send(): Promise<void> {
    const file = input.current?.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.set('file', await shrink(file));
    await run(() => upload(form), 'เปลี่ยนรูปแล้ว');
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="size-28 overflow-hidden rounded-full bg-tint ring-4 ring-white shadow-[0_8px_24px_-12px_rgb(22_32_46/0.5)]">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="รูปโปรไฟล์ปัจจุบัน" width={112} height={112} className="h-full w-full object-cover" />
        ) : (
          <div aria-hidden="true" className="flex h-full w-full items-center justify-center text-4xl font-bold text-deep">
            {initial}
          </div>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <label htmlFor={inputId} className={`btn-outline cursor-pointer focus-within:outline-2 focus-within:outline-ink ${busy ? 'pointer-events-none opacity-60' : ''}`}>
          {url ? 'เปลี่ยนรูป' : 'เพิ่มรูปโปรไฟล์'}
          <input ref={input} id={inputId} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} className="sr-only" onChange={() => void send()} />
        </label>
        {url ? (
          <button
            type="button"
            className="btn-danger"
            disabled={busy}
            onClick={() => {
              if (window.confirm('ลบรูปโปรไฟล์ใช่ไหม')) void run(remove, 'ลบรูปแล้ว');
            }}
          >
            ลบรูป
          </button>
        ) : null}
      </div>
      <p className="text-center text-xs text-muted">JPG, PNG หรือ WebP ไม่เกิน 10 MB ระบบจะตัดเป็นสี่เหลี่ยมจัตุรัส</p>
      <p role="status" className={`min-h-5 text-center text-sm ${failed ? 'text-warn' : 'text-ok'}`}>
        {status}
      </p>
    </div>
  );
}
