import type { CollectionConfig } from 'payload';

import { readLeads } from '../access/roles';
import { TEXT_LIMITS } from '../cms/limits';

/** Nothing writes through HTTP: photos are created by the upload service and deleted by its tools. */
const deny = () => false;

/**
 * Metadata for one encrypted customer photo (CP-6.3, docs/DATABASE.md §2,
 * docs/STORAGE.md §5). The file itself lives in the bucket as ciphertext; this
 * document holds only what is needed to decrypt and describe it.
 *
 * No public read, no admin create or delete. A Super Admin or Sales and Support
 * member views the decrypted image through `/api/staff/lead-photos/[id]`, and
 * only a Super Admin may delete one.
 */
export const LeadPhotos: CollectionConfig = {
  slug: 'lead-photos',
  labels: { singular: 'Customer photo', plural: 'Customer photos' },
  admin: {
    group: 'Leads',
    defaultColumns: ['lead', 'width', 'height', 'bytes', 'createdAt'],
    description:
      'Encrypted photos sent with an enquiry. Open them from the lead; this list is metadata only.',
  },
  access: {
    create: deny,
    read: readLeads,
    update: deny,
    delete: deny,
  },
  fields: [
    {
      name: 'lead',
      label: 'Lead',
      type: 'relationship',
      relationTo: 'leads',
      index: true,
      admin: {
        readOnly: true,
        description: 'Empty until the visitor submits the form. Unclaimed uploads are deleted.',
      },
    },
    {
      name: 'storageKey',
      label: 'Bucket key',
      type: 'text',
      required: true,
      maxLength: TEXT_LIMITS.url,
      admin: {
        readOnly: true,
        description: 'Random key under `leads/`. Holds ciphertext, never an image.',
      },
    },
    {
      name: 'contentType',
      label: 'Type',
      type: 'text',
      required: true,
      maxLength: 80,
      admin: { readOnly: true },
    },
    {
      name: 'bytes',
      label: 'Bytes',
      type: 'number',
      required: true,
      min: 1,
      admin: { readOnly: true },
    },
    {
      name: 'width',
      label: 'Width',
      type: 'number',
      required: true,
      min: 1,
      admin: { readOnly: true },
    },
    {
      name: 'height',
      label: 'Height',
      type: 'number',
      required: true,
      min: 1,
      admin: { readOnly: true },
    },
    {
      name: 'iv',
      label: 'IV',
      type: 'text',
      required: true,
      maxLength: 64,
      admin: { readOnly: true, hidden: true },
    },
    {
      name: 'authTag',
      label: 'Auth tag',
      type: 'text',
      required: true,
      maxLength: 64,
      admin: { readOnly: true, hidden: true },
    },
    {
      name: 'keyId',
      label: 'Key ID',
      type: 'text',
      required: true,
      maxLength: 40,
      admin: {
        readOnly: true,
        hidden: true,
        description: 'Which UPLOAD_ENCRYPTION_KEY encrypted this photo.',
      },
    },
  ],
};
