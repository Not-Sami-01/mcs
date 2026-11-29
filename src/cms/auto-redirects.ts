import type { CollectionAfterChangeHook, Payload } from 'payload';

import { normalizeRedirectPath } from '@/lib/redirects';

/**
 * Automatic 301s when a published URL changes (docs/SEO.md §4).
 *
 * The hook compares the previous path with the saved path for pages (slug or
 * category), services, products, Pest Library articles and locations. Manual
 * and imported redirects win: only an `auto` entry is replaced.
 */

type Routable = 'pages' | 'services' | 'products' | 'posts' | 'locations';

type LooseDoc = {
  id?: string | number;
  path?: string | null;
  slug?: string | null;
  type?: string | null;
  parent?: { slug?: string | null } | string | number | null;
  _status?: string | null;
};

async function documentPath(
  collection: Routable,
  doc: LooseDoc,
  payload: Payload,
): Promise<string | null> {
  if (collection === 'pages') {
    if (!doc.path) return null;
    return doc.path === 'home' ? '/' : `/${doc.path.replace(/^\/+/, '')}`;
  }

  if (collection === 'services') return doc.slug ? `/services/${doc.slug}` : null;
  if (collection === 'products') return doc.slug ? `/products/${doc.slug}` : null;
  if (collection === 'posts') return doc.slug ? `/pest-library/${doc.slug}` : null;

  if (!doc.slug) return null;
  if (doc.type === 'city') return `/locations/${doc.slug}`;

  const parentRef = doc.parent;
  let parentSlug = typeof parentRef === 'object' && parentRef !== null ? parentRef.slug : null;
  if (!parentSlug && (typeof parentRef === 'string' || typeof parentRef === 'number')) {
    const parent = await payload
      .findByID({ collection: 'locations', id: parentRef, depth: 0, overrideAccess: true })
      .catch(() => null);
    parentSlug = parent?.slug ?? null;
  }

  return parentSlug ? `/locations/${parentSlug}/${doc.slug}` : null;
}

async function createAutoRedirect({
  payload,
  from,
  to,
  collection,
  docId,
}: {
  payload: Payload;
  from: string;
  to: string;
  collection: Routable;
  docId: string | number;
}): Promise<void> {
  if (from === to) return;

  const existing = await payload.find({
    collection: 'redirects',
    where: { from: { equals: from } },
    depth: 0,
    limit: 1,
    pagination: false,
    overrideAccess: true,
  });

  const current = existing.docs[0];
  if (current && current.source !== 'auto') return;

  if (current) {
    await payload.update({
      collection: 'redirects',
      id: current.id,
      data: { to, type: '301', source: 'auto' },
      overrideAccess: true,
    });
    return;
  }

  await payload.create({
    collection: 'redirects',
    data: {
      from,
      to,
      type: '301',
      source: 'auto',
      note: `Automatic: ${collection} #${docId}`,
    },
    overrideAccess: true,
  });
}

/** A slug, category path or parent change on a published document. */
export function autoRedirectAfterChange(collection: Routable): CollectionAfterChangeHook {
  return async ({ doc, previousDoc, operation, req }) => {
    if (operation !== 'update' || !previousDoc) return doc;

    const saved = doc as unknown as LooseDoc;
    if (saved._status !== 'published') return doc;

    const before = await documentPath(collection, previousDoc as unknown as LooseDoc, req.payload);
    const after = await documentPath(collection, saved, req.payload);
    if (!before || !after || normalizeRedirectPath(before) === normalizeRedirectPath(after)) {
      return doc;
    }

    await createAutoRedirect({
      payload: req.payload,
      from: normalizeRedirectPath(before) ?? before,
      to: normalizeRedirectPath(after) ?? after,
      collection,
      docId: saved.id ?? '',
    }).catch(() => {
      // A redirect write must never fail the content save.
    });

    return doc;
  };
}
