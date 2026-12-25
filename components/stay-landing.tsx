import Link from 'next/link';
import { NavIcon } from '@/components/nav-icon';
import { baht } from '@/lib/format';
import { LANDING_FAQ, LANDING_POINTS, LANDING_STEPS, faqJsonLd } from '@/lib/landing';

/** A hotel shown as an example on the landing page. */
export interface LandingHotel {
  slug: string;
  name: string;
  place: string;
  price: number;
  image: string | null;
}

/**
 * Sections of the public landing page below the search box: figures, reasons,
 * provinces, example hotels, steps, the part for companies and questions.
 * @param props real figures, provinces with hotel counts, example hotels and the query string that carries the dates
 */
export function StayLanding({
  hotelCount,
  provinceCount,
  provinces,
  hotels,
  stayQuery,
}: {
  hotelCount: number;
  provinceCount: number;
  provinces: { id: number; name: string; count: number }[];
  hotels: LandingHotel[];
  stayQuery: string;
}) {
  const allHotels = `/stay${stayQuery}${stayQuery ? '&' : '?'}full=1`;
  return (
    <>
      <section aria-label="ตัวเลขของระบบ" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          [String(hotelCount), 'โรงแรมและที่พัก'],
          [String(provinceCount), 'จังหวัดทั่วประเทศ'],
          ['รวม VAT', 'ทุกราคาที่แสดง'],
          ['PromptPay', 'ชำระด้วย QR'],
        ].map(([figure, label]) => (
          <div key={label} className="card flex flex-col items-center justify-center gap-0.5 px-3 py-4 text-center">
            <div className="num text-2xl font-bold text-deep">{figure}</div>
            <div className="text-sm text-muted">{label}</div>
          </div>
        ))}
      </section>

      <section aria-labelledby="why-title" className="flex flex-col gap-4">
        <div>
          <h2 id="why-title" className="text-2xl font-bold">
            ทำไมเซลและพนักงานขายจองโรงแรมที่นี่
          </h2>
          <p className="text-muted">ออกแบบมาสำหรับคนที่เดินทางพบลูกค้าเป็นประจำ และต้องเบิกค่าที่พักกับบริษัท</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {LANDING_POINTS.map((point) => (
            <li key={point.title} className="card flex flex-col gap-2 p-5">
              <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-xl bg-tint text-deep">
                <NavIcon name={point.icon} size={22} />
              </span>
              <h3 className="leading-snug font-bold">{point.title}</h3>
              <p className="text-sm text-muted">{point.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {provinces.length > 0 ? (
        <section aria-labelledby="province-title" className="flex flex-col gap-4">
          <h2 id="province-title" className="text-2xl font-bold">
            โรงแรมพนักงานขายตามจังหวัด
          </h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {provinces.map((province) => (
              <li key={province.id}>
                <Link href={`/stay${stayQuery}${stayQuery ? '&' : '?'}province=${province.id}&full=1`} className="card flex min-h-[72px] items-center justify-between gap-2 px-4 py-3 text-ink hover:border-deep hover:text-deep">
                  <span className="font-semibold">โรงแรม{province.name}</span>
                  <span className="num shrink-0 rounded-full bg-tint px-2.5 py-0.5 text-sm text-deeper">{province.count} แห่ง</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hotels.length > 0 ? (
        <section aria-labelledby="hotels-title" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="hotels-title" className="text-2xl font-bold">
              ที่พักราคาประหยัดสำหรับเซล
            </h2>
            <Link href={allHotels} className="text-sm font-semibold">
              ดูโรงแรมทั้งหมด →
            </Link>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <li key={hotel.slug} className="card flex flex-col overflow-hidden">
                <div className="h-40 bg-tint">
                  {hotel.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={hotel.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[13px] text-muted">ไม่มีรูป</div>
                  )}
                </div>
                <div className="flex grow flex-col gap-1 p-4">
                  <h3 className="leading-snug font-bold">
                    <Link href={`/stay/${hotel.slug}${stayQuery}`} className="text-ink hover:text-deep">
                      {hotel.name}
                    </Link>
                  </h3>
                  <div className="text-sm text-muted">{hotel.place || 'ไม่ระบุที่ตั้ง'}</div>
                  <div className="mt-auto flex items-baseline justify-between gap-2 pt-2">
                    <span className="text-xs text-muted">เริ่มต้นต่อคืน รวม VAT</span>
                    <span>
                      <span className="num text-xl font-bold text-price">{baht(hotel.price)}</span> <span className="text-xs text-muted">บาท</span>
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="steps-title" className="flex flex-col gap-4">
        <h2 id="steps-title" className="text-2xl font-bold">
          จองที่พักเซลใน 3 ขั้นตอน
        </h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {LANDING_STEPS.map((step, index) => (
            <li key={step.title} className="card flex gap-3 p-5">
              <span aria-hidden="true" className="num flex size-10 shrink-0 items-center justify-center rounded-full bg-deep text-lg font-bold text-white">
                {index + 1}
              </span>
              <div>
                <h3 className="font-bold">{step.title}</h3>
                <p className="text-sm text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="company-title" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-deep px-6 py-7 text-white">
        <div className="max-w-[640px]">
          <h2 id="company-title" className="text-2xl font-bold">
            สำหรับบริษัทที่มีทีมขายเดินทางประจำ
          </h2>
          <p className="mt-1 text-white/90">กำหนดวงเงินค่าที่พักของพนักงานขายแต่ละกลุ่ม ดูการจองของทั้งทีมในที่เดียว และให้พนักงานเช็คอิน เช็คเอาท์ผ่านมือถือ</p>
        </div>
        <Link href="/login" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-deep hover:bg-tint hover:text-deeper">
          พนักงานบริษัท เข้าสู่ระบบ
        </Link>
      </section>

      <section aria-labelledby="faq-title" className="flex flex-col gap-4">
        <h2 id="faq-title" className="text-2xl font-bold">
          คำถามที่พบบ่อยเรื่องโรงแรมเซลและโรงแรมพนักงานขาย
        </h2>
        <div className="flex flex-col gap-2">
          {LANDING_FAQ.map((item) => (
            <details key={item.question} className="card group px-5 py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden="true" className="text-xl text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="pb-4 text-muted">{item.answer}</p>
            </details>
          ))}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd() }} />
      </section>
    </>
  );
}
