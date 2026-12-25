'use client';

import { useRouter } from 'next/navigation';
import { useId, useRef, useState } from 'react';
import { messageFor } from '@/lib/messages';

const MAX_SIDE = 2000;
const MAX_FILES = 12;

/**
 * Shrink a photo in the browser so the upload stays small. A photo that the
 * browser cannot decode is sent as it is.
 * @param file photo picked by the user
 * @returns JPEG of at most MAX_SIDE pixels on the long side, or the original file
 */
export async function shrink(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1_500_000) return file;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
    return blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  }
}

/**
 * File picker that uploads several photos one after another and shows the
 * progress. Each photo is made smaller in the browser first.
 * @param props server action, owner ids, optional target ("logo"), label and whether several files may be picked
 */
export function ImageUpload({
  upload,
  hotelId,
  roomId,
  target,
  label,
  multiple = true,
}: {
  upload: (form: FormData) => Promise<{ error: string | null }>;
  hotelId: number;
  roomId?: number;
  target?: 'logo';
  label: string;
  multiple?: boolean;
}) {
  const router = useRouter();
  const inputId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);

  /**
   * Upload every picked file in turn.
   */
  async function send(): Promise<void> {
    const files = [...(input.current?.files ?? [])].slice(0, MAX_FILES);
    if (files.length === 0) {
      setFailed(true);
      setStatus('กรุณาเลือกไฟล์รูปก่อน');
      return;
    }
    setBusy(true);
    setFailed(false);
    let done = 0;
    let errors = 0;
    for (const file of files) {
      setStatus(`กำลังอัปโหลด ${done + errors + 1} จาก ${files.length}`);
      const form = new FormData();
      form.set('hotel_id', String(hotelId));
      if (roomId) form.set('room_id', String(roomId));
      if (target) form.set('target', target);
      form.set('file', await shrink(file));
      const result = await upload(form).catch(() => ({ error: 'image/invalid' }));
      if (result.error) errors += 1;
      else done += 1;
    }
    if (input.current) input.current.value = '';
    setBusy(false);
    setFailed(errors > 0);
    setStatus(errors > 0 ? `อัปโหลดแล้ว ${done} รูป ไม่สำเร็จ ${errors} รูป: ${messageFor('image/invalid')}` : `อัปโหลดแล้ว ${done} รูป`);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2 border-t border-line pt-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grow">
          <label htmlFor={inputId} className="label">
            {label}
          </label>
          <input ref={input} id={inputId} type="file" multiple={multiple} accept="image/jpeg,image/png,image/webp" disabled={busy} className="input py-2" />
        </div>
        <button type="button" className="btn" disabled={busy} aria-busy={busy} onClick={() => void send()}>
          {busy ? 'กำลังอัปโหลด…' : 'อัปโหลด'}
        </button>
      </div>
      <p role="status" className={`min-h-5 text-sm ${failed ? 'text-warn' : 'text-ok'}`}>
        {status}
      </p>
    </div>
  );
}
