import { mediaUrl } from '@/lib/format';
import { ConfirmButton } from './confirm-button';
import { ImageUpload } from './image-upload';

/**
 * Photos of a hotel or a room: change the order, choose the cover, delete
 * and upload.
 * @param props images in display order, the server actions and the ids that own the photos
 */
export function ImageManager({
  images,
  upload,
  remove,
  move,
  hotelId,
  roomId,
}: {
  images: { id: number; path: string }[];
  upload: (form: FormData) => Promise<{ error: string | null }>;
  remove: (form: FormData) => Promise<void>;
  move: (form: FormData) => Promise<void>;
  hotelId: number;
  roomId?: number;
}) {
  const owner = (imageId: number) => (
    <>
      <input type="hidden" name="hotel_id" value={hotelId} />
      {roomId ? <input type="hidden" name="room_id" value={roomId} /> : null}
      <input type="hidden" name="image_id" value={imageId} />
    </>
  );
  return (
    <section id="photos" className="card flex scroll-mt-4 flex-col gap-4 p-5" aria-labelledby="photos-title">
      <div>
        <h2 id="photos-title" className="text-lg font-bold">
          รูป ({images.length})
        </h2>
        <p className="text-sm text-muted">รูปแรกเป็นรูปปกที่แสดงในผลค้นหา</p>
      </div>
      {images.length === 0 ? <p className="text-sm text-muted">ยังไม่มีรูป</p> : null}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {images.map((image, index) => (
          <li key={image.id} className="flex flex-col gap-2">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(image.path) ?? ''} alt={`รูปที่ ${index + 1}`} loading="lazy" className="aspect-[4/3] w-full rounded-lg bg-tint object-cover" />
              {index === 0 ? <span className="absolute top-2 left-2 rounded-md bg-deep px-2 py-0.5 text-xs font-semibold text-white">รูปปก</span> : null}
            </div>
            <form action={move} className="flex gap-1.5">
              {owner(image.id)}
              <button type="submit" name="move" value="up" disabled={index === 0} className="btn-outline grow px-2">
                <span aria-hidden="true">←</span>
                <span className="sr-only">เลื่อนรูปที่ {index + 1} ไปก่อนหน้า</span>
              </button>
              <button type="submit" name="move" value="down" disabled={index === images.length - 1} className="btn-outline grow px-2">
                <span aria-hidden="true">→</span>
                <span className="sr-only">เลื่อนรูปที่ {index + 1} ไปถัดไป</span>
              </button>
              {index > 0 ? (
                <button type="submit" name="move" value="first" className="btn-outline grow px-2 whitespace-nowrap">
                  ตั้งเป็นปก<span className="sr-only"> รูปที่ {index + 1}</span>
                </button>
              ) : null}
            </form>
            <form action={remove}>
              {owner(image.id)}
              <ConfirmButton message="ลบรูปนี้ใช่ไหม ลบแล้วกู้คืนไม่ได้" className="btn-danger w-full">
                ลบ<span className="sr-only">รูปที่ {index + 1}</span>
              </ConfirmButton>
            </form>
          </li>
        ))}
      </ul>
      <ImageUpload upload={upload} hotelId={hotelId} roomId={roomId} label="เพิ่มรูป เลือกได้หลายรูป (JPG PNG WebP)" />
    </section>
  );
}
