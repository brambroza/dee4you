import { IBM_Plex_Sans_Thai_Looped } from 'next/font/google';
import Link from 'next/link';
import { NavIcon } from '@/components/nav-icon';
import { baht } from '@/lib/format';
import { LANDING_POINTS, LANDING_STEPS } from '@/lib/landing';
import { HotelPhoto, ProvinceOptions, hotelHref, searchHref, type LandingData } from './parts';

// Not preloaded: the font is fetched only when this design is the one shown.
const font = IBM_Plex_Sans_Thai_Looped({ subsets: ['thai', 'latin'], weight: ['400', '500', '600', '700'], display: 'swap', preload: false });

const INPUT = 'box-border h-8 w-full border-0 bg-transparent p-0 text-[17px] font-semibold text-[#101826]';
const LABEL = 'flex min-w-0 flex-col gap-0.5 rounded-[22px] bg-[#eceff3] px-5 py-2.5 text-xs text-[#4a5568]';
const TILE = 'rounded-[28px] md:rounded-[36px]';
/** Ground and text colours of the four reason tiles, in order. */
const POINT_TONES = ['bg-white text-[#101826]', 'bg-[#101826] text-white', 'bg-[#cfe4f7] text-[#101826]', 'bg-white text-[#101826]'];

/**
 * Landing page design "Bento": every part of the page is a rounded tile on a
 * grey ground, in the blue of the brand.
 * @param props data shared by every landing page design
 */
export function BentoLanding({ hotelCount, provinceCount, topProvinces, hotels, provinces, stay, today, stayQuery, notice }: LandingData) {
  const cover = hotels.find((hotel) => hotel.image) ?? null;
  return (
    <div data-landing="bento" className={`${font.className} bg-[#eceff3] text-[#101826]`}>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 pt-2 pb-12">
        {notice}

        <section className="flex flex-wrap gap-4">
          <div data-reveal="zoom" className={`${TILE} flex min-h-[320px] min-w-0 flex-[2_1_520px] flex-col gap-5 bg-white p-7 md:min-h-[520px] md:p-14`}>
            <h1 className="flex grow flex-col items-start justify-between gap-10">
              <span className="rounded-full bg-[#e6f0fa] px-4 py-1.5 text-sm font-medium text-[#164a85]">โรงแรมเซล · โรงแรมพนักงานขาย</span>
              <span className="text-[clamp(40px,6.2vw,92px)] leading-[1.2] font-bold tracking-[-0.02em]">
                จอง จ่าย เบิก
                <br />
                ครบในที่เดียว
              </span>
            </h1>
            <div className="flex flex-col">
              <p className="max-w-[520px] text-lg leading-[1.7] text-[#3a4658]">โรงแรมสำหรับเซลและพนักงานขายที่เดินทางพบลูกค้าทั่วประเทศ ราคารวม VAT ชำระด้วย PromptPay และขอใบกำกับภาษีได้</p>
            </div>
          </div>
          <div data-reveal="zoom" data-reveal-delay={0.1} className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
            <div className={`${TILE} relative min-h-[240px] grow overflow-hidden bg-[#cfe4f7]`}>
              {cover ? <HotelPhoto image={cover.image} className="absolute inset-0 h-full w-full" /> : null}
              {cover ? (
                <Link href={hotelHref(cover.slug, stayQuery)} className="absolute right-3 bottom-3 left-3 rounded-2xl bg-white px-4 py-3 text-[15px] font-semibold text-[#101826] hover:text-[#1d5fa8]">
                  {cover.name} →
                </Link>
              ) : null}
            </div>
            <div className={`${TILE} flex items-center justify-between gap-4 bg-[#1d5fa8] px-7 py-6 text-white`}>
              <span className="text-[17px] leading-[1.5]">
                ราคาที่เห็น
                <br />
                คือราคาที่จ่าย
              </span>
              <strong className="text-[34px] leading-[1.2] font-bold whitespace-nowrap">รวม VAT</strong>
            </div>
          </div>
        </section>

        <form method="get" action="/stay" data-reveal="up" className={`${TILE} flex flex-wrap gap-2.5 bg-white p-4`}>
          <label className={`${LABEL} flex-[2_1_220px]`}>
            จังหวัด
            <select name="province" defaultValue="" className={INPUT}>
              <ProvinceOptions provinces={provinces} />
            </select>
          </label>
          <label className={`${LABEL} flex-[1_1_160px]`}>
            เข้าพัก
            <input name="in" type="date" defaultValue={stay.checkIn} min={today} className={INPUT} />
          </label>
          <label className={`${LABEL} flex-[1_1_160px]`}>
            ออก
            <input name="out" type="date" defaultValue={stay.checkOut} min={today} className={INPUT} />
          </label>
          <label className={`${LABEL} flex-[1_1_110px]`}>
            ผู้เข้าพัก
            <input name="guests" type="number" min={1} max={20} defaultValue={stay.guests} className={INPUT} />
          </label>
          <button type="submit" className="min-h-[68px] flex-[1_1_180px] cursor-pointer rounded-[22px] bg-[#101826] text-lg font-semibold text-white hover:bg-[#1d5fa8]">
            ค้นหาโรงแรม →
          </button>
        </form>

        <section aria-labelledby="bento-why">
          <h2 id="bento-why" className="sr-only">
            ทำไมเซลและพนักงานขายจองโรงแรมที่นี่
          </h2>
          <ul data-reveal-group="up" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LANDING_POINTS.map((point, index) => (
              <li key={point.title} className={`${TILE} ${POINT_TONES[index % POINT_TONES.length]} flex min-h-[260px] flex-col justify-between gap-6 p-7`}>
                <NavIcon name={point.icon} size={56} />
                <div>
                  <h3 className="text-xl leading-[1.35] font-bold">{point.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.65] opacity-85">{point.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {topProvinces.length > 0 ? (
          <section aria-labelledby="bento-provinces" className={`${TILE} flex flex-col gap-6 bg-white p-6 md:p-10`}>
            <div data-reveal className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="bento-provinces" className="text-[clamp(26px,3.2vw,40px)] leading-[1.3] font-bold tracking-[-0.01em]">
                โรงแรมพนักงานขายตามจังหวัด
              </h2>
              <p className="num text-[#1d5fa8]">
                {hotelCount} ที่พัก ใน {provinceCount} จังหวัด
              </p>
            </div>
            <ul data-reveal-group="zoom" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {topProvinces.map((province) => (
                <li key={province.id}>
                  <Link href={searchHref(stayQuery, province.id)} className="lift flex min-h-[72px] items-center justify-between gap-2 rounded-[20px] bg-[#eceff3] px-4 py-3 text-[#101826] hover:bg-[#e6f0fa] hover:text-[#164a85]">
                    <span className="font-semibold">โรงแรม{province.name}</span>
                    <span className="num shrink-0 rounded-full bg-white px-2.5 py-0.5 text-sm text-[#164a85]">{province.count} แห่ง</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {hotels.length > 0 ? (
          <section aria-labelledby="bento-hotels" className={`${TILE} flex flex-col gap-7 bg-white p-6 md:p-10`}>
            <div data-reveal className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="bento-hotels" className="text-[clamp(26px,3.2vw,40px)] leading-[1.3] font-bold tracking-[-0.01em]">
                ที่พักราคาประหยัดสำหรับเซล
              </h2>
              <Link href={searchHref(stayQuery)} className="inline-flex min-h-11 items-center font-semibold text-[#1d5fa8] hover:text-[#164a85]">
                ดูโรงแรมทั้งหมด →
              </Link>
            </div>
            <ul data-reveal-group="up" className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {hotels.map((hotel) => (
                <li key={hotel.slug} className="group relative flex flex-col gap-3.5">
                  <HotelPhoto image={hotel.image} className="aspect-[4/3] w-full rounded-3xl bg-[#eceff3] text-[#3a4658]" />
                  <div className="flex grow items-end justify-between gap-4">
                    <div>
                      <h3 className="text-[19px] leading-[1.4] font-bold">
                        <Link href={hotelHref(hotel.slug, stayQuery)} className="text-[#101826] after:absolute after:inset-0 hover:text-[#1d5fa8]">
                          {hotel.name}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#4a5568]">{hotel.place || 'ไม่ระบุที่ตั้ง'}</p>
                    </div>
                    <p className="text-sm whitespace-nowrap text-[#4a5568]">
                      <strong className="num text-[22px] text-[#101826]">{baht(hotel.price)}</strong> บาท/คืน
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section aria-labelledby="bento-steps">
          <h2 id="bento-steps" className="sr-only">
            จองที่พักเซลใน 3 ขั้นตอน
          </h2>
          <ol data-reveal-group="left" className="grid gap-4 md:grid-cols-3">
            {LANDING_STEPS.map((step, index) => (
              <li key={step.title} className={`${TILE} flex flex-col gap-3 bg-white p-7`}>
                <span aria-hidden="true" className="num flex size-12 items-center justify-center rounded-full bg-[#1d5fa8] text-xl font-bold text-white">
                  {index + 1}
                </span>
                <h3 className="text-xl font-bold">{step.title}</h3>
                <p className="text-[15px] leading-[1.65] text-[#4a5568]">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="bento-company" data-reveal="zoom" className="flex flex-wrap gap-4">
          <div className={`${TILE} flex min-w-0 flex-[2_1_520px] flex-col gap-4 bg-[#1d5fa8] p-7 text-white md:p-14`}>
            <p className="text-[15px] font-medium">สำหรับบริษัท</p>
            <h2 id="bento-company" className="text-[clamp(28px,3.6vw,48px)] leading-[1.28] font-bold tracking-[-0.01em]">
              สำหรับบริษัทที่มีทีมขายเดินทางประจำ
            </h2>
            <p className="max-w-[540px] text-[17px] leading-[1.7]">กำหนดวงเงินค่าที่พักของพนักงานขายแต่ละกลุ่ม ดูการจองของทั้งทีมในที่เดียว และให้พนักงานเช็คอิน เช็คเอาท์ผ่านมือถือ</p>
          </div>
          <Link href="/login" className={`${TILE} flex min-h-[200px] flex-[1_1_300px] flex-col justify-between gap-6 bg-[#101826] p-8 text-white hover:bg-[#1c2a40] hover:text-white`}>
            <span aria-hidden="true" className="self-end text-[56px] leading-none">
              →
            </span>
            <span className="text-[26px] leading-[1.35] font-semibold">
              พนักงานบริษัท
              <br />
              เข้าสู่ระบบ
            </span>
          </Link>
        </section>

        <section aria-labelledby="bento-help" data-reveal className={`${TILE} flex flex-wrap items-center justify-between gap-4 bg-white p-7`}>
          <div>
            <h2 id="bento-help" className="text-xl font-bold">
              มีคำถามเรื่องโรงแรมเซลและโรงแรมพนักงานขาย
            </h2>
            <p className="text-[15px] text-[#4a5568]">ดูคำตอบเรื่องการจอง การชำระเงิน และใบกำกับภาษี หรือติดต่อเจ้าหน้าที่</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/stay/faq" className="inline-flex min-h-11 items-center rounded-full bg-[#101826] px-5 font-semibold text-white hover:bg-[#1d5fa8] hover:text-white">
              คำถามที่พบบ่อย
            </Link>
            <Link href="/stay/contact" className="inline-flex min-h-11 items-center rounded-full border border-[#c5ccda] px-5 text-[#101826] hover:bg-[#eceff3] hover:text-[#101826]">
              ติดต่อเรา
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
