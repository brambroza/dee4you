import { Chakra_Petch } from 'next/font/google';
import Link from 'next/link';
import { baht } from '@/lib/format';
import { LANDING_POINTS, LANDING_STEPS } from '@/lib/landing';
import { HotelPhoto, ProvinceOptions, hotelHref, searchHref, type LandingData } from './parts';

// Not preloaded: the font is fetched only when this design is the one shown.
const font = Chakra_Petch({ subsets: ['thai', 'latin'], weight: ['400', '500', '600', '700'], display: 'swap', preload: false });

const INPUT = 'box-border h-[52px] w-full rounded-none border-0 border-b-2 border-dashed border-[#9ca3af] bg-transparent p-0 font-semibold tracking-normal text-[#111827]';
const LABEL = 'flex min-w-0 flex-col gap-1 text-xs tracking-[0.12em] text-[#4b5563]';
const BARCODE = 'repeating-linear-gradient(90deg, #111827 0 3px, transparent 3px 6px, #111827 6px 7px, transparent 7px 12px, #111827 12px 16px, transparent 16px 19px)';
const H2 = 'text-[clamp(28px,3.6vw,48px)] leading-[1.3] font-bold';

/**
 * Landing page design "Ticket": the search box is a boarding pass lying on a
 * dark teal header, with an amber button on its stub.
 * @param props data shared by every landing page design
 */
export function TicketLanding({ hotelCount, provinceCount, topProvinces, hotels, provinces, stay, today, stayQuery, notice }: LandingData) {
  return (
    <div data-landing="ticket" className={`${font.className} bg-[#f3f5f7] text-[#111827]`}>
      <section className="bg-[#0f3d3a] pb-36 text-white">
        <div className="mx-auto max-w-[1200px] px-4 md:px-6">{notice}</div>
        <div data-reveal-group="up" className="mx-auto flex max-w-[1200px] flex-col items-center gap-5 px-4 pt-12 text-center md:px-6 md:pt-16">
          <h1 className="flex flex-col items-center gap-5">
            <span className="text-[15px] tracking-[0.14em] text-[#f2b33d]">โรงแรมเซล · โรงแรมพนักงานขาย</span>
            <span className="text-[clamp(40px,7vw,100px)] leading-[1.2] font-bold tracking-[-0.01em]">
              ตั๋วใบเดียว
              <br />
              ถึงห้องพักคืนนี้
            </span>
          </h1>
          <p className="max-w-[560px] text-lg leading-[1.65] text-[#d6e6e3]">กรอกปลายทางกับวันที่ แล้วเลือกโรงแรม ราคารวม VAT จ่ายด้วย PromptPay ขอใบกำกับภาษีไปเบิกบริษัทได้</p>
        </div>
      </section>

      <form method="get" action="/stay" className="landing-drop relative mx-auto -mt-24 max-w-[1040px] px-4 md:-rotate-[1.5deg] md:px-6">
        <div className="flex flex-wrap rounded-3xl bg-white shadow-[0_40px_70px_-40px_rgb(15_61_58/0.7)]">
          <div className="flex min-w-0 flex-[3_1_480px] flex-col gap-6 p-6 md:p-8">
            <div className="flex justify-between gap-4 text-[13px] tracking-[0.14em] text-[#4b5563]">
              <span>BOARDING PASS · ที่พัก</span>
              <span aria-hidden="true">HFC</span>
            </div>
            <div className="grid grid-cols-2 gap-x-7 gap-y-5 sm:grid-cols-[1.4fr_1fr_1fr_0.6fr]">
              <label className={`${LABEL} col-span-2 sm:col-span-1`}>
                ปลายทาง
                <select name="province" defaultValue="" className={`${INPUT} text-[22px]`}>
                  <ProvinceOptions provinces={provinces} />
                </select>
              </label>
              <label className={LABEL}>
                เข้าพัก
                <input name="in" type="date" defaultValue={stay.checkIn} min={today} className={`${INPUT} text-lg`} />
              </label>
              <label className={LABEL}>
                ออก
                <input name="out" type="date" defaultValue={stay.checkOut} min={today} className={`${INPUT} text-lg`} />
              </label>
              <label className={`${LABEL} col-span-2 sm:col-span-1`}>
                ผู้เข้าพัก
                <input name="guests" type="number" min={1} max={20} defaultValue={stay.guests} className={`${INPUT} text-[22px]`} />
              </label>
            </div>
          </div>
          <div className="relative flex flex-[1_1_220px] flex-col justify-between gap-5 border-t-2 border-dashed border-[#9ca3af] p-6 md:border-t-0 md:border-l-2 md:p-8">
            <span aria-hidden="true" className="absolute -top-3.5 -left-[15px] hidden size-7 rounded-full bg-[#0f3d3a] md:block" />
            <span aria-hidden="true" className="absolute -bottom-3.5 -left-[15px] hidden size-7 rounded-full bg-[#f3f5f7] md:block" />
            <div aria-hidden="true" className="h-16" style={{ background: BARCODE }} />
            <button type="submit" className="min-h-[60px] cursor-pointer rounded-xl bg-[#f2b33d] text-lg font-bold text-[#111827] hover:bg-[#e0a021]">
              ค้นหาโรงแรม →
            </button>
          </div>
        </div>
      </form>

      <section aria-labelledby="ticket-why" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 pt-24 md:px-6">
        <div data-reveal className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="ticket-why" className={H2}>
            ทำไมเซลและพนักงานขายจองโรงแรมที่นี่
          </h2>
          <p className="num text-[15px] tracking-[0.06em] text-[#0f766e]">
            {hotelCount} ที่พัก · {provinceCount} จังหวัด
          </p>
        </div>
        <ul data-reveal-group="up" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_POINTS.map((point, index) => (
            <li key={point.title} className="flex flex-col gap-2.5 rounded-[20px] border border-dashed border-[#9ca3af] bg-white p-6">
              <span aria-hidden="true" className="num text-[13px] font-semibold tracking-[0.14em] text-[#0f766e]">
                NO. {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="text-xl leading-[1.35] font-bold">{point.title}</h3>
              <p className="text-[15px] leading-[1.7] text-[#4b5563]">{point.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {topProvinces.length > 0 ? (
        <section aria-labelledby="ticket-provinces" className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 pt-20 md:px-6">
          <h2 id="ticket-provinces" data-reveal className={H2}>
            โรงแรมพนักงานขายตามจังหวัด
          </h2>
          <ul data-reveal-group="zoom" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {topProvinces.map((province) => (
              <li key={province.id}>
                <Link href={searchHref(stayQuery, province.id)} className="lift flex min-h-[72px] items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 text-[#111827] hover:text-[#0f766e]">
                  <span className="font-semibold">โรงแรม{province.name}</span>
                  <span className="num shrink-0 rounded-md bg-[#d6e6e3] px-2.5 py-0.5 text-sm text-[#0b4f4a]">{province.count} แห่ง</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hotels.length > 0 ? (
        <section aria-labelledby="ticket-hotels" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 pt-20 md:px-6">
          <div data-reveal className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="ticket-hotels" className={H2}>
              ที่พักราคาประหยัดสำหรับเซล
            </h2>
            <Link href={searchHref(stayQuery)} className="inline-flex min-h-11 items-center font-semibold text-[#0f766e] hover:text-[#0b4f4a]">
              ดูโรงแรมทั้งหมด →
            </Link>
          </div>
          <ul data-reveal-group="up" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <li key={hotel.slug} className="lift group relative flex flex-col overflow-hidden rounded-[20px] bg-white">
                <HotelPhoto image={hotel.image} className="aspect-[16/10] w-full bg-[#d6e6e3] text-[#0b4f4a]" />
                <div className="flex grow items-end justify-between gap-4 border-t-2 border-dashed border-[#9ca3af] p-5">
                  <div>
                    <h3 className="text-[19px] leading-[1.4] font-bold">
                      <Link href={hotelHref(hotel.slug, stayQuery)} className="text-[#111827] after:absolute after:inset-0 hover:text-[#0f766e]">
                        {hotel.name}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#4b5563]">{hotel.place || 'ไม่ระบุที่ตั้ง'}</p>
                  </div>
                  <p className="text-sm whitespace-nowrap text-[#4b5563]">
                    <strong className="num text-[22px] text-[#111827]">{baht(hotel.price)}</strong> บาท/คืน
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="ticket-steps" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 pt-20 md:px-6">
        <h2 id="ticket-steps" data-reveal className={H2}>
          จองที่พักเซลใน 3 ขั้นตอน
        </h2>
        <ol data-reveal-group="left" className="grid overflow-hidden rounded-[20px] bg-white md:grid-cols-3">
          {LANDING_STEPS.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-2 border-dashed border-[#9ca3af] p-6 not-first:border-t-2 md:not-first:border-t-0 md:not-first:border-l-2">
              <span aria-hidden="true" className="num text-[13px] font-semibold tracking-[0.14em] text-[#0f766e]">
                STEP {index + 1}
              </span>
              <h3 className="text-xl font-bold">{step.title}</h3>
              <p className="text-[15px] leading-[1.7] text-[#4b5563]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="ticket-company" className="mx-auto max-w-[1200px] px-4 pt-20 md:px-6">
        <div data-reveal="zoom" className="flex flex-wrap items-center gap-x-16 gap-y-8 rounded-3xl bg-[#0f3d3a] p-8 text-white md:p-16">
          <div className="flex flex-[2_1_420px] flex-col gap-4">
            <p className="text-sm tracking-[0.14em] text-[#f2b33d]">สำหรับบริษัท</p>
            <h2 id="ticket-company" className="text-[clamp(28px,3.8vw,52px)] leading-[1.3] font-bold">
              สำหรับบริษัทที่มีทีมขายเดินทางประจำ
            </h2>
            <p className="max-w-[520px] text-[17px] leading-[1.7] text-[#d6e6e3]">กำหนดวงเงินค่าที่พักของพนักงานขายแต่ละกลุ่ม ดูการจองของทั้งทีมในที่เดียว และให้พนักงานเช็คอิน เช็คเอาท์ผ่านมือถือ</p>
          </div>
          <Link href="/login" className="inline-flex min-h-[60px] items-center rounded-xl bg-white px-8 text-[17px] font-bold text-[#0f3d3a] hover:bg-[#d6e6e3] hover:text-[#0f3d3a]">
            พนักงานบริษัท เข้าสู่ระบบ
          </Link>
        </div>
      </section>

      <section aria-labelledby="ticket-help" className="mx-auto max-w-[1200px] px-4 pt-6 pb-16 md:px-6">
        <div data-reveal className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-dashed border-[#9ca3af] bg-white p-8">
          <div>
            <h2 id="ticket-help" className="text-xl font-bold">
              มีคำถามเรื่องโรงแรมเซลและโรงแรมพนักงานขาย
            </h2>
            <p className="text-[15px] text-[#4b5563]">ดูคำตอบเรื่องการจอง การชำระเงิน และใบกำกับภาษี หรือติดต่อเจ้าหน้าที่</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/stay/faq" className="inline-flex min-h-11 items-center rounded-xl bg-[#0f3d3a] px-5 font-semibold text-white hover:bg-[#0b4f4a] hover:text-white">
              คำถามที่พบบ่อย
            </Link>
            <Link href="/stay/contact" className="inline-flex min-h-11 items-center rounded-xl border border-[#9ca3af] px-5 text-[#111827] hover:bg-[#f3f5f7] hover:text-[#111827]">
              ติดต่อเรา
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
