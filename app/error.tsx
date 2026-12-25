'use client';

/**
 * Shown when a page fails to load. Details stay in the server log.
 * @param props function that tries to render the page again
 */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex max-w-[560px] flex-col items-start gap-4 px-4 py-20">
      <h1 className="text-[28px] font-bold">โหลดหน้านี้ไม่สำเร็จ</h1>
      <p className="text-muted">ข้อมูลของคุณยังอยู่ครบ ลองใหม่อีกครั้ง ถ้ายังไม่ได้ กรุณาแจ้งเจ้าหน้าที่</p>
      <button type="button" className="btn" onClick={reset}>
        ลองใหม่
      </button>
    </main>
  );
}
