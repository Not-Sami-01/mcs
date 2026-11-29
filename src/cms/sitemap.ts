import type { MetadataRoute } from 'next';
import { getPayload } from 'payload';

import config from '@payload-config';

import { getCachedSiteChrome } from './cache';
import { absoluteUrl } from './seo';

/**
 * `/sitemap.xml` from published documents only (docs/SEO.md §2): pages,
 * services, products, cities, areas and posts, with the document update time as
 * `lastmod`. Drafts, trash, `noindex` pages and private routes never appear.
 */

type PublishedDoc = {
  slug?: string | null;
  path?: string | null;
  type?: string | null;
  noindex?: boolean | null;
  updatedAt?: string | null;
  parent?: { slug?: string | null } | number | null;
};

function lastModified(value: string | null | undefined): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export async function buildSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });
  const chrome = await getCachedSiteChrome();

  const [pages, services, products, locations, posts] = await Promise.all([
    payload.find({
      collection: 'pages',
      where: { _status: { equals: 'published' } },
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'services',
      where: { _status: { equals: 'published' } },
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'products',
      where: { _status: { equals: 'published' } },
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'locations',
      where: { _status: { equals: 'published' } },
      depth: 1,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'posts',
      where: { _status: { equals: 'published' } },
      depth: 0,
      limit: 1000,
      pagination: false,
      overrideAccess: false,
    }),
  ]);

  const entries: MetadataRoute.Sitemap = [];
  const add = (path: string, updatedAt?: string | null) => {
    entries.push({
      url: absoluteUrl(path, chrome.siteUrl),
      ...(lastModified(updatedAt) ? { lastModified: lastModified(updatedAt) } : {}),
    });
  };

  const home = (pages.docs as PublishedDoc[]).find(
    (page) => page.path === 'home' && page.noindex !== true,
  );
  if (home) add('/', home.updatedAt);

  for (const page of pages.docs as PublishedDoc[]) {
    if (!page.path || page.path === 'home' || page.noindex === true) continue;
    add(`/${page.path.replace(/^\/+/, '')}`, page.updatedAt);
  }

  if (services.docs.length > 0) add('/services');
  for (const service of services.docs as PublishedDoc[]) {
    if (service.slug) add(`/services/${service.slug}`, service.updatedAt);
  }

  if (products.docs.length > 0) add('/products');
  for (const product of products.docs as PublishedDoc[]) {
    if (product.slug) add(`/products/${product.slug}`, product.updatedAt);
  }

  const locationDocs = locations.docs as PublishedDoc[];
  const cities = locationDocs.filter((location) => location.type === 'city' && location.slug);
  const areas = locationDocs.filter((location) => {
    if (location.type !== 'area' || !location.slug) return false;
    return typeof location.parent === 'object' && location.parent !== null && location.parent.slug;
  });

  if (cities.length > 0) add('/locations');
  for (const city of cities) add(`/locations/${city.slug}`, city.updatedAt);
  for (const area of areas) {
    const parent = typeof area.parent === 'object' && area.parent !== null ? area.parent : null;
    if (parent?.slug) add(`/locations/${parent.slug}/${area.slug}`, area.updatedAt);
  }

  if (posts.docs.length > 0) add('/pest-library');
  for (const post of posts.docs as PublishedDoc[]) {
    if (post.slug) add(`/pest-library/${post.slug}`, post.updatedAt);
  }

  return entries;
}
