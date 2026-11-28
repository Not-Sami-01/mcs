import type { CollectionConfig } from 'payload';

import { textField } from '../cms/fields';

/**
 * App-level rate limiter (CP-6.2, ADR-009, docs/DATABASE.md §2).
 *
 * One row per key and fixed window. Only server code touches it with
 * `overrideAccess: true`; no HTTP route may read or write it, and it is hidden
 * from the admin. Rows older than the current window are trimmed by the
 * limiter, so the table never needs a separate cleanup job to stay small.
 */
export const RateLimits: CollectionConfig = {
  slug: 'rate-limits',
  labels: { singular: 'Rate limit', plural: 'Rate limits' },
  admin: { hidden: true },
  access: {
    create: () => false,
    read: () => false,
    update: () => false,
    delete: () => false,
  },
  timestamps: false,
  fields: [
    textField({
      name: 'key',
      label: 'Key',
      preset: 'slug',
      required: true,
      index: true,
      admin: { description: 'Route and salted IP hash. Never the raw address.' },
    }),
    {
      name: 'windowStart',
      label: 'Window start',
      type: 'date',
      required: true,
      index: true,
    },
    {
      name: 'count',
      label: 'Count',
      type: 'number',
      required: true,
      defaultValue: 0,
      min: 0,
    },
  ],
};
