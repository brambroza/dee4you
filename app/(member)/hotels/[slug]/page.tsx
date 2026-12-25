import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Chip, Field } from '@/components/ui';
import { requireMember } from '@/lib/auth';
import { baht, bangkokToday, mediaUrl, thaiDate } from '@/lib/format';
import { parseStay, queryString, type ParamValue } from '@/lib/params';
import { loadAllowedProvinces, loadQuota, one } from '@/lib/queries';

export const metadata: Metadata = { title: 'รายละเอียดที่พัก' };

interface Offer {
  room_id: number;
  stay_price: number | null;
  list_price: number | null;
  max_night_price: number | null;
  units_left: number | null;
}

interface RoomRow {
  id: number;
  name: string;
  description: string | null;
  size_text: string | null;
  max_adults: number;
  max_children: number;
  room_images: { path: string; sort_order: number }[];
}

/**
 * Hotel page: photos, facts and the rooms with price and availability for
 * the chosen dates.
 * @param props route params (slug) and search parameters (in, out, guests)
 */
export default async function HotelPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const { supabase } = await requireMember();
  const stay = parseStay(query);

  const { data: hotel } = await supabase
    .from('hotels')
    .select(
      'id, slug, name, description, phone, address, postcode, lat, lng, logo_path, credit_term, province_id, province:provinces(name_th), district:districts(name_th), hotel_images(path, sort_order), hotel_amenities(amenities(id, name_th, category, sort_order))',
    )
    .eq('slug', slug.toLowerCase())
    .maybeSingle();
  if (!hotel) notFound();

  const quota = await loadQuota(supabase);
  const [roomsResult, offersResult, allowed] = await Promise.all([
    supabase
      .from('rooms')
      .select('id, name, description, size_text, max_adults, max_children, room_images(path, sort_order)')
      .eq('hotel_id', hotel.id)
      .order('id'),
    supabase.rpc('hotel_room_offers', { p_hotel_id: hotel.id, p_check_in: stay.checkIn, p_check_out: stay.checkOut }),
    loadAllowedProvinces(supabase, quota),
  ]);
  const rooms = (roomsResult.data ?? []) as RoomRow[];
  const offers = new Map(((offersResult.data ?? []) as Offer[]).map((offer) => [offer.room_id, offer]));
  const provinceOk = !allowed || (hotel.province_id !== null && allowed.includes(Number(hotel.province_id)));

  const images = [...(hotel.hotel_images as { path: string; sort_order: number }[])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((image) => mediaUrl(image.path))
    .filter((url): url is string => url !== null);
  const allImages = [...images];
  // One large photo, plus two tall or four small ones beside it.
  images.splice(images.length >= 5 ? 5 : images.length >= 3 ? 3 : 1);
  const amenities = (hotel.hotel_amenities as unknown as { amenities: { id: number; name_th: string; sort_order: number } | { id: number; name_th: string; sort_order: number }[] | null }[])
    .map((row) => one(row.amenities))
    .filter((a): a is { id: number; name_th: string; sort_order: number } => a !== null)
    .sort((a, b) => a.sort_order - b.sort_order);
  const place = [hotel.address, one(hotel.district as never as { name_th: string } | null)?.name_th, one(hotel.province as never as { name_th: string } | null)?.name_th, hotel.postcode]
    .filter(Boolean)
    .join(' ');
  const logo = mediaUrl(hotel.logo_path as string | null);
  const stayQuery = queryString({ in: stay.checkIn, out: stay.checkOut, guests: stay.guests });

  return (
    <main className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href={`/${stayQuery}`}>← กลับไปผลการค้นหา</Link>
      </nav>

      {images.length > 0 ? (
        <div className={`grid h-56 gap-2 overflow-hidden rounded-xl md:h-80 ${images.length > 1 ? 'md:grid-cols-[2fr_1fr_1fr]' : ''} md:grid-rows-2`}>
          {images.map((url, index) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={url}
              src={url}
              alt={`รูปที่ ${index + 1} ของ ${hotel.name}`}
              loading={index === 0 ? 'eager' : 'lazy'}
              className={`h-full w-full object-cover ${index === 0 ? 'md:row-span-2' : `hidden md:block ${images.length === 3 ? 'md:row-span-2' : ''}`}`}
            />
          ))}
        </div>
      ) : null}

      {allImages.length > images.length ? (
        <details className="card -mt-3 p-4">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-deep">ดูรูปทั้งหมด ({allImages.length})</summary>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {allImages.map((url, index) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`เปิดรูปที่ ${index + 1} ขนาดเต็ม`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={`รูปที่ ${index + 1} ของ ${hotel.name}`} loading="lazy" className="aspect-[4/3] w-full rounded-lg bg-tint object-cover" />
                </a>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <div className="card flex flex-col gap-2 p-5">
        <div className="flex items-center gap-3">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-line bg-white object-contain" />
          ) : null}
          <h1 className="text-[28px] leading-tight font-bold">{hotel.name}</h1>
        </div>
        <div className="text-sm text-muted">{place || 'ไม่ระบุที่ตั้ง'}</div>
        <div className="flex flex-wrap gap-1.5">
          <Chip tone="info">{hotel.credit_term === 'credit' ? 'เครดิต' : 'จ่ายล่วงหน้า'}</Chip>
          {hotel.phone ? <Chip tone="off">โทร {hotel.phone}</Chip> : null}
          {hotel.lat !== null && hotel.lng !== null ? (
            <a
              className="chip bg-tint text-deeper"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.lat},${hotel.lng}`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              เปิดแผนที่
            </a>
          ) : null}
        </div>
        {hotel.description ? <p className="mt-2 text-sm whitespace-pre-line">{hotel.description}</p> : null}
        {amenities.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {amenities.map((a) => (
              <li key={a.id} className="chip bg-ground text-ink">
                {a.name_th}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <form method="get" className="card grid gap-3 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field label="เข้าพัก" htmlFor="in">
          <input id="in" name="in" type="date" defaultValue={stay.checkIn} min={bangkokToday()} className="input" />
        </Field>
        <Field label="ออก" htmlFor="out">
          <input id="out" name="out" type="date" defaultValue={stay.checkOut} min={bangkokToday()} className="input" />
        </Field>
        <input type="hidden" name="guests" value={stay.guests} />
        <button type="submit" className="btn-outline h-11">
          เปลี่ยนวันที่
        </button>
      </form>

      {!provinceOk ? (
        <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
          กลุ่มของคุณไม่ได้รับอนุญาตให้พักในจังหวัดนี้
        </div>
      ) : null}

      <section aria-labelledby="rooms" className="flex flex-col gap-3">
        <h2 id="rooms" className="text-xl font-bold">
          เลือกห้องพัก{' '}
          <span className="text-sm font-normal text-muted">
            {thaiDate(stay.checkIn, false)} ถึง {thaiDate(stay.checkOut)} · {stay.nights} คืน
          </span>
        </h2>
        {rooms.length === 0 ? <div className="card p-6 text-muted">ที่พักนี้ยังไม่มีห้องเปิดขาย</div> : null}
        {rooms.map((room) => {
          const offer = offers.get(room.id);
          const price = offer?.stay_price ?? null;
          const left = offer?.units_left ?? 0;
          const overQuota = !quota || (offer?.max_night_price ?? 0) > quota.per_night;
          const roomImages = [...room.room_images]
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((item) => mediaUrl(item.path))
            .filter((url): url is string => url !== null);
          const image = roomImages[0] ?? null;
          const reason = !quota
            ? 'ยังไม่ได้อยู่ในกลุ่ม'
            : !provinceOk
              ? 'จังหวัดนี้ไม่ได้รับอนุญาต'
              : price === null
                ? 'ยังไม่ได้กำหนดราคา'
                : left < 1
                  ? 'ห้องเต็มในช่วงวันที่เลือก'
                  : overQuota
                    ? 'ราคาเกินโควต้าต่อคืน'
                    : price > quota.remaining
                      ? 'เกินโควต้าคงเหลือของเดือนนี้'
                      : null;
          return (
            <article key={room.id} className="card flex flex-col overflow-hidden sm:flex-row">
              <div className="relative h-40 shrink-0 bg-tint sm:h-auto sm:min-h-44 sm:w-52">
                {image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={image} alt="" loading="lazy" className="h-full w-full object-cover sm:absolute sm:inset-0" />
                ) : (
                  <div className="flex h-full items-center justify-center text-[13px] text-muted">ไม่มีรูป</div>
                )}
              </div>
              <div className="flex grow flex-col gap-1.5 p-4">
                <h3 className="text-lg font-bold">{room.name}</h3>
                <div className="text-sm text-muted">
                  ผู้ใหญ่ {room.max_adults} คน{room.max_children > 0 ? ` · เด็ก ${room.max_children} คน` : ''}
                  {room.size_text ? ` · ${room.size_text}` : ''}
                </div>
                {room.description ? <p className="text-sm">{room.description}</p> : null}
                {roomImages.length > 1 ? (
                  <details className="text-sm">
                    <summary className="flex min-h-11 cursor-pointer items-center text-deep">ดูรูปห้อง ({roomImages.length})</summary>
                    <ul className="mt-1 grid grid-cols-3 gap-2">
                      {roomImages.map((url, index) => (
                        <li key={url}>
                          <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`เปิดรูปห้องที่ ${index + 1} ขนาดเต็ม`}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={url} alt={`รูปที่ ${index + 1} ของ ${room.name}`} loading="lazy" className="aspect-[4/3] w-full rounded-md bg-tint object-cover" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
                <div className="flex flex-wrap gap-1.5">
                  {left > 0 ? <Chip tone="ok">ว่าง {left} ห้อง</Chip> : <Chip tone="off">เต็ม</Chip>}
                  {room.max_adults > 0 && stay.guests > room.max_adults ? (
                    <Chip tone="warn">
                      {stay.guests} คน ต้องจอง {Math.ceil(stay.guests / room.max_adults)} ห้อง
                    </Chip>
                  ) : null}
                </div>
              </div>
              <div className="flex flex-col gap-3 border-t border-line p-4 sm:w-60 sm:border-t-0 sm:border-l">
                <div>
                  <div className="text-xs text-muted">ราคา {stay.nights} คืน ต่อห้อง</div>
                  {price !== null && (offer?.list_price ?? 0) > price ? (
                    <div className="text-xs">
                      <s className="num text-muted">
                        <span className="sr-only">ราคาปกติ </span>
                        {baht(offer?.list_price)}
                      </s>{' '}
                      <span className="chip bg-ok-bg text-ok">ลด {Math.round((((offer?.list_price ?? 0) - price) * 100) / (offer?.list_price ?? 1))}%</span>
                    </div>
                  ) : null}
                  <div className="num text-2xl font-bold text-price">{price === null ? '-' : baht(price)}</div>
                  <div className="text-xs text-muted">บาท</div>
                </div>
                {reason ? (
                  <div className="rounded-lg bg-off-bg px-3 py-2.5 text-center text-sm text-muted">{reason}</div>
                ) : (
                  <form method="get" action={`/hotels/${hotel.slug}/book`} className="flex items-end gap-2">
                    <input type="hidden" name="room" value={room.id} />
                    <input type="hidden" name="in" value={stay.checkIn} />
                    <input type="hidden" name="out" value={stay.checkOut} />
                    <input type="hidden" name="guests" value={stay.guests} />
                    <div className="w-20">
                      <label htmlFor={`units-${room.id}`} className="label">
                        จำนวนห้อง
                      </label>
                      <select
                        id={`units-${room.id}`}
                        name="units"
                        defaultValue={Math.min(Math.max(Math.ceil(stay.guests / Math.max(room.max_adults, 1)), 1), Math.min(left, 5))}
                        className="input"
                      >
                        {Array.from({ length: Math.min(left, 5) }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" className="btn grow">
                      จองห้องนี้
                    </button>
                  </form>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
