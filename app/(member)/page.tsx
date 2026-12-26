import type { Metadata } from 'next';
import Link from 'next/link';
import { StayToday } from '@/components/stay-today';
import { Chip, Field, Notice, Pagination } from '@/components/ui';
import { requireMember } from '@/lib/auth';
import { checkIn, checkOut } from './actions';
import { baht, bangkokToday, mediaUrl, thaiDate } from '@/lib/format';
import { int, likeTerm, parseStay, queryString, text, type ParamValue } from '@/lib/params';
import { loadAllowedProvinces, loadProvinces, loadQuota, one } from '@/lib/queries';
import { ruleLabel, type TravelRule } from '@/lib/trips';

export const metadata: Metadata = { title: 'ค้นหาที่พัก' };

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
  address: string | null;
  price_start: number;
  credit_term: 'credit' | 'credit_advance';
  province: { name_th: string } | { name_th: string }[] | null;
  district: { name_th: string } | { name_th: string }[] | null;
  hotel_images: { path: string }[];
}

/**
 * Hotel search: filter form on top, results below.
 * Hotels without a free room for the chosen nights are left out unless the
 * visitor asks to see them.
 * @param props search parameters (province, district, q, in, out, guests, sort, quota, full, page)
 */
export default async function SearchPage({ searchParams }: { searchParams: Promise<Record<string, ParamValue>> }) {
  const params = await searchParams;
  const { supabase, member } = await requireMember();
  const stay = parseStay(params);
  const provinceId = int(params.province, 0, 0, 32000);
  const districtId = int(params.district, 0, 0, 2_000_000);
  const term = likeTerm(text(params.q, 60));
  const sortKey = text(params.sort) in SORTS ? text(params.sort) : 'price';
  const sort = SORTS[sortKey] as (typeof SORTS)[string];
  const inQuotaOnly = text(params.quota) === '1';
  const showFull = text(params.full) === '1';
  const page = int(params.page, 1, 1, 500);

  const quota = await loadQuota(supabase);
  // A sales member books only inside travel windows: show the open ones.
  const windows =
    quota?.member_position === 'sales'
      ? (((await supabase.from('member_travel_windows').select('id, date_from, date_to, note').eq('member_id', member.id).gte('date_to', bangkokToday()).order('date_from').limit(12))
          .data ?? []) as { id: number; date_from: string; date_to: string; note: string | null }[])
      : null;
  const rules = windows
    ? (((await supabase.from('member_travel_rules').select('id, member_id, day_from, day_to, note').eq('member_id', member.id).order('day_from').limit(6)).data ?? []) as TravelRule[])
    : [];
  const [provinces, allowed, free, districts] = await Promise.all([
    loadProvinces(supabase),
    loadAllowedProvinces(supabase, quota),
    supabase.rpc('available_hotel_ids', { p_check_in: stay.checkIn, p_check_out: stay.checkOut }),
    provinceId
      ? supabase.from('districts').select('id, name_th').eq('province_id', provinceId).order('name_th')
      : Promise.resolve({ data: [] as { id: number; name_th: string }[] }),
  ]);
  // When the availability lookup fails, show every hotel instead of none.
  const freeIds = free.error ? null : new Set(((free.data ?? []) as (number | string)[]).map(Number));
  const provinceOptions = allowed ? provinces.filter((p) => allowed.includes(p.id)) : provinces;

  let query = supabase
    .from('hotels')
    .select(
      'id, slug, name, address, price_start, credit_term, province:provinces(name_th), district:districts(name_th), hotel_images(path)',
      { count: 'exact' },
    )
    .eq('is_active', true)
    .gt('price_start', 0);
  if (provinceId) query = query.eq('province_id', provinceId);
  else if (allowed) query = query.in('province_id', allowed.length ? allowed : [-1]);
  if (districtId) query = query.eq('district_id', districtId);
  if (term) query = query.ilike('name', `%${term}%`);
  if (inQuotaOnly && quota) query = query.lte('price_start', quota.per_night);
  if (freeIds && !showFull) query = query.in('id', freeIds.size ? [...freeIds] : [-1]);
  const { data, count } = await query
    .order(sort.column, { ascending: sort.ascending })
    .order('id')
    .order('sort_order', { referencedTable: 'hotel_images' })
    .limit(1, { referencedTable: 'hotel_images' })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  const hotels = (data ?? []) as unknown as HotelRow[];
  const total = count ?? 0;

  const keep = {
    province: provinceId || null,
    district: districtId || null,
    q: text(params.q, 60),
    in: stay.checkIn,
    out: stay.checkOut,
    guests: stay.guests,
    quota: inQuotaOnly ? 1 : null,
    full: showFull ? 1 : null,
  };
  const stayQuery = queryString({ in: stay.checkIn, out: stay.checkOut, guests: stay.guests });

  return (
    <>
      <section className="bg-sky pb-6">
        <form method="get" action="/" className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 md:px-6">
          <h1 className="pt-2 text-2xl font-bold md:text-[28px]">ค้นหาที่พัก</h1>
          <div className="card grid grid-cols-2 items-end gap-3 p-4 lg:grid-cols-[1.3fr_1.3fr_1fr_1fr_0.7fr_auto]">
            <Field label="จังหวัด" htmlFor="province" className="col-span-2 sm:col-span-1">
              <select id="province" name="province" defaultValue={provinceId || ''} className="input">
                <option value="">{allowed ? 'ทุกจังหวัดที่ได้รับอนุญาต' : 'ทุกจังหวัด'}</option>
                {provinceOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name_th}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="ชื่อที่พัก" htmlFor="q" className="col-span-2 sm:col-span-1">
              <input id="q" name="q" type="search" defaultValue={text(params.q, 60)} placeholder="เช่น ละมัย" className="input" />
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
              ค้นหา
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
              <input type="checkbox" name="quota" value="1" defaultChecked={inQuotaOnly} /> แสดงเฉพาะที่อยู่ในโควต้าต่อคืน
              {quota ? <span className="num text-muted">({baht(quota.per_night)} บาท)</span> : null}
            </label>
            <label className="col-span-2 flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="full" value="1" defaultChecked={showFull} /> แสดงที่พักที่ห้องเต็มในช่วงนี้ด้วย
            </label>
          </div>
        </form>
      </section>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-4 px-4 py-6 md:px-6">
        <Notice ok={text(params.ok)} error={text(params.error)} />
        <StayToday supabase={supabase} memberId={member.id} checkIn={checkIn} checkOut={checkOut} />
        {windows ? (
          <section aria-labelledby="windows-title" className="card flex flex-col gap-1.5 p-4 text-sm">
            <h2 id="windows-title" className="font-semibold">
              ช่วงวันเดินทางที่บริษัทอนุมัติให้คุณจอง
            </h2>
            {windows.length === 0 && rules.length === 0 ? (
              <p className="text-warn">ยังไม่มีช่วงวันเดินทางที่อนุมัติ กรุณาติดต่อแอดมินบริษัท</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {rules.map((item) => (
                  <li key={`rule-${item.id}`} className="chip bg-sky">
                    {ruleLabel(item)}
                    {item.note ? ` · ${item.note}` : ''}
                  </li>
                ))}
                {windows.map((item) => (
                  <li key={item.id} className="chip bg-sky">
                    {thaiDate(item.date_from, false)} ถึง {thaiDate(item.date_to)}
                    {item.note ? ` · ${item.note}` : ''}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-muted">นอกช่วงนี้หรือเดินทางส่วนตัว ให้จองผ่าน<Link href="/stay" className="underline">ช่องทางบุคคลทั่วไป</Link></p>
          </section>
        ) : null}
        {!quota ? (
          <div role="alert" className="rounded-lg border border-warn bg-warn-bg px-4 py-3 text-sm text-warn">
            บัญชีของคุณยังไม่ได้อยู่ในกลุ่ม จึงยังจองห้องไม่ได้ กรุณาติดต่อแอดมินบริษัท
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted">
            พบ <span className="num font-semibold text-ink">{total}</span> {freeIds && !showFull ? 'ที่พักที่มีห้องว่าง' : 'ที่พัก'} · {thaiDate(stay.checkIn, false)} ถึง {thaiDate(stay.checkOut)} ·{' '}
            {stay.nights} คืน
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="เรียงลำดับ">
            {Object.entries(SORTS).map(([key, value]) => (
              <Link
                key={key}
                href={`/${queryString({ ...keep, sort: key })}`}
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
          <ul className="flex flex-col gap-3">
            {hotels.map((hotel) => {
              const image = mediaUrl(hotel.hotel_images[0]?.path);
              const inQuota = quota ? hotel.price_start <= quota.per_night : false;
              const isFull = freeIds ? !freeIds.has(hotel.id) : false;
              const place = [one(hotel.district)?.name_th, one(hotel.province)?.name_th].filter(Boolean).join(' · ');
              return (
                <li key={hotel.id} className="card flex flex-col overflow-hidden sm:flex-row">
                  <div className="relative h-44 shrink-0 bg-tint sm:h-auto sm:min-h-40 sm:w-60">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={image} alt="" loading="lazy" className="h-full w-full object-cover sm:absolute sm:inset-0" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[13px] text-muted">ไม่มีรูป</div>
                    )}
                  </div>
                  <div className="flex grow flex-col gap-2 p-4">
                    <h2 className="text-lg leading-snug font-bold">
                      <Link href={`/hotels/${hotel.slug}${stayQuery}`} className="text-ink hover:text-deep">
                        {hotel.name}
                      </Link>
                    </h2>
                    <div className="text-sm text-muted">{place || 'ไม่ระบุที่ตั้ง'}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {isFull ? <Chip tone="off">ห้องเต็มช่วงนี้</Chip> : null}
                      {quota ? <Chip tone={inQuota ? 'ok' : 'warn'}>{inQuota ? 'อยู่ในโควต้า' : 'เกินโควต้าต่อคืน'}</Chip> : null}
                      <Chip tone="info">{hotel.credit_term === 'credit' ? 'เครดิต' : 'จ่ายล่วงหน้า'}</Chip>
                    </div>
                  </div>
                  <div className="flex items-end justify-between gap-3 border-t border-line p-4 sm:w-52 sm:flex-col sm:items-end sm:justify-between sm:border-t-0 sm:border-l">
                    <div className="sm:text-right">
                      <div className="text-xs text-muted">ราคาเริ่มต้นต่อคืน</div>
                      <div className="num text-2xl font-bold text-price">{baht(hotel.price_start)}</div>
                      <div className="text-xs text-muted">บาท</div>
                    </div>
                    <Link href={`/hotels/${hotel.slug}${stayQuery}`} className={isFull ? 'btn-outline' : 'btn'}>
                      {isFull ? 'ดูวันอื่น' : 'ดูห้องว่าง'}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} path="/" query={{ ...keep, sort: sortKey }} />
      </main>
    </>
  );
}
