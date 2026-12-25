/**
 * Command line entry: copies the legacy photos listed in the media manifest
 * into the Supabase Storage bucket, converted to WebP.
 *
 * Usage: npm run legacy:media -- [--manifest supabase/seed/legacy/media_manifest.json]
 *        [--media-dir wwwroot/uploads/582Z/files] [--bucket hotel-media]
 *        [--concurrency 6] [--dry-run true]
 *
 * Needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment unless
 * --dry-run is set. A file that already exists in the bucket is skipped, so
 * the command can be run again after a failure.
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { parseManifest, runPool, toWebp } from './media.js';

/** Command line options. */
interface CliOptions {
  manifest: string;
  mediaDir: string;
  bucket: string;
  concurrency: number;
  dryRun: boolean;
}

/**
 * Read command line arguments.
 * @param argv arguments after the script name
 * @returns validated options
 */
function parseArgs(argv: readonly string[]): CliOptions {
  const raw: Record<string, string> = {
    '--manifest': 'supabase/seed/legacy/media_manifest.json',
    '--media-dir': 'wwwroot/uploads/582Z/files',
    '--bucket': 'hotel-media',
    '--concurrency': '6',
    '--dry-run': 'false',
  };
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i] ?? '';
    const value = argv[i + 1];
    if (!(key in raw) || value === undefined) throw new Error(`Unknown or incomplete argument: ${key}`);
    raw[key] = value;
  }
  const concurrency = Number(raw['--concurrency']);
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 16) {
    throw new Error('--concurrency must be a whole number from 1 to 16');
  }
  if (!/^[a-z0-9-]+$/.test(raw['--bucket'] as string)) throw new Error('Invalid bucket name');
  if (raw['--dry-run'] !== 'true' && raw['--dry-run'] !== 'false') throw new Error('--dry-run must be true or false');
  return {
    manifest: raw['--manifest'] as string,
    mediaDir: raw['--media-dir'] as string,
    bucket: raw['--bucket'] as string,
    concurrency,
    dryRun: raw['--dry-run'] === 'true',
  };
}

/**
 * Run the copy.
 * @param argv arguments after the script name
 */
async function main(argv: readonly string[]): Promise<void> {
  const options = parseArgs(argv);
  const items = parseManifest(JSON.parse(readFileSync(resolve(options.manifest), 'utf8')));
  const mediaDir = resolve(options.mediaDir);

  const url = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!options.dryRun && (!url || !/^(https:\/\/|http:\/\/(127\.0\.0\.1|localhost):)/.test(url) || !serviceKey)) {
    throw new Error('Set SUPABASE_URL (https, or http for a local stack) and SUPABASE_SERVICE_ROLE_KEY in the environment');
  }
  const storage = options.dryRun
    ? null
    : createClient(url as string, serviceKey as string, { auth: { persistSession: false } }).storage.from(options.bucket);

  let bytesIn = 0;
  let bytesOut = 0;
  let done = 0;
  const results = await runPool(items, options.concurrency, async (item) => {
    const input = readFileSync(join(mediaDir, item.source));
    const image = await toWebp(input);
    bytesIn += input.length;
    bytesOut += image.data.length;
    let outcome: 'uploaded' | 'exists' | 'dry-run' = 'dry-run';
    if (storage) {
      const { error } = await storage.upload(item.key, image.data, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: false,
      });
      if (error && !/already exists|duplicate/i.test(error.message)) throw new Error(error.message);
      outcome = error ? 'exists' : 'uploaded';
    }
    done += 1;
    if (done % 250 === 0) console.log(`${done}/${items.length}`);
    return outcome;
  });

  const counts: Record<string, number> = {};
  const failures: string[] = [];
  results.forEach((result, index) => {
    const label = result.ok ? result.value : 'failed';
    counts[label] = (counts[label] ?? 0) + 1;
    if (!result.ok) failures.push(`${items[index]?.key}: ${result.error}`);
  });
  console.log(JSON.stringify({ files: items.length, ...counts, mbIn: Math.round(bytesIn / 1e6), mbOut: Math.round(bytesOut / 1e6) }));
  for (const line of failures.slice(0, 20)) console.error(line);
  if (failures.length > 0) process.exitCode = 1;
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
