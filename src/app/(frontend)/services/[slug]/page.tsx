import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import {
  getCachedPublishedServiceSlugs,
  getCachedServiceBySlug,
  getCachedSiteChrome,
} from '@/cms/cache';
import { buildDocumentMetadata, seoImage } from '@/cms/seo';
import { ServiceView } from '@/components/services/ServiceView';
import { messages } from '@/messages';

type RouteParams = { slug: string };

export const revalidate = 300;

export async function generateStaticParams(): Promise<RouteParams[]> {
  const slugs = await getCachedPublishedServiceSlugs();

  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const service = await getCachedServiceBySlug((await params).slug);
  if (!service) return { title: messages.servicesPage.notFoundTitle };

  const chrome = await getCachedSiteChrome();

  return buildDocumentMetadata({
    title: service.title,
    seoTitle: service.seo?.metaTitle,
    description: service.seo?.metaDescription,
    fallbackDescription: service.shortDescription,
    path: `/services/${service.slug}`,
    chrome,
    image: seoImage(service.heroImage, chrome.siteUrl),
  });
}

/** Service detail route (docs/CONTENT.md §3, §7.2). */
export default async function ServicePage({ params }: { params: Promise<RouteParams> }) {
  const service = await getCachedServiceBySlug((await params).slug);
  if (!service) notFound();

  return <ServiceView service={service} chrome={await getCachedSiteChrome()} />;
}
