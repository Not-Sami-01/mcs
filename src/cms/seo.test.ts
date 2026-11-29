import { describe, expect, it } from 'vitest';

import type { Product, Service } from '@/payload-types';

import {
  absoluteUrl,
  articleJsonLd,
  breadcrumbJsonLd,
  buildDocumentMetadata,
  formatDocumentTitle,
  organizationJsonLd,
  productJsonLd,
  serializeJsonLd,
  serviceJsonLd,
} from './seo';
import type { SiteChrome } from './site-chrome';

const chrome = {
  companyName: 'MCS Pest Control',
  siteUrl: 'https://mcs.test',
  phone: { href: 'tel:+923001234567', display: '+92 300 1234567' },
  email: { href: 'mailto:hello@mcs.test', display: 'hello@mcs.test' },
  address: '12 Main Street, Lahore',
  hours: 'Mon–Sat, 9am–7pm',
  socialLinks: ['https://facebook.com/mcs'],
} as SiteChrome;

describe('SEO URL and title helpers', () => {
  it('builds absolute URLs without a trailing slash', () => {
    expect(absoluteUrl('/', 'https://mcs.test/')).toBe('https://mcs.test');
    expect(absoluteUrl('services/termite/', 'https://mcs.test/')).toBe(
      'https://mcs.test/services/termite',
    );
    expect(absoluteUrl('/products/a', 'https://mcs.test')).toBe('https://mcs.test/products/a');
  });

  it('does not repeat the company name in the title', () => {
    expect(formatDocumentTitle('About Us', 'MCS')).toBe('About Us | MCS');
    expect(formatDocumentTitle('MCS', 'MCS')).toBe('MCS');
  });
});

describe('buildDocumentMetadata', () => {
  it('sets the canonical, Open Graph and Twitter tags', () => {
    const meta = buildDocumentMetadata({
      title: 'Termite Control',
      seoTitle: 'Termite Control in Lahore',
      description: 'Termite treatment',
      path: '/services/termite',
      chrome,
      image: { url: 'https://mcs.test/hero.jpg', width: 1600, height: 900, alt: 'Termites' },
    });

    expect(meta.title).toBe('Termite Control in Lahore | MCS Pest Control');
    expect(meta.description).toBe('Termite treatment');
    expect(meta.alternates?.canonical).toBe('https://mcs.test/services/termite');
    expect(meta.openGraph?.images).toEqual([
      { url: 'https://mcs.test/hero.jpg', width: 1600, height: 900, alt: 'Termites' },
    ]);
    expect(meta.twitter).toMatchObject({ card: 'summary_large_image' });
  });

  it('falls back to the supplied description and marks noindex pages', () => {
    const meta = buildDocumentMetadata({
      title: 'Draft',
      fallbackDescription: 'Fallback text',
      path: '/draft',
      chrome,
      noindex: true,
    });

    expect(meta.description).toBe('Fallback text');
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.openGraph?.images).toBeUndefined();
  });
});

describe('serializeJsonLd', () => {
  it('escapes script-closing characters', () => {
    const serialized = serializeJsonLd({ name: '</script><b>&' });

    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script\\u003e');
  });
});

describe('structured data', () => {
  it('describes the organisation from settings only', () => {
    expect(organizationJsonLd(chrome)).toMatchObject({
      '@type': ['Organization', 'LocalBusiness'],
      '@id': 'https://mcs.test/#organization',
      name: 'MCS Pest Control',
      telephone: '+92 300 1234567',
      sameAs: ['https://facebook.com/mcs'],
    });
  });

  it('builds breadcrumb positions from 1', () => {
    const crumbs = breadcrumbJsonLd(
      [
        { name: 'Home', path: '/' },
        { name: 'Services', path: '/services' },
      ],
      chrome,
    );

    expect(crumbs.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://mcs.test' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Services',
        item: 'https://mcs.test/services',
      },
    ]);
  });

  it('prices product offers through the shared pricing function', () => {
    const product = {
      title: 'Gel Bait',
      slug: 'gel-bait',
      description: [{ body: 'A gel bait.' }],
      packSizes: [{ label: 'One', rate: 1000, stockStatus: 'in_stock' }],
      discount: { type: 'percent', value: 10 },
    } as unknown as Product;

    const schema = productJsonLd(product, chrome, new Date('2026-06-01T00:00:00Z'));

    expect(schema).toMatchObject({
      '@type': 'Product',
      name: 'Gel Bait',
      offers: [
        {
          '@type': 'Offer',
          price: 900,
          priceCurrency: 'PKR',
          availability: 'https://schema.org/InStock',
        },
      ],
    });
  });

  it('includes a service starting price and served areas', () => {
    const service = {
      title: 'Termite Control',
      slug: 'termite-control',
      shortDescription: 'Termite treatment.',
      startingPrice: 15000,
      areasServed: [{ id: 1, name: 'Lahore' }],
    } as unknown as Service;

    const schema = serviceJsonLd(service, chrome);

    expect(schema).toMatchObject({
      '@type': 'Service',
      provider: { '@id': 'https://mcs.test/#organization' },
      areaServed: [{ '@type': 'Place', name: 'Lahore' }],
      offers: { price: 15000, priceCurrency: 'PKR' },
    });
  });

  it('uses the organisation as the article author', () => {
    const schema = articleJsonLd(
      {
        title: 'Termite signs',
        slug: 'termite-signs',
        excerpt: 'What to look for.',
        body: {},
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-02-01T00:00:00Z',
      } as never,
      chrome,
    );

    expect(schema).toMatchObject({
      '@type': 'Article',
      headline: 'Termite signs',
      author: { '@type': 'Organization', name: 'MCS Pest Control' },
    });
  });
});
