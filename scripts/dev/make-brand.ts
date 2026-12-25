/**
 * Builds the brand images of the app from the logo of the old site. The old
 * file (read only, never changed) has an opaque white background; here the
 * background becomes transparent so the logo sits on the pastel header.
 *
 * Run once with: npx tsx scripts/dev/make-brand.ts
 * Writes public/brand/logo.png, public/brand/mark.png, app/icon.png,
 * app/apple-icon.png, app/favicon.ico and lib/brand-logo.ts (the logo for
 * e-mails, as text, so it is part of the server bundle).
 */
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const SOURCE = 'wwwroot/addons/582Z/themes/living_theme02/images/logohotel.png';
/** Navy of the old logo. */
const NAVY = { r: 6, g: 58, b: 98 };

/**
 * How dark a pixel is, from 0 (white) to 255 (the navy of the logo).
 * @param red red channel of the pixel
 * @returns coverage of ink
 */
function ink(red: number): number {
  return Math.max(0, Math.min(255, Math.round(((255 - red) / (255 - NAVY.r)) * 255)));
}

/**
 * Pack PNG images into one .ico file.
 * @param images PNG buffers with their square size in pixels
 * @returns the icon file
 */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach((image, index) => {
    const at = 6 + 16 * index;
    header.writeUInt8(image.size >= 256 ? 0 : image.size, at);
    header.writeUInt8(image.size >= 256 ? 0 : image.size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(image.png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += image.png.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.png)]);
}

/** Run the conversion. */
async function main(): Promise<void> {
  const { data, info } = await sharp(SOURCE).flatten({ background: '#ffffff' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const red = (x: number, y: number): number => data[(y * width + x) * 4] ?? 255;

  // Columns that hold ink; the mark is the first block of them.
  const used = Array.from({ length: width }, (_, x) => Array.from({ length: height }, (_, y) => ink(red(x, y))).some((value) => value > 24));
  const markLeft = used.indexOf(true);
  const markRight = used.indexOf(false, markLeft);
  const last = used.lastIndexOf(true);

  // Inside of the mark: on each row, everything between its first and last ink pixel. The square is convex,
  // so this keeps the white bed (which opens to the bottom edge) white and leaves only the corners clear.
  const outside = new Uint8Array(width * height).fill(1);
  for (let y = 0; y < height; y += 1) {
    let first = -1;
    let end = -1;
    for (let x = markLeft; x < markRight; x += 1) {
      if (ink(red(x, y)) > 128) {
        if (first < 0) first = x;
        end = x;
      }
    }
    for (let x = first; first >= 0 && x <= end; x += 1) outside[y * width + x] = 0;
  }

  const result = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = (y * width + x) * 4;
      const cover = ink(red(x, y));
      const inMark = x < markRight;
      if (inMark && !outside[y * width + x]) {
        // Inside the mark: keep navy and white as drawn.
        result.set([data[at] ?? 255, data[at + 1] ?? 255, data[at + 2] ?? 255, 255], at);
      } else {
        // Background and lettering: navy with the ink as opacity.
        result.set([NAVY.r, NAVY.g, NAVY.b, cover], at);
      }
    }
  }
  const whole = sharp(result, { raw: { width, height, channels: 4 } });
  const top = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => ink(red(x, y))).some((value) => value > 24));
  const firstRow = top.indexOf(true);
  const rows = top.lastIndexOf(true) - firstRow + 1;
  const logo = await whole.clone().extract({ left: markLeft, top: firstRow, width: last - markLeft + 1, height: rows }).png().toBuffer();
  const mark = await whole.clone().extract({ left: markLeft, top: firstRow, width: markRight - markLeft, height: rows }).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();

  mkdirSync('public/brand', { recursive: true });
  await sharp(logo).resize({ height: 120 }).png({ compressionLevel: 9 }).toFile('public/brand/logo.png');
  await sharp(mark).resize(120, 120).png({ compressionLevel: 9 }).toFile('public/brand/mark.png');
  await sharp(mark).resize(192, 192).png({ compressionLevel: 9 }).toFile('app/icon.png');
  await sharp({ create: { width: 180, height: 180, channels: 4, background: '#ffffff' } })
    .composite([{ input: await sharp(mark).resize(148, 148).toBuffer(), gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile('app/apple-icon.png');
  const sizes = [16, 32, 48];
  writeFileSync('app/favicon.ico', ico(await Promise.all(sizes.map(async (size) => ({ size, png: await sharp(mark).resize(size, size).png({ compressionLevel: 9 }).toBuffer() })))));
  // E-mail logo: on white with a margin, so it also reads in a mail client's dark mode.
  const mail = await sharp(logo).resize({ height: 96 }).extend({ top: 12, bottom: 12, left: 12, right: 12, background: '#ffffff' }).flatten({ background: '#ffffff' }).png({ compressionLevel: 9, palette: true }).toBuffer({ resolveWithObject: true });
  writeFileSync(
    'lib/brand-logo.ts',
    `// Generated by scripts/dev/make-brand.ts from the logo of the old site. Do not edit by hand.\n\n/** Size the e-mail logo is shown at (half of the image, for sharp screens). */\nexport const MAIL_LOGO_SIZE = { width: ${Math.round(mail.info.width / 2)}, height: ${Math.round(mail.info.height / 2)} } as const;\n\n/** The e-mail logo, a PNG image in base64. */\nexport const MAIL_LOGO_PNG_BASE64 =\n  '${mail.data.toString('base64')}';\n`,
  );
  const logoMeta = await sharp('public/brand/logo.png').metadata();
  console.log({ markLeft, markRight, last, firstRow, rows, logo: `${logoMeta.width}x${logoMeta.height}` });
  for (const file of ['public/brand/logo.png', 'public/brand/mark.png', 'app/icon.png', 'app/apple-icon.png', 'app/favicon.ico', 'lib/brand-logo.ts']) console.log(file, statSync(file).size);
}

void main();
