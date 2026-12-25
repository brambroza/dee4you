/**
 * Image processing and task helpers for copying legacy photos into storage.
 */
import sharp from 'sharp';

/** Longest side of a stored photo, in pixels. */
export const MAX_SIDE = 1600;

/** Result of processing one image. */
export interface ProcessedImage {
  data: Buffer;
  width: number;
  height: number;
}

/**
 * Convert an image to WebP: apply the EXIF rotation, shrink it so the longest
 * side is at most MAX_SIDE (never enlarge) and drop metadata such as GPS.
 * @param input original image bytes (JPEG, PNG or WebP)
 * @returns WebP bytes and the final size
 */
export async function toWebp(input: Buffer): Promise<ProcessedImage> {
  if (input.length === 0) throw new Error('Image is empty');
  const { data, info } = await sharp(input, { failOn: 'error' })
    .rotate()
    .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

/** Outcome of one task of runPool. */
export type TaskResult<T> = { ok: true; value: T } | { ok: false; error: string };

/**
 * Run a task for every item with a limit on how many run at once. A failing
 * task does not stop the others.
 * @param items items to process
 * @param limit number of tasks running at the same time (1 or more)
 * @param task work for one item
 * @returns one result per item, in the order of the items
 */
export async function runPool<I, T>(
  items: readonly I[],
  limit: number,
  task: (item: I, index: number) => Promise<T>,
): Promise<TaskResult<T>[]> {
  if (!Number.isInteger(limit) || limit < 1) throw new Error(`Invalid limit: ${limit}`);
  const results = new Array<TaskResult<T>>(items.length);
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < items.length) {
      const index = next++;
      try {
        results[index] = { ok: true, value: await task(items[index] as I, index) };
      } catch (error) {
        results[index] = { ok: false, error: error instanceof Error ? error.message : String(error) };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/**
 * Check a media manifest read from disk.
 * @param value parsed JSON
 * @returns the manifest items
 */
export function parseManifest(value: unknown): { key: string; source: string }[] {
  if (!Array.isArray(value)) throw new Error('Manifest must be an array');
  return value.map((item, index) => {
    const key = (item as { key?: unknown } | null)?.key;
    const source = (item as { source?: unknown } | null)?.source;
    if (typeof key !== 'string' || !/^(hotels|rooms|logos)\/\d+\/[a-z0-9]+\.webp$/.test(key)) {
      throw new Error(`Manifest item ${index} has an invalid key`);
    }
    if (typeof source !== 'string' || source === '' || /[/\\]/.test(source) || source === '.' || source === '..') {
      throw new Error(`Manifest item ${index} has an invalid source`);
    }
    return { key, source };
  });
}
