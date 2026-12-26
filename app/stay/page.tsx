import type { Metadata } from 'next';
import Link from 'next/link';
import { BentoLanding } from '@/components/landing/bento';
import type { LandingData } from '@/components/landing/parts';
import { RouteLanding } from '@/components/landing/route';
import { SunriseLanding } from '@/components/landing/sunrise';
import { TicketLanding } from '@/components/landing/ticket';
import { StayLanding, type LandingHotel } from '@/components/stay-landing';
import { Chip, Field, Notice, Pagination } from '@/components/ui';
import { baht, bangkokToday, mediaUrl, thaiDate } from '@/lib/format';
import { LANDING_DESCRIPTION, LANDING_KEYWORDS, LANDING_TITLE, isIndexable, topProvinces } from '@/lib/landing';
import { resolveLandingTemplate, type LandingTemplate } from '@/lib/landing-template';
import { int, likeTerm, parseStay, queryString, text, type ParamValue } from '@/lib/params';
import { loadLandingTemplate, loadProvinces, one } from '@/lib/queries';
import { createAdminClient, createClient } from '@/lib/supabase/server';
import type { ReactNode } from 'react';

/** Parameters that turn the page from the landing page into search results. */
const SEARCH_KEYS = ['province', 'district', 'q', 'in', 'out', 'guests', 'sort', 'full', 'page'];
/** Example hotels on the landing page start at this price, to leave out test rates of a few baht. */
const SHOWCASE_MIN_PRICE = 100;

/**
 * Whether the request is a search (any search parameter present).
 * @param params search parameters of the request
 * @returns true for search results, false for the landing page
 */
function isSearch(params: Record<string, ParamValue>): boolean {
  return SEARCH_KEYS.some((key) => text(params[key]) !== '');
}

/**
 * Titles for search engines: the landing page carries the keywords and may be
 * indexed when the deployment allows it; search results are never indexed.
 * @param props search parameters
 */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }): Promise<Metadata> {
  if (isSearch(await searchParams)) return { title: 'ค้นหาที่พัก', robots: { index: false, follow: true } };
  const indexable = isIndexable();
  return {
    title: { absolute: `${LANDING_TITLE} | Hotel Fleet Card` },
    description: LANDING_DESCRIPTION,
    keywords: LANDING_KEYWORDS,
    alternates: { canonical: '/stay' },
    robots: { index: indexable, follow: indexable },
    openGraph: { title: LANDING_TITLE, description: LANDING_DESCRIPTION, type: 'website', locale: 'th_TH', siteName: 'Hotel Fleet Card', url: '/stay' },
  };
}

/** The landing page designs other than the classic one, which is written in this file. */
const THEMED_LANDINGS: Record<Exclude<LandingTemplate, 'classic'>, (props: LandingData) => ReactNode> = {
  route: RouteLanding,
  ticket: TicketLanding,
  sunrise: SunriseLanding,
  bento: BentoLanding,
};

/**
 * Whether the request comes from signed-in staff. Asked only when a design
 * preview is requested, so ordinary visits do not pay for the lookup.
 * @returns true for staff, false for everybody else and when the lookup fails
 */
async function isStaffRequest(): Promise<boolean> {
  try {
    const client = await createClient();
    const { data } = await client.auth.getUser();
    if (!data.user) return false;
    const { data: staffId } = await client.rpc('current_staff_id');
    return typeof staffId === 'number';
  } catch {
    return false;
  }
}

const PAGE_SIZE = 12;
const SORTS: Record<string, { column: string; ascending: boolean; label: string }> = {
  price: { column: 'price_start', ascending: true, label: 'ราคาต่ำสุด' },
  price_desc: { column: 'price_start', ascending: false, label: 'ราคาสูงสุด' },
  name: { column: 'name', ascending: true, label: 'ชื่อ ก-ฮ' },
};

interface HotelRow {
  id: number;
  slug: string;
  name: string;
  price_start: number;
  province: { name_th: string } | { name_th: string }[] | null;
  district: { name_th: string } | { name_th: string }[] | null;
  hotel_images: { path: string }[];
}

/**
 * Up to three hotel photos as a loose pile beside the headline. Decorative,
 * shown on wide screens only.
 * @param props photo addresses of the example hotels
 */
function HeroPhotos({ images }: { images: string[] }) {
  const spots = ['top-4 left-0 h-44 w-60 -rotate-6', 'top-0 right-0 h-40 w-56 rotate-3', 'bottom-0 left-24 h-44 w-64 rotate-2'];
  if (images.length < 3) return null;
  return (
    <div aria-hidden="true" className="relative mt-6 hidden h-[330px] w-[440px] shrink-0 lg:block">
      {spots.map((spot, index) => (
        <div key={spot} data-reveal="zoom" data-reveal-delay={0.25} className={`absolute ${spot}`}>
          <div data-float={index % 2 === 0 ? 10 : -8} className="h-full w-full overflow-hidden rounded-2xl border-4 border-white bg-tint shadow-[0_22px_40px_-22px_rgb(22_32_46/0.55)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[index]} alt="" className="h-full w-full object-cover" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Public hotel search. Read with the service role: only active hotels with a
 * price and only the columns shown here.
 * @param props search parameters (province, district, q, in, out, guests, sort, full, page)
 */
export default async function PublicSearchPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const admin = createAdminClient();
  const stay = parseStay(params);
  const provinceId = int(params.province, 0, 0, 32000);
  const districtId = int(params.district, 0, 0, 2_000_000);
  const term = likeTerm(text(params.q, 60));
  const sortKey = text(params.sort) in SORTS ? text(params.sort) : 'price';
  const sort = SORTS[sortKey] as (typeof SORTS)[string];
  const showFull = text(params.full) === '1';
  const page = int(params.page, 1, 1, 500);

  await admin.rpc('expire_unpaid_bookings');
  const [provinces, free, districts, settings] = await Promise.all([
    loadProvinces(admin),
    admin.rpc('public_available_hotel_ids', { p_check_in: stay.checkIn, p_check_out: stay.checkOut }),
    provinceId ? admin.from('districts').select('id, name_th').eq('province_id', provinceId).order('name_th') : Promise.resolve({ data: [] as { id: number; name_th: string }[] }),
    admin.from('payment_settings').select('promptpay_id').maybeSingle(),
  ]);
  // When the availability lookup fails, show every hotel instead of none.
  const freeIds = free.error ? null : new Set(((free.data ?? []) as (number | string)[]).map(Number));
  const open = Boolean(settings.data?.promptpay_id);

  let query = admin
    .from('hotels')
    .select('id, slug, name, price_start, province:provinces(name_th), district:districts(name_th), hotel_images(path)', { count: 'exact' })
    .eq('is_active', true)
    .gt('price_start', 0);
  if (provinceId) query = query.eq('province_id', provinceId);
  if (districtId) query = query.eq('district_id', districtId);
  if (term) query = query.ilike('name', `%${term}%`);
  if (freeIds && !showFull) query = query.in('id', freeIds.size ? [...freeIds] : [-1]);
  const { data, count } = await query
    .order(sort.column, { ascending: sort.ascending })
    .order('id')
    .order('sort_order', { referencedTable: 'hotel_images' })
    .limit(1, { referencedTable: 'hotel_images' })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const hotels = (data ?? []) as unknown as HotelRow[];
  const total = count ?? 0;
  const keep = { province: provinceId || null, district: districtId || null, q: text(params.q, 60), in: stay.checkIn, out: stay.checkOut, guests: stay.guests, full: showFull ? 1 : null };
  const stayQuery = queryString({ in: stay.checkIn, out: stay.checkOut, guests: stay.guests });

  // Landing page: real figures, the provinces with most hotels and a few low-priced examples.
  const landing = !isSearch(params);
  let figures = { hotelCount: 0, provinceCount: 0, provinces: [] as { id: number; name: string; count: number }[], hotels: [] as LandingHotel[] };
  if (landing) {
    const [{ data: placeRows }, { data: showRows }] = await Promise.all([
      admin.from('hotels').select('province_id').eq('is_active', true).gt('price_start', 0).limit(5000),
      admin
        .from('hotels')
        .select('id, slug, name, price_start, province:provinces(name_th), district:districts(name_th), hotel_images(path)')
        .eq('is_active', true)
        .gte('price_start', SHOWCASE_MIN_PRICE)
        .order('price_start')
        .order('id')
        .order('sort_order', { referencedTable: 'hotel_images' })
        .limit(1, { referencedTable: 'hotel_images' })
        .limit(24),
    ]);
    const places = (placeRows ?? []) as { province_id: number | null }[];
    const names = new Map(provinces.map((p) => [p.id, p.name_th]));
    // Prefer examples that have a photo.
    const examples = ((showRows ?? []) as unknown as HotelRow[]).sort((a, b) => Number(b.hotel_images.length > 0) - Number(a.hotel_images.length > 0)).slice(0, 6);
    figures = {
      hotelCount: places.length,
      provinceCount: new Set(places.map((row) => row.province_id).filter((id) => id !== null)).size,
      provinces: topProvinces(places, names),
      hotels: examples.map((hotel) => ({
        slug: hotel.slug,
        name: hotel.name,
        place: [one(hotel.district)?.name_th, one(hotel.province)?.name_th].filter(Boolean).join(' · '),
        price: hotel.price_start,
        image: mediaUrl(hotel.hotel_images[0]?.path),
      })),
    };
  }

  // Design picked in the back office; staff may look at another one with ?preview=<key>.
  const previewKey = text(params.preview, 20);
  const template: LandingTemplate = landing ? resolveLandingTemplate(await loadLandingTemplate(admin), previewKey, previewKey !== '' && (await isStaffRequest())) : 'classic';
  if (template !== 'classic') {
    const Themed = THEMED_LANDINGS[template];
    return (
      <Themed
        hotelCount={figures.hotelCount}
        provinceCount={figures.provinceCount}
        topProvinces={figures.provinces}
        hotels={figures.hotels}
        provinces={provinces}
        stay={stay}
        today={bangkokToday()}
        stayQuery={stayQuery}
        notice={
          <div className="flex flex-col gap-3 py-3 empty:hidden">
            <Notice ok={text(params.ok)} error={text(params.error)} />
            {!open ? (
              <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
                ยังไม่เปิดรับจองออนไลน์สำหรับบุคคลทั่วไป ดูที่พักและราคาได้ แต่ยังกดจองไม่ได้
              </div>
            ) : null}
          </div>
        }
      />
    );
  }

  return (
    <>
      <section className="relative overflow-hidden bg-sky pb-6">
        {landing ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div data-float="18" className="absolute -top-28 right-[-60px] size-[360px] rounded-full bg-white/50 blur-3xl" />
            <div data-float="-14" className="absolute top-44 left-[-110px] size-[300px] rounded-full bg-deep/10 blur-3xl" />
          </div>
        ) : null}
        <form method="get" action="/stay" className="relative mx-auto flex max-w-[1200px] flex-col gap-3 px-4 md:px-6">
          {landing ? (
            <div className="flex items-center justify-between gap-10">
              <div data-reveal-group="up" className="flex max-w-[820px] flex-col gap-2 pt-6 pb-2 md:pt-10 lg:pb-6">
                <p className="text-sm font-semibold text-deeper">โรงแรมเซล · โรงแรมพนักงานขาย</p>
                <h1 className="text-[30px] leading-tight font-bold md:text-[42px]">โรงแรมสำหรับเซลและพนักงานขาย จองง่าย เบิกบริษัทได้</h1>
                <p className="text-[17px] text-soft">ที่พักสำหรับทีมขายที่เดินทางพบลูกค้าทั่วประเทศ ราคารวม VAT ชำระด้วย PromptPay และขอใบกำกับภาษีได้</p>
              </div>
              <HeroPhotos images={figures.hotels.map((hotel) => hotel.image).filter((url): url is string => url !== null)} />
            </div>
          ) : (
            <h1 className="pt-2 text-2xl font-bold md:text-[28px]">ค้นหาที่พัก</h1>
          )}
          <div data-reveal={landing ? 'up' : undefined} className="card grid grid-cols-2 items-end gap-3 p-4 shadow-[0_18px_40px_-28px_rgb(22_32_46/0.45)] lg:grid-cols-[1.3fr_1.3fr_1fr_1fr_0.7fr_auto]">
            <Field label="จังหวัด" htmlFor="province" className="col-span-2 sm:col-span-1">
              <select id="province" name="province" defaultValue={provinceId || ''} className="input">
                <option value="">ทุกจังหวัด</option>
                {provinces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name_th}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="ชื่อที่พัก" htmlFor="q" className="col-span-2 sm:col-span-1">
              <input id="q" name="q" type="search" defaultValue={text(params.q, 60)} className="input" />
            </Field>
            <Field label="เข้าพัก" htmlFor="in">
              <input id="in" name="in" type="date" defaultValue={stay.checkIn} min={bangkokToday()} className="input" />
            </Field>
            <Field label="ออก" htmlFor="out">
              <input id="out" name="out" type="date" defaultValue={stay.checkOut} min={bangkokToday()} className="input" />
            </Field>
            <Field label="ผู้เข้าพัก" htmlFor="guests">
              <input id="guests" name="guests" type="number" min={1} max={20} defaultValue={stay.guests} className="input" />
            </Field>
            <button type="submit" className="btn h-11">
              {landing ? 'ค้นหาโรงแรม' : 'ค้นหา'}
            </button>
            {(districts.data ?? []).length > 0 ? (
              <div className="col-span-2">
                <Field label="อำเภอ / เขต" htmlFor="district">
                  <select id="district" name="district" defaultValue={districtId || ''} className="input">
                    <option value="">ทุกอำเภอ</option>
                    {(districts.data ?? []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name_th}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            ) : null}
            <label className="col-span-2 flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="full" value="1" defaultChecked={showFull} /> แสดงที่พักที่ห้องเต็มในช่วงนี้ด้วย
            </label>
          </div>
        </form>
      </section>

      <main className={`mx-auto flex max-w-[1200px] flex-col px-4 py-6 md:px-6 ${landing ? 'gap-10' : 'gap-4'}`}>
        <Notice ok={text(params.ok)} error={text(params.error)} />
        {!open ? (
          <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
            ยังไม่เปิดรับจองออนไลน์สำหรับบุคคลทั่วไป ดูที่พักและราคาได้ แต่ยังกดจองไม่ได้
          </div>
        ) : null}
        {landing ? (
          <StayLanding hotelCount={figures.hotelCount} provinceCount={figures.provinceCount} provinces={figures.provinces} hotels={figures.hotels} stayQuery={stayQuery} />
        ) : (
          <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted">
            พบ <span className="num font-semibold text-ink">{total}</span> {freeIds && !showFull ? 'ที่พักที่มีห้องว่าง' : 'ที่พัก'} · {thaiDate(stay.checkIn, false)} ถึง {thaiDate(stay.checkOut)} · {stay.nights} คืน
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="เรียงลำดับ">
            {Object.entries(SORTS).map(([key, value]) => (
              <Link
                key={key}
                href={`/stay${queryString({ ...keep, sort: key })}`}
                aria-current={key === sortKey ? 'true' : undefined}
                className={`inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm ${key === sortKey ? 'border-deep bg-tint font-semibold text-deeper' : 'border-edge bg-white text-ink'}`}
              >
                {value.label}
              </Link>
            ))}
          </div>
        </div>
        {hotels.length === 0 ? (
          <div className="card p-8 text-center text-muted">ไม่พบที่พักที่มีห้องว่างตามเงื่อนไข ลองเปลี่ยนวันที่ จังหวัด หรือลบคำค้น</div>
        ) : (
          <ul data-reveal-group="up" className="flex flex-col gap-3">
            {hotels.map((hotel) => {
              const image = mediaUrl(hotel.hotel_images[0]?.path);
              const isFull = freeIds ? !freeIds.has(hotel.id) : false;
              const place = [one(hotel.district)?.name_th, one(hotel.province)?.name_th].filter(Boolean).join(' · ');
              return (
                <li key={hotel.id} className="card lift group flex flex-col overflow-hidden sm:flex-row">
                  <div className="relative h-44 shrink-0 overflow-hidden bg-tint sm:h-auto sm:min-h-40 sm:w-60">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] sm:absolute sm:inset-0" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[13px] text-muted">ไม่มีรูป</div>
                    )}
                  </div>
                  <div className="flex grow flex-col gap-2 p-4">
                    <h2 className="text-lg leading-snug font-bold">
                      <Link href={`/stay/${hotel.slug}${stayQuery}`} className="text-ink hover:text-deep">
                        {hotel.name}
                      </Link>
                    </h2>
                    <div className="text-sm text-muted">{place || 'ไม่ระบุที่ตั้ง'}</div>
                    <div className="flex flex-wrap gap-1.5">{isFull ? <Chip tone="off">ห้องเต็มช่วงนี้</Chip> : <Chip tone="ok">มีห้องว่าง</Chip>}</div>
                  </div>
                  <div className="flex items-end justify-between gap-3 border-t border-line p-4 sm:w-52 sm:flex-col sm:items-end sm:justify-between sm:border-t-0 sm:border-l">
                    <div className="sm:text-right">
                      <div className="text-xs text-muted">ราคาเริ่มต้นต่อคืน รวม VAT</div>
                      <div className="num text-2xl font-bold text-price">{baht(hotel.price_start)}</div>
                      <div className="text-xs text-muted">บาท</div>
                    </div>
                    <Link href={`/stay/${hotel.slug}${stayQuery}`} className={isFull ? 'btn-outline' : 'btn'}>
                      {isFull ? 'ดูวันอื่น' : 'ดูห้องว่าง'}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} path="/stay" query={{ ...keep, sort: sortKey }} />
          </>
        )}
      </main>
    </>
  );
}
