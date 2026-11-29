import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getCachedPostBySlug, getCachedPublishedPostSlugs, getCachedSiteChrome } from '@/cms/cache';
import { buildDocumentMetadata, seoImage } from '@/cms/seo';
import { PostView } from '@/components/posts/PostView';
import { messages } from '@/messages';

type RouteParams = { slug: string };

export const revalidate = 300;

export async function generateStaticParams(): Promise<RouteParams[]> {
  const slugs = await getCachedPublishedPostSlugs();

  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const post = await getCachedPostBySlug((await params).slug);
  if (!post) return { title: messages.postsPage.notFoundTitle };

  const chrome = await getCachedSiteChrome();

  return buildDocumentMetadata({
    title: post.title,
    seoTitle: post.seo?.metaTitle,
    description: post.seo?.metaDescription,
    fallbackDescription: post.excerpt,
    path: `/pest-library/${post.slug}`,
    chrome,
    openGraphType: 'article',
    image: seoImage(post.coverImage, chrome.siteUrl),
    publishedTime: post.publishedAt ?? post.createdAt,
    modifiedTime: post.updatedAt,
  });
}

/** Pest Library article route (CP-5.5). */
export default async function PostPage({ params }: { params: Promise<RouteParams> }) {
  const post = await getCachedPostBySlug((await params).slug);
  if (!post) notFound();

  return <PostView post={post} chrome={await getCachedSiteChrome()} />;
}
