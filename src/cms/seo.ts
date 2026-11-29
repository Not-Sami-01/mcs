import type { Metadata } from 'next';

import type { Location, Media, Page, Post, Product, Service } from '@/payload-types';
import { priceFor } from '@/lib/pricing';

import type { SiteChrome } from './site-chrome';

/**
 * One place for everything `docs/SEO.md` asks of a public page: the formatted
 * title, description, absolute canonical, Open Graph/Twitter tags and the
 * JSON-LD builders. Routes pass document data in; nothing here reads the
 * database or invents a fact.
 */

/** Open Graph locale for an English-only Pakistani site. */
export const SEO_LOCALE = 'en_PK';

/** Absolute URL for a site path; the canonical never has a trailing slash. */
export function absoluteUrl(path: string, siteUrl: string): string {
  const origin = siteUrl.trim().replace(/\/+$/, '');
  const clean = path.trim();
  if (!clean || clean === '/') return origin;

  const withLeadingSlash = clean.startsWith('/') ? clean : `/${clean}`;
  return `${origin}${withLeadingSlash.replace(/\/+$/, '')}`;
}

/** Document path for a `pages` document (`home` is the root URL). */
export function pagePath(page: Pick<Page, 'path'>): string {
  if (!page.path || page.path === 'home') return '/';
  return `/${page.path.replace(/^\/+/, '')}`;
}

/** `Title | Company`, unless the title already is the company name. */
export function formatDocumentTitle(title: string, companyName: string): string {
  const trimmed = title.trim();
  if (!trimmed || trimmed === companyName) return trimmed || companyName;
  return `${trimmed} | ${companyName}`;
}

export type SeoImage = {
  url: string;
  width?: number;
  height?: number;
  alt?: string;
};

/** Open Graph image from a populated media document (hero, then card, then the original). */
export function seoImage(
  media: Media | number | null | undefined,
  siteUrl: string,
): SeoImage | null {
  if (!media || typeof media !== 'object') return null;

  const variant = media.sizes?.hero ?? media.sizes?.card;
  const rawUrl = variant?.url ?? media.url;
  if (!rawUrl) return null;

  return {
    url: /^https?:\/\//i.test(rawUrl) ? rawUrl : absoluteUrl(rawUrl, siteUrl),
    width: variant?.width ?? media.width ?? undefined,
    height: variant?.height ?? media.height ?? undefined,
    alt: media.alt || undefined,
  };
}

export type DocumentMetadataInput = {
  /** The document title used when no SEO title is saved. */
  title: string;
  seoTitle?: string | null;
  description?: string | null;
  /** Description fallback (excerpt, intro, short description). */
  fallbackDescription?: string | null;
  path: string;
  chrome: SiteChrome;
  noindex?: boolean;
  openGraphType?: 'website' | 'article' | 'profile';
  image?: SeoImage | null;
  publishedTime?: string | null;
  modifiedTime?: string | null;
};

/** Metadata for one public route: title, description, canonical, OG and Twitter. */
export function buildDocumentMetadata({
  title,
  seoTitle,
  description,
  fallbackDescription,
  path,
  chrome,
  noindex,
  openGraphType = 'website',
  image,
  publishedTime,
  modifiedTime,
}: DocumentMetadataInput): Metadata {
  const formattedTitle = formatDocumentTitle(seoTitle?.trim() || title, chrome.companyName);
  const finalDescription = description?.trim() || fallbackDescription?.trim() || undefined;
  const canonical = absoluteUrl(path, chrome.siteUrl);

  const openGraph: NonNullable<Metadata['openGraph']> = {
    type: openGraphType,
    url: canonical,
    title: formattedTitle,
    description: finalDescription,
    siteName: chrome.companyName,
    locale: SEO_LOCALE,
  };
  if (image) openGraph.images = [image];
  if (openGraphType === 'article') {
    // Next types these only on the article variant of the OpenGraph union.
    const article = openGraph as Record<string, unknown>;
    if (publishedTime) article.publishedTime = publishedTime;
    if (modifiedTime) article.modifiedTime = modifiedTime;
  }

  const twitter: NonNullable<Metadata['twitter']> = {
    card: image ? 'summary_large_image' : 'summary',
    title: formattedTitle,
    description: finalDescription,
  };
  if (image) twitter.images = [image.url];

  return {
    title: formattedTitle,
    description: finalDescription,
    alternates: { canonical },
    openGraph,
    twitter,
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

/** Escape a JSON-LD payload so CMS text can never close the script element. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export type JsonLdValue = Record<string, unknown>;

/** Site-wide Organization and LocalBusiness facts from settings (docs/SEO.md §3). */
export function organizationJsonLd(chrome: SiteChrome): JsonLdValue {
  const organization: JsonLdValue = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness'],
    '@id': `${chrome.siteUrl}/#organization`,
    name: chrome.companyName,
    url: chrome.siteUrl,
  };

  if (chrome.phone) organization.telephone = chrome.phone.display;
  if (chrome.email) organization.email = chrome.email.display;
  if (chrome.address) {
    organization.address = { '@type': 'PostalAddress', streetAddress: chrome.address };
  }
  if (chrome.hours) organization.openingHours = chrome.hours;
  if (chrome.socialLinks.length > 0) organization.sameAs = chrome.socialLinks;

  return organization;
}

export type BreadcrumbItem = { name: string; path: string };

/** `BreadcrumbList` whose positions start at 1, per schema.org. */
export function breadcrumbJsonLd(
  items: readonly BreadcrumbItem[],
  chrome: SiteChrome,
): JsonLdValue {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, chrome.siteUrl),
    })),
  };
}

const AVAILABILITY: Record<string, string> = {
  in_stock: 'https://schema.org/InStock',
  low: 'https://schema.org/LimitedAvailability',
  out: 'https://schema.org/OutOfStock',
  preorder: 'https://schema.org/PreOrder',
};

/** `Service` for one published service, with provider and served areas. */
export function serviceJsonLd(service: Service, chrome: SiteChrome): JsonLdValue {
  const url = absoluteUrl(`/services/${service.slug}`, chrome.siteUrl);
  const areas = (service.areasServed ?? []).flatMap((entry) =>
    typeof entry === 'object' && entry !== null && 'name' in entry ? [entry as Location] : [],
  );

  const serviceSchema: JsonLdValue = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    url,
    provider: { '@id': `${chrome.siteUrl}/#organization` },
  };

  if (service.shortDescription) serviceSchema.description = service.shortDescription;
  if (areas.length > 0) {
    serviceSchema.areaServed = areas.map((area) => ({ '@type': 'Place', name: area.name }));
  }
  if (typeof service.startingPrice === 'number') {
    serviceSchema.offers = {
      '@type': 'Offer',
      price: service.startingPrice,
      priceCurrency: 'PKR',
      availability: 'https://schema.org/InStock',
      url,
    };
  }

  return serviceSchema;
}

/** `Product` with one `Offer` per pack, priced through `src/lib/pricing.ts`. */
export function productJsonLd(
  product: Product,
  chrome: SiteChrome,
  now: Date = new Date(),
): JsonLdValue {
  const url = absoluteUrl(`/products/${product.slug}`, chrome.siteUrl);
  const images = (product.images ?? []).flatMap((entry) => {
    const image = seoImage(entry.image, chrome.siteUrl);
    return image ? [image.url] : [];
  });
  const description = (product.description ?? []).flatMap((entry) =>
    entry.body?.trim() ? [entry.body] : [],
  );

  const productSchema: JsonLdValue = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    url,
  };
  if (description.length > 0) productSchema.description = description[0];
  if (images.length > 0) productSchema.image = images;

  const offers = (product.packSizes ?? []).flatMap((pack) => {
    if (typeof pack.rate !== 'number') return [];
    const price = priceFor(pack.rate, product.discount, now);

    return [
      {
        '@type': 'Offer',
        price: price.finalRate,
        priceCurrency: 'PKR',
        availability: AVAILABILITY[pack.stockStatus ?? 'out'] ?? AVAILABILITY.out,
        url,
      },
    ];
  });
  if (offers.length > 0) productSchema.offers = offers;

  return productSchema;
}

/** `Article` for one Pest Library post; the author is the organisation, not staff. */
export function articleJsonLd(post: Post, chrome: SiteChrome): JsonLdValue {
  const url = absoluteUrl(`/pest-library/${post.slug}`, chrome.siteUrl);
  const image = seoImage(post.coverImage, chrome.siteUrl);

  const article: JsonLdValue = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    url,
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAt,
    author: { '@type': 'Organization', name: chrome.companyName },
    publisher: { '@id': `${chrome.siteUrl}/#organization` },
  };
  if (image) article.image = [image.url];

  return article;
}

/** `Service` coverage for one city or area, with the place as `areaServed`. */
export function locationJsonLd(
  location: Location,
  chrome: SiteChrome,
  city?: Location,
): JsonLdValue {
  const path =
    location.type === 'area' && city
      ? `/locations/${city.slug}/${location.slug}`
      : `/locations/${location.slug}`;

  const schema: JsonLdValue = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `Pest control in ${location.name}`,
    url: absoluteUrl(path, chrome.siteUrl),
    provider: { '@id': `${chrome.siteUrl}/#organization` },
    areaServed: {
      '@type': location.type === 'city' ? 'City' : 'Place',
      name: location.name,
    },
  };
  if (location.intro) schema.description = location.intro;

  return schema;
}
