import type { Metadata } from 'next';

import { getCachedPublishedPosts, getCachedSiteChrome } from '@/cms/cache';
import { buildDocumentMetadata } from '@/cms/seo';
import { PestLibrary } from '@/components/posts/PestLibrary';
import { messages } from '@/messages';

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const chrome = await getCachedSiteChrome();

  return buildDocumentMetadata({
    title: messages.postsPage.indexTitle,
    seoTitle: messages.postsPage.indexTitle,
    description: messages.postsPage.indexIntro,
    path: '/pest-library',
    chrome,
  });
}

/** Pest Library index (CP-5.5). */
export default async function PestLibraryPage() {
  const posts = await getCachedPublishedPosts();

  return <PestLibrary posts={posts} />;
}
