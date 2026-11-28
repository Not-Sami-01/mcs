/** Shared, dependency-free lead options for server validation and the form UI. */
export const LEAD_TYPES = ['contact', 'quote', 'inspection'] as const;
export type LeadType = (typeof LEAD_TYPES)[number];

export const PROPERTY_TYPES = [
  'house',
  'apartment',
  'office',
  'shop',
  'warehouse',
  'farm',
  'other',
] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
