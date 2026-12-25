/**
 * What search engines are told: robots.txt, the sitemap and page descriptions.
 * Nothing is opened to them unless the deployment turns indexing on.
 */
import type { MetadataRoute } from 'next';

/** Paths that are never for search engines: sign-in, back office, bookings and their documents. */
export const PRIVATE_PATHS = ['/admin', '/hotel/', '/hotels/', '/account', '/auth/', '/api/', '/login', '/bookings', '/team', '/stay/booking/', '/stay/find'];

/**
 * Address of the site without a trailing slash, or null when it is not a usable http(s) address.
 * @param value configured site URL
 * @returns origin such as "https://example.com", or null
 */
export function siteOrigin(value: string | undefined = process.env.NEXT_PUBLIC_SITE_URL): string | null {
  try {
    const url = new URL(value ?? '');
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * Whether a text is a hotel slug as stored: lower-case letters, digits, "-",
 * "." and "_", starting with a letter or digit, never two dots in a row.
 * @param slug text from the address
 * @returns true when it can be a hotel slug
 */
export function isHotelSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9._-]{0,119}$/.test(slug) && !slug.includes('..');
}

/**
 * Rules for robots.txt. Closed to every crawler unless indexing is on.
 * @param indexable whether the deployment allows indexing
 * @param origin site origin, or null when unknown
 * @returns robots rules, with the sitemap address when indexing is on
 */
export function robotsRules(indexable: boolean, origin: string | null): MetadataRoute.Robots {
  if (!indexable || !origin) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [{ userAgent: '*', allow: ['/stay'], disallow: PRIVATE_PATHS }],
    sitemap: `${origin}/sitemap.xml`,
  };
}

/**
 * Entries of the sitemap: the landing page and one page per hotel on sale.
 * Empty when indexing is off, so a test site lists nothing.
 * @param indexable whether the deployment allows indexing
 * @param origin site origin, or null when unknown
 * @param hotels hotels on sale with their slug and last change
 * @returns sitemap entries
 */
export function sitemapEntries(indexable: boolean, origin: string | null, hotels: { slug: string; updated_at: string | null }[]): MetadataRoute.Sitemap {
  if (!indexable || !origin) return [];
  const pages: MetadataRoute.Sitemap = [
    { url: `${origin}/stay`, changeFrequency: 'daily', priority: 1 },
    { url: `${origin}/stay/faq`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${origin}/stay/contact`, changeFrequency: 'monthly', priority: 0.4 },
  ];
  for (const hotel of hotels) {
    if (!isHotelSlug(hotel.slug)) continue;
    const changed = hotel.updated_at ? new Date(hotel.updated_at) : null;
    pages.push({
      url: `${origin}/stay/${hotel.slug}`,
      ...(changed && !Number.isNaN(changed.getTime()) ? { lastModified: changed } : {}),
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }
  return pages;
}

/**
 * Plain one-line description from stored text that may hold HTML.
 * @param value stored description
 * @param fallback text used when nothing readable is left
 * @param max longest length
 * @returns description without tags, at most `max` characters
 */
export function plainDescription(value: string | null | undefined, fallback: string, max = 160): string {
  const plain = (value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const chosen = plain.length >= 20 ? plain : fallback;
  return chosen.length > max ? `${chosen.slice(0, max - 1).trimEnd()}…` : chosen;
}
