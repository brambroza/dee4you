'use client';

import gsap from 'gsap';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { mosaicCount, slideIndex, swipeStep, wrapIndex } from '@/lib/gallery';
import { reducedMotion } from './motion';

/**
 * Small line icon used by the photo viewer.
 * @param props path data and size in pixels
 */
function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/**
 * Full-screen photo viewer: arrows, keyboard (left, right, Home, End, Esc),
 * swipe on touch screens and a strip of small photos. Mount it to open it.
 * @param props photo addresses, name of the hotel or room, first photo to show and what to do on close
 */
export function Lightbox({ images, name, start, onClose }: { images: string[]; name: string; start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const direction = useRef(0);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const [index, setIndex] = useState(() => wrapIndex(start, images.length));
  const count = images.length;
  const many = count > 1;

  /** Fade out, then close the dialog; its close event unmounts the viewer. */
  const close = useCallback(() => {
    const element = dialog.current;
    const finish = () => {
      if (element?.open) element.close();
      else onClose();
    };
    if (!element || reducedMotion()) return finish();
    gsap.to(element, { opacity: 0, duration: 0.2, ease: 'power1.in', overwrite: true, onComplete: finish });
  }, [onClose]);

  /**
   * Show another photo.
   * @param step 1 for the next photo, -1 for the previous one
   */
  const go = useCallback(
    (step: number) => {
      direction.current = step;
      setIndex((current) => wrapIndex(current + step, count));
    },
    [count],
  );

  // Open as a modal dialog and stop the page behind from scrolling.
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!element.open) element.showModal();
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    if (!reducedMotion()) gsap.fromTo(element, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power1.out' });
    return () => {
      root.style.overflow = before;
      gsap.killTweensOf(element);
    };
  }, []);

  // Bring the new photo in, keep its small copy in view and load the neighbours ahead.
  useEffect(() => {
    const still = reducedMotion();
    if (photo.current && !still) {
      const from = direction.current === 0 ? { opacity: 0, scale: 0.94, x: 0 } : { opacity: 0, scale: 1, x: direction.current * 64 };
      gsap.fromTo(photo.current, from, { opacity: 1, scale: 1, x: 0, duration: 0.4, ease: 'power3.out' });
    }
    strip.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still ? 'auto' : 'smooth' });
    if (count > 1) {
      for (const step of [-1, 1]) {
        const address = images[wrapIndex(index + step, count)];
        if (address) new Image().src = address;
      }
    }
  }, [index, images, count]);

  /**
   * Keyboard control of the viewer.
   * @param event key press inside the dialog
   */
  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>): void {
    if (!many) return;
    if (event.key === 'ArrowRight') go(1);
    else if (event.key === 'ArrowLeft') go(-1);
    else if (event.key === 'Home') {
      direction.current = -1;
      setIndex(0);
    } else if (event.key === 'End') {
      direction.current = 1;
      setIndex(count - 1);
    } else return;
    event.preventDefault();
  }

  /**
   * Start following a finger or the mouse on the photo area.
   * @param event pointer press
   */
  function onPointerDown(event: PointerEvent<HTMLDivElement>): void {
    dragged.current = false;
    if (!many || (event.pointerType === 'mouse' && event.button !== 0)) return;
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
  }

  /**
   * Move the photo with the finger.
   * @param event pointer movement
   */
  function onPointerMove(event: PointerEvent<HTMLDivElement>): void {
    const from = drag.current;
    if (!from) return;
    const dx = event.clientX - from.x;
    if (Math.abs(dx) > 8) {
      from.moved = true;
      dragged.current = true;
    }
    if (from.moved && photo.current && !reducedMotion()) gsap.set(photo.current, { x: dx });
  }

  /**
   * Finish the movement: change the photo on a swipe, otherwise put it back.
   * @param event pointer release or cancel
   * @param cancelled true when the browser took the gesture over
   */
  function onPointerEnd(event: PointerEvent<HTMLDivElement>, cancelled: boolean): void {
    const from = drag.current;
    drag.current = null;
    if (!from) return;
    const step = cancelled ? 0 : swipeStep(event.clientX - from.x, event.clientY - from.y);
    if (step !== 0) go(step);
    else if (photo.current && from.moved) gsap.to(photo.current, { x: 0, duration: 0.25, ease: 'power2.out' });
  }

  const arrow = 'absolute top-1/2 z-10 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/30 md:size-12';

  return (
    <dialog
      ref={dialog}
      aria-label={`รูปภาพของ ${name}`}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onKeyDown={onKeyDown}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col bg-[#0a1018] p-0 text-white open:flex print:hidden"
    >
      <div className="flex shrink-0 items-center justify-between gap-3 py-2 pr-2 pl-4 md:pr-4 md:pl-6">
        <div className="flex min-w-0 items-baseline gap-3">
          <span aria-live="polite" className="num shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 text-sm">
            <span className="sr-only">รูปที่ </span>
            {index + 1} / {count}
          </span>
          <span className="truncate text-sm text-white/80">{name}</span>
        </div>
        <button type="button" onClick={close} aria-label="ปิดรูปภาพ" className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-colors hover:bg-white/15">
          <Icon d="M6 6l12 12M18 6 6 18" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 grow touch-pan-y items-center justify-center overflow-hidden px-2 select-none md:px-20"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => onPointerEnd(event, false)}
        onPointerCancel={(event) => onPointerEnd(event, true)}
        onClick={(event) => {
          // A press on the dark area around the photo closes the viewer.
          if (event.target === event.currentTarget && !dragged.current) close();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={index} ref={photo} src={images[index]} alt={`รูปที่ ${index + 1} จาก ${count} ของ ${name}`} draggable={false} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
        {many ? (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="รูปก่อนหน้า" className={`${arrow} left-2 md:left-5`}>
              <Icon d="M15 5l-7 7 7 7" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="รูปถัดไป" className={`${arrow} right-2 md:right-5`}>
              <Icon d="M9 5l7 7-7 7" />
            </button>
          </>
        ) : null}
      </div>

      {many ? (
        <ul ref={strip} aria-label="รูปทั้งหมด" className="mx-auto flex w-fit max-w-full shrink-0 gap-2 overflow-x-auto px-3 py-3 [scrollbar-width:thin]">
          {images.map((address, position) => (
            <li key={`${position}-${address}`} className="shrink-0">
              <button
                type="button"
                aria-label={`รูปที่ ${position + 1}`}
                aria-current={position === index ? 'true' : undefined}
                onClick={() => {
                  direction.current = position > index ? 1 : -1;
                  setIndex(position);
                }}
                className={`block h-14 w-20 cursor-pointer overflow-hidden rounded-md border-2 transition-opacity md:h-16 md:w-24 ${position === index ? 'border-white opacity-100' : 'border-transparent opacity-50 hover:opacity-90'}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={address} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </dialog>
  );
}

/**
 * Photos of a hotel. On a phone: a strip to swipe through, with a counter.
 * On wider screens: one large photo with up to four beside it. Any photo
 * opens the full-screen viewer.
 * @param props photo addresses in display order and the hotel name
 */
export function HotelGallery({ images, name }: { images: string[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const close = useCallback(() => setOpen(null), []);
  if (images.length === 0) return null;
  const shown = images.slice(0, mosaicCount(images.length));
  const more = images.length - shown.length;

  return (
    <div data-reveal="fade" className="relative">
      <div className="relative md:hidden">
        <ul
          aria-label={`รูปภาพของ ${name}`}
          onScroll={(event) => setSlide(slideIndex(event.currentTarget.scrollLeft, event.currentTarget.clientWidth, images.length))}
          className="flex h-64 snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-xl bg-tint [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((address, position) => (
            <li key={`${position}-${address}`} className="h-full w-full shrink-0 snap-center">
              <button type="button" onClick={() => setOpen(position)} aria-label={`เปิดรูปที่ ${position + 1} ของ ${name} แบบเต็มจอ`} className="block h-full w-full cursor-zoom-in">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={address} alt={`รูปที่ ${position + 1} ของ ${name}`} loading={position === 0 ? 'eager' : 'lazy'} className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
        {images.length > 1 ? (
          <span aria-hidden="true" className="num pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/70 px-2.5 py-1 text-xs text-white">
            {slide + 1} / {images.length}
          </span>
        ) : null}
      </div>

      <div className={`hidden h-[420px] gap-2 overflow-hidden rounded-2xl md:grid md:grid-rows-2 ${shown.length > 1 ? 'md:grid-cols-[2fr_1fr_1fr]' : ''}`}>
        {shown.map((address, position) => (
          <button
            key={`${position}-${address}`}
            type="button"
            onClick={() => setOpen(position)}
            aria-label={`เปิดรูปที่ ${position + 1} ของ ${name} แบบเต็มจอ`}
            className={`group relative cursor-zoom-in overflow-hidden bg-tint ${position === 0 || shown.length === 3 ? 'row-span-2' : ''}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={address} alt={`รูปที่ ${position + 1} ของ ${name}`} loading={position === 0 ? 'eager' : 'lazy'} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
            <span aria-hidden="true" className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />
            {more > 0 && position === shown.length - 1 ? (
              <span aria-hidden="true" className="num absolute inset-0 flex items-center justify-center bg-black/55 text-xl font-semibold text-white">
                +{more} รูป
              </span>
            ) : null}
          </button>
        ))}
      </div>
      {images.length > 1 ? (
        <button type="button" onClick={() => setOpen(0)} className="absolute bottom-4 left-4 hidden min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink shadow-lg transition-transform hover:scale-[1.03] md:inline-flex">
          <Icon d="M4 5h7v7H4zM13 5h7v4h-7zM13 11h7v8h-7zM4 14h7v5H4z" size={18} />
          ดูรูปทั้งหมด ({images.length})
        </button>
      ) : null}

      {open !== null ? <Lightbox images={images} name={name} start={open} onClose={close} /> : null}
    </div>
  );
}

/**
 * First photo of a room or hotel as a button that opens the full-screen
 * viewer with all of its photos. Fills its parent, which must be positioned.
 * @param props photo addresses in display order and the name shown in the viewer
 */
export function PhotoButton({ images, name }: { images: string[]; name: string }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const first = images[0];
  if (!first) return <div className="flex h-full items-center justify-center text-[13px] text-muted">ไม่มีรูป</div>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`ดูรูป ${name} (${images.length} รูป)`} className="group absolute inset-0 block cursor-zoom-in overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={first} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
        {images.length > 1 ? (
          <span aria-hidden="true" className="num absolute right-2 bottom-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">
            {images.length} รูป
          </span>
        ) : null}
      </button>
      {open ? <Lightbox images={images} name={name} start={0} onClose={close} /> : null}
    </>
  );
}
