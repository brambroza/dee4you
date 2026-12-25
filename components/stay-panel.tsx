'use client';

import { useId, useRef, useState, useTransition } from 'react';
import { shrink } from './image-upload';

/**
 * Ask the browser for the position of the device.
 * @returns latitude and longitude, or null when the browser gave none in ten seconds
 */
function locate(): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ lat: position.coords.latitude, lng: position.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  });
}

/**
 * One big button to check in or out. It reads the position of the device,
 * attaches the optional photo and calls the server action. When the position
 * is not available the guest may try again or go on without it.
 * @param props booking id, step, whether nights are left to give back, and the server action
 */
export function StayPanel({
  bookingId,
  mode,
  nightsLeft = 0,
  action,
}: {
  bookingId: number;
  mode: 'in' | 'out';
  nightsLeft?: number;
  action: (form: FormData) => Promise<void>;
}) {
  const photoId = useId();
  const releaseId = useId();
  const photo = useRef<HTMLInputElement>(null);
  const release = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [locating, setLocating] = useState(false);
  const [noPosition, setNoPosition] = useState(false);
  const busy = pending || locating;
  const verb = mode === 'in' ? 'เช็คอิน' : 'เช็คเอาท์';

  /**
   * Send the step to the server.
   * @param skipPosition go on without asking for the position again
   */
  async function send(skipPosition: boolean): Promise<void> {
    setLocating(true);
    const position = skipPosition ? null : await locate();
    if (!position && !skipPosition) {
      setNoPosition(true);
      setLocating(false);
      return;
    }
    const form = new FormData();
    form.set('booking_id', String(bookingId));
    form.set('lat', position ? String(position.lat) : '');
    form.set('lng', position ? String(position.lng) : '');
    form.set('release', mode === 'out' && nightsLeft > 0 && release.current?.checked ? 'on' : '');
    const file = photo.current?.files?.[0];
    if (file) form.set('photo', await shrink(file));
    setLocating(false);
    startTransition(() => action(form));
  }

  return (
    <div className="flex flex-col gap-3">
      {mode === 'out' && nightsLeft > 0 ? (
        <label htmlFor={releaseId} className="flex min-h-11 items-center gap-2 text-sm">
          <input ref={release} id={releaseId} type="checkbox" defaultChecked disabled={busy} />
          ออกก่อนกำหนด: คืน {nightsLeft} คืนที่เหลือ และคืนโควต้า
        </label>
      ) : null}
      <div>
        <label htmlFor={photoId} className="label">
          แนบรูป (ไม่บังคับ)
        </label>
        <input ref={photo} id={photoId} type="file" accept="image/*" capture="environment" disabled={busy} className="input py-2" />
      </div>
      <button type="button" className="btn h-14 w-full text-lg" disabled={busy} aria-busy={busy} onClick={() => void send(false)}>
        {locating ? 'กำลังอ่านพิกัด…' : pending ? 'กำลังบันทึก…' : `${verb}ตอนนี้`}
      </button>
      <div role="status" className="text-sm">
        {noPosition && !busy ? (
          <div className="flex flex-col gap-2 rounded-lg border border-line bg-white p-3">
            <p className="text-warn">อ่านพิกัดไม่ได้ กรุณาอนุญาตให้เว็บนี้ใช้ตำแหน่ง แล้วกด{verb}อีกครั้ง</p>
            <button type="button" className="btn-outline self-start" onClick={() => void send(true)}>
              {verb}โดยไม่มีพิกัด
            </button>
          </div>
        ) : (
          <p className="text-muted">ระบบจะบันทึกเวลาและพิกัดของเครื่องนี้</p>
        )}
      </div>
    </div>
  );
}
