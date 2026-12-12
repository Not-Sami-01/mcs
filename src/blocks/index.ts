import type { Block, Field } from 'payload';

import { actionFields, rows, seoGroup, textField, textareaField } from '../cms/fields';
import { IMAGE_SIZE_HINTS } from '../cms/image-guidance';
import { BLOCK_STYLES, IMAGE_STYLE_BLOCKS, defaultStyle } from './styles';
import { blockThumbnailPath } from './thumbnail';

/**
 * First set of blocks (docs/CONTENT.md §6). Blocks that need relations to
 * collections arriving in CP-5 (services, locations, products, reviews, posts)
 * are added with those collections — `allowed.ts` tracks what is deferred.
 *
 * Every text field is capped through a factory and every list through a count
 * preset; `src/cms/config.test.ts` walks these and fails on drift.
 */

const media = (name: string, label: string, required = false, hint?: string): Field => ({
  name,
  label,
  type: 'upload',
  relationTo: 'media',
  required,
  admin: hint ? { description: hint } : undefined,
});

/**
 * The layout-style select for a block (docs/BLOCK-STYLES.md). Options come from
 * `src/blocks/styles.ts`, so the panel, the content box and the renderer share
 * one list. Hero keeps its original `variant` field name for compatibility.
 */
const styleField = (slug: string): Field => ({
  name: 'style',
  label: 'Style',
  type: 'select',
  defaultValue: defaultStyle(slug),
  options: (BLOCK_STYLES[slug] ?? []).map((style) => ({
    label: `${style.label}: ${style.description}`,
    value: style.value,
  })),
  admin: {
    description: 'Each style is previewed with sample text before you choose it.',
  },
});

/** Optional image used by a block's image-bearing style. */
const styleImage: Field = media(
  'image',
  'Style image',
  false,
  'Shown by the styles that include an image. Landscape photos work best.',
);

export const hero: Block = {
  slug: 'hero',
  fields: [
    {
      name: 'variant',
      label: 'Layout',
      type: 'select',
      defaultValue: 'split',
      options: [
        { label: 'Split: text and image side by side', value: 'split' },
        { label: 'Centred: text above a wide image', value: 'centered' },
        { label: 'Banner: text over a full-width image', value: 'banner' },
        { label: 'Carousel: rotating slides with photos', value: 'carousel' },
      ],
      admin: { description: 'Try the other layouts in the draft preview before publishing.' },
    },
    {
      name: 'slides',
      label: 'Carousel slides',
      type: 'array',
      ...rows('heroSlides'),
      admin: {
        // Inside a block, `admin.condition` receives the whole page document as
        // its first argument and the block's own data as the second. Reading
        // `data.variant` here always saw the page (no `variant`) and left the
        // slides editor hidden, so Carousel had no way to add a slide.
        condition: (_data, siblingData) =>
          (siblingData as { variant?: string } | undefined)?.variant === 'carousel',
        description:
          'Three to five slides. Each slide needs its own photo; the first one loads immediately.',
      },
      validate: (value: unknown, { siblingData }: { siblingData?: unknown }) => {
        const slides = Array.isArray(value) ? value : [];
        const carousel = (siblingData as { variant?: string } | undefined)?.variant === 'carousel';
        // An empty list is allowed so the style can be chosen first; the page
        // falls back to the banner until three slides exist.
        if (carousel && slides.length > 0 && (slides.length < 3 || slides.length > 5)) {
          return 'Choose 3 to 5 slides for the carousel.';
        }
        return true;
      },
      fields: [
        media('image', 'Slide image', true, IMAGE_SIZE_HINTS.hero),
        textField({ name: 'eyebrow', label: 'Eyebrow', preset: 'eyebrow' }),
        textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
        textareaField({ name: 'subheadline', label: 'Subheadline', preset: 'subheadline' }),
      ],
    },
    textField({ name: 'eyebrow', label: 'Eyebrow', preset: 'eyebrow' }),
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    textareaField({ name: 'subheadline', label: 'Subheadline', preset: 'subheadline' }),
    {
      name: 'primaryAction',
      label: 'Primary action',
      type: 'group',
      fields: actionFields(),
      required: true,
    },
    {
      name: 'secondaryActions',
      label: 'Secondary actions',
      type: 'array',
      ...rows('heroSecondaryButtons'),
      fields: actionFields(),
    },
    media('image', 'Background image', false, IMAGE_SIZE_HINTS.hero),
  ],
};

export const trustStrip: Block = {
  slug: 'trustStrip',
  fields: [
    {
      name: 'items',
      label: 'Stats',
      type: 'array',
      ...rows('trustStripItems'),
      fields: [
        textField({ name: 'statValue', label: 'Value', preset: 'statValue', required: true }),
        textField({ name: 'statLabel', label: 'Label', preset: 'statLabel', required: true }),
        // Publish gate (docs/INLINE-EDITING.md §9): every stat needs proof.
        textareaField({
          name: 'proofNote',
          label: 'Proof note (internal)',
          preset: 'shortParagraph',
          required: true,
          admin: {
            description: 'Internal note: where this number comes from. Never rendered.',
          },
        }),
      ],
    },
  ],
};

/**
 * Auto (published services, ordered) or manual cards (docs/CONTENT.md §6).
 * The manual picker is validated at 4–12 because the field is optional in
 * auto mode; `servicesGridCards` in the limits registry states the bound.
 */
export const servicesGrid: Block = {
  slug: 'servicesGrid',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    textareaField({ name: 'intro', label: 'Intro', preset: 'shortParagraph' }),
    {
      name: 'mode',
      label: 'Cards',
      type: 'select',
      required: true,
      defaultValue: 'auto',
      options: [
        { label: 'Automatically: every published service', value: 'auto' },
        { label: 'Manually pick services', value: 'manual' },
      ],
    },
    {
      name: 'services',
      label: 'Services',
      type: 'relationship',
      relationTo: 'services',
      hasMany: true,
      admin: {
        condition: (_data, siblingData) =>
          (siblingData as { mode?: string } | undefined)?.mode === 'manual',
        description: 'Pick 4 to 12 services. Cards follow this order.',
      },
      validate: (value: unknown, { data }: { data?: unknown }) => {
        const selected = Array.isArray(value) ? value : value ? [value] : [];
        const manual = (data as { mode?: string } | undefined)?.mode === 'manual';
        if (selected.length > 12) return 'Choose at most 12 services.';
        if (manual && (selected.length < 4 || selected.length > 12)) {
          return 'Choose 4 to 12 services when picking manually.';
        }
        return true;
      },
    },
  ],
};

export const whyChoose: Block = {
  slug: 'whyChoose',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    {
      name: 'items',
      label: 'Items',
      type: 'array',
      ...rows('whyChooseItems'),
      fields: [
        textField({ name: 'icon', label: 'Icon', preset: 'slug', required: true }),
        textField({ name: 'cardTitle', label: 'Title', preset: 'cardTitle', required: true }),
        textareaField({ name: 'cardBody', label: 'Body', preset: 'cardBody', required: true }),
      ],
    },
  ],
};

export const ourDifference: Block = {
  slug: 'ourDifference',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    textareaField({
      name: 'shortParagraph',
      label: 'Intro',
      preset: 'shortParagraph',
      required: true,
    }),
    {
      name: 'points',
      label: 'Points',
      type: 'array',
      ...rows('differencePoints'),
      fields: [textField({ name: 'point', label: 'Point', preset: 'listItem', required: true })],
    },
    // Publish gate: needs proof, hidden until Q3 is answered (docs/CONTENT.md §6).
    textareaField({
      name: 'proofNote',
      label: 'Proof note (internal)',
      preset: 'shortParagraph',
      required: true,
      admin: { description: 'Internal note: what proves this. Never rendered.' },
    }),
  ],
};

export const howItWorks: Block = {
  slug: 'howItWorks',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    {
      name: 'steps',
      label: 'Steps',
      type: 'array',
      ...rows('howItWorksSteps'),
      fields: [
        textField({ name: 'cardTitle', label: 'Title', preset: 'cardTitle', required: true }),
        textareaField({ name: 'cardBody', label: 'Body', preset: 'cardBody', required: true }),
      ],
    },
  ],
};

export const warrantyPromise: Block = {
  slug: 'warrantyPromise',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    textareaField({
      name: 'shortParagraph',
      label: 'Body',
      preset: 'shortParagraph',
      required: true,
    }),
    {
      name: 'highlights',
      label: 'Highlights',
      type: 'array',
      ...rows('warrantyHighlights'),
      fields: [
        textField({ name: 'highlight', label: 'Highlight', preset: 'listItem', required: true }),
      ],
    },
    {
      name: 'link',
      label: 'Link to warranty page',
      type: 'group',
      fields: actionFields(),
      required: true,
    },
  ],
};

export const whoWeServe: Block = {
  slug: 'whoWeServe',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    {
      name: 'items',
      label: 'Items',
      type: 'array',
      ...rows('whoWeServeItems'),
      fields: [
        textField({ name: 'title', label: 'Title', preset: 'cardTitle', required: true }),
        textareaField({ name: 'cardBody', label: 'Body', preset: 'cardBody', required: true }),
        { name: 'link', label: 'Link', type: 'group', fields: actionFields() },
      ],
    },
  ],
};

export const beforeAfter: Block = {
  slug: 'beforeAfter',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    {
      name: 'pairs',
      label: 'Pairs',
      type: 'array',
      ...rows('beforeAfterPairs'),
      fields: [
        media('before', 'Before image', true, IMAGE_SIZE_HINTS.beforeAfter),
        media('after', 'After image', true, IMAGE_SIZE_HINTS.beforeAfter),
        textField({ name: 'caption', label: 'Caption', preset: 'caption' }),
        textField({ name: 'area', label: 'Area', preset: 'listItem' }),
        // Publish gate (docs/INLINE-EDITING.md §9, Q15): consent is mandatory.
        {
          name: 'consentConfirmed',
          label: 'Photo consent confirmed',
          type: 'checkbox',
          required: true,
        },
      ],
    },
  ],
};

/**
 * Verified customer reviews (docs/CONTENT.md §6). The block points at the
 * `reviews` collection instead of storing copy, so a review is edited and
 * verified in one place. `minRows` mirrors the catalogue minimum; the public
 * renderer skips unverified selections and hides the section when none remain.
 */
export const reviews: Block = {
  slug: 'reviews',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    {
      name: 'reviews',
      label: 'Reviews',
      type: 'relationship',
      relationTo: 'reviews',
      hasMany: true,
      required: true,
      ...rows('reviewsShown'),
      admin: {
        description: 'Only verified reviews appear on the site. Unverified picks are skipped.',
      },
    },
  ],
};

export const certificates: Block = {
  slug: 'certificates',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    {
      name: 'items',
      label: 'Certificates',
      type: 'array',
      ...rows('certificates'),
      fields: [
        media('image', 'Image', true, IMAGE_SIZE_HINTS.certificate),
        textField({ name: 'title', label: 'Title', preset: 'cardTitle', required: true }),
        textField({ name: 'issuer', label: 'Issuer', preset: 'cardTitle', required: true }),
      ],
    },
  ],
};

export const inspectionForm: Block = {
  slug: 'inspectionForm',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    textareaField({
      name: 'shortParagraph',
      label: 'Intro',
      preset: 'shortParagraph',
      required: true,
      admin: { description: 'Form fields themselves are fixed (docs/CONTENT.md §6).' },
    }),
  ],
};

export const faq: Block = {
  slug: 'faq',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    {
      name: 'items',
      label: 'Questions',
      type: 'array',
      ...rows('faqItems'),
      fields: [
        textField({
          name: 'question',
          label: 'Question',
          preset: 'faqQuestion',
          required: true,
        }),
        textareaField({ name: 'answer', label: 'Answer', preset: 'faqAnswer', required: true }),
      ],
    },
  ],
};

export const cta: Block = {
  slug: 'cta',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    textareaField({ name: 'cardBody', label: 'Body', preset: 'cardBody', required: true }),
    {
      name: 'buttons',
      label: 'Buttons',
      type: 'array',
      ...rows('ctaButtons'),
      fields: actionFields(),
    },
  ],
};

export const textBlocks: Block = {
  slug: 'textBlocks',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    {
      name: 'paragraphs',
      label: 'Paragraphs',
      type: 'array',
      ...rows('textBlockParagraphs'),
      fields: [
        textareaField({
          name: 'paragraph',
          label: 'Paragraph',
          preset: 'paragraph',
          required: true,
        }),
      ],
    },
  ],
};

export const contactDetails: Block = {
  slug: 'contactDetails',
  fields: [
    textField({ name: 'headline', label: 'Headline', preset: 'headline', required: true }),
    // Values come from the `site-settings` global (CP-1.3), not from this block.
  ],
};

/** Hide a section without deleting it (edit mode shows a ghost instead). */
const hiddenField: Field = {
  name: 'hidden',
  label: 'Hide this section',
  type: 'checkbox',
  defaultValue: false,
  admin: { description: 'Visitors will not see this section. It stays in the draft.' },
};

/** Every block implemented so far, in catalogue order. */
export const BLOCKS: Block[] = [
  hero,
  trustStrip,
  servicesGrid,
  whyChoose,
  ourDifference,
  howItWorks,
  warrantyPromise,
  whoWeServe,
  beforeAfter,
  reviews,
  certificates,
  inspectionForm,
  faq,
  cta,
  textBlocks,
  contactDetails,
].map((block) => ({
  ...block,
  // The Add Layout drawer shows the block's real structure and sample copy
  // instead of Payload's identical grey placeholder.
  admin: {
    ...block.admin,
    images: {
      thumbnail: {
        url: blockThumbnailPath(block.slug),
        alt: `${block.slug} layout preview`,
      },
    },
  },
  fields: [
    // Hero's `variant` already is its style control.
    ...(block.slug === 'hero' ? [] : [styleField(block.slug)]),
    ...block.fields,
    ...(IMAGE_STYLE_BLOCKS.has(block.slug) ? [styleImage] : []),
    hiddenField,
  ],
}));

/** Blocks in docs/CONTENT.md §6 that wait on CP-5 collections. */
export const DEFERRED_BLOCK_SLUGS = [
  'featureSpotlight',
  'pricingGuide',
  'areasServed',
  'featuredProducts',
  'latestPosts',
] as const;

// `seoGroup` is used by collections, not blocks; re-exported here so block
// consumers have one import surface if a block ever needs it.
export { seoGroup };
