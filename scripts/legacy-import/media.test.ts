import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { MAX_SIDE, parseManifest, runPool, toWebp } from './media.js';

/**
 * Make a plain colour test image.
 * @param width width in pixels
 * @param height height in pixels
 * @returns JPEG bytes
 */
function jpeg(width: number, height: number): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 3, background: '#1557d6' } }).jpeg().toBuffer();
}

describe('toWebp', () => {
  it('shrinks a large image and keeps the aspect ratio', async () => {
    const out = await toWebp(await jpeg(4000, 3000));
    expect([out.width, out.height]).toEqual([MAX_SIDE, 1200]);
    expect((await sharp(out.data).metadata()).format).toBe('webp');
  });

  it('does not enlarge a small image', async () => {
    const out = await toWebp(await jpeg(300, 200));
    expect([out.width, out.height]).toEqual([300, 200]);
  });

  it('applies EXIF rotation and drops metadata', async () => {
    const rotated = await sharp(await jpeg(400, 200)).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const out = await toWebp(rotated);
    expect([out.width, out.height]).toEqual([200, 400]);
    const meta = await sharp(out.data).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.orientation).toBeUndefined();
  });

  it('rejects empty and non-image input', async () => {
    await expect(toWebp(Buffer.alloc(0))).rejects.toThrow(/empty/);
    await expect(toWebp(Buffer.from('<?php echo 1; ?>'))).rejects.toThrow();
  });
});

describe('runPool', () => {
  it('keeps order, limits concurrency and isolates failures', async () => {
    let running = 0;
    let peak = 0;
    const results = await runPool([1, 2, 3, 4, 5], 2, async (n) => {
      running += 1;
      peak = Math.max(peak, running);
      await new Promise((r) => setTimeout(r, 5));
      running -= 1;
      if (n === 3) throw new Error('boom');
      if (n === 4) throw 'text';
      return n * 10;
    });
    expect(peak).toBe(2);
    expect(results).toEqual([
      { ok: true, value: 10 },
      { ok: true, value: 20 },
      { ok: false, error: 'boom' },
      { ok: false, error: 'text' },
      { ok: true, value: 50 },
    ]);
  });

  it('handles no items and rejects a bad limit', async () => {
    expect(await runPool([], 3, async () => 1)).toEqual([]);
    await expect(runPool([1], 0, async () => 1)).rejects.toThrow(/Invalid limit/);
  });
});

describe('parseManifest', () => {
  it('accepts valid items', () => {
    const items = [{ key: 'hotels/440/0a1b.webp', source: 'รูป 1.jpg' }];
    expect(parseManifest(items)).toEqual(items);
  });

  it('rejects bad shapes, keys and path traversal', () => {
    expect(() => parseManifest({})).toThrow(/array/);
    expect(() => parseManifest([null])).toThrow(/invalid key/);
    expect(() => parseManifest([{ key: '../x.webp', source: 'a.jpg' }])).toThrow(/invalid key/);
    expect(() => parseManifest([{ key: 'rooms/1/a.webp', source: '../../.env' }])).toThrow(/invalid source/);
    expect(() => parseManifest([{ key: 'rooms/1/a.webp', source: '..' }])).toThrow(/invalid source/);
    expect(() => parseManifest([{ key: 'logos/1/a.webp', source: 5 }])).toThrow(/invalid source/);
  });
});
