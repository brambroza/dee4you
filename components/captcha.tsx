'use client';

import { useEffect, useRef } from 'react';

/** The part of the Turnstile script this component uses. */
interface Turnstile {
  render(element: HTMLElement, options: { sitekey: string; language: string; theme: string }): string;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT_ID = 'turnstile-script';
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/**
 * Captcha widget for a public form. It adds a hidden field with a token to
 * the form around it; the server checks the token. Renders nothing when the
 * captcha is switched off (no site key).
 * @param props site key from the server, or null
 */
export function Captcha({ siteKey }: { siteKey: string | null }) {
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = holder.current;
    if (!siteKey || !element) return;
    let widgetId: string | null = null;
    let cancelled = false;
    /** Draw the widget once the script is there. */
    const draw = (): void => {
      if (cancelled || widgetId !== null || !window.turnstile) return;
      widgetId = window.turnstile.render(element, { sitekey: siteKey, language: 'th', theme: 'light' });
    };
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (window.turnstile) {
      draw();
    } else {
      if (!script) {
        script = document.createElement('script');
        script.id = SCRIPT_ID;
        script.src = SCRIPT_URL;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', draw);
    }
    return () => {
      cancelled = true;
      script?.removeEventListener('load', draw);
      if (widgetId !== null) window.turnstile?.remove(widgetId);
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return (
    <div className="flex flex-col gap-1">
      <div ref={holder} className="min-h-[65px]" />
      <noscript>
        <p className="text-[13px] text-warn">กรุณาเปิดใช้ JavaScript เพื่อยืนยันว่าไม่ใช่โปรแกรมอัตโนมัติ</p>
      </noscript>
    </div>
  );
}

/**
 * Hidden field that people never see and scripts tend to fill in.
 * @param props field name
 */
export function Honeypot({ name }: { name: string }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
      <label>
        เว้นว่างช่องนี้ไว้
        <input type="text" name={name} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
