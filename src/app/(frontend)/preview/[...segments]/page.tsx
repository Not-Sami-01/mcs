import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';

import { getCachedSiteChrome } from '@/cms/cache';
import { HOME_PATH } from '@/cms/pages';
import type { HeroVariant } from '@/components/blocks/Hero';
import { PageView } from '@/components/PageView';
import { getEditSession } from '@/edit/session';

type RouteParams = { segments: string[] };
type SearchParams = { hero?: string };

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Layout preview',
  robots: { index: false, follow: false },
};

const VARIANTS: { value: HeroVariant; label: string }[] = [
  { value: 'split', label: 'Split' },
  { value: 'centered', label: 'Centred' },
  { value: 'banner', label: 'Banner' },
  { value: 'carousel', label: 'Carousel' },
];

/**
 * Staff-only layout preview (docs/INLINE-EDITING.md). The saved page is left
 * untouched: `?hero=centered` re-renders every hero block with that layout so
 * a layout can be compared against the real draft content before choosing one
 * in the block editor. Same session and role checks as `/edit`.
 */
export default async function PreviewPage({
  params,
  searchParams,
}: {
  params: Promise<RouteParams>;
  searchParams: Promise<SearchParams>;
}) {
  const segments = (await params).segments;
  const path = segments.join('/');
  const publicPath = path === HOME_PATH ? '/' : `/${path}`;

  const session = await getEditSession(await headers());
  if (session.status === 'anonymous' || session.status === 'forbidden') {
    redirect(`${publicPath}?view=visitor`);
  }
  if (session.status === 'totp') {
    redirect(session.redirectTo);
  }

  const { docs } = await session.payload.find({
    collection: 'pages',
    where: { path: { equals: path } },
    draft: true,
    depth: 2,
    limit: 1,
    pagination: false,
    overrideAccess: false,
    user: session.user,
  });
  const page = docs[0];
  if (!page) notFound();

  const requested = (await searchParams).hero;
  const heroVariant = VARIANTS.find((variant) => variant.value === requested)?.value;

  return (
    <>
      <div className="border-b border-line bg-surface-alt">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm md:px-8">
          <span className="font-medium text-ink">Layout preview</span>
          <span className="text-ink-muted">Hero:</span>
          <ul role="list" className="flex flex-wrap gap-1">
            {VARIANTS.map((variant) => {
              const active = (heroVariant ?? 'split') === variant.value;
              return (
                <li key={variant.value}>
                  <a
                    href={`/preview/${path}?hero=${variant.value}`}
                    aria-current={active ? 'true' : undefined}
                    className={`inline-flex min-h-9 items-center rounded-input border px-3 ${
                      active
                        ? 'border-brand-primary bg-brand-primary text-brand-primary-contrast'
                        : 'border-line bg-surface text-ink hover:border-brand-primary'
                    }`}
                  >
                    {variant.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <a href={`/edit/${path}`} className="ms-auto text-brand-primary underline">
            Open editor
          </a>
        </div>
      </div>

      <PageView page={page} chrome={await getCachedSiteChrome()} heroVariant={heroVariant} />
    </>
  );
}
