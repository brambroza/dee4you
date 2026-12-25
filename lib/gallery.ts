/** Pure helpers of the photo gallery and the page animations. No browser APIs here. */

/** Horizontal distance in pixels a finger must travel to change the photo. */
export const SWIPE_THRESHOLD = 48;

/**
 * Keep a photo index inside the list, going round at both ends.
 * @param index wanted index, may be below zero or past the end
 * @param count number of photos
 * @returns index between 0 and count - 1, or 0 for an empty list
 */
export function wrapIndex(index: number, count: number): number {
  if (!Number.isFinite(index) || !Number.isInteger(count) || count < 1) return 0;
  return ((Math.trunc(index) % count) + count) % count;
}

/**
 * Decide what a finger movement means in the photo viewer.
 * @param dx horizontal movement in pixels (negative is to the left)
 * @param dy vertical movement in pixels
 * @param threshold distance that counts as a swipe
 * @returns 1 for the next photo, -1 for the previous one, 0 for no change
 */
export function swipeStep(dx: number, dy: number, threshold: number = SWIPE_THRESHOLD): -1 | 0 | 1 {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 0;
  if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

/**
 * How many photos the desktop mosaic shows: one large photo alone, with two
 * tall ones, or with four small ones.
 * @param total number of photos of the hotel
 * @returns 0, 1, 3 or 5
 */
export function mosaicCount(total: number): number {
  if (!Number.isFinite(total) || total < 1) return 0;
  return total >= 5 ? 5 : total >= 3 ? 3 : 1;
}

/**
 * Read the number a figure counts up to. Only plain whole numbers count up;
 * any other text (for example "PromptPay") stays as it is.
 * @param value text of the figure
 * @returns the whole number, or null when the text is not one
 */
export function countTarget(value: string | null | undefined): number | null {
  const trimmed = (value ?? '').trim();
  if (!/^\d{1,9}$/.test(trimmed)) return null;
  return Number(trimmed);
}

/**
 * Position of the photo nearest to the left edge of a sideways-scrolling strip.
 * @param scrollLeft how far the strip is scrolled, in pixels
 * @param slideWidth width of one photo, in pixels
 * @param count number of photos
 * @returns index between 0 and count - 1
 */
export function slideIndex(scrollLeft: number, slideWidth: number, count: number): number {
  if (!Number.isFinite(scrollLeft) || !Number.isFinite(slideWidth) || slideWidth <= 0 || count < 1) return 0;
  return Math.min(Math.max(Math.round(scrollLeft / slideWidth), 0), count - 1);
}
