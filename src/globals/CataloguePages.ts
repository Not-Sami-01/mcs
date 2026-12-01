import type { GlobalConfig } from 'payload';

import { readPublic, writeContent } from '../access/roles';
import { BLOCKS } from '../blocks';
import { textField, textareaField } from '../cms/fields';
import { IMAGE_SIZE_HINTS } from '../cms/image-guidance';
import { COUNT_LIMITS } from '../cms/limits';
import { revalidatePagesAfterGlobalChange } from '../cms/revalidate-hooks';

/**
 * The two catalogue index pages (`/services`, `/products`) were hard-coded
 * copy until now. This global lets staff replace the heading, intro and hero
 * image and append any content block below the card grid, so the index pages
 * are edited like every other page without creating a slug that would collide
 * with the route.
 *
 * `hero` is deliberately excluded: the index already renders its own H1, and a
 * second hero would duplicate it (same reasoning as `SERVICE_BLOCKS`).
 */
const CATALOGUE_BLOCKS = BLOCKS.filter(
  (block) => block.slug !== 'hero' && block.slug !== 'servicesGrid',
);

const indexFields = (defaultHeadline: string) => [
  textField({
    name: 'headline',
    label: 'Heading',
    preset: 'headline',
    required: true,
    defaultValue: defaultHeadline,
  }),
  textareaField({ name: 'intro', label: 'Intro', preset: 'shortParagraph' }),
  {
    name: 'heroImage',
    label: 'Header image',
    type: 'upload' as const,
    relationTo: 'media' as const,
    admin: {
      description: `Optional wide image shown under the heading. ${IMAGE_SIZE_HINTS.catalogueHeader}`,
    },
  },
  {
    name: 'layout',
    label: 'Extra sections',
    type: 'blocks' as const,
    blocks: CATALOGUE_BLOCKS,
    minRows: 0,
    maxRows: COUNT_LIMITS.blocksPerPage.max,
    admin: { description: 'Shown below the card grid.' },
  },
];

export const CataloguePages: GlobalConfig = {
  slug: 'catalogue-pages',
  label: 'Catalogue pages',
  admin: { description: 'Heading, intro and extra sections for /services and /products.' },
  access: {
    read: readPublic,
    update: writeContent,
  },
  fields: [
    {
      name: 'services',
      label: 'Services index (/services)',
      type: 'group',
      fields: indexFields('Pest control services'),
    },
    {
      name: 'products',
      label: 'Products index (/products)',
      type: 'group',
      fields: indexFields('Products'),
    },
  ],
  hooks: {
    afterChange: [revalidatePagesAfterGlobalChange],
  },
};
