import type { LeadType } from './options';

/**
 * Which form a page carries (CP-6.2, docs/CONTENT.md §7.5). The form block on
 * a page renders the form for that page; every other page shows the inspection
 * form, because that is the offer the block makes everywhere else.
 */
const PATH_TYPES: Record<string, LeadType> = {
  'contact-us': 'contact',
  'get-a-quote': 'quote',
  'free-inspection': 'inspection',
};

export function leadTypeForPath(path: string | null | undefined): LeadType {
  const clean = (path ?? '').replace(/^\/+|\/+$/g, '');
  return PATH_TYPES[clean] ?? 'inspection';
}
