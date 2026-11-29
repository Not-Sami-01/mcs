import type { CollectionConfig } from 'payload';

import { readRedirects, writeRedirects } from '../access/roles';
import { textareaField, textField } from '../cms/fields';
import { TEXT_LIMITS } from '../cms/limits';

/**
 * Old-URL redirects (docs/DATABASE.md §4, docs/SEO.md §5): `from` is unique and
 * stored without a trailing slash, `to` is a site path or an absolute http(s)
 * URL. Super Admin manages; Editor may read. Auto entries are written when a
 * page path or slug changes; manual entries win over auto ones.
 */
export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Redirect', plural: 'Redirects' },
  admin: {
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'type', 'source', 'updatedAt'],
    group: 'SEO',
    description: 'Old URLs that have moved. Keep these permanently.',
  },
  access: {
    create: writeRedirects,
    read: readRedirects,
    update: writeRedirects,
    delete: writeRedirects,
  },
  fields: [
    textField({
      name: 'from',
      label: 'From (old path)',
      preset: 'path',
      required: true,
      unique: true,
      index: true,
      admin: { description: 'Starts with /. No query string and no trailing slash.' },
      validate: (value: string | string[] | null | undefined) => {
        const raw = typeof value === 'string' ? value.trim() : '';
        if (!raw) return 'Enter the old path.';
        if (!raw.startsWith('/')) return 'The old path must start with /.';
        if (/[?#]/.test(raw)) return 'Remove the query string or hash from the old path.';
        if (raw.length > 1 && raw.endsWith('/')) return 'Remove the trailing slash.';
        return true;
      },
    }),
    textField({
      name: 'to',
      label: 'To (new path or URL)',
      preset: 'path',
      required: true,
      admin: { description: 'A site path starting with /, or an absolute http(s) URL.' },
      validate: (value: string | string[] | null | undefined) => {
        const raw = typeof value === 'string' ? value.trim() : '';
        if (!raw) return 'Enter where the old path now points.';
        if (/^https?:\/\//i.test(raw)) return true;
        if (!raw.startsWith('/')) return 'Use a path starting with / or an absolute http(s) URL.';
        if (/[?#]/.test(raw)) return 'Remove the query string or hash from the new path.';
        if (raw.length > 1 && raw.endsWith('/')) return 'Remove the trailing slash.';
        if (raw.length > TEXT_LIMITS.path) return 'The new path is longer than the limit.';
        return true;
      },
    }),
    {
      name: 'type',
      label: 'Type',
      type: 'select',
      required: true,
      defaultValue: '301',
      options: [
        { label: '301 — permanent', value: '301' },
        { label: '302 — temporary', value: '302' },
      ],
    },
    textareaField({
      name: 'note',
      label: 'Note',
      preset: 'shortParagraph',
      admin: { description: 'Optional. Why this redirect exists.' },
    }),
    {
      name: 'source',
      label: 'Source',
      type: 'select',
      required: true,
      defaultValue: 'manual',
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'CSV import', value: 'import' },
        { label: 'Automatic (slug change)', value: 'auto' },
      ],
    },
  ],
};
