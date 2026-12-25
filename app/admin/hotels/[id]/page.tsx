import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmButton } from '@/components/confirm-button';
import { ImageManager } from '@/components/image-manager';
import { ImageUpload } from '@/components/image-upload';
import { SubmitButton } from '@/components/submit-button';
import { Chip, Field, Notice } from '@/components/ui';
import { requireStaff } from '@/lib/auth';
import { baht, mediaUrl, thaiDate, thaiDateTime } from '@/lib/format';
import { text, type ParamValue } from '@/lib/params';
import { loadProvinces, one } from '@/lib/queries';
import { MarkupForm } from '@/components/markup-form';
import { amountLabel, toAmount } from '@/lib/price-rules';
import { deleteImage, deleteLogo, moveImage, saveHotel, uploadImage } from '../../actions';
import { saveMarkup } from '../../pricing/actions';
import { addHotelUser, inviteHotelUser, setHotelUserActive } from '../user-actions';

export const metadata: Metadata = { title: 'โรงแรม' };

/** A cost change made by the hotel. */
interface CostChange {
  id: number;
  created_at: string;
  valid_from: string | null;
  valid_to: string | null;
  old_costs: number[] | null;
  new_costs: number[] | null;
  room: { name: string } | { name: string }[] | null;
  by: { name: string; email: string } | { name: string; email: string }[] | null;
}

/**
 * Seven costs as short text; one number when every weekday is the same.
 * @param costs amounts Monday first, or null
 * @returns text, "ไม่มี" for none
 */
function costList(costs: number[] | null): string {
  if (!costs) return 'ไม่มี';
  return new Set(costs).size === 1 ? baht(costs[0]) : costs.map((cost) => baht(cost)).join(' / ');
}

/**
 * Add or edit a hotel: details, amenities, photos and the list of rooms.
 * @param props route params (id or "new") and search parameters (ok, error)
 */
export default async function AdminHotelPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, ParamValue>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const { supabase } = await requireStaff();
  const isNew = id === 'new';
  if (!isNew && !/^\d{1,10}$/.test(id)) notFound();
  const hotelId = isNew ? 0 : Number(id);

  const [hotelResult, provinces, amenitiesResult] = await Promise.all([
    isNew
      ? Promise.resolve({ data: null })
      : supabase
          .from('hotels')
          .select(
            'id, slug, name, description, phone, email, address, province_id, district_id, postcode, lat, lng, logo_path, star_class, credit_term, is_active, price_start, hotel_images(id, path, sort_order), hotel_amenities(amenity_id), rooms(id, name, total_units, is_active)',
          )
          .eq('id', hotelId)
          .maybeSingle(),
    loadProvinces(supabase),
    supabase.from('amenities').select('id, name_th').order('sort_order'),
  ]);
  const hotel = hotelResult.data;
  if (!isNew && !hotel) notFound();
  const { data: districts } = hotel?.province_id
    ? await supabase.from('districts').select('id, name_th').eq('province_id', hotel.province_id).order('name_th')
    : { data: [] as { id: number; name_th: string }[] };
  const images = [...((hotel?.hotel_images ?? []) as { id: number; path: string; sort_order: number }[])].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  const logo = mediaUrl(hotel?.logo_path as string | null | undefined);
  const checked = new Set(((hotel?.hotel_amenities ?? []) as { amenity_id: number }[]).map((row) => row.amenity_id));
  const { data: markupRows } = isNew
    ? { data: [] }
    : await supabase.from('price_markups').select('hotel_id, room_id, kind, value').or(`hotel_id.eq.${hotelId},and(hotel_id.is.null,room_id.is.null)`);
  const markups = (markupRows ?? []) as { hotel_id: number | null; room_id: number | null; kind: string; value: number }[];
  const ownMarkup = markups.find((row) => row.hotel_id !== null);
  const globalMarkup = markups.find((row) => row.hotel_id === null && row.room_id === null);
  const [{ data: userRows }, { data: changeRows }] = isNew
    ? [{ data: [] }, { data: [] }]
    : await Promise.all([
        supabase.from('hotel_users').select('id, email, name, is_active').eq('hotel_id', hotelId).order('id'),
        supabase
          .from('hotel_cost_changes')
          .select('id, created_at, valid_from, valid_to, old_costs, new_costs, room:rooms(name), by:hotel_users(name, email)')
          .eq('hotel_id', hotelId)
          .order('created_at', { ascending: false })
          .limit(20),
      ]);
  const accounts = (userRows ?? []) as { id: number; email: string; name: string; is_active: boolean }[];
  const changes = (changeRows ?? []) as unknown as CostChange[];
  const rooms = [...((hotel?.rooms ?? []) as { id: number; name: string; total_units: number; is_active: boolean }[])].sort((a, b) => a.id - b.id);

  return (
    <main className="mx-auto flex max-w-[960px] flex-col gap-6 px-4 py-6 md:px-6">
      <nav aria-label="เส้นทาง" className="text-sm">
        <Link href="/admin/hotels">← กลับไปรายการโรงแรม</Link>
      </nav>
      <h1 className="text-[28px] leading-tight font-bold">{isNew ? 'เพิ่มโรงแรม' : hotel?.name}</h1>
      <Notice ok={text(query.ok)} error={text(query.error)} />

      <form action={saveHotel} className="card flex flex-col gap-4 p-5">
        <input type="hidden" name="hotel_id" value={isNew ? '' : hotelId} />
        <h2 className="text-lg font-bold">ข้อมูลโรงแรม</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="ชื่อโรงแรม" htmlFor="name">
            <input id="name" name="name" type="text" required maxLength={200} defaultValue={hotel?.name ?? ''} className="input" />
          </Field>
          <Field label="ชื่อย่อในลิงก์ (slug)" htmlFor="slug" hint="a-z 0-9 จุด ขีด เท่านั้น">
            <input id="slug" name="slug" type="text" required pattern="[a-z0-9][a-z0-9._\-]{1,60}" defaultValue={hotel?.slug ?? ''} className="input" />
          </Field>
        </div>
        <Field label="รายละเอียด" htmlFor="description">
          <textarea id="description" name="description" rows={4} maxLength={5000} defaultValue={hotel?.description ?? ''} className="input h-auto py-2" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="โทร" htmlFor="phone">
            <input id="phone" name="phone" type="text" maxLength={50} defaultValue={hotel?.phone ?? ''} className="input" />
          </Field>
          <Field label="อีเมล" htmlFor="email">
            <input id="email" name="email" type="email" maxLength={200} defaultValue={hotel?.email ?? ''} className="input" />
          </Field>
        </div>
        <Field label="ที่อยู่" htmlFor="address">
          <input id="address" name="address" type="text" maxLength={500} defaultValue={hotel?.address ?? ''} className="input" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="จังหวัด" htmlFor="province_id">
            <select id="province_id" name="province_id" defaultValue={hotel?.province_id ?? ''} className="input">
              <option value="">ไม่ระบุ</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name_th}
                </option>
              ))}
            </select>
          </Field>
          <Field label="อำเภอ / เขต" htmlFor="district_id" hint="เปลี่ยนจังหวัดแล้วบันทึกก่อน จึงเลือกอำเภอได้">
            <select id="district_id" name="district_id" defaultValue={hotel?.district_id ?? ''} className="input">
              <option value="">ไม่ระบุ</option>
              {(districts ?? []).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name_th}
                </option>
              ))}
            </select>
          </Field>
          <Field label="รหัสไปรษณีย์" htmlFor="postcode">
            <input id="postcode" name="postcode" type="text" inputMode="numeric" maxLength={10} defaultValue={hotel?.postcode ?? ''} className="input" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="ละติจูด" htmlFor="lat" hint="เช่น 13.7563 คัดลอกจาก Google Maps ได้ เว้นว่างได้">
            <input id="lat" name="lat" type="number" step="any" min={-90} max={90} inputMode="decimal" defaultValue={hotel?.lat ?? ''} className="input" />
          </Field>
          <Field label="ลองจิจูด" htmlFor="lng" hint="เช่น 100.5018 ใช้เปิดแผนที่ในใบจอง">
            <input id="lng" name="lng" type="number" step="any" min={-180} max={180} inputMode="decimal" defaultValue={hotel?.lng ?? ''} className="input" />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="ระดับดาว" htmlFor="star_class">
            <select id="star_class" name="star_class" defaultValue={hotel?.star_class ?? ''} className="input">
              <option value="">ไม่ระบุ</option>
              {[1, 2, 3, 4, 5].map((star) => (
                <option key={star} value={star}>
                  {star} ดาว
                </option>
              ))}
            </select>
          </Field>
          <Field label="เงื่อนไขชำระ" htmlFor="credit_term">
            <select id="credit_term" name="credit_term" defaultValue={hotel?.credit_term ?? 'credit'} className="input">
              <option value="credit">เครดิต</option>
              <option value="credit_advance">จ่ายล่วงหน้า</option>
            </select>
          </Field>
        </div>
        <fieldset className="grid max-h-56 grid-cols-2 gap-x-4 overflow-y-auto rounded-lg border border-line p-3 sm:grid-cols-3">
          <legend className="px-1 text-sm font-semibold">สิ่งอำนวยความสะดวก</legend>
          {(amenitiesResult.data ?? []).map((amenity) => (
            <label key={amenity.id} className="flex min-h-9 items-center gap-2 text-sm">
              <input type="checkbox" name="amenity_ids" value={amenity.id} defaultChecked={checked.has(amenity.id)} /> {amenity.name_th}
            </label>
          ))}
        </fieldset>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={hotel?.is_active ?? true} /> เปิดขาย
        </label>
        <div>
          <SubmitButton>บันทึกโรงแรม</SubmitButton>
        </div>
      </form>

      {!isNew ? (
        <>
          <section className="card flex flex-col gap-3 p-5" aria-labelledby="markup">
            <h2 id="markup" className="text-lg font-bold">
              Markup ของโรงแรมนี้
            </h2>
            <p className="text-sm text-muted">บวกบนราคาทุนของทุกห้องในโรงแรมนี้ที่ไม่ได้ตั้ง markup ของห้องเอง ราคาทุนกรอกที่หน้าห้อง</p>
            <MarkupForm
              scope="hotel"
              hotelId={hotelId}
              back={`/admin/hotels/${hotelId}`}
              current={ownMarkup ? toAmount(ownMarkup.kind, ownMarkup.value) : null}
              inherited={`ค่ากลาง ${amountLabel(globalMarkup ? toAmount(globalMarkup.kind, globalMarkup.value) : null)}`}
              save={saveMarkup}
            />
          </section>
          <section id="accounts" className="card flex flex-col gap-4 p-5" aria-labelledby="accounts-title">
            <div>
              <h2 id="accounts-title" className="text-lg font-bold">
                บัญชีของโรงแรม ({accounts.length})
              </h2>
              <p className="text-sm text-muted">โรงแรมใช้บัญชีนี้เข้ามากรอกราคาทุน ปิดห้อง และดูการจองที่ยืนยันแล้วของตัวเอง ราคาทุนที่โรงแรมกรอกมีผลกับราคาขายทันที</p>
            </div>
            {accounts.length > 0 ? (
              <ul className="flex flex-col">
                {accounts.map((account) => (
                  <li key={account.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line py-2 first:border-t-0">
                    <div className="min-w-0 grow">
                      <div className="font-semibold">{account.name}</div>
                      <div className="text-sm break-all text-muted">{account.email}</div>
                    </div>
                    {account.is_active ? <Chip tone="ok">ใช้งาน</Chip> : <Chip tone="off">ปิดใช้งาน</Chip>}
                    {account.is_active ? (
                      <form action={inviteHotelUser}>
                        <input type="hidden" name="hotel_id" value={hotelId} />
                        <input type="hidden" name="id" value={account.id} />
                        <button type="submit" className="btn-outline whitespace-nowrap">
                          ส่งลิงก์ตั้งรหัสผ่าน<span className="sr-only"> ถึง {account.email}</span>
                        </button>
                      </form>
                    ) : null}
                    <form action={setHotelUserActive}>
                      <input type="hidden" name="hotel_id" value={hotelId} />
                      <input type="hidden" name="id" value={account.id} />
                      <input type="hidden" name="active" value={account.is_active ? '' : 'on'} />
                      <button type="submit" className="btn-outline whitespace-nowrap">
                        {account.is_active ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
                        <span className="sr-only"> {account.email}</span>
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            ) : null}
            <form action={addHotelUser} className="flex flex-wrap items-end gap-3 border-t border-line pt-4">
              <input type="hidden" name="hotel_id" value={hotelId} />
              <div className="min-w-[220px] flex-1">
                <Field label="อีเมลผู้ใช้ของโรงแรม" htmlFor="account-email">
                  <input id="account-email" name="email" type="email" required maxLength={200} autoComplete="off" className="input" />
                </Field>
              </div>
              <div className="min-w-[180px] flex-1">
                <Field label="ชื่อ" htmlFor="account-name">
                  <input id="account-name" name="name" type="text" required maxLength={100} autoComplete="off" className="input" />
                </Field>
              </div>
              <SubmitButton>เพิ่มและส่งคำเชิญ</SubmitButton>
            </form>
          </section>
          <section id="cost-changes" className="card flex flex-col gap-3 p-5" aria-labelledby="cost-changes-title">
            <h2 id="cost-changes-title" className="text-lg font-bold">
              ราคาทุนที่โรงแรมแก้ล่าสุด
            </h2>
            {changes.length === 0 ? (
              <p className="text-sm text-muted">โรงแรมยังไม่เคยแก้ราคาทุนเอง</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th scope="col">เมื่อ</th>
                      <th scope="col">ห้อง</th>
                      <th scope="col">ช่วง</th>
                      <th scope="col">เดิม (จ–อา)</th>
                      <th scope="col">ใหม่ (จ–อา)</th>
                      <th scope="col">โดย</th>
                    </tr>
                  </thead>
                  <tbody>
                    {changes.map((change) => (
                      <tr key={change.id}>
                        <td className="num whitespace-nowrap">{thaiDateTime(change.created_at)}</td>
                        <td>{one(change.room)?.name ?? '-'}</td>
                        <td className="whitespace-nowrap">{change.valid_from ? `${thaiDate(change.valid_from)} – ${thaiDate(change.valid_to)}` : 'ราคาปกติ'}</td>
                        <td className="num">{costList(change.old_costs)}</td>
                        <td className="num font-semibold">{costList(change.new_costs)}</td>
                        <td className="break-all">{one(change.by)?.name || one(change.by)?.email || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          <section className="card flex flex-col gap-4 p-5" aria-labelledby="rooms">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="rooms" className="text-lg font-bold">
                ห้อง ({rooms.length})
              </h2>
              <Link href={`/admin/hotels/${hotelId}/rooms/new`} className="btn-outline">
                เพิ่มห้อง
              </Link>
            </div>
            {rooms.length === 0 ? (
              <p className="text-sm text-muted">ยังไม่มีห้อง โรงแรมจะไม่ขึ้นในผลค้นหาจนกว่าจะมีห้องที่มีราคา</p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {rooms.map((room) => (
                  <li key={room.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                    <Link href={`/admin/hotels/${hotelId}/rooms/${room.id}`} className="font-semibold">
                      {room.name}
                    </Link>
                    <span className="flex items-center gap-2 text-sm text-muted">
                      <span className="num">{room.total_units} ห้อง</span>
                      {room.is_active ? <Chip tone="ok">เปิดขาย</Chip> : <Chip tone="off">ปิด</Chip>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="card flex flex-col gap-4 p-5" aria-labelledby="logo-title">
            <h2 id="logo-title" className="text-lg font-bold">
              โลโก้
            </h2>
            {logo ? (
              <div className="flex flex-wrap items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo} alt={`โลโก้ ${hotel?.name ?? ''}`} className="h-20 w-20 rounded-lg border border-line bg-white object-contain" />
                <form action={deleteLogo}>
                  <input type="hidden" name="hotel_id" value={hotelId} />
                  <ConfirmButton message="ลบโลโก้นี้ใช่ไหม">ลบโลโก้</ConfirmButton>
                </form>
              </div>
            ) : (
              <p className="text-sm text-muted">ยังไม่มีโลโก้</p>
            )}
            <ImageUpload upload={uploadImage} hotelId={hotelId} target="logo" multiple={false} label={logo ? 'เปลี่ยนโลโก้ (JPG PNG WebP)' : 'เพิ่มโลโก้ (JPG PNG WebP)'} />
          </section>
          <ImageManager images={images} upload={uploadImage} remove={deleteImage} move={moveImage} hotelId={hotelId} />
        </>
      ) : null}
    </main>
  );
}
