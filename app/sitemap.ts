import type { MetadataRoute } from 'next';
import { isIndexable } from '@/lib/landing';
import { siteOrigin, sitemapEntries } from '@/lib/seo';
import { createAdminClient } from '@/lib/supabase/server';

// The hotel list changes: build the sitemap on request, not at build time.
export const dynamic = 'force-dynamic';

/**
 * sitemap.xml: the landing page and the public page of every hotel on sale.
 * Empty unless the deployment sets SITE_INDEXABLE.
 * @returns sitemap entries
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const indexable = isIndexable();
  const origin = siteOrigin();
  if (!indexable || !origin) return sitemapEntries(false, origin, []);
  const { data } = await createAdminClient().from('hotels').select('slug, updated_at').eq('is_active', true).gt('price_start', 0).order('id').limit(5000);
  return sitemapEntries(true, origin, (data ?? []) as { slug: string; updated_at: string | null }[]);
}
