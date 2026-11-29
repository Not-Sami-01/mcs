import type { Metadata } from 'next';

import type { Page } from '@/payload-types';

import { buildDocumentMetadata, pagePath, type SeoImage } from './seo';
import type { SiteChrome } from './site-chrome';

/**
 * Metadata shared by the home route and the catch-all (CP-3.3, CP-7.1). The
 * page's SEO title wins; otherwise the page title is suffixed with the company
 * name unless it already is the company name. `docs/SEO.md` fields — canonical,
 * Open Graph, Twitter and noindex — come from `buildDocumentMetadata`.
 */
export function buildPageMetadata(
  page: Page,
  chrome: SiteChrome,
  image?: SeoImage | null,
): Metadata {
  return buildDocumentMetadata({
    title: page.title,
    seoTitle: page.seo?.metaTitle,
    description: page.seo?.metaDescription,
    path: pagePath(page),
    chrome,
    noindex: page.noindex === true,
    image,
  });
}
