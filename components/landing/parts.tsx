import type { ReactNode } from 'react';
import type { LandingHotel } from '@/components/stay-landing';

/** Everything a landing page design needs. Every design gets the same data. */
export interface LandingData {
  /** Hotels on sale. */
  hotelCount: number;
  /** Provinces that have at least one hotel on sale. */
  provinceCount: number;
  /** Provinces with the most hotels, most first. */
  topProvinces: { id: number; name: string; count: number }[];
  /** Example hotels, lowest price first. */
  hotels: LandingHotel[];
  /** Every province, for the search box. */
  provinces: { id: number; name_th: string }[];
  /** Dates and guests the search box starts with. */
  stay: { checkIn: string; checkOut: string; guests: number };
  /** Today in Bangkok (YYYY-MM-DD): the earliest date that can be picked. */
  today: string;
  /** Query string that carries the dates to the next page ("" or "?in=...&out=...&guests=..."). */
  stayQuery: string;
  /** Messages to show above the page, for example that online booking is closed. */
  notice: ReactNode;
}

/**
 * Link to the page of one hotel, keeping the dates.
 * @param slug address name of the hotel
 * @param stayQuery query string with the dates
 * @returns path of the hotel page
 */
export function hotelHref(slug: string, stayQuery: string): string {
  return `/stay/${slug}${stayQuery}`;
}

/**
 * Link to the search results, keeping the dates and showing full hotels too.
 * @param stayQuery query string with the dates
 * @param provinceId province to search in; all provinces when left out
 * @returns path of the search results
 */
export function searchHref(stayQuery: string, provinceId?: number): string {
  return `/stay${stayQuery}${stayQuery ? '&' : '?'}${provinceId ? `province=${provinceId}&` : ''}full=1`;
}

/**
 * Options of the province list in a search box.
 * @param props every province
 */
export function ProvinceOptions({ provinces }: { provinces: LandingData['provinces'] }) {
  return (
    <>
      <option value="">ทุกจังหวัด</option>
      {provinces.map((province) => (
        <option key={province.id} value={province.id}>
          {province.name_th}
        </option>
      ))}
    </>
  );
}

/**
 * Photo of an example hotel that fills its box, or a note when there is none.
 * Decorative: the hotel name is always written next to it.
 * @param props photo address and extra classes for the box
 */
export function HotelPhoto({ image, className = '' }: { image: string | null; className?: string }) {
  if (!image) return <div className={`flex items-center justify-center text-[13px] ${className}`}>ไม่มีรูป</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={image} alt="" loading="lazy" className={`object-cover ${className}`} />;
}
