import type { Metadata } from 'next';

import {
  getCachedCataloguePages,
  getCachedPublishedProducts,
  getCachedSiteChrome,
} from '@/cms/cache';
import { buildDocumentMetadata } from '@/cms/seo';
import { BlockRenderer } from '@/components/blocks';
import { Section } from '@/components/blocks/Section';
import { SiteImage } from '@/components/blocks/SiteImage';
import { ProductCard } from '@/components/products/ProductCard';
import { messages } from '@/messages';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const [chrome, catalogue] = await Promise.all([getCachedSiteChrome(), getCachedCataloguePages()]);

  return buildDocumentMetadata({
    title: catalogue.products.headline,
    seoTitle: catalogue.products.headline,
    description: catalogue.products.intro,
    path: '/products',
    chrome,
  });
}

/**
 * Products index: every published product as a card (CP-5.3). Copy and extra
 * sections are editable through the `catalogue-pages` global.
 */
export default async function ProductsIndexPage() {
  const [products, catalogue, chrome] = await Promise.all([
    getCachedPublishedProducts(),
    getCachedCataloguePages(),
    getCachedSiteChrome(),
  ]);
  const page = catalogue.products;

  return (
    <>
      <Section>
        <div className="max-w-3xl">
          <h1 className="text-[2.4rem] leading-[1.1] text-ink md:text-5xl">{page.headline}</h1>
          <p className="content-text mt-5 text-base leading-relaxed text-ink-muted md:text-lg">
            {page.intro}
          </p>
        </div>

        {page.heroImage ? (
          <SiteImage
            image={page.heroImage}
            priority
            sizes="(max-width: 767px) 100vw, 1152px"
            className="mt-10 aspect-[21/9] w-full rounded-panel border border-line object-cover"
          />
        ) : null}

        {products.length === 0 ? (
          <p className="mt-8 text-ink-muted">{messages.productsPage.indexEmpty}</p>
        ) : (
          <ul role="list" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>
        )}
      </Section>

      {page.layout.length > 0 ? <BlockRenderer blocks={page.layout} chrome={chrome} /> : null}
    </>
  );
}
