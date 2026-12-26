import { Prompt } from 'next/font/google';
import Link from 'next/link';
import { baht } from '@/lib/format';
import { LANDING_POINTS, LANDING_STEPS } from '@/lib/landing';
import { HotelPhoto, ProvinceOptions, hotelHref, searchHref, type LandingData } from './parts';

// Not preloaded: the font is fetched only when this design is the one shown.
const font = Prompt({ subsets: ['thai', 'latin'], weight: ['300', '400', '500', '600'], display: 'swap', preload: false });

const INPUT = 'box-border h-[30px] w-full border-0 bg-transparent p-0 text-base font-medium text-[#1d1640]';
const LABEL = 'flex min-w-0 flex-col gap-0.5 rounded-[14px] bg-[#f4f1ff] px-4 py-2 text-xs text-[#4b437a]';
const H2 = 'text-[clamp(28px,3.8vw,52px)] leading-[1.3] font-semibold tracking-[-0.01em]';

/** Small half sun used as a bullet. */
function HalfSun() {
  return <span aria-hidden="true" className="h-5 w-10 rounded-t-full bg-[#ff6a3d]" />;
}

/**
 * Landing page design "Sunrise": an orange sun rises behind a horizon line,
 * the search box sits on the line. Pale lavender, orange and deep indigo.
 * @param props data shared by every landing page design
 */
export function SunriseLanding({ hotelCount, provinceCount, topProvinces, hotels, provinces, stay, today, stayQuery, notice }: LandingData) {
  return (
    <div data-landing="sunrise" className={`${font.className} bg-[#f4f1ff] text-[#1d1640]`}>
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">{notice}</div>

      <section className="relative px-4 pt-10 text-center md:px-6 md:pt-14">
        <div data-reveal-group="up" className="relative z-10 mx-auto flex max-w-[1000px] flex-col items-center gap-5">
          <h1 className="flex flex-col items-center gap-5">
            <span className="rounded-full bg-white px-4 py-1.5 text-sm text-[#3b3366]">โรงแรมเซล · โรงแรมพนักงานขาย</span>
            <span className="text-[clamp(40px,7.4vw,108px)] leading-[1.22] font-semibold tracking-[-0.02em]">
              ตื่นเช้าในเมืองใหม่
              <br />
              พร้อมพบลูกค้า
            </span>
          </h1>
          <p className="max-w-[560px] text-lg leading-[1.7] font-light text-[#3b3366]">จองที่พักระหว่างทริปขาย ราคารวม VAT จ่ายด้วย PromptPay และขอใบกำกับภาษีไปเบิกบริษัทได้</p>
        </div>
        <div aria-hidden="true" className="relative -mx-4 mt-6 h-[220px] overflow-hidden border-b-2 border-[#1d1640] md:-mx-6 md:h-[300px]">
          <span className="landing-ring absolute top-[-90px] left-1/2 size-[960px] -translate-x-1/2 rounded-full border border-[#c9c0f0]" />
          <span className="landing-ring absolute top-[-20px] left-1/2 size-[760px] -translate-x-1/2 rounded-full border border-[#b3a6ec]" />
          <span className="landing-sun absolute top-[50px] left-1/2 size-[420px] -translate-x-1/2 rounded-full bg-[#ff6a3d] md:size-[560px]" />
        </div>
      </section>

      <section aria-labelledby="sunrise-why" className="bg-[#1d1640] px-4 pb-20 text-white md:px-6">
        <form method="get" action="/stay" className="relative z-10 mx-auto flex max-w-[1040px] -translate-y-12 flex-wrap gap-2 rounded-3xl bg-white p-3 text-left text-[#1d1640] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]">
          <label className={`${LABEL} flex-[2_1_200px]`}>
            จังหวัด
            <select name="province" defaultValue="" className={INPUT}>
              <ProvinceOptions provinces={provinces} />
            </select>
          </label>
          <label className={`${LABEL} flex-[1_1_150px]`}>
            เข้าพัก
            <input name="in" type="date" defaultValue={stay.checkIn} min={today} className={INPUT} />
          </label>
          <label className={`${LABEL} flex-[1_1_150px]`}>
            ออก
            <input name="out" type="date" defaultValue={stay.checkOut} min={today} className={INPUT} />
          </label>
          <label className={`${LABEL} flex-[1_1_100px]`}>
            ผู้เข้าพัก
            <input name="guests" type="number" min={1} max={20} defaultValue={stay.guests} className={INPUT} />
          </label>
          <button type="submit" className="min-h-[60px] flex-[1_1_170px] cursor-pointer rounded-[14px] bg-[#1d1640] text-[17px] font-medium text-white hover:bg-[#33287a]">
            ค้นหาโรงแรม
          </button>
        </form>
        <div className="mx-auto flex max-w-[1200px] flex-col gap-8">
          <div data-reveal className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="sunrise-why" className={H2}>
              ทำไมเซลและพนักงานขายจองโรงแรมที่นี่
            </h2>
            <p className="num text-[#ffb199]">
              {hotelCount} ที่พัก · {provinceCount} จังหวัด
            </p>
          </div>
          <ul data-reveal-group="up" className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {LANDING_POINTS.map((point) => (
              <li key={point.title} className="flex flex-col gap-3">
                <HalfSun />
                <h3 className="text-[22px] leading-[1.35] font-medium">{point.title}</h3>
                <p className="leading-[1.7] font-light text-[#d2cbf2]">{point.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {topProvinces.length > 0 ? (
        <section aria-labelledby="sunrise-provinces" className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 pt-20 md:px-6">
          <h2 id="sunrise-provinces" data-reveal className={H2}>
            โรงแรมพนักงานขายตามจังหวัด
          </h2>
          <ul data-reveal-group="zoom" className="flex flex-wrap gap-3">
            {topProvinces.map((province) => (
              <li key={province.id}>
                <Link href={searchHref(stayQuery, province.id)} className="lift inline-flex min-h-12 items-center gap-3 rounded-full bg-white py-2 pr-2 pl-5 text-[#1d1640] hover:text-[#4a2fc0]">
                  <span className="font-medium">โรงแรม{province.name}</span>
                  <span className="num rounded-full bg-[#1d1640] px-3 py-1 text-sm text-white">{province.count} แห่ง</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hotels.length > 0 ? (
        <section aria-labelledby="sunrise-hotels" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 pt-20 md:px-6">
          <div data-reveal className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="sunrise-hotels" className={H2}>
              ที่พักราคาประหยัดสำหรับเซล
            </h2>
            <Link href={searchHref(stayQuery)} className="inline-flex min-h-11 items-center font-medium text-[#4a2fc0] hover:text-[#1d1640]">
              ดูโรงแรมทั้งหมด →
            </Link>
          </div>
          <ul data-reveal-group="up" className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <li key={hotel.slug} className="group relative flex flex-col gap-3.5">
                <HotelPhoto image={hotel.image} className="aspect-square w-full rounded-t-full rounded-b-3xl bg-[#dcd5fa] text-[#3b3366]" />
                <div className="flex grow items-end justify-between gap-4">
                  <div>
                    <h3 className="text-xl leading-[1.4] font-medium">
                      <Link href={hotelHref(hotel.slug, stayQuery)} className="text-[#1d1640] after:absolute after:inset-0 hover:text-[#4a2fc0]">
                        {hotel.name}
                      </Link>
                    </h3>
                    <p className="text-sm font-light text-[#4b437a]">{hotel.place || 'ไม่ระบุที่ตั้ง'}</p>
                  </div>
                  <p className="text-sm whitespace-nowrap text-[#4b437a]">
                    <strong className="num text-[22px] font-semibold text-[#1d1640]">{baht(hotel.price)}</strong> บาท/คืน
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="sunrise-steps" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 pt-20 md:px-6">
        <h2 id="sunrise-steps" data-reveal className={H2}>
          จองที่พักเซลใน 3 ขั้นตอน
        </h2>
        <ol data-reveal-group="left" className="grid gap-4 md:grid-cols-3">
          {LANDING_STEPS.map((step, index) => (
            <li key={step.title} className="flex gap-4 rounded-3xl bg-white p-6">
              <span aria-hidden="true" className="num flex size-11 shrink-0 items-center justify-center rounded-full bg-[#ff6a3d] text-lg font-semibold text-[#1d1640]">
                {index + 1}
              </span>
              <div>
                <h3 className="text-lg font-medium">{step.title}</h3>
                <p className="text-[15px] leading-[1.7] font-light text-[#4b437a]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="sunrise-company" className="mx-auto max-w-[1200px] px-4 pt-20 md:px-6">
        <div data-reveal="zoom" className="flex flex-wrap items-center gap-x-16 gap-y-8 rounded-[40px] bg-[#ff6a3d] p-8 text-[#1d1640] md:p-16">
          <div className="flex flex-[2_1_420px] flex-col gap-4">
            <p className="text-[15px] font-medium">สำหรับบริษัท</p>
            <h2 id="sunrise-company" className="text-[clamp(28px,4vw,56px)] leading-[1.28] font-semibold tracking-[-0.01em]">
              สำหรับบริษัทที่มีทีมขายเดินทางประจำ
            </h2>
            <p className="max-w-[520px] text-[17px] leading-[1.7]">กำหนดวงเงินค่าที่พักของพนักงานขายแต่ละกลุ่ม ดูการจองของทั้งทีมในที่เดียว และให้พนักงานเช็คอิน เช็คเอาท์ผ่านมือถือ</p>
          </div>
          <Link href="/login" className="inline-flex min-h-[60px] items-center rounded-full bg-[#1d1640] px-8 text-[17px] font-medium text-white hover:bg-[#33287a] hover:text-white">
            พนักงานบริษัท เข้าสู่ระบบ
          </Link>
        </div>
      </section>

      <section aria-labelledby="sunrise-help" className="mx-auto max-w-[1200px] px-4 pt-6 pb-16 md:px-6">
        <div data-reveal className="flex flex-wrap items-center justify-between gap-4 rounded-[40px] bg-white p-8">
          <div>
            <h2 id="sunrise-help" className="text-xl font-medium">
              มีคำถามเรื่องโรงแรมเซลและโรงแรมพนักงานขาย
            </h2>
            <p className="text-[15px] font-light text-[#4b437a]">ดูคำตอบเรื่องการจอง การชำระเงิน และใบกำกับภาษี หรือติดต่อเจ้าหน้าที่</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/stay/faq" className="inline-flex min-h-11 items-center rounded-full bg-[#1d1640] px-5 font-medium text-white hover:bg-[#33287a] hover:text-white">
              คำถามที่พบบ่อย
            </Link>
            <Link href="/stay/contact" className="inline-flex min-h-11 items-center rounded-full border border-[#b3a6ec] px-5 text-[#1d1640] hover:bg-[#f4f1ff] hover:text-[#1d1640]">
              ติดต่อเรา
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
