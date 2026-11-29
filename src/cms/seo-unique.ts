import type { CollectionBeforeChangeHook } from 'payload';
import { APIError } from 'payload';

/**
 * Unique meta title and description (docs/SEO.md §1, docs/INLINE-EDITING.md §9).
 *
 * The check compares the values a visitor would see — the saved SEO value, or
 * the document title when none is saved — against other **published** documents
 * in the same collection. Drafts are free to repeat; only publishing is gated.
 */

export type SeoDuplicateProblem = {
  field: 'seo.metaTitle' | 'seo.metaDescription';
  message: string;
};

type SeoLike = { metaTitle?: string | null; metaDescription?: string | null };

export type SeoCandidate = {
  title: string;
  description?: string | null;
};

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
}

/** Pure comparison used by the hook and its tests. */
export function duplicateSeoProblems(
  candidate: SeoCandidate,
  others: readonly SeoCandidate[],
): SeoDuplicateProblem[] {
  const title = normalize(candidate.title);
  const description = normalize(candidate.description);
  const problems: SeoDuplicateProblem[] = [];

  for (const other of others) {
    if (title && normalize(other.title) === title) {
      problems.push({
        field: 'seo.metaTitle',
        message: 'Another published page already uses this meta title. Make it unique.',
      });
      break;
    }
  }

  for (const other of others) {
    if (description && normalize(other.description) === description) {
      problems.push({
        field: 'seo.metaDescription',
        message: 'Another published page already uses this meta description. Make it unique.',
      });
      break;
    }
  }

  return problems;
}

type SeoCollection = 'pages' | 'services' | 'products' | 'locations' | 'posts';

/** Read the published documents in one collection and report duplicates. */
export async function findDuplicateSeoProblems({
  payload,
  collection,
  id,
  titleField,
  title,
  description,
}: {
  payload: Parameters<CollectionBeforeChangeHook>[0]['req']['payload'];
  collection: SeoCollection;
  id?: string | number | null;
  titleField: 'title' | 'name';
  title: string;
  description?: string | null;
}): Promise<SeoDuplicateProblem[]> {
  const { docs } = await payload.find({
    collection,
    where: { _status: { equals: 'published' } },
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: false,
  });

  const others = docs
    .filter((doc) => String(doc.id) !== String(id ?? ''))
    .map((doc) => {
      const record = doc as unknown as Record<string, unknown> & { seo?: SeoLike };
      const seo = record.seo;
      const rawTitle = seo?.metaTitle?.trim() || String(record[titleField] ?? '');
      return { title: rawTitle, description: seo?.metaDescription };
    });

  return duplicateSeoProblems({ title, description }, others);
}

/** Collection hook: reject a publish that repeats another document's SEO values. */
export function uniqueSeoHook({
  collection,
  titleField,
}: {
  collection: SeoCollection;
  titleField: 'title' | 'name';
}): CollectionBeforeChangeHook {
  return async ({ data, originalDoc, req }) => {
    const status = data?._status ?? originalDoc?._status;
    if (status !== 'published') return data;

    const record = (data ?? {}) as Record<string, unknown> & { seo?: SeoLike };
    const original = (originalDoc ?? {}) as Record<string, unknown> & { seo?: SeoLike };
    const seo = record.seo ?? original.seo;
    const title =
      seo?.metaTitle?.trim() || String(record[titleField] ?? original[titleField] ?? '');

    const problems = await findDuplicateSeoProblems({
      payload: req.payload,
      collection,
      id: originalDoc?.id,
      titleField,
      title,
      description: seo?.metaDescription,
    });

    if (problems.length > 0) throw new APIError(problems[0].message, 400);

    return data;
  };
}
