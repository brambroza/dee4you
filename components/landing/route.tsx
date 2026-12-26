import { Bai_Jamjuree } from 'next/font/google';
import Link from 'next/link';
import { baht } from '@/lib/format';
import { LANDING_POINTS, LANDING_STEPS } from '@/lib/landing';
import { HotelPhoto, ProvinceOptions, hotelHref, searchHref, type LandingData } from './parts';

// Not preloaded: the font is fetched only when this design is the one shown.
const font = Bai_Jamjuree({ subsets: ['thai', 'latin'], weight: ['400', '500', '600', '700'], display: 'swap', preload: false });

const INPUT = 'box-border h-[52px] w-full rounded-xl border border-[#c5ccda] bg-white px-3.5 text-base text-[#16202e]';
const LABEL = 'flex min-w-0 flex-col gap-1.5 text-[13px] text-[#55607a]';
const ROUTE = 'M40 190 C 200 30, 340 230, 520 120 S 820 30, 960 140 S 1120 200, 1160 80';

/**
 * Landing page design "Route": a sales trip drawn as a line through the
 * provinces with the most hotels. Orange on a pale blue-white ground.
 * @param props data shared by every landing page design
 */
export function RouteLanding({ hotelCount, provinceCount, topProvinces, hotels, provinces, stay, today, stayQuery, notice }: LandingData) {
  const stops = topProvinces.slice(0, 3);
  return (
    <div data-landing="route" className={`${font.className} bg-[#f5f8fb] text-[#16202e]`}>
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">{notice}</div>

      <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-16 gap-y-10 px-4 pt-10 md:px-6 md:pt-14">
        <div data-reveal-group="up" className="flex min-w-0 flex-[3_1_480px] flex-col gap-6">
          <h1 className="flex flex-col items-start gap-5">
            <span className="self-start rounded-full border border-[#c5ccda] px-3.5 py-1.5 text-sm font-medium text-[#3e566e]">โรงแรมเซล · โรงแรมพนักงานขาย</span>
            <span className="text-[clamp(36px,5vw,68px)] leading-[1.2] font-bold tracking-[-0.02em]">
              หนึ่งทริป หลายเมือง
              <br />
              <span className="text-[#c2410c]">ที่พักพร้อมทุกคืน</span>
            </span>
          </h1>
          <p className="max-w-[520px] text-[19px] leading-[1.65] text-[#3e566e]">วิ่งพบลูกค้าจังหวัดไหน ก็จองที่พักได้จากที่เดียว ราคารวม VAT จ่ายด้วย PromptPay และขอใบกำกับภาษีไปเบิกบริษัทได้</p>
        </div>
        <form method="get" action="/stay" data-reveal="zoom" className="flex min-w-0 flex-[2_1_340px] flex-wrap gap-3.5 rounded-3xl border border-[#dfe3ec] bg-white p-5 shadow-[0_30px_60px_-40px_rgb(22_32_46/0.5)] md:p-7">
          <label className={`${LABEL} basis-full`}>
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
          <button type="submit" className="h-[52px] flex-[2_1_180px] cursor-pointer self-end rounded-xl bg-[#c2410c] text-[17px] font-semibold text-white hover:bg-[#9a3409]">
            ค้นหาโรงแรม
          </button>
        </form>
      </section>

      <section aria-labelledby="route-stops" className="mx-auto max-w-[1200px] px-4 pt-8 pb-20 md:px-6">
        <h2 id="route-stops" className="sr-only">
          จังหวัดที่มีที่พักมากที่สุด
        </h2>
        <svg aria-hidden="true" viewBox="0 0 1200 240" fill="none" className="block h-auto w-full">
          <path d={ROUTE} stroke="#c5ccda" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
          <path d={ROUTE} pathLength={1} stroke="#16202e" strokeWidth="3" strokeLinecap="round" strokeDasharray="1" strokeDashoffset="0" className="landing-draw" />
          <circle cx="40" cy="190" r="9" fill="#f5f8fb" stroke="#16202e" strokeWidth="3" />
          <circle cx="520" cy="120" r="11" fill="#c2410c" />
          <circle cx="960" cy="140" r="11" fill="#c2410c" />
          <circle cx="1160" cy="80" r="11" fill="#c2410c" />
        </svg>
        <ul data-reveal-group="up" className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <li className="flex flex-col gap-1 rounded-2xl border border-dashed border-[#8b93a5] p-5">
            <span className="text-[13px] font-semibold tracking-[0.06em] text-[#55607a]">เริ่มต้นทริป</span>
            <strong className="num text-[22px] leading-[1.4]">
              {hotelCount} ที่พัก ใน {provinceCount} จังหวัด
            </strong>
            <span className="text-sm text-[#55607a]">เลือกจังหวัดและวันที่ของแต่ละคืน</span>
          </li>
          {stops.map((stop, index) => (
            <li key={stop.id}>
              <Link href={searchHref(stayQuery, stop.id)} className="lift flex h-full flex-col gap-1 rounded-2xl border border-[#dfe3ec] bg-white p-5 text-[#16202e] hover:border-[#c2410c] hover:text-[#16202e]">
                <span className="text-[13px] font-semibold tracking-[0.06em] text-[#c2410c]">จุดแวะยอดนิยม {index + 1}</span>
                <strong className="text-[22px] leading-[1.4]">โรงแรม{stop.name}</strong>
                <span className="num text-sm text-[#55607a]">{stop.count} แห่ง ดูที่พัก →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="route-steps" className="border-y border-[#dfe3ec] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-10 px-4 py-16 md:px-6 md:py-20">
          <h2 id="route-steps" data-reveal className="text-[clamp(28px,3.6vw,48px)] leading-[1.3] font-bold tracking-[-0.01em]">
            จองที่พักเซลใน 3 ขั้นตอน
          </h2>
          <ol data-reveal-group="up" className="grid gap-x-10 gap-y-8 md:grid-cols-3">
            {LANDING_STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-2.5">
                <span aria-hidden="true" className={`num text-[56px] leading-[1.1] font-bold ${index === LANDING_STEPS.length - 1 ? 'text-[#c2410c]' : 'text-[#c5ccda]'}`}>
                  {index + 1}
                </span>
                <h3 className="text-[21px] leading-[1.4] font-bold">{step.title}</h3>
                <p className="leading-[1.7] text-[#55607a]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="route-why" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 pt-16 md:px-6 md:pt-20">
        <h2 id="route-why" data-reveal className="text-[clamp(28px,3.6vw,48px)] leading-[1.3] font-bold tracking-[-0.01em]">
          ทำไมเซลและพนักงานขายจองโรงแรมที่นี่
        </h2>
        <ul data-reveal-group="up" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_POINTS.map((point) => (
            <li key={point.title} className="flex flex-col gap-2 rounded-2xl border border-[#dfe3ec] bg-white p-5">
              <h3 className="text-lg leading-snug font-bold">{point.title}</h3>
              <p className="text-[15px] leading-[1.65] text-[#55607a]">{point.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {hotels.length > 0 ? (
        <section aria-labelledby="route-hotels" className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-16 md:px-6 md:py-20">
          <div data-reveal className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="route-hotels" className="text-[clamp(28px,3.6vw,48px)] leading-[1.3] font-bold tracking-[-0.01em]">
              ที่พักราคาประหยัดสำหรับเซล
            </h2>
            <Link href={searchHref(stayQuery)} className="inline-flex min-h-11 items-center font-semibold text-[#c2410c] hover:text-[#8f2f08]">
              ดูโรงแรมทั้งหมด →
            </Link>
          </div>
          <ul data-reveal-group="up" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <li key={hotel.slug} className="lift group relative flex flex-col gap-3 rounded-3xl border border-[#dfe3ec] bg-white p-3">
                <HotelPhoto image={hotel.image} className="aspect-[16/10] w-full rounded-[14px] bg-[#e6f0fa] text-[#3e566e]" />
                <div className="flex grow items-end justify-between gap-4 px-2 pb-2">
                  <div>
                    <h3 className="text-[19px] leading-[1.4] font-bold">
                      <Link href={hotelHref(hotel.slug, stayQuery)} className="text-[#16202e] after:absolute after:inset-0 hover:text-[#c2410c]">
                        {hotel.name}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#55607a]">{hotel.place || 'ไม่ระบุที่ตั้ง'}</p>
                  </div>
                  <p className="text-sm whitespace-nowrap text-[#55607a]">
                    <strong className="num text-[22px] text-[#16202e]">{baht(hotel.price)}</strong> บาท/คืน
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="route-company" className="mx-auto max-w-[1200px] px-4 pb-6 md:px-6">
        <div data-reveal="zoom" className="flex flex-wrap items-center gap-x-16 gap-y-8 rounded-[32px] bg-[#16202e] p-8 text-white md:p-16">
          <div className="flex flex-[2_1_420px] flex-col gap-4">
            <p className="text-sm font-semibold tracking-[0.06em] text-[#ffb38a]">สำหรับบริษัท</p>
            <h2 id="route-company" className="text-[clamp(28px,3.8vw,52px)] leading-[1.3] font-bold tracking-[-0.01em]">
              สำหรับบริษัทที่มีทีมขายเดินทางประจำ
            </h2>
            <p className="max-w-[520px] text-[17px] leading-[1.7] text-[#c8d3e0]">กำหนดวงเงินค่าที่พักของพนักงานขายแต่ละกลุ่ม ดูการจองของทั้งทีมในที่เดียว และให้พนักงานเช็คอิน เช็คเอาท์ผ่านมือถือ</p>
          </div>
          <Link href="/login" className="inline-flex min-h-[60px] items-center rounded-[14px] bg-white px-8 text-[17px] font-semibold text-[#16202e] hover:bg-[#e6f0fa] hover:text-[#16202e]">
            พนักงานบริษัท เข้าสู่ระบบ
          </Link>
        </div>
      </section>

      <section aria-labelledby="route-help" className="mx-auto max-w-[1200px] px-4 pb-16 md:px-6">
        <div data-reveal className="flex flex-wrap items-center justify-between gap-4 rounded-[32px] border border-[#dfe3ec] bg-white p-8">
          <div>
            <h2 id="route-help" className="text-xl font-bold">
              มีคำถามเรื่องโรงแรมเซลและโรงแรมพนักงานขาย
            </h2>
            <p className="text-[15px] text-[#55607a]">ดูคำตอบเรื่องการจอง การชำระเงิน และใบกำกับภาษี หรือติดต่อเจ้าหน้าที่</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/stay/faq" className="inline-flex min-h-11 items-center rounded-xl bg-[#c2410c] px-5 font-semibold text-white hover:bg-[#9a3409] hover:text-white">
              คำถามที่พบบ่อย
            </Link>
            <Link href="/stay/contact" className="inline-flex min-h-11 items-center rounded-xl border border-[#c5ccda] px-5 text-[#16202e] hover:bg-[#f5f8fb] hover:text-[#16202e]">
              ติดต่อเรา
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
