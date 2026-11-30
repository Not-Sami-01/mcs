import type { Metadata } from 'next';

import {
  getCachedCataloguePages,
  getCachedPublishedServices,
  getCachedSiteChrome,
} from '@/cms/cache';
import { buildDocumentMetadata } from '@/cms/seo';
import { BlockRenderer } from '@/components/blocks';
import { Section } from '@/components/blocks/Section';
import { SiteImage } from '@/components/blocks/SiteImage';
import { ServiceCard } from '@/components/services/ServiceCard';
import { messages } from '@/messages';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const [chrome, catalogue] = await Promise.all([getCachedSiteChrome(), getCachedCataloguePages()]);

  return buildDocumentMetadata({
    title: catalogue.services.headline,
    seoTitle: catalogue.services.headline,
    description: catalogue.services.intro,
    path: '/services',
    chrome,
  });
}

/**
 * Services index: every published service as a card (CP-5.1). The heading,
 * intro, header image and any extra sections come from the `catalogue-pages`
 * global, so staff can extend the page without a deploy.
 */
export default async function ServicesIndexPage() {
  const [services, catalogue, chrome] = await Promise.all([
    getCachedPublishedServices(),
    getCachedCataloguePages(),
    getCachedSiteChrome(),
  ]);
  const page = catalogue.services;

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

        {services.length === 0 ? (
          <p className="mt-10 text-ink-muted">{messages.servicesPage.indexEmpty}</p>
        ) : (
          <ul role="list" className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </ul>
        )}
      </Section>

      {page.layout.length > 0 ? (
        <BlockRenderer blocks={page.layout} chrome={chrome} services={services} />
      ) : null}
    </>
  );
}
