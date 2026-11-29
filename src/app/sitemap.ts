import type { MetadataRoute } from 'next';

import { buildSitemapEntries } from '@/cms/sitemap';

/** Sitemap route (docs/SEO.md §2); the entry list comes from published documents. */
export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemapEntries();
}
