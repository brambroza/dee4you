import Link from 'next/link';

/**
 * Shown when a page or record does not exist.
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-[560px] flex-col items-start gap-4 px-4 py-20">
      <h1 className="text-[28px] font-bold">ไม่พบหน้านี้</h1>
      <p className="text-muted">ลิงก์อาจผิด หรือรายการนี้ถูกปิดไปแล้ว</p>
      <Link href="/" className="btn">
        กลับหน้าแรก
      </Link>
    </main>
  );
}
