import type { MetadataRoute } from 'next';
import { isIndexable } from '@/lib/landing';
import { robotsRules, siteOrigin } from '@/lib/seo';

// Read the settings on each request, not at build time.
export const dynamic = 'force-dynamic';

/**
 * robots.txt: closed to crawlers unless the deployment sets SITE_INDEXABLE.
 * @returns robots rules
 */
export default function robots(): MetadataRoute.Robots {
  return robotsRules(isIndexable(), siteOrigin());
}
