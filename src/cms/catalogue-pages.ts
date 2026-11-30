import { getPayload } from 'payload';

import config from '@payload-config';
import { messages } from '@/messages';
import type { Media, Page } from '@/payload-types';

/**
 * Editable copy for the two catalogue index pages. Empty fields fall back to
 * the message catalogue, so the site reads exactly as before until staff save
 * something.
 */
export type CatalogueIndex = {
  headline: string;
  intro: string;
  heroImage: Media | null;
  layout: NonNullable<Page['layout']>;
};

export type CataloguePages = {
  services: CatalogueIndex;
  products: CatalogueIndex;
};

function mediaDoc(value: unknown): Media | null {
  return typeof value === 'object' && value !== null && 'url' in value ? (value as Media) : null;
}

function normalise(
  group:
    | { headline?: string | null; intro?: string | null; heroImage?: unknown; layout?: unknown }
    | undefined,
  fallbackHeadline: string,
  fallbackIntro: string,
): CatalogueIndex {
  return {
    headline: group?.headline?.trim() || fallbackHeadline,
    intro: group?.intro?.trim() || fallbackIntro,
    heroImage: mediaDoc(group?.heroImage),
    layout: (group?.layout ?? []) as NonNullable<Page['layout']>,
  };
}

export async function loadCataloguePages(): Promise<CataloguePages> {
  const payload = await getPayload({ config });
  const doc = await payload.findGlobal({ slug: 'catalogue-pages', depth: 1 });

  return {
    services: normalise(
      doc.services,
      messages.servicesPage.indexTitle,
      messages.servicesPage.indexIntro,
    ),
    products: normalise(
      doc.products,
      messages.productsPage.indexTitle,
      messages.productsPage.indexIntro,
    ),
  };
}
